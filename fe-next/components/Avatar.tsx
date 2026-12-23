'use client';

import {
  useMemo,
  memo,
  useRef,
  useState,
  useEffect,
  useLayoutEffect,
  useCallback,
  useContext,
  createContext,
  Component,
  type ComponentProps,
  type ReactNode,
} from 'react';
import nextDynamic from 'next/dynamic';
import type { CustomAvatarConfig } from '@/shared/types/customAvatar';
import { resolveAvatarConfig } from '@/shared/utils/resolveAvatarConfig';
import { avatarPngSrc } from '@/components/AvatarLite';
import type { AvatarMode } from '@/components/avatar/AvatarRenderer';
import type { AvatarMood } from '@/lib/avatar/avatarMood';
import type { AvatarOverlay } from '@/lib/avatar/avatarOverlay';
import { cn } from '@/lib/utils';
import { NeoSkeletonAvatar } from '@/components/ui/skeleton';
import { FACE_CROP_MAX_PX, faceCropImageStyle } from '@/lib/avatar/faceCrop';

/** If the lazy renderer never commits (stale WebView chunk), swap to the server-drawn PNG. */
const AVATAR_RENDERER_LOAD_TIMEOUT_MS = 8000;

const AvatarCommitContext = createContext<() => void>(() => {});

const UUID_RE = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;
const LOADING_TILE = 'w-full h-full bg-neo-navy-light animate-pulse';

interface FallbackProps {
  userId?: string;
  customAvatar?: CustomAvatarConfig | null;
  px: number;
}

/** The PNG route only knows a saved config by account id; for any other id it draws the seeded face. */
function ServerDrawnAvatar({ userId, customAvatar, px }: FallbackProps) {
  const knownToServer = !customAvatar || (!!userId && UUID_RE.test(userId));
  const src = knownToServer ? avatarPngSrc(userId, customAvatar) : null;
  return (
    <div data-testid="avatar-server-fallback" className={LOADING_TILE} aria-hidden>
      {src && (
        // eslint-disable-next-line @next/next/no-img-element -- already a sized PNG; the optimizer would re-encode it
        <img
          src={src}
          alt=""
          className="h-full w-full object-cover"
          style={px <= FACE_CROP_MAX_PX ? faceCropImageStyle() : undefined}
          onError={(e) => {
            e.currentTarget.style.display = 'none';
          }}
        />
      )}
    </div>
  );
}

class AvatarRendererErrorBoundary extends Component<
  { fallback: ReactNode; children: ReactNode },
  { hasError: boolean }
> {
  constructor(props: { fallback: ReactNode; children: ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): { hasError: boolean } {
    return { hasError: true };
  }

  override render() {
    if (this.state.hasError) return this.props.fallback;
    return this.props.children;
  }
}

function AvatarRendererGuard({ fallback, children }: { fallback: ReactNode; children: ReactNode }) {
  const committedRef = useRef(false);
  const [timedOut, setTimedOut] = useState(false);
  const markCommitted = useCallback(() => {
    committedRef.current = true;
  }, []);

  useEffect(() => {
    const id = window.setTimeout(() => {
      if (!committedRef.current) setTimedOut(true);
    }, AVATAR_RENDERER_LOAD_TIMEOUT_MS);
    return () => window.clearTimeout(id);
  }, []);

  if (timedOut) return <>{fallback}</>;

  return (
    <AvatarCommitContext.Provider value={markCommitted}>
      <AvatarRendererErrorBoundary fallback={fallback}>{children}</AvatarRendererErrorBoundary>
    </AvatarCommitContext.Provider>
  );
}

/**
 * The renderer drags in `avatar/parts/*` — ~8300 lines of inline SVG that minify
 * to one 464kB module (91kB gz) webpack can't tree-shake, because parts are
 * looked up dynamically. Avatar is mounted from the global header, so a static
 * import put that on the shared chunk of every route, including pages that
 * render no avatar at all. Lazy keeps it off `/legal`, `/about` and the SEO
 * landings entirely, and off the critical path everywhere else.
 * Guarded by `components/__tests__/Avatar.bundleGraph.test.ts`.
 *
 * The resolved module is wrapped so we can tell when the real renderer has
 * committed (the dynamic `loading` placeholder does not count).
 */
const AvatarRenderer = nextDynamic(
  () =>
    import('@/components/avatar/AvatarRenderer').then((mod) => {
      const Inner = mod.default;
      function TrackedAvatarRenderer(props: ComponentProps<typeof Inner>) {
        const onCommit = useContext(AvatarCommitContext);
        useLayoutEffect(() => {
          onCommit();
        }, [onCommit]);
        return <Inner {...props} />;
      }
      return TrackedAvatarRenderer;
    }),
  {
    ssr: false,
    loading: () => <div className={LOADING_TILE} />,
  },
);

type AvatarSize = 'sm' | 'md' | 'lg' | 'xl' | '2xl';

interface SizeConfig {
  container: string;
  px: number;
}

interface AvatarProps {
  customAvatar?: CustomAvatarConfig | null;
  /** Unique identifier for deterministic fallback avatar generation (e.g. user ID, username) */
  userId?: string;
  size?: AvatarSize;
  /** Pixel size override — fills container at exact px (bypasses SIZE_CONFIG). Used when caller already controls outer tile dimensions. */
  pixelSize?: number;
  className?: string;
  /** Show loading skeleton instead of avatar */
  isLoading?: boolean;
  /** Game-mode color frame: pink/cyan/purple/lime ring around avatar */
  mode?: AvatarMode;
  /** Equipped profile-frame cosmetic id (e.g. 'frame-gold'). 'frame-none'/null = no frame. */
  frame?: string | null;
  /**
   * Skip the per-tier CSS animation wrapper (idle breathing, glow-pulse drop-shadow,
   * sparkles, holographic filter loop, conic-gradient ring). Use in in-match
   * leaderboards/rosters where many avatars are visible at once — the continuous
   * `filter: drop-shadow` keyframes are paint-bound and stack into significant jank.
   */
  disableEffects?: boolean;
  /**
   * Transient reaction (correct/wrong/streak/win/…). Temporarily swaps the
   * eyes/eyebrows/mouth + plays a short animation. Undefined renders normally.
   * Drive with the `useAvatarMood` hook from game events.
   */
  mood?: AvatarMood;
  /** Loud reaction badge (alert/flame) for TV-legible high-signal moments. */
  overlay?: AvatarOverlay | null;
  /**
   * Show a static epic/legendary rarity gem baked into the SVG. Opt-in for
   * high-visibility surfaces (leaderboards, results-rivals, rosters, podium)
   * where premium reads as status — survives `disableEffects`. Default off.
   */
  tierMarker?: boolean;
}

/** Map a profile-frame cosmetic id to its avatar wrapper class. Returns null for no frame. */
function frameWrapperClass(frame: string | null | undefined): string | null {
  if (!frame || frame === 'frame-none') return null;
  return `avatar-${frame}`;
}

const SIZE_CONFIG: Record<AvatarSize, SizeConfig> = {
  sm: { container: 'w-6 h-6', px: 24 },
  md: { container: 'w-8 h-8', px: 32 },
  lg: { container: 'w-12 h-12', px: 48 },
  xl: { container: 'w-20 h-20', px: 80 },
  '2xl': { container: 'w-28 h-28', px: 112 }
};

/**
 * The art fills its tile, whatever px it was drawn at. Callers often size the
 * tile themselves (e.g. a 40px leaderboard circle around `size="lg"`, 48px);
 * a fixed-width SVG overflowed that tile and, being inline, hugged its start
 * edge, so the face sat low and to one side. `block` also drops the inline
 * baseline gap under the SVG.
 */
const FILL_TILE = 'block w-full h-full';

/**
 * Unified Avatar Component
 * Draws the saved config, else the generated face seeded by `userId`.
 */
const Avatar = memo<AvatarProps>((props) => {
  const {
    customAvatar,
    userId,
    size = 'md',
    pixelSize,
    className = '',
    isLoading,
    mode,
    frame,
    disableEffects,
    mood,
    overlay,
    tierMarker,
  } = props;
  const frameClass = frameWrapperClass(frame);
  const frameAttr = frameClass ? { 'data-frame': frame as string } : {};
  const baseConfig = SIZE_CONFIG[size] || SIZE_CONFIG.md;
  const config: SizeConfig = pixelSize != null
    ? { container: '', px: pixelSize }
    : baseConfig;
  const containerSizeClass = pixelSize != null ? '' : config.container;
  // Header/row/chip sizes: fill the tile with the face, the container owns the ring.
  const crop = config.px <= FACE_CROP_MAX_PX ? 'face' : 'full';
  const containerStyle = pixelSize != null
    ? { width: pixelSize, height: pixelSize }
    : undefined;

  const seed = userId || 'default-avatar';
  const drawnConfig = useMemo(() => resolveAvatarConfig(customAvatar, seed), [customAvatar, seed]);

  const hasIdentity = !!(customAvatar || userId);
  const shouldLoad = isLoading === true || (isLoading === undefined && !hasIdentity);

  if (shouldLoad) {
    return (
      <NeoSkeletonAvatar size={config.px} className={className} />
    );
  }

  return (
    <div data-gr-block=""
      className={cn('relative rounded-full overflow-hidden shrink-0', containerSizeClass, className, frameClass)}
      style={containerStyle}
      data-testid="header-avatar"
      data-avatar-type={customAvatar ? 'custom' : 'generated'}
      {...frameAttr}
    >
      <AvatarRendererGuard fallback={<ServerDrawnAvatar userId={userId} customAvatar={customAvatar} px={config.px} />}>
        <AvatarRenderer config={drawnConfig} size={config.px} circular className={FILL_TILE} mode={mode} disableEffects={disableEffects} mood={mood} overlay={overlay} tierMarker={tierMarker} crop={crop} />
      </AvatarRendererGuard>
    </div>
  );
});

Avatar.displayName = 'Avatar';

export default Avatar;
