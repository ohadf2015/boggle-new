'use client';

import { useEffect } from 'react';
import {
  isChunkLoadError,
  recoverFromStaleChunk,
  clearCachesAndReload,
  stripChunkReloadParam,
  chunkReloadAlreadyHappened,
  claimChunkRecoveryGuard,
  isBrowserOffline,
  STALE_DEPLOY_UPDATE_EVENT,
  CHUNK_RECOVERY_READY_FLAG,
} from '@/lib/deploy/staleDeployReload';
import { isOptionalChunkFailure } from '@/lib/deploy/optionalImport';
import { currentPathname, isLiveGamePath } from '@/lib/deploy/liveGamePaths';

/**
 * ChunkErrorRecovery — surface-agnostic stale-deploy / CDN-missing chunk recovery.
 *
 * Listens globally for the chunk/module load failures that React error
 * boundaries miss: stale `<script>`/`<link>` 404s (asset `error` events, which
 * don't bubble — hence capture phase) and `next/dynamic` import rejections
 * (unhandled promise rejections).
 *
 * After #893/#935, chunk 2703 / 14850 stayed hot because this listener only
 * reloaded when `/api/version` proved a build mismatch. CDN / offline-shell
 * SWR / flaky-network 404s on a hashed asset are unrecoverable in place even
 * when the version endpoint agrees the build is "current", so we now force
 * ONE cache-busting hard navigation per build (same policy as retryImport
 * and the boot guard). Mounted once, app-wide, beside VersionChecker.
 */
export default function ChunkErrorRecovery(): null {
  useEffect(() => {
    stripChunkReloadParam();
    const flags = window as unknown as Record<string, unknown>;
    flags[CHUNK_RECOVERY_READY_FLAG] = true;

    const attempt = (name: string | undefined, message: string | undefined): void => {
      if (!isChunkLoadError(name, message) || isBrowserOffline()) return;
      // A reload would drop the player's seat in a running game: offer the update banner instead.
      if (isLiveGamePath(currentPathname())) {
        window.dispatchEvent(new Event(STALE_DEPLOY_UPDATE_EVENT));
        return;
      }
      void recoverFromStaleChunk({
        clientBuildTime: process.env.NEXT_PUBLIC_BUILD_TIME,
        fetchServerBuildTime: async () => {
          const res = await fetch('/api/version?t=' + Date.now(), {
            cache: 'no-store',
            headers: { 'Cache-Control': 'no-cache, no-store, must-revalidate', Pragma: 'no-cache' },
          });
          if (!res.ok) throw new Error('version check failed');
          const data = (await res.json()) as { buildTime?: string };
          return data?.buildTime;
        },
        getGuard: chunkReloadAlreadyHappened,
        setGuard: () => {
          claimChunkRecoveryGuard();
        },
        clearCachesAndReload,
        // Content-hashed chunk 404s are unrecoverable in place — do not require
        // a version mismatch (that gate left PostHog ChunkLoadError hot after #893/#935).
        forceOnChunkFailure: true,
      });
    };

    const onError = (e: ErrorEvent): void => {
      const target = e.target as (HTMLElement & { src?: string; href?: string }) | null;
      // Asset load failure: a stale <script>/<link> 404 fires a non-bubbling
      // error event whose target is the failing element (e.error is null).
      if (target && (target.tagName === 'SCRIPT' || target.tagName === 'LINK')) {
        const src = target.src || target.href || '';
        if (src.includes('/_next/static')) {
          // ChunkLoadRetryPlugin asks once more for a file webpack loaded; only that second failure is final.
          if (target.hasAttribute('data-webpack') && !src.includes('lc_retry=')) return;
          // The import's own rejection lands after this event and says whether the file was optional.
          setTimeout(() => {
            if (!isOptionalChunkFailure(src)) attempt('ChunkLoadError', `failed to load chunk ${src}`);
          }, 0);
        }
        return;
      }
      if (e.error instanceof Error) attempt(e.error.name, e.error.message);
      else if (e.message) attempt(undefined, e.message);
    };

    const onRejection = (e: PromiseRejectionEvent): void => {
      const reason = (e as { reason?: unknown }).reason;
      if (reason instanceof Error) attempt(reason.name, reason.message);
      else if (typeof reason === 'string') attempt(undefined, reason);
    };

    // Capture phase: asset error events do not bubble to window otherwise.
    window.addEventListener('error', onError, true);
    window.addEventListener('unhandledrejection', onRejection);
    return () => {
      flags[CHUNK_RECOVERY_READY_FLAG] = false;
      window.removeEventListener('error', onError, true);
      window.removeEventListener('unhandledrejection', onRejection);
    };
  }, []);

  return null;
}
