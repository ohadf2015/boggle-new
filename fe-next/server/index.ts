/**
 * Server Entry Point
 * Orchestrates all server modules for a clean, modular architecture
 *
 * Modules:
 * - middleware.ts - Express middleware (CORS, security headers)
 * - socketSetup.ts - Socket.IO configuration and monitoring
 * - redisAdapter.ts - Redis adapter for horizontal scaling
 * - localeRedirect.ts - i18n locale detection and redirection
 * - healthRoutes.ts - Health check and metrics endpoints
 * - lifecycle.ts - Startup initialization and graceful shutdown
 */

// IMPORTANT: Must be first import - sets up globalThis.AsyncLocalStorage for Next.js 16+
import './preload';

import './loadEnv';
import { httpLogger } from './logger';
import express, { Application, Request, Response, NextFunction } from 'express';
import * as http from 'http';
import next from 'next';
import { parse as parseUrl } from 'url';

// Server modules
import { configureMiddleware } from './middleware';
import { ADMIN_CONTEXT_HEADERS, requireCanonicalPath } from './canonicalPath';
import { createSocketServer, setupConnectionMonitoring, setupCleanupTimers } from './socketSetup';
import { configureHealthRoutes } from './healthRoutes';
import { handleLocaleRedirect } from './localeRedirect';
import { pinLocaleVary, shouldPinLocaleVary } from './pinLocaleVary';
import { ROOT_SERVED_HEADER } from '../lib/seo/hreflang';
import { handleHomeMarkdown } from './markdownHome';
import { applyOfflineShellCacheHeader } from './offlineShellCache';
import { applyTeacherApiNoStore } from './teacherApiNoStore';
import { errorHandler, notFoundHandler } from './errorMiddleware';
import { httpRateLimitMiddleware } from '../backend/middleware/rateLimiterRedis';
import {
  initializeServer,
  setupEventLoopMonitoring,
  createShutdownHandler,
  registerShutdownHandlers,
  registerProcessErrorHandlers
} from './lifecycle';
import { withBootTimeout } from './bootTimeout';
import { sendOpsAlert } from '../backend/modules/notificationService';
import { startMemoryWatchdog } from '../backend/modules/memoryWatchdog';
import { formatMemwatchCounts } from '../backend/modules/memoryWatchdogCounts';
import { noteNextHandle } from '../backend/modules/nextHandleStats';
import { registerSqlWasmRoute } from './sqlWasmRoute';
import { finishNextHandleGate } from './nextHandleGateRoute';
import { sitemapXmlHandler } from './sitemapXml';
import { registerActiveGamesProvider } from '../backend/modules/scoreManager';
import { getAllGameCodes } from '../backend/modules/gameStateManager';

// Route modules
import adminRoutes from '../backend/routes/admin/index';
import leaderboardRoutes from '../backend/routes/leaderboard';
import analyticsRoutes from '../backend/routes/analytics';
import geolocationRoutes from '../backend/routes/geolocation';
import dictionaryRoutes from '../backend/routes/dictionary';
import solveGridRoutes from '../backend/routes/solveGrid';
import singlePlayerRoutes from '../backend/routes/singlePlayer';
import singlePlayerLeaderboardRoutes from '../backend/routes/singlePlayerLeaderboard';
import presenceRoutes from '../backend/routes/presence';
import dailyChallengeRoutes from '../backend/routes/dailyChallenge';
import aiHintsRoutes from '../backend/routes/aiHints';
// adminGift and adminNotification now mounted inside admin/index.ts for RBAC + rate limiting
import ugcPacksRoutes from '../backend/routes/ugcPacks';
import ugcBoardsRoutes from '../backend/routes/ugcBoards';
import playerProfileRoutes from '../backend/routes/playerProfile';
import avatarPngRoutes from '../backend/routes/avatarPng';
import { createExpressMiddleware } from '@trpc/server/adapters/express';
import { appRouter } from '../backend/trpc/root';

// Configuration
const dev: boolean = process.env.NODE_ENV !== 'production';
const PORT: number = parseInt(process.env.PORT || '3001', 10);
const HOST: string = process.env.HOST || '0.0.0.0';
const CORS_ORIGIN: string = process.env.CORS_ORIGIN || '*';

// Initialize Next.js
const nextApp = next({ dev });
const handle = nextApp.getRequestHandler();


/**
 * Start the server
 */
async function start(): Promise<void> {
  await nextApp.prepare();

  const app: Application = express();
  // Railway (and any single reverse proxy) sits one hop in front of this
  // process. With this set, req.ip is the last X-Forwarded-For hop — the
  // address the proxy appended — not the proxy itself, and not a
  // client-supplied first hop. Socket.IO does not inherit this setting.
  app.set('trust proxy', 1);
  const httpServer = http.createServer(app);
  
  // HTTP server optimizations
  httpServer.keepAliveTimeout = 65000;
  httpServer.headersTimeout = 66000;
  httpServer.maxHeadersCount = 2000;

  // Create and configure Socket.IO
  const io = createSocketServer(httpServer, CORS_ORIGIN);
  app.set('io', io);

  // Liveness probe — must be ahead of helmet/compression/CORS so a future
  // middleware regression can never make Railway probes flaky. Stays trivial
  // (sync JSON, no deps); /health/ready in healthRoutes.ts owns the full
  // dependency check.
  app.get('/health/live', (_req: Request, res: Response): void => {
    res.json({ status: 'alive', timestamp: new Date().toISOString() });
  });

  app.use(requireCanonicalPath);

  // Configure middleware
  configureMiddleware(app, { corsOrigin: CORS_ORIGIN, isDev: dev });

  // Set up Socket.IO monitoring and cleanup
  setupConnectionMonitoring(io);
  setupCleanupTimers(io);

  // Health and metrics routes
  configureHealthRoutes(app, io);

  // Rate limiting for API routes
  app.use('/api', httpRateLimitMiddleware());

  // API routes
  app.use('/api/leaderboard', leaderboardRoutes);
  app.use('/api/geolocation', geolocationRoutes);
  app.use('/api/analytics', analyticsRoutes);
  app.use('/api/admin', adminRoutes);
  app.use('/api/dictionary', dictionaryRoutes);
  app.use('/api/solve-grid', solveGridRoutes);
  app.use('/api/single-player', singlePlayerRoutes);
  app.use('/api/single-player', singlePlayerLeaderboardRoutes);
  app.use('/api/presence', presenceRoutes);
  app.use('/api/daily-challenge', dailyChallengeRoutes);
  app.use('/api/ugc/packs', ugcPacksRoutes);
  app.use('/api/ugc/boards', ugcBoardsRoutes);
  app.use('/api/player-profile', playerProfileRoutes);
  app.use('/api/avatar/png', avatarPngRoutes);
  app.use('/api', aiHintsRoutes);

  // tRPC API — type-safe endpoints (alongside existing Express routes)
  app.use('/api/trpc', createExpressMiddleware({
    router: appRouter,
    createContext: ({ req, res }) => ({ req, res }),
  }));

  // SEO file bypass - handle directly via Express to avoid Next.js catch-all interference.
  // Exact route: /sitemap.xml/<page> must not match this and fall through to the gate.
  app.get('/sitemap.xml', sitemapXmlHandler);

  app.get('/robots.txt', async (req, res, next) => {
    try {
      const robotsModule = await import('../app/robots');
      const config = robotsModule.default();
      
      let txt = '';
      if (config.rules) {
        const rules = Array.isArray(config.rules) ? config.rules : [config.rules];
        for (const rule of rules) {
          const uas = Array.isArray(rule.userAgent) ? rule.userAgent : [rule.userAgent];
          for (const ua of uas) txt += `User-agent: ${ua}\n`;
          
          if (rule.allow) {
            const allows = Array.isArray(rule.allow) ? rule.allow : [rule.allow];
            for (const allow of allows) txt += `Allow: ${allow}\n`;
          }
          if (rule.disallow) {
            const disallows = Array.isArray(rule.disallow) ? rule.disallow : [rule.disallow];
            for (const disallow of disallows) txt += `Disallow: ${disallow}\n`;
          }
          txt += '\n';
        }
      }
      if (config.sitemap) {
        const sitemaps = Array.isArray(config.sitemap) ? config.sitemap : [config.sitemap];
        for (const s of sitemaps) txt += `Sitemap: ${s}\n`;
      }
      
      res.setHeader('Content-Type', 'text/plain');
      res.send(txt);
    } catch (err) {
      httpLogger.error({ err }, 'Failed to generate robots.txt');
      next(err);
    }
  });

  // Before the catch-all gate. /sql is not a Next route; the gate 404s it.
  registerSqlWasmRoute(app);

  // Next.js request handler (catch-all)
  app.use(async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const parsedUrl = parseUrl(req.url, true);
      const { pathname } = parsedUrl;

      if (handleHomeMarkdown(req, res, pathname)) return;

      // The root-served marker is ours alone: a client-sent copy would make a
      // locale page emit the root canonical (see lib/seo/hreflang.ts). Strip it
      // here; handleLocaleRedirect re-adds it only on a genuine `/` rewrite.
      delete req.headers[ROOT_SERVED_HEADER];
      for (const name of ADMIN_CONTEXT_HEADERS) delete req.headers[name];

      // Handle root path locale redirect
      if (pathname === '/') {
        const redirectResult = handleLocaleRedirect(req, res, parsedUrl);
        if (redirectResult) return;
      }

      // Offline shells (home + offline-capable modes): let the WebView
      // cache the document so a cold-start offline launch boots from the
      // HTTP cache (SW precache does NOT cover cold-start navigations in
      // the Android WebView — device-verified 2026-09-03). See
      // server/offlineShellCache.ts for the safety invariants.
      applyOfflineShellCacheHeader(req, res, pathname ?? '');
      // Teacher access, plan and class answers must never come from the app's HTTP cache.
      applyTeacherApiNoStore(req, res, pathname ?? '');

      // Locale-negotiated documents (bare `/`, `/multiplayer`, …) must keep
      // Accept-Language and Cookie on Vary even after Next overwrites it.
      if (shouldPinLocaleVary(pathname)) {
        pinLocaleVary(res);
      }

      // Drop scanner / unknown-segment URLs before Next handle() — proxy.ts
      // used to rewrite them into /{locale}/… which SSRs the locale layout
      // and is the idle old-space leak (t_f5eb034e). Count drops separately
      // so MEMWATCH can see the gate working.
      // 404 or path-only 308 before Next handle(). Shared with the route-level GET tests.
      if (finishNextHandleGate(req, res)) return;

      // Next 16.2 self-host leaks (router LRU / RSC abort / fetch tee) grow
      // with handle() traffic even when games=0. Count hits vs unique paths
      // so MEMWATCH can name that class without a heap snapshot.
      noteNextHandle(pathname ?? '');
      await handle(req, res, parsedUrl);
    } catch (err) {
      // Pass to error handler instead of handling inline
      next(err);
    }
  });

  // 404 handler (must be after all routes)
  app.use(notFoundHandler);

  // Global error handler (must be last)
  app.use(errorHandler);

  // Register process-level error handlers (must be early)
  registerProcessErrorHandlers();

  // Initialize server components BEFORE listening — ensures Redis, dictionaries,
  // and Socket.IO adapter are ready before Railway routes traffic to this container.
  // Guarded by an aggregate watchdog: if any single step hangs (e.g. a wedged
  // dictionary load or worker-pool init that has no finer timeout of its own),
  // we still bind the port in degraded mode rather than never listening — which
  // would fail Railway's healthcheck forever and put the container in a
  // kill→restart→hang crash-loop. Default 25s sits under Railway's 30s
  // healthcheckTimeout so the port binds inside the healthcheck window.
  const INIT_TIMEOUT_MS = parseInt(process.env.SERVER_INIT_TIMEOUT_MS || '25000', 10);
  const bootedDegraded = await withBootTimeout('Server initialization', initializeServer(io), INIT_TIMEOUT_MS);
  if (bootedDegraded) {
    void sendOpsAlert(
      `🟠 lexiclash boggle-new: booted in DEGRADED mode — server init exceeded ${INIT_TIMEOUT_MS}ms. Port bound so the liveness probe answers, but Redis/dictionary/adapter may be partial.`,
    );
  }

  // Set up event loop monitoring
  setupEventLoopMonitoring();

  // Register shutdown handlers
  const shutdownHandler = createShutdownHandler(httpServer, io);
  registerShutdownHandlers(shutdownHandler);

  // Start listening AFTER initialization is complete
  await new Promise<void>((resolve) => {
    httpServer.listen(PORT, HOST, () => {
      httpLogger.info({ host: HOST, port: PORT, env: dev ? 'development' : 'production' }, 'Server ready');
      resolve();
    });
  });

  // Warn to Telegram before an OOM-kill (2026-07-19: silent SIGKILL at the
  // ~2560MB cgroup limit after a slow leak → 53min outage). Early warning buys
  // time to act while there's still headroom.
  // Dual trigger: RSS vs cgroup AND heapUsed vs V8 heapLimit — the 2026-10-07
  // crash died at heapLimit 1584MB before the 80% RSS line. Do NOT raise
  // max-old-space (that recreates the 2026-07-29 kernel SIGKILL).
  registerActiveGamesProvider(() => new Set(getAllGameCodes()));
  startMemoryWatchdog({ getCounts: formatMemwatchCounts });
}

// Start the server
start().catch((err: Error) => {
  httpLogger.fatal({ err }, 'Failed to start server');
  process.exit(1);
});
