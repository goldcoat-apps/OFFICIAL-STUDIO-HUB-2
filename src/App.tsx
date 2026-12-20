import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Clapperboard,
  Coins,
  Dices,
  Download,
  ExternalLink,
  Gamepad2,
  MoreVertical,
  RotateCcw,
  Share,
  WifiOff,
  X,
} from 'lucide-react';
import { useOnlineStatus } from './useOnlineStatus';
import { usePWAInstall } from './usePWAInstall';

export interface StudioAppItem {
  id: string;
  name: string;
  type: 'Game' | 'App';
  link: string;
}

// 1. INDIVIDUAL VERCEL LINKS LIST (Paste your live Vercel URLs in `link`)
const MY_APPS: StudioAppItem[] = [
  {
    id: 'board-games-hub',
    name: 'Board Games Hub (African Dame & Ludo)',
    type: 'Game',
    link: 'https://board-game-hub-chi.vercel.app/',
  },
  {
    id: 'coins-catcher',
    name: 'Coins Catcher',
    type: 'Game',
    link: 'https://goldcoat-apps.github.io/Coins-catcher--game/',
  },
  {
    id: 'game-3',
    name: 'Game 3',
    type: 'Game',
    link: '',
  },
  {
    id: 'studio-video-beat-editor',
    name: 'Studio Video & Beat Editor',
    type: 'App',
    link: '',
  },
];

// 2. ADSTERRA 320x50 KEY (Set VITE_ADSTERRA_320X50_KEY in env or paste key string below)
const ADSTERRA_320X50_KEY = import.meta.env.VITE_ADSTERRA_320X50_KEY || 'YOUR_ADSTERRA_320X50_KEY';

type FilterTab = 'All' | 'Game' | 'App';

function getItemIcon(item: StudioAppItem) {
  switch (item.id) {
    case 'board-games-hub':
      return <Dices className="h-6 w-6 text-amber-400" aria-hidden="true" />;
    case 'coins-catcher':
      return <Coins className="h-6 w-6 text-amber-400" aria-hidden="true" />;
    case 'studio-video-beat-editor':
      return <Clapperboard className="h-6 w-6 text-sky-400" aria-hidden="true" />;
    default:
      return item.type === 'App' ? (
        <Clapperboard className="h-6 w-6 text-sky-400" aria-hidden="true" />
      ) : (
        <Gamepad2 className="h-6 w-6 text-amber-400" aria-hidden="true" />
      );
  }
}

export default function App() {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const isOnline = useOnlineStatus();

  const [filter, setFilter] = useState<FilterTab>('All');
  const [showInstallGuide, setShowInstallGuide] = useState(false);
  const [isInAppBrowser, setIsInAppBrowser] = useState(false);
  const [bannerDismissed, setBannerDismissed] = useState(false);
  const [activeApp, setActiveApp] = useState<StudioAppItem | null>(null);
  const [iframeReloadKey, setIframeReloadKey] = useState(0);
  const adContainerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const ua = window.navigator.userAgent || '';
    if (/FBAN|FBAV|Instagram/i.test(ua)) {
      setIsInAppBrowser(true);
    }
  }, []);

  const cleanAdKey = ADSTERRA_320X50_KEY.trim().replace(/^\/+/, '');
  const hasValidAdKey = Boolean(cleanAdKey && cleanAdKey !== 'YOUR_ADSTERRA_320X50_KEY');

  useEffect(() => {
    if (!isOnline || !hasValidAdKey || !adContainerRef.current) return;

    const container = adContainerRef.current;
    container.innerHTML = '';

    (window as unknown as Record<string, unknown>).atOptions = {
      key: cleanAdKey,
      format: 'iframe',
      height: 50,
      width: 320,
      params: {},
    };

    const script = document.createElement('script');
    script.type = 'text/javascript';
    script.src = `https://highperformanceformat.com/${cleanAdKey}/invoke.js`;
    script.async = true;
    container.appendChild(script);

    return () => {
      container.innerHTML = '';
    };
  }, [isOnline, hasValidAdKey, cleanAdKey]);

  const filteredApps = useMemo(() => {
    if (filter === 'All') return MY_APPS;
    return MY_APPS.filter((item) => item.type === filter);
  }, [filter]);

  useEffect(() => {
    const handlePopState = () => {
      setActiveApp(null);
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const handleInstallClick = async () => {
    if (isInstallable) {
      const accepted = await install();
      if (!accepted) return;
      return;
    }
    setShowInstallGuide(true);
  };

  const handlePlayClick = (item: StudioAppItem) => {
    if (!item.link) return;
    window.history.pushState({ hubGameId: item.id }, '', '');
    setIframeReloadKey(0);
    setActiveApp(item);
  };

  const handleBackToHub = () => {
    if (window.history.state?.hubGameId) {
      window.history.back();
    } else {
      setActiveApp(null);
    }
  };

  return (
    <div className="min-h-dvh flex flex-col bg-[#0B0F17] text-slate-50">
      {/* Slim Facebook / Instagram In-App Browser Helper Banner */}
      {isInAppBrowser && !bannerDismissed && (
        <div
          role="region"
          aria-label="Browser installation tip"
          className="bg-amber-500 text-slate-950 px-3 py-1.5 text-xs font-medium"
        >
          <div className="mx-auto flex max-w-5xl items-center justify-between gap-2">
            <p className="flex items-center gap-1.5 leading-tight">
              <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>
                Tap <strong className="font-bold">⋮</strong> then{' '}
                <strong className="font-bold">&ldquo;Open in Chrome&rdquo;</strong> to install this app.
              </span>
            </p>
            <button
              type="button"
              onClick={() => setBannerDismissed(true)}
              aria-label="Dismiss browser helper banner"
              className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md hover:bg-black/10 transition-colors"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}

      {/* Compact Sticky App Header */}
      <header className="sticky top-0 z-30 border-b border-white/[0.08] bg-[#0B0F17]/90 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-5xl items-center justify-between gap-4 px-4 sm:px-6">
          <div className="flex min-w-0 items-center gap-2.5">
            <img
              src="/icon.svg"
              alt="Official Studio Hub 2 icon"
              className="h-8 w-8 shrink-0 rounded-lg border border-white/10"
            />
            <span className="font-display truncate text-sm font-bold tracking-tight text-slate-50 sm:text-base whitespace-nowrap">
              Official Studio Hub 2
            </span>
          </div>

          {!isInstalled && (
            <button
              type="button"
              onClick={handleInstallClick}
              className="inline-flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-xl bg-amber-500 px-3.5 py-2 text-xs font-bold text-slate-950 shadow-sm hover:bg-amber-400 active:scale-[0.98] transition-all whitespace-nowrap sm:text-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400"
            >
              <Download className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Install App</span>
            </button>
          )}
        </div>
      </header>

      {/* Main Launcher Content */}
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 pt-5 pb-8 sm:px-6 sm:pt-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="font-display text-2xl font-bold tracking-tight text-slate-50 sm:text-3xl text-balance">
              Official Studio Hub 2 Games &amp; Apps
            </h1>
            <p className="mt-1 text-sm text-slate-400">
              One lightweight hub for every release. Tap Play to launch directly.
            </p>
          </div>

          {/* Segmented Category Filter */}
          <div
            role="tablist"
            aria-label="Filter items by category"
            className="inline-flex w-fit items-center gap-1 rounded-xl border border-white/[0.08] bg-[#131A26] p-1"
          >
            {(['All', 'Game', 'App'] as FilterTab[]).map((tab) => {
              const active = filter === tab;
              const label = tab === 'All' ? 'All' : tab === 'Game' ? 'Games' : 'Apps';
              return (
                <button
                  key={tab}
                  role="tab"
                  type="button"
                  aria-selected={active}
                  onClick={() => setFilter(tab)}
                  className={`min-h-[36px] rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-slate-800 text-slate-50 shadow-sm'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Apps & Games Card List */}
        <section aria-label="Games and Apps directory" className="mt-5 grid grid-cols-1 gap-3 md:grid-cols-2 md:gap-4">
          {filteredApps.map((item) => {
            const hasLink = item.link.trim().length > 0;
            return (
              <article
                key={item.id}
                className="flex items-center justify-between gap-3 rounded-2xl border border-white/[0.08] bg-[#131A26] p-3.5 sm:p-4 transition-colors hover:border-white/[0.15]"
              >
                <div className="flex min-w-0 flex-1 items-center gap-3.5">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-white/[0.08] bg-[#0B0F17]">
                    {getItemIcon(item)}
                  </div>

                  <div className="min-w-0 flex-1">
                    <h2 className="font-display text-sm font-semibold leading-snug text-slate-50 sm:text-base line-clamp-2">
                      {item.name}
                    </h2>
                    <div className="mt-1 flex items-center gap-2">
                      <span
                        className={`inline-block rounded-md border px-2 py-0.5 text-[11px] font-semibold tracking-wide ${
                          item.type === 'App'
                            ? 'border-sky-400/25 bg-sky-400/10 text-sky-300'
                            : 'border-amber-400/25 bg-amber-400/10 text-amber-300'
                        }`}
                      >
                        {item.type}
                      </span>
                      <span className="text-xs text-slate-400">
                        {hasLink ? 'Ready to launch' : 'In progress'}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="shrink-0">
                  {hasLink ? (
                    <button
                      type="button"
                      onClick={() => handlePlayClick(item)}
                      className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl bg-amber-500 px-4 py-2.5 text-sm font-bold text-slate-950 shadow-sm hover:bg-amber-400 active:scale-[0.97] transition-all whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400"
                    >
                      <span>Play ⏯️</span>
                    </button>
                  ) : (
                    <span className="inline-flex min-h-[44px] items-center justify-center rounded-xl border border-white/[0.08] bg-white/[0.04] px-3.5 py-2 text-xs font-medium text-slate-400 whitespace-nowrap shrink-0 select-none">
                      Coming Soon
                    </span>
                  )}
                </div>
              </article>
            );
          })}
        </section>
      </main>

      {/* Bottom Area: Offline Notice & Centered 320x50 Adsterra Banner */}
      <footer className="mt-auto border-t border-white/[0.06] bg-[#0B0F17] px-4 py-4">
        <div className="mx-auto flex max-w-5xl flex-col items-center gap-3">
          {!isOnline && (
            <div className="flex items-center gap-2 rounded-xl border border-amber-500/30 bg-amber-500/10 px-3.5 py-2 text-xs font-medium text-amber-300">
              <WifiOff className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Offline Mode — Cached hub ready</span>
            </div>
          )}

          {isOnline && hasValidAdKey && (
            <div
              ref={adContainerRef}
              aria-label="Sponsored banner"
              className="flex h-[50px] w-[320px] items-center justify-center overflow-hidden rounded-lg bg-[#131A26]"
            />
          )}

          <p className="text-center text-xs text-slate-500">
            Official Studio Hub 2 Games &amp; Apps
          </p>
        </div>
      </footer>

      {/* Install Guide Sheet (for iOS Safari or browsers without native prompt) */}
      {showInstallGuide && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="install-guide-title"
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 backdrop-blur-sm p-0 sm:items-center sm:p-4"
          onClick={() => setShowInstallGuide(false)}
        >
          <div
            className="w-full max-w-md rounded-t-3xl border border-white/10 bg-[#131A26] p-6 shadow-2xl sm:rounded-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mx-auto mb-4 h-1.5 w-10 rounded-full bg-slate-700 sm:hidden" />
            <div className="flex items-start justify-between gap-4">
              <h3 id="install-guide-title" className="font-display text-lg font-bold text-slate-50">
                Install Official Studio Hub 2
              </h3>
              <button
                type="button"
                onClick={() => setShowInstallGuide(false)}
                aria-label="Close install instructions"
                className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-400 hover:bg-white/5 hover:text-slate-200"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            {isIOS ? (
              <ol className="mt-4 space-y-3 text-sm text-slate-300">
                <li className="flex items-center gap-3">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-amber-500/15 text-xs font-bold text-amber-400">
                    1
                  </span>
                  <span className="flex items-center gap-1.5">
                    Tap the <Share className="inline h-4 w-4 text-sky-400" aria-hidden="true" />{' '}
                    <strong className="text-slate-100">Share</strong> button in Safari.
                  </span>
                </li>
                <li className="flex items-center gap-3">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-amber-500/15 text-xs font-bold text-amber-400">
                    2
                  </span>
                  <span>
                    Scroll down and tap <strong className="text-slate-100">Add to Home Screen</strong>.
                  </span>
                </li>
              </ol>
            ) : (
              <ol className="mt-4 space-y-3 text-sm text-slate-300">
                <li className="flex items-center gap-3">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-amber-500/15 text-xs font-bold text-amber-400">
                    1
                  </span>
                  <span className="flex items-center gap-1.5">
                    Tap your browser menu <MoreVertical className="inline h-4 w-4 text-slate-200" aria-hidden="true" /> in the corner.
                  </span>
                </li>
                <li className="flex items-center gap-3">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-amber-500/15 text-xs font-bold text-amber-400">
                    2
                  </span>
                  <span>
                    Select <strong className="text-slate-100">Install app</strong> or{' '}
                    <strong className="text-slate-100">Add to Home screen</strong>.
                  </span>
                </li>
              </ol>
            )}

            <button
              type="button"
              onClick={() => setShowInstallGuide(false)}
              className="mt-6 w-full min-h-[44px] rounded-xl bg-amber-500 py-2.5 text-sm font-bold text-slate-950 hover:bg-amber-400 transition-colors"
            >
              Got it
            </button>
          </div>
        </div>
      )}

      {/* Full-Screen In-App Game / App Viewport with Persistent Back Arrow */}
      {activeApp && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`${activeApp.name} player`}
          className="fixed inset-0 z-50 flex flex-col bg-[#0B0F17]"
        >
          <div className="flex h-12 shrink-0 items-center justify-between gap-2 border-b border-white/[0.08] bg-[#0B0F17] px-2.5 sm:px-4">
            <button
              type="button"
              onClick={handleBackToHub}
              aria-label="Back to main screen"
              className="inline-flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-lg bg-amber-500 px-3 py-1.5 text-xs font-bold text-slate-950 hover:bg-amber-400 active:scale-[0.97] transition-all whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400"
            >
              <ArrowLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Back</span>
            </button>

            <span className="font-display truncate text-xs font-semibold text-slate-200 sm:text-sm">
              {activeApp.name}
            </span>

            <div className="flex shrink-0 items-center gap-1">
              <button
                type="button"
                onClick={() => setIframeReloadKey((k) => k + 1)}
                aria-label="Reload"
                title="Reload"
                className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-300 hover:bg-white/[0.08] hover:text-slate-50 transition-colors"
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => {
                  window.location.href = activeApp.link;
                }}
                aria-label="Open directly in browser"
                title="Open directly"
                className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-300 hover:bg-white/[0.08] hover:text-slate-50 transition-colors"
              >
                <ExternalLink className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          <iframe
            key={`${activeApp.id}-${iframeReloadKey}`}
            src={activeApp.link}
            title={activeApp.name}
            className="w-full flex-1 border-0 bg-black"
            allow="autoplay; fullscreen; gamepad; clipboard-write"
            allowFullScreen
          />
        </div>
      )}
    </div>
  );
}
