import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Aperture,
  Bookmark,
  Compass,
  Crown,
  Home,
  Search,
  Settings,
  User,
} from 'lucide-react';
import {
  AppState,
  FilterType,
  NavTab,
  PromptItem,
  Session,
  ThumbnailPackage,
} from './types';
import {
  INITIAL_DATA,
  SAVED_KEY,
  STORAGE_KEY,
  UNLOCKED_KEY,
  loadJSON,
  saveJSON,
} from './data/initialData';
import { PromptCard } from './components/PromptCard';
import { ThumbnailCard } from './components/ThumbnailCard';
import { VipUnlockModal } from './components/VipUnlockModal';
import { ThumbnailOrderModal } from './components/ThumbnailOrderModal';
import { AdminDashboard } from './components/AdminDashboard';

const FILTER_OPTIONS: { id: FilterType; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'free', label: 'Free' },
  { id: 'vip', label: 'VIP ₹1' },
  { id: 'thumbnails', label: 'Thumbnails' },
  { id: 'Portraits', label: 'Portraits' },
  { id: 'Street', label: 'Street' },
  { id: 'Traditional', label: 'Traditional' },
];

export default function App() {
  const [state, setState] = useState<AppState>(() => {
    const loaded = loadJSON(STORAGE_KEY, INITIAL_DATA);
    const upi =
      !loaded.settings?.upiId || loaded.settings.upiId === 'yourupi@ybl'
        ? INITIAL_DATA.settings.upiId
        : loaded.settings.upiId;
    const whatsapp =
      !loaded.settings?.whatsapp || loaded.settings.whatsapp === '919999999999'
        ? INITIAL_DATA.settings.whatsapp
        : loaded.settings.whatsapp;
    loaded.settings = {
      ...INITIAL_DATA.settings,
      ...loaded.settings,
      upiId: upi,
      whatsapp,
    };
    return loaded;
  });
  const [savedIds, setSavedIds] = useState<string[]>(() => loadJSON(SAVED_KEY, []));
  const [unlockedIds, setUnlockedIds] = useState<string[]>(() =>
    loadJSON(UNLOCKED_KEY, []),
  );

  const [currentNav, setCurrentNav] = useState<NavTab>('home');
  const [currentFilter, setCurrentFilter] = useState<FilterType>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [session, setSession] = useState<Session | null>(null);

  const [activeVipPrompt, setActiveVipPrompt] = useState<PromptItem | null>(null);
  const [orderPackageId, setOrderPackageId] = useState<string | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const toastTimer = useRef<number | null>(null);

  const notify = useCallback((msg: string) => {
    setToastMsg(msg);
    if (toastTimer.current) {
      window.clearTimeout(toastTimer.current);
    }
    toastTimer.current = window.setTimeout(() => {
      setToastMsg(null);
    }, 2400);
  }, []);

  useEffect(() => {
    document.title = `${state.settings.siteName} — Real Human Photo Prompts`;
  }, [state.settings.siteName]);

  const updateState = useCallback(
    (updater: (prev: AppState) => AppState) => {
      setState((prev) => {
        const next = updater(prev);
        const ok = saveJSON(STORAGE_KEY, next);
        if (!ok) {
          notify('স্টোরেজ ভরে গেছে! ছোট ফটো ব্যবহার করো।');
        }
        return next;
      });
    },
    [notify],
  );

  const copyText = useCallback(
    (text: string, successMsg = 'কপি হয়েছে!') => {
      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard
          .writeText(text)
          .then(() => notify(successMsg))
          .catch(() => fallbackCopy(text, successMsg));
      } else {
        fallbackCopy(text, successMsg);
      }

      function fallbackCopy(str: string, msg: string) {
        const ta = document.createElement('textarea');
        ta.value = str;
        ta.style.position = 'fixed';
        ta.style.left = '-9999px';
        document.body.appendChild(ta);
        ta.select();
        try {
          document.execCommand('copy');
          notify(msg);
        } catch {
          notify('ম্যানুয়ালি কপি করো');
        }
        document.body.removeChild(ta);
      }
    },
    [notify],
  );

  const handleToggleSave = useCallback(
    (id: string) => {
      setSavedIds((prev) => {
        const exists = prev.includes(id);
        const next = exists ? prev.filter((x) => x !== id) : [...prev, id];
        saveJSON(SAVED_KEY, next);
        notify(exists ? 'Saved থেকে সরানো হয়েছে' : 'Saved-এ রাখা হয়েছে!');
        return next;
      });
    },
    [notify],
  );

  const handleCopyPrompt = useCallback(
    (prompt: PromptItem) => {
      copyText(
        prompt.prompt,
        'Prompt কপি হয়েছে! এখন Gemini/ChatGPT-তে পেস্ট করো।',
      );
    },
    [copyText],
  );

  const handleUnlockSuccess = useCallback(
    (prompt: PromptItem) => {
      setUnlockedIds((prev) => {
        if (prev.includes(prompt.id)) return prev;
        const next = [...prev, prompt.id];
        saveJSON(UNLOCKED_KEY, next);
        return next;
      });
      setActiveVipPrompt(null);
      copyText(prompt.prompt, 'আনলক ও কপি হয়েছে!');
    },
    [copyText],
  );

  const handleResetDefault = useCallback(() => {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore storage errors
    }
    setState(structuredClone(INITIAL_DATA));
    notify('ডিফল্ট ডেটা রিস্টোর হয়েছে');
  }, [notify]);

  const switchNav = (nav: NavTab) => {
    setCurrentNav(nav);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const { filteredPrompts, filteredThumbs } = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const showPrompts = currentFilter !== 'thumbnails';
    const showThumbs =
      currentNav !== 'saved' &&
      (currentFilter === 'all' || currentFilter === 'thumbnails');

    const prompts = showPrompts
      ? state.prompts.filter((p) => {
          if (
            currentNav === 'saved' &&
            !savedIds.includes(p.id) &&
            !unlockedIds.includes(p.id)
          ) {
            return false;
          }
          if (currentFilter === 'free' && p.type !== 'free') return false;
          if (currentFilter === 'vip' && p.type !== 'vip') return false;
          if (
            ['Portraits', 'Street', 'Traditional'].includes(currentFilter) &&
            p.category !== currentFilter
          ) {
            return false;
          }
          if (
            q &&
            !(
              p.title.toLowerCase().includes(q) ||
              p.category.toLowerCase().includes(q) ||
              p.prompt.toLowerCase().includes(q)
            )
          ) {
            return false;
          }
          return true;
        })
      : [];

    const thumbs = showThumbs
      ? state.thumbnails.filter((t) => {
          if (
            q &&
            !(
              t.title.toLowerCase().includes(q) ||
              t.subtitle.toLowerCase().includes(q)
            )
          ) {
            return false;
          }
          return true;
        })
      : [];

    return { filteredPrompts: prompts, filteredThumbs: thumbs };
  }, [
    state.prompts,
    state.thumbnails,
    currentNav,
    currentFilter,
    searchQuery,
    savedIds,
    unlockedIds,
  ]);

  const totalCount = filteredPrompts.length + filteredThumbs.length;

  return (
    <div className="min-h-screen pb-24 md:pb-12">
      {/* Top Bar Contract: Brand wordmark — 4 single-line nav links — 1 primary action */}
      <header className="sticky top-0 z-30 border-b border-[#1d2a42] bg-[#080d17]/90 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-8 px-4 sm:px-6">
          <button
            type="button"
            onClick={() => switchNav('home')}
            className="flex shrink-0 items-center gap-2.5 text-left whitespace-nowrap"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-tr from-cyan-400 to-indigo-500 text-[#061826]">
              <Aperture className="h-4 w-4" />
            </span>
            <span className="text-lg font-extrabold tracking-tight text-white whitespace-nowrap">
              {state.settings.siteName}
            </span>
          </button>

          <nav
            aria-label="Primary Navigation"
            className="hidden items-center gap-6 md:flex"
          >
            {(
              [
                { id: 'home', label: 'Home' },
                { id: 'explore', label: 'Explore' },
                { id: 'saved', label: 'Saved' },
                { id: 'admin', label: 'Admin Dashboard' },
              ] as const
            ).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => switchNav(item.id)}
                className={`min-h-[40px] text-sm font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  currentNav === item.id
                    ? 'text-cyan-300 underline decoration-cyan-400 decoration-2 underline-offset-8'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {item.label}
              </button>
            ))}
          </nav>

          <button
            type="button"
            onClick={() => switchNav('admin')}
            className={`inline-flex min-h-[40px] shrink-0 items-center gap-2 rounded-xl border px-3.5 text-xs font-bold transition-colors whitespace-nowrap ${
              session
                ? 'border-amber-400/55 bg-amber-400/10 text-amber-200'
                : 'border-[#273652] bg-[#11192b] text-slate-200 hover:border-slate-500'
            }`}
          >
            {session ? (
              <Crown className="h-3.5 w-3.5 text-amber-300" />
            ) : (
              <User className="h-3.5 w-3.5 text-slate-300" />
            )}
            <span>
              {session
                ? session.role === 'owner'
                  ? 'Owner'
                  : session.name
                : 'Admin'}
            </span>
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 pt-5 sm:px-6 sm:pt-7">
        {currentNav === 'admin' ? (
          <AdminDashboard
            state={state}
            session={session}
            onLogin={setSession}
            onLogout={() => {
              setSession(null);
              notify('লগআউট হয়েছে');
            }}
            onUpdateState={updateState}
            onResetDefault={handleResetDefault}
            onCopyText={copyText}
            onNotify={notify}
          />
        ) : (
          <div className="space-y-6">
            {/* Search & Filter Controls */}
            <section className="space-y-4">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <p className="text-xs font-semibold text-cyan-300">
                    Real Human Photo Prompts · Gemini & ChatGPT
                  </p>
                  <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
                    {currentNav === 'saved'
                      ? 'Saved & Unlocked Prompts'
                      : currentNav === 'explore'
                        ? 'Explore Prompts & Thumbnails'
                        : 'Copy Real AI Photo Prompts'}
                  </h1>
                </div>
                <span className="font-mono-num text-xs font-semibold text-slate-400">
                  {totalCount} items available
                </span>
              </div>

              <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                <div className="relative w-full lg:max-w-sm">
                  <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search real photo prompts, portraits..."
                    className="min-h-[44px] w-full rounded-xl border border-[#22304a] bg-[#101829] pl-10 pr-4 text-sm text-white placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none"
                  />
                </div>

                <div
                  role="tablist"
                  aria-label="Prompt category filters"
                  className="flex gap-2 overflow-x-auto pb-1 no-scrollbar"
                >
                  {FILTER_OPTIONS.map((opt) => {
                    const active = currentFilter === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        onClick={() => setCurrentFilter(opt.id)}
                        className={`min-h-[40px] shrink-0 rounded-xl border px-3.5 text-xs font-bold transition-colors whitespace-nowrap ${
                          active
                            ? 'border-cyan-400/70 bg-cyan-400/15 text-cyan-200'
                            : 'border-[#22304a] bg-[#101829] text-slate-300 hover:border-[#364b70] hover:text-white'
                        }`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            </section>

            {/* Empty State */}
            {totalCount === 0 && (
              <div className="rounded-2xl border border-dashed border-[#273652] bg-[#101829] px-6 py-12 text-center text-sm text-slate-400">
                {currentNav === 'saved'
                  ? 'এখনো কোনো প্রম্পট সেভ বা আনলক করা হয়নি।'
                  : 'কিছু খুঁজে পাওয়া যায়নি।'}
              </div>
            )}

            {/* Prompts Grid */}
            {filteredPrompts.length > 0 && (
              <section className="space-y-3">
                <div className="flex items-center justify-between">
                  <h2 className="text-base font-extrabold text-white">
                    Real Human Photo Prompts
                  </h2>
                  <span className="font-mono-num text-xs text-slate-400">
                    {filteredPrompts.length} prompts
                  </span>
                </div>
                <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
                  {filteredPrompts.map((prompt) => {
                    const isUnlocked =
                      prompt.type === 'free' || unlockedIds.includes(prompt.id);
                    return (
                      <PromptCard
                        key={prompt.id}
                        prompt={prompt}
                        isSaved={savedIds.includes(prompt.id)}
                        isUnlocked={isUnlocked}
                        onToggleSave={handleToggleSave}
                        onCopyPrompt={handleCopyPrompt}
                        onUnlockClick={(p) => setActiveVipPrompt(p)}
                      />
                    );
                  })}
                </div>
              </section>
            )}

            {/* Thumbnails Grid */}
            {filteredThumbs.length > 0 && (
              <section className="space-y-3 pt-2">
                <div className="flex items-center justify-between">
                  <h2 className="text-base font-extrabold text-white">
                    Custom YouTube Thumbnails
                  </h2>
                  <span className="font-mono-num text-xs text-slate-400">
                    {filteredThumbs.length} packages
                  </span>
                </div>
                <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
                  {filteredThumbs.map((item: ThumbnailPackage) => (
                    <ThumbnailCard
                      key={item.id}
                      item={item}
                      onOrder={(pkg) => setOrderPackageId(pkg.id)}
                    />
                  ))}
                </div>
              </section>
            )}
          </div>
        )}
      </main>

      {/* Mobile Bottom Navigation Bar (<= 15% sticky height cap) */}
      <nav
        aria-label="Mobile Navigation"
        className="fixed inset-x-0 bottom-0 z-40 grid h-16 grid-cols-4 border-t border-[#1f2c44] bg-[#0a0f1b]/95 backdrop-blur-md md:hidden"
      >
        {(
          [
            { id: 'home', label: 'Home', Icon: Home },
            { id: 'explore', label: 'Explore', Icon: Compass },
            { id: 'saved', label: 'Saved', Icon: Bookmark },
            { id: 'admin', label: 'Admin', Icon: Settings },
          ] as const
        ).map(({ id, label, Icon }) => {
          const active = currentNav === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => switchNav(id)}
              className={`flex flex-col items-center justify-center gap-1 text-[10.5px] font-semibold transition-colors ${
                active ? 'text-cyan-300' : 'text-slate-400'
              }`}
            >
              <Icon className="h-5 w-5" />
              <span>{label}</span>
            </button>
          );
        })}
      </nav>

      {/* Modals */}
      <VipUnlockModal
        prompt={activeVipPrompt}
        settings={state.settings}
        onClose={() => setActiveVipPrompt(null)}
        onCopyText={copyText}
        onUnlockSuccess={handleUnlockSuccess}
        onNotify={notify}
      />

      <ThumbnailOrderModal
        packages={state.thumbnails}
        initialPackageId={orderPackageId}
        settings={state.settings}
        onClose={() => setOrderPackageId(null)}
        onCopyText={copyText}
      />

      {/* Toast Notification */}
      {toastMsg && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-20 left-1/2 z-50 -translate-x-1/2 rounded-full border border-cyan-400/70 bg-[#0d1526] px-4 py-2 text-xs font-bold text-white shadow-xl md:bottom-6 whitespace-nowrap"
        >
          {toastMsg}
        </div>
      )}
    </div>
  );
}
