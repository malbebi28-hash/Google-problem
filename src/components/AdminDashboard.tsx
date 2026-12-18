import { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Copy,
  Crown,
  Download,
  Lock,
  LogOut,
  Plus,
  RotateCcw,
  Settings,
  Shield,
  Trash2,
  Upload,
  UserPlus,
} from 'lucide-react';
import {
  AdminTab,
  AppSettings,
  AppState,
  EditorPermissions,
  EditorUser,
  PromptItem,
  Session,
  ThumbnailPackage,
} from '../types';
import { INITIAL_DATA, compressImage } from '../data/initialData';

interface AdminDashboardProps {
  state: AppState;
  session: Session | null;
  onLogin: (session: Session) => void;
  onLogout: () => void;
  onUpdateState: (updater: (prev: AppState) => AppState) => void;
  onResetDefault: () => void;
  onCopyText: (text: string, msg: string) => void;
  onNotify: (msg: string) => void;
}

const CATEGORIES = ['Portraits', 'Street', 'Traditional'];

export function AdminDashboard({
  state,
  session,
  onLogin,
  onLogout,
  onUpdateState,
  onResetDefault,
  onCopyText,
  onNotify,
}: AdminDashboardProps) {
  const [pinInput, setPinInput] = useState('');
  const [activeTab, setActiveTab] = useState<AdminTab>('prompts');
  const [confirmReset, setConfirmReset] = useState(false);

  // Prompt form state
  const [editingPromptId, setEditingPromptId] = useState<string | null>(null);
  const [pTitle, setPTitle] = useState('');
  const [pCat, setPCat] = useState('Portraits');
  const [pType, setPType] = useState<'free' | 'vip'>('free');
  const [pPrice, setPPrice] = useState('1');
  const [pUnlockCode, setPUnlockCode] = useState('');
  const [pImgFileData, setPImgFileData] = useState('');
  const [pImgUrl, setPImgUrl] = useState('');
  const [pText, setPText] = useState('');

  // Thumbnail form state
  const [editingThumbId, setEditingThumbId] = useState<string | null>(null);
  const [tTitle, setTTitle] = useState('');
  const [tSub, setTSub] = useState('');
  const [tPrice, setTPrice] = useState('10');
  const [tBadge, setTBadge] = useState('CUSTOM');
  const [tImgFileData, setTImgFileData] = useState('');

  // Permissions form state
  const [uName, setUName] = useState('');
  const [uPin, setUPin] = useState('');
  const [permPrompts, setPermPrompts] = useState(true);
  const [permThumbs, setPermThumbs] = useState(false);
  const [permPrices, setPermPrices] = useState(false);
  const [permDelete, setPermDelete] = useState(false);

  // Settings form state
  const [sSite, setSSite] = useState(state.settings.siteName);
  const [sUpi, setSUpi] = useState(state.settings.upiId);
  const [sWa, setSWa] = useState(state.settings.whatsapp);
  const [sPin, setSPin] = useState(state.settings.ownerPin);
  const [sVip, setSVip] = useState(state.settings.globalVipCode);

  useEffect(() => {
    setSSite(state.settings.siteName);
    setSUpi(state.settings.upiId);
    setSWa(state.settings.whatsapp);
    setSPin(state.settings.ownerPin);
    setSVip(state.settings.globalVipCode);
  }, [state.settings]);

  const isOwner = session?.role === 'owner';

  const hasPerm = (perm: keyof EditorPermissions): boolean => {
    if (!session) return false;
    if (session.role === 'owner') return true;
    return Boolean(session.perms[perm]);
  };

  const availableTabs: { id: AdminTab; label: string }[] = [
    ...(hasPerm('prompts') ? [{ id: 'prompts' as const, label: 'Prompts & Photos' }] : []),
    ...(hasPerm('thumbnails') || hasPerm('prices')
      ? [{ id: 'thumbs' as const, label: 'Thumbnails & Prices' }]
      : []),
    ...(isOwner ? [{ id: 'perms' as const, label: 'Permissions' }] : []),
    ...(isOwner ? [{ id: 'settings' as const, label: 'Settings & Export' }] : []),
  ];

  useEffect(() => {
    if (availableTabs.length > 0 && !availableTabs.some((t) => t.id === activeTab)) {
      setActiveTab(availableTabs[0].id);
    }
  }, [session, activeTab]);

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const entered = pinInput.trim();
    if (entered === state.settings.ownerPin) {
      setPinInput('');
      onLogin({
        role: 'owner',
        name: 'Owner (Admin)',
        perms: { prompts: true, thumbnails: true, prices: true, delete: true },
      });
      setActiveTab('prompts');
      onNotify('Owner হিসেবে লগইন সফল!');
      return;
    }
    const foundUser = state.users.find((u) => u.pin === entered && u.active);
    if (foundUser) {
      setPinInput('');
      onLogin({
        role: 'editor',
        name: foundUser.name,
        perms: { ...foundUser.perms },
      });
      onNotify(`${foundUser.name}, লগইন সফল!`);
      return;
    }
    onNotify('ভুল পাসকোড বা পারমিশন বন্ধ!');
  };

  const resetPromptForm = () => {
    setEditingPromptId(null);
    setPTitle('');
    setPCat('Portraits');
    setPType('free');
    setPPrice('1');
    setPUnlockCode('');
    setPImgFileData('');
    setPImgUrl('');
    setPText('');
  };

  const startEditPrompt = (p: PromptItem) => {
    setEditingPromptId(p.id);
    setPTitle(p.title);
    setPCat(p.category);
    setPType(p.type);
    setPPrice(String(p.price || 1));
    setPUnlockCode(p.unlockCode || '');
    setPImgFileData('');
    setPImgUrl(p.image || '');
    setPText(p.prompt);
  };

  const handlePromptFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const data = await compressImage(file);
      setPImgFileData(data);
      onNotify('ফটো লোড হয়েছে!');
    } catch {
      onNotify('ফটো লোড করা যায়নি, অন্য ছবি চেষ্টা করো।');
    }
  };

  const handleSavePrompt = (e: React.FormEvent) => {
    e.preventDefault();
    if (!hasPerm('prompts')) return;
    const title = pTitle.trim();
    const promptText = pText.trim();
    if (!title || !promptText) {
      onNotify('টাইটেল ও প্রম্পট দুটোই লিখো!');
      return;
    }

    const existing = editingPromptId
      ? state.prompts.find((x) => x.id === editingPromptId)
      : null;
    const imageFinal = pImgFileData || pImgUrl.trim() || existing?.image || '';

    const nextItem: PromptItem = {
      id: existing ? existing.id : `p_${Date.now()}`,
      title,
      category: pCat,
      type: pType,
      price: pType === 'vip' ? Math.max(1, Number(pPrice) || 1) : 0,
      unlockCode: pUnlockCode.trim(),
      placeholderStyle: pType === 'vip' ? 'golden' : 'cafe',
      image: imageFinal,
      prompt: promptText,
    };

    onUpdateState((prev) => ({
      ...prev,
      prompts: existing
        ? prev.prompts.map((x) => (x.id === existing.id ? nextItem : x))
        : [nextItem, ...prev.prompts],
    }));

    onNotify(existing ? 'প্রম্পট আপডেট হয়েছে!' : 'নতুন প্রম্পট অ্যাড হয়েছে!');
    resetPromptForm();
  };

  const handleDeletePrompt = (id: string) => {
    if (!hasPerm('delete')) return;
    onUpdateState((prev) => ({
      ...prev,
      prompts: prev.prompts.filter((x) => x.id !== id),
    }));
    if (editingPromptId === id) resetPromptForm();
    onNotify('ডিলিট হয়েছে');
  };

  const resetThumbForm = () => {
    setEditingThumbId(null);
    setTTitle('');
    setTSub('');
    setTPrice('10');
    setTBadge('CUSTOM');
    setTImgFileData('');
  };

  const startEditThumb = (t: ThumbnailPackage) => {
    setEditingThumbId(t.id);
    setTTitle(t.title);
    setTSub(t.subtitle);
    setTPrice(String(t.price));
    setTBadge(t.badge || 'CUSTOM');
    setTImgFileData('');
  };

  const handleThumbFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const data = await compressImage(file);
      setTImgFileData(data);
      onNotify('থাম্বনেইল লোড হয়েছে!');
    } catch {
      onNotify('ছবি লোড করা যায়নি।');
    }
  };

  const handleSaveThumb = (e: React.FormEvent) => {
    e.preventDefault();
    const canEditInfo = hasPerm('thumbnails');
    const canEditPrice = hasPerm('prices');
    if (!canEditInfo && !canEditPrice) return;

    const existing = editingThumbId
      ? state.thumbnails.find((x) => x.id === editingThumbId)
      : null;

    if (!existing && !canEditInfo) {
      onNotify('নতুন থাম্বনেইল অ্যাড করার পারমিশন নেই।');
      return;
    }

    const titleFinal = canEditInfo ? tTitle.trim() : existing?.title || '';
    if (!titleFinal) {
      onNotify('থাম্বনেইলের টাইটেল দাও!');
      return;
    }

    const nextThumb: ThumbnailPackage = {
      id: existing ? existing.id : `t_${Date.now()}`,
      title: titleFinal,
      subtitle: canEditInfo ? tSub.trim() : existing?.subtitle || '',
      price: canEditPrice
        ? Math.max(1, Number(tPrice) || 10)
        : existing?.price || 10,
      badge: canEditInfo ? tBadge.trim() || 'CUSTOM' : existing?.badge || 'CUSTOM',
      image: canEditInfo
        ? tImgFileData || existing?.image || ''
        : existing?.image || '',
    };

    onUpdateState((prev) => ({
      ...prev,
      thumbnails: existing
        ? prev.thumbnails.map((x) => (x.id === existing.id ? nextThumb : x))
        : [...prev.thumbnails, nextThumb],
    }));

    onNotify(existing ? 'থাম্বনেইল/দাম আপডেট হয়েছে!' : 'নতুন থাম্বনেইল অ্যাড হয়েছে!');
    resetThumbForm();
  };

  const handleDeleteThumb = (id: string) => {
    if (!hasPerm('delete')) return;
    onUpdateState((prev) => ({
      ...prev,
      thumbnails: prev.thumbnails.filter((x) => x.id !== id),
    }));
    if (editingThumbId === id) resetThumbForm();
    onNotify('থাম্বনেইল ডিলিট হয়েছে');
  };

  const handleAddUser = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isOwner) return;
    const name = uName.trim();
    const pin = uPin.trim();
    if (!name || !pin) {
      onNotify('নাম ও পাসকোড দুটোই দাও!');
      return;
    }
    if (pin === state.settings.ownerPin || state.users.some((x) => x.pin === pin)) {
      onNotify('এই পাসকোডটি ইতিমধ্যে ব্যবহৃত! অন্য PIN দাও।');
      return;
    }

    const newUser: EditorUser = {
      id: `u_${Date.now()}`,
      name,
      pin,
      active: true,
      perms: {
        prompts: permPrompts,
        thumbnails: permThumbs,
        prices: permPrices,
        delete: permDelete,
      },
    };

    onUpdateState((prev) => ({
      ...prev,
      users: [...prev.users, newUser],
    }));
    setUName('');
    setUPin('');
    onNotify(`${name}-কে পারমিশন দেওয়া হয়েছে!`);
  };

  const handleToggleUser = (id: string) => {
    if (!isOwner) return;
    onUpdateState((prev) => ({
      ...prev,
      users: prev.users.map((u) => (u.id === id ? { ...u, active: !u.active } : u)),
    }));
    onNotify('পারমিশন স্ট্যাটাস আপডেট হয়েছে');
  };

  const handleDeleteUser = (id: string) => {
    if (!isOwner) return;
    onUpdateState((prev) => ({
      ...prev,
      users: prev.users.filter((u) => u.id !== id),
    }));
    onNotify('পারমিশন সরানো হয়েছে');
  };

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isOwner) return;
    const newPin = sPin.trim();
    if (newPin.length < 4) {
      onNotify('PIN কমপক্ষে ৪ অক্ষরের দাও!');
      return;
    }
    const nextSettings: AppSettings = {
      siteName: sSite.trim() || INITIAL_DATA.settings.siteName,
      upiId: sUpi.trim() || INITIAL_DATA.settings.upiId,
      whatsapp: sWa.replace(/\D/g, '') || INITIAL_DATA.settings.whatsapp,
      ownerPin: newPin,
      globalVipCode: sVip.trim() || INITIAL_DATA.settings.globalVipCode,
    };
    onUpdateState((prev) => ({ ...prev, settings: nextSettings }));
    onNotify('সেটিংস সেভ হয়েছে!');
  };

  const handleDownloadBackup = () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'realprompt-backup.json';
    a.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const handleCopyInitialData = () => {
    const safeJson = JSON.stringify(state, null, 2);
    onCopyText(`export const INITIAL_DATA = ${safeJson};`, 'INITIAL_DATA কপি হয়েছে!');
  };

  if (!session) {
    return (
      <div className="mx-auto max-w-md">
        <div className="rounded-2xl border border-[#22304a] bg-[#11192b] p-5 sm:p-6">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-amber-400/30 bg-amber-400/10 text-amber-300">
              <Lock className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-extrabold text-white">
                Admin & Permitted Login
              </h2>
              <p className="text-xs text-slate-400">Owner বা অনুমোদিত এডিটর</p>
            </div>
          </div>

          <p className="mt-4 rounded-xl border border-amber-500/25 bg-amber-500/10 px-3.5 py-2.5 text-xs leading-relaxed text-amber-200">
            শুধুমাত্র Owner এবং Owner-এর পারমিশন পাওয়া ব্যক্তিরাই এখানে প্রম্পট, আসল ফটো, থাম্বনেইল বা দাম অ্যাড/এডিট করতে পারবে।
          </p>

          <form onSubmit={handleLoginSubmit} className="mt-4 space-y-3">
            <div>
              <label htmlFor="admin-pin-input" className="mb-1.5 block text-xs font-semibold text-slate-300">
                Passcode / PIN দাও
              </label>
              <input
                id="admin-pin-input"
                type="password"
                value={pinInput}
                onChange={(e) => setPinInput(e.target.value)}
                placeholder="Admin PIN লিখো..."
                className="w-full rounded-xl border border-[#2b3a56] bg-[#0b1220] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none"
              />
            </div>

            <button
              type="submit"
              className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-cyan-400 px-4 text-xs font-extrabold text-[#06202b] hover:bg-cyan-300"
            >
              Login to Dashboard
            </button>
          </form>

          <p className="mt-4 text-xs leading-relaxed text-slate-400">
            ডিফল্ট Owner PIN:{' '}
            <strong className="font-mono-num text-white">123456</strong> (লগইন করার পর Settings ট্যাব থেকে অবশ্যই বদলে নিও)।
          </p>
        </div>
      </div>
    );
  }

  const promptPreviewImg =
    pImgFileData ||
    pImgUrl.trim() ||
    (editingPromptId
      ? state.prompts.find((x) => x.id === editingPromptId)?.image || ''
      : '');

  const thumbPreviewImg =
    tImgFileData ||
    (editingThumbId
      ? state.thumbnails.find((x) => x.id === editingThumbId)?.image || ''
      : '');

  return (
    <div className="space-y-5">
      {/* Session Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#22304a] bg-[#11192b] px-4 py-3.5">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-amber-400/40 bg-amber-400/10 text-amber-300">
            {isOwner ? <Crown className="h-5 w-5" /> : <Shield className="h-5 w-5 text-cyan-300" />}
          </div>
          <div>
            <div className="text-sm font-extrabold text-white">{session.name}</div>
            <div className="text-xs font-medium text-cyan-300">
              {isOwner ? 'Full Owner Access' : 'Permitted Editor'}
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={onLogout}
          className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-rose-500/35 bg-rose-500/15 px-3.5 text-xs font-bold text-rose-200 hover:bg-rose-500/25 whitespace-nowrap"
        >
          <LogOut className="h-3.5 w-3.5" />
          Logout
        </button>
      </div>

      {/* Admin Tabs */}
      <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
        {availableTabs.map((tab) => {
          const active = tab.id === activeTab;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                setActiveTab(tab.id);
                setConfirmReset(false);
              }}
              className={`min-h-[44px] shrink-0 rounded-xl border px-4 text-xs font-bold transition-colors whitespace-nowrap ${
                active
                  ? 'border-cyan-400/60 bg-cyan-400/15 text-cyan-300'
                  : 'border-[#22304a] bg-[#0e1627] text-slate-400 hover:border-[#34486b] hover:text-slate-200'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {availableTabs.length === 0 && (
        <div className="rounded-2xl border border-amber-500/30 bg-amber-500/10 p-4 text-xs text-amber-200">
          তোমার অ্যাকাউন্টে বর্তমানে কোনো এডিট পারমিশন দেওয়া নেই।
        </div>
      )}

      {/* TAB 1: PROMPTS & PHOTOS */}
      {activeTab === 'prompts' && hasPerm('prompts') && (
        <div className="grid gap-5 lg:grid-cols-12">
          <form
            onSubmit={handleSavePrompt}
            className="space-y-3.5 rounded-2xl border border-[#22304a] bg-[#11192b] p-5 lg:col-span-5"
          >
            <h3 className="text-sm font-extrabold text-white">
              {editingPromptId ? 'Edit Prompt' : 'নতুন Real Photo Prompt অ্যাড করো'}
            </h3>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-300">
                টাইটেল (Title)
              </label>
              <input
                type="text"
                value={pTitle}
                onChange={(e) => setPTitle(e.target.value)}
                placeholder="যেমন: Village Sunset Portrait"
                className="w-full rounded-xl border border-[#2b3a56] bg-[#0b1220] px-3 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-300">
                  ক্যাটাগরি
                </label>
                <select
                  value={pCat}
                  onChange={(e) => setPCat(e.target.value)}
                  className="w-full rounded-xl border border-[#2b3a56] bg-[#0b1220] px-3 py-2.5 text-sm text-white focus:border-cyan-400 focus:outline-none"
                >
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-300">
                  টাইপ
                </label>
                <select
                  value={pType}
                  onChange={(e) => setPType(e.target.value as 'free' | 'vip')}
                  className="w-full rounded-xl border border-[#2b3a56] bg-[#0b1220] px-3 py-2.5 text-sm text-white focus:border-cyan-400 focus:outline-none"
                >
                  <option value="free">FREE</option>
                  <option value="vip">VIP PAID</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-300">
                  দাম (₹) — VIP হলে
                </label>
                <input
                  type="number"
                  min={0}
                  value={pPrice}
                  onChange={(e) => setPPrice(e.target.value)}
                  disabled={pType !== 'vip'}
                  className="font-mono-num w-full rounded-xl border border-[#2b3a56] bg-[#0b1220] px-3 py-2.5 text-sm text-white disabled:opacity-45 focus:border-cyan-400 focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-300">
                  আনলক কোড (ঐচ্ছিক)
                </label>
                <input
                  type="text"
                  value={pUnlockCode}
                  onChange={(e) => setPUnlockCode(e.target.value)}
                  placeholder="যেমন: VIP9"
                  className="w-full rounded-xl border border-[#2b3a56] bg-[#0b1220] px-3 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-300">
                রিয়েল ফটো আপলোড করো (ফোন গ্যালারি থেকে)
              </label>
              <label className="flex min-h-[44px] cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-[#34486b] bg-[#0b1220] px-3 py-2 text-xs font-semibold text-slate-300 hover:border-cyan-400/60 hover:text-cyan-200">
                <Upload className="h-4 w-4" />
                গ্যালারি থেকে ছবি বাছাই করো
                <input
                  type="file"
                  accept="image/*"
                  onChange={handlePromptFileChange}
                  className="hidden"
                />
              </label>
              {promptPreviewImg && (
                <img
                  src={promptPreviewImg}
                  alt="Preview"
                  referrerPolicy="no-referrer"
                  className="mt-2 h-32 w-full rounded-xl border border-[#253552] object-cover object-top"
                />
              )}
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-300">
                অথবা ফটোর ডিরেক্ট URL (ঐচ্ছিক)
              </label>
              <input
                type="text"
                value={pImgUrl}
                onChange={(e) => setPImgUrl(e.target.value)}
                placeholder="https://..."
                className="w-full rounded-xl border border-[#2b3a56] bg-[#0b1220] px-3 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-300">
                Real AI Prompt (কপি হবে)
              </label>
              <textarea
                rows={4}
                value={pText}
                onChange={(e) => setPText(e.target.value)}
                placeholder="Keep exact face from uploaded photo..."
                className="w-full resize-y rounded-xl border border-[#2b3a56] bg-[#0b1220] px-3 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none"
              />
            </div>

            <div className="flex gap-2 pt-1">
              <button
                type="submit"
                className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-xl bg-cyan-400 px-4 text-xs font-extrabold text-[#06202b] hover:bg-cyan-300"
              >
                <Plus className="h-4 w-4" />
                {editingPromptId ? 'Update Prompt' : 'Add Prompt'}
              </button>
              {editingPromptId && (
                <button
                  type="button"
                  onClick={resetPromptForm}
                  className="inline-flex min-h-[44px] items-center justify-center rounded-xl border border-[#2f405f] bg-[#17233b] px-4 text-xs font-bold text-slate-200 hover:bg-[#1e2d4a]"
                >
                  Cancel
                </button>
              )}
            </div>
          </form>

          <div className="rounded-2xl border border-[#22304a] bg-[#11192b] p-5 lg:col-span-7">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-sm font-extrabold text-white">
                সব প্রম্পট (<span className="font-mono-num">{state.prompts.length}</span>)
              </h3>
            </div>

            <div className="space-y-2.5">
              {state.prompts.map((p) => (
                <div
                  key={p.id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-[#24324c] bg-[#0d1526] p-3"
                >
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-sm font-bold text-white">{p.title}</div>
                    <div className="mt-0.5 text-xs text-slate-400">
                      {p.category} ·{' '}
                      <span className={p.type === 'free' ? 'text-emerald-400' : 'text-amber-400'}>
                        {p.type === 'free' ? 'FREE' : `VIP ₹${p.price}`}
                      </span>
                    </div>
                  </div>
                  <div className="flex shrink-0 items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => startEditPrompt(p)}
                      className="min-h-[38px] rounded-lg border border-[#304263] bg-[#17233b] px-3 text-xs font-bold text-slate-200 hover:bg-[#1f2e4d]"
                    >
                      Edit
                    </button>
                    {hasPerm('delete') && (
                      <button
                        type="button"
                        onClick={() => handleDeletePrompt(p.id)}
                        aria-label={`Delete ${p.title}`}
                        className="inline-flex min-h-[38px] items-center justify-center rounded-lg border border-rose-500/35 bg-rose-500/15 px-3 text-xs font-bold text-rose-200 hover:bg-rose-500/25"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: THUMBNAILS & PRICES */}
      {activeTab === 'thumbs' && (hasPerm('thumbnails') || hasPerm('prices')) && (
        <div className="grid gap-5 lg:grid-cols-12">
          <form
            onSubmit={handleSaveThumb}
            className="space-y-3.5 rounded-2xl border border-[#22304a] bg-[#11192b] p-5 lg:col-span-5"
          >
            <h3 className="text-sm font-extrabold text-white">
              {editingThumbId ? 'Edit Thumbnail / Price' : 'নতুন থাম্বনেইল প্যাকেজ'}
            </h3>

            {!hasPerm('prices') && (
              <p className="rounded-xl border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-xs text-amber-200">
                তোমার কাছে দাম পরিবর্তনের পারমিশন নেই (শুধু Owner পারবে বা পারমিশন দিলে পারবে)।
              </p>
            )}

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-300">
                থাম্বনেইল টাইটেল
              </label>
              <input
                type="text"
                value={tTitle}
                onChange={(e) => setTTitle(e.target.value)}
                disabled={!hasPerm('thumbnails')}
                placeholder="যেমন: Free Fire Montage Thumbnail"
                className="w-full rounded-xl border border-[#2b3a56] bg-[#0b1220] px-3 py-2.5 text-sm text-white disabled:opacity-45 focus:border-cyan-400 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-300">
                ছোট বিবরণ
              </label>
              <input
                type="text"
                value={tSub}
                onChange={(e) => setTSub(e.target.value)}
                disabled={!hasPerm('thumbnails')}
                placeholder="Custom 4K CTR-Boosted Thumbnail"
                className="w-full rounded-xl border border-[#2b3a56] bg-[#0b1220] px-3 py-2.5 text-sm text-white disabled:opacity-45 focus:border-cyan-400 focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-300">
                  দাম (₹)
                </label>
                <input
                  type="number"
                  min={1}
                  value={tPrice}
                  onChange={(e) => setTPrice(e.target.value)}
                  disabled={!hasPerm('prices')}
                  className="font-mono-num w-full rounded-xl border border-[#2b3a56] bg-[#0b1220] px-3 py-2.5 text-sm text-white disabled:opacity-45 focus:border-cyan-400 focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-300">
                  লেবেল
                </label>
                <input
                  type="text"
                  value={tBadge}
                  onChange={(e) => setTBadge(e.target.value)}
                  disabled={!hasPerm('thumbnails')}
                  className="w-full rounded-xl border border-[#2b3a56] bg-[#0b1220] px-3 py-2.5 text-sm text-white disabled:opacity-45 focus:border-cyan-400 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-300">
                থাম্বনেইল স্যাম্পল আপলোড (ফোন গ্যালারি)
              </label>
              <label
                className={`flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-dashed border-[#34486b] bg-[#0b1220] px-3 py-2 text-xs font-semibold text-slate-300 ${
                  hasPerm('thumbnails')
                    ? 'cursor-pointer hover:border-cyan-400/60 hover:text-cyan-200'
                    : 'cursor-not-allowed opacity-45'
                }`}
              >
                <Upload className="h-4 w-4" />
                থাম্বনেইল স্যাম্পল বাছাই করো
                <input
                  type="file"
                  accept="image/*"
                  disabled={!hasPerm('thumbnails')}
                  onChange={handleThumbFileChange}
                  className="hidden"
                />
              </label>
              {thumbPreviewImg && (
                <img
                  src={thumbPreviewImg}
                  alt="Thumbnail preview"
                  referrerPolicy="no-referrer"
                  className="mt-2 h-32 w-full rounded-xl border border-[#253552] object-cover"
                />
              )}
            </div>

            <div className="flex gap-2 pt-1">
              <button
                type="submit"
                className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-xl bg-cyan-400 px-4 text-xs font-extrabold text-[#06202b] hover:bg-cyan-300"
              >
                {editingThumbId ? 'Save Changes' : '+ Add Thumbnail'}
              </button>
              {editingThumbId && (
                <button
                  type="button"
                  onClick={resetThumbForm}
                  className="inline-flex min-h-[44px] items-center justify-center rounded-xl border border-[#2f405f] bg-[#17233b] px-4 text-xs font-bold text-slate-200 hover:bg-[#1e2d4a]"
                >
                  Cancel
                </button>
              )}
            </div>
          </form>

          <div className="rounded-2xl border border-[#22304a] bg-[#11192b] p-5 lg:col-span-7">
            <h3 className="mb-3 text-sm font-extrabold text-white">
              থাম্বনেইল প্যাকেজ তালিকা (<span className="font-mono-num">{state.thumbnails.length}</span>)
            </h3>

            <div className="space-y-2.5">
              {state.thumbnails.map((t) => (
                <div
                  key={t.id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-[#24324c] bg-[#0d1526] p-3"
                >
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-sm font-bold text-white">{t.title}</div>
                    <div className="mt-0.5 text-xs text-slate-400">
                      দাম: <span className="font-mono-num text-cyan-300">₹{t.price}</span> · {t.badge || 'CUSTOM'}
                    </div>
                  </div>
                  <div className="flex shrink-0 items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => startEditThumb(t)}
                      className="min-h-[38px] rounded-lg border border-[#304263] bg-[#17233b] px-3 text-xs font-bold text-slate-200 hover:bg-[#1f2e4d]"
                    >
                      Edit
                    </button>
                    {hasPerm('delete') && (
                      <button
                        type="button"
                        onClick={() => handleDeleteThumb(t.id)}
                        aria-label={`Delete ${t.title}`}
                        className="inline-flex min-h-[38px] items-center justify-center rounded-lg border border-rose-500/35 bg-rose-500/15 px-3 text-xs font-bold text-rose-200 hover:bg-rose-500/25"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: PERMISSIONS MANAGER */}
      {activeTab === 'perms' && isOwner && (
        <div className="grid gap-5 lg:grid-cols-12">
          <form
            onSubmit={handleAddUser}
            className="space-y-3.5 rounded-2xl border border-[#22304a] bg-[#11192b] p-5 lg:col-span-5"
          >
            <h3 className="flex items-center gap-2 text-sm font-extrabold text-white">
              <UserPlus className="h-4 w-4 text-cyan-300" />
              পারমিশন ম্যানেজার (Owner Only)
            </h3>

            <p className="rounded-xl border border-cyan-500/25 bg-cyan-500/10 px-3 py-2.5 text-xs leading-relaxed text-cyan-200">
              এখান থেকে তুমি যাকে পারমিশন দেবে, শুধু সেই নিজের পাসকোড দিয়ে লগইন করে সিলেক্ট করা কাজগুলো করতে পারবে। যেকোনো সময় Block বা Remove করতে পারবে।
            </p>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-300">
                  ব্যক্তির নাম
                </label>
                <input
                  type="text"
                  value={uName}
                  onChange={(e) => setUName(e.target.value)}
                  placeholder="যেমন: Sujit"
                  className="w-full rounded-xl border border-[#2b3a56] bg-[#0b1220] px-3 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-300">
                  তার পাসকোড (PIN)
                </label>
                <input
                  type="text"
                  value={uPin}
                  onChange={(e) => setUPin(e.target.value)}
                  placeholder="যেমন: 7788"
                  className="font-mono-num w-full rounded-xl border border-[#2b3a56] bg-[#0b1220] px-3 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 pt-1">
              {[
                { label: 'প্রম্পট ও ফটো অ্যাড', checked: permPrompts, onChange: setPermPrompts },
                { label: 'থাম্বনেইল অ্যাড', checked: permThumbs, onChange: setPermThumbs },
                { label: 'দাম এডিট', checked: permPrices, onChange: setPermPrices },
                { label: 'ডিলিট পারমিশন', checked: permDelete, onChange: setPermDelete },
              ].map((perm) => (
                <label
                  key={perm.label}
                  className="flex min-h-[42px] cursor-pointer items-center gap-2 rounded-xl border border-[#26344d] bg-[#0b1220] px-3 text-xs text-slate-200"
                >
                  <input
                    type="checkbox"
                    checked={perm.checked}
                    onChange={(e) => perm.onChange(e.target.checked)}
                    className="h-4 w-4 accent-cyan-400"
                  />
                  <span>{perm.label}</span>
                </label>
              ))}
            </div>

            <button
              type="submit"
              className="inline-flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded-xl bg-cyan-400 px-4 text-xs font-extrabold text-[#06202b] hover:bg-cyan-300"
            >
              + পারমিশন দাও
            </button>
          </form>

          <div className="rounded-2xl border border-[#22304a] bg-[#11192b] p-5 lg:col-span-7">
            <h3 className="mb-3 text-sm font-extrabold text-white">
              পারমিশন পাওয়া ব্যক্তিরা (<span className="font-mono-num">{state.users.length}</span>)
            </h3>

            {state.users.length === 0 ? (
              <p className="text-xs text-slate-400">
                এখনো কাউকে পারমিশন দেওয়া হয়নি। শুধু তুমিই এডিট করতে পারবে।
              </p>
            ) : (
              <div className="space-y-2.5">
                {state.users.map((u) => {
                  const permList = [
                    u.perms.prompts ? 'Prompts' : '',
                    u.perms.thumbnails ? 'Thumbs' : '',
                    u.perms.prices ? 'Prices' : '',
                    u.perms.delete ? 'Delete' : '',
                  ]
                    .filter(Boolean)
                    .join(', ');
                  return (
                    <div
                      key={u.id}
                      className="flex items-center justify-between gap-3 rounded-xl border border-[#24324c] bg-[#0d1526] p-3"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2 text-sm font-bold text-white">
                          <span className="truncate">{u.name}</span>
                          <span
                            className={`text-xs font-semibold ${
                              u.active ? 'text-emerald-400' : 'text-rose-400'
                            }`}
                          >
                            {u.active ? 'Active' : 'Blocked'}
                          </span>
                          <span className="font-mono-num text-xs text-slate-400">
                            (PIN: {u.pin})
                          </span>
                        </div>
                        <div className="mt-0.5 text-xs text-slate-400">
                          {permList || 'No permissions'}
                        </div>
                      </div>
                      <div className="flex shrink-0 items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleToggleUser(u.id)}
                          className={`min-h-[38px] rounded-lg border px-3 text-xs font-bold ${
                            u.active
                              ? 'border-[#304263] bg-[#17233b] text-slate-200 hover:bg-[#1f2e4d]'
                              : 'border-emerald-500/35 bg-emerald-500/15 text-emerald-300 hover:bg-emerald-500/25'
                          }`}
                        >
                          {u.active ? 'Block' : 'Allow'}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteUser(u.id)}
                          aria-label={`Remove ${u.name}`}
                          className="inline-flex min-h-[38px] items-center justify-center rounded-lg border border-rose-500/35 bg-rose-500/15 px-3 text-xs font-bold text-rose-200 hover:bg-rose-500/25"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 4: SETTINGS & EXPORT */}
      {activeTab === 'settings' && isOwner && (
        <div className="grid gap-5 lg:grid-cols-12">
          <form
            onSubmit={handleSaveSettings}
            className="space-y-3.5 rounded-2xl border border-[#22304a] bg-[#11192b] p-5 lg:col-span-6"
          >
            <h3 className="flex items-center gap-2 text-sm font-extrabold text-white">
              <Settings className="h-4 w-4 text-cyan-300" />
              ওয়েবসাইট সেটিংস (Owner Only)
            </h3>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-300">
                ওয়েবসাইটের নাম
              </label>
              <input
                type="text"
                value={sSite}
                onChange={(e) => setSSite(e.target.value)}
                className="w-full rounded-xl border border-[#2b3a56] bg-[#0b1220] px-3 py-2.5 text-sm text-white focus:border-cyan-400 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-300">
                UPI ID (PhonePe / GPay / Paytm)
              </label>
              <input
                type="text"
                value={sUpi}
                onChange={(e) => setSUpi(e.target.value)}
                className="font-mono-num w-full rounded-xl border border-[#2b3a56] bg-[#0b1220] px-3 py-2.5 text-sm text-white focus:border-cyan-400 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-300">
                WhatsApp নম্বর (91 সহ)
              </label>
              <input
                type="text"
                value={sWa}
                onChange={(e) => setSWa(e.target.value)}
                className="font-mono-num w-full rounded-xl border border-[#2b3a56] bg-[#0b1220] px-3 py-2.5 text-sm text-white focus:border-cyan-400 focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-300">
                  Owner Master PIN
                </label>
                <input
                  type="text"
                  value={sPin}
                  onChange={(e) => setSPin(e.target.value)}
                  className="font-mono-num w-full rounded-xl border border-[#2b3a56] bg-[#0b1220] px-3 py-2.5 text-sm text-white focus:border-cyan-400 focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-300">
                  Global VIP Unlock Code
                </label>
                <input
                  type="text"
                  value={sVip}
                  onChange={(e) => setSVip(e.target.value)}
                  className="font-mono-num w-full rounded-xl border border-[#2b3a56] bg-[#0b1220] px-3 py-2.5 text-sm text-white focus:border-cyan-400 focus:outline-none"
                />
              </div>
            </div>

            <button
              type="submit"
              className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-cyan-400 px-4 text-xs font-extrabold text-[#06202b] hover:bg-cyan-300"
            >
              <CheckCircle2 className="h-4 w-4" />
              Save Settings
            </button>
          </form>

          <div className="space-y-4 rounded-2xl border border-[#22304a] bg-[#11192b] p-5 lg:col-span-6">
            <h3 className="text-sm font-extrabold text-white">
              লাইভ আপডেট ও ব্যাকআপ
            </h3>
            <p className="rounded-xl border border-amber-500/25 bg-amber-500/10 px-3.5 py-2.5 text-xs leading-relaxed text-amber-200">
              এই চেঞ্জগুলো তোমার ব্রাউজারে সেভ থাকে। স্থায়ীভাবে সবার জন্য পাবলিশ করতে চাইলে নিচের বাটন দিয়ে <strong>INITIAL_DATA</strong> কপি করে <code className="font-mono-num text-white">src/data/initialData.ts</code> ফাইলে পেস্ট করো বা JSON ব্যাকআপ ডাউনলোড করো।
            </p>

            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              <button
                type="button"
                onClick={handleCopyInitialData}
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-400 to-indigo-500 px-4 text-xs font-extrabold text-slate-950 hover:brightness-105"
              >
                <Copy className="h-4 w-4" />
                Copy INITIAL_DATA
              </button>
              <button
                type="button"
                onClick={handleDownloadBackup}
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-[#304263] bg-[#17233b] px-4 text-xs font-bold text-slate-100 hover:bg-[#1f2e4d]"
              >
                <Download className="h-4 w-4" />
                Download Backup
              </button>
            </div>

            <div className="border-t border-[#22304a] pt-4">
              {!confirmReset ? (
                <button
                  type="button"
                  onClick={() => setConfirmReset(true)}
                  className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-rose-500/35 bg-rose-500/15 px-4 text-xs font-bold text-rose-200 hover:bg-rose-500/25"
                >
                  <RotateCcw className="h-4 w-4" />
                  Reset to Default
                </button>
              ) : (
                <div className="space-y-2 rounded-xl border border-rose-500/40 bg-rose-500/10 p-3">
                  <p className="text-xs font-semibold text-rose-200">
                    সব এডিট মুছে ডিফল্ট অবস্থায় ফিরতে চাও?
                  </p>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        onResetDefault();
                        setConfirmReset(false);
                      }}
                      className="min-h-[40px] flex-1 rounded-lg bg-rose-500 px-3 text-xs font-extrabold text-white hover:bg-rose-400"
                    >
                      হ্যাঁ, Reset করো
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmReset(false)}
                      className="min-h-[40px] flex-1 rounded-lg border border-[#304263] bg-[#17233b] px-3 text-xs font-bold text-slate-200"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
