import { useEffect, useState } from 'react';
import { Copy, MessageCircle, Smartphone, X } from 'lucide-react';
import { AppSettings, ThumbnailPackage } from '../types';
import { buildUpiUrl, buildWhatsAppUrl } from '../data/initialData';

interface ThumbnailOrderModalProps {
  packages: ThumbnailPackage[];
  initialPackageId: string | null;
  settings: AppSettings;
  onClose: () => void;
  onCopyText: (text: string, msg: string) => void;
}

export function ThumbnailOrderModal({
  packages,
  initialPackageId,
  settings,
  onClose,
  onCopyText,
}: ThumbnailOrderModalProps) {
  const [selectedId, setSelectedId] = useState<string>('');
  const [channelName, setChannelName] = useState('');
  const [videoTopic, setVideoTopic] = useState('');

  useEffect(() => {
    if (initialPackageId) {
      setSelectedId(initialPackageId);
    } else if (packages[0]) {
      setSelectedId(packages[0].id);
    }
  }, [initialPackageId, packages]);

  useEffect(() => {
    if (!initialPackageId) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [initialPackageId, onClose]);

  if (!initialPackageId) return null;

  const activePkg = packages.find((p) => p.id === selectedId) || packages[0];
  if (!activePkg) return null;

  const upiUrl = buildUpiUrl(
    settings.upiId,
    settings.siteName,
    activePkg.price,
    `Thumbnail: ${activePkg.title}`,
  );

  const orderSummary = `হ্যালো, আমি ${settings.siteName} থেকে কাস্টম থাম্বনেইল অর্ডার করতে চাই!\nপ্যাকেজ: ${activePkg.title}\nদাম: ₹${activePkg.price}\nচ্যানেলের নাম: ${channelName.trim() || 'উল্লেখ নেই'}\nভিডিও/লেখা: ${videoTopic.trim() || 'উল্লেখ নেই'}`;
  const waOrderUrl = buildWhatsAppUrl(settings.whatsapp, orderSummary);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="order-modal-title"
    >
      <div className="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-2xl border border-[#2d3e5e] bg-[#121b2d] p-5 shadow-2xl">
        <div className="flex items-start justify-between gap-3">
          <h3 id="order-modal-title" className="text-base font-extrabold text-white">
            Order Custom Thumbnail
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#2b3b58] bg-[#1b2740] text-slate-300 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Package Selector */}
        <div className="mt-3 grid gap-2">
          {packages.map((pkg) => {
            const isSelected = pkg.id === activePkg.id;
            return (
              <button
                key={pkg.id}
                type="button"
                onClick={() => setSelectedId(pkg.id)}
                className={`flex min-h-[54px] w-full items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 text-left transition-colors ${
                  isSelected
                    ? 'border-cyan-400 bg-cyan-400/10'
                    : 'border-[#26344d] bg-[#0b1220] hover:border-[#394e73]'
                }`}
              >
                <div className="min-w-0">
                  <div className="truncate text-sm font-bold text-white">{pkg.title}</div>
                  <div className="truncate text-[11px] text-slate-400">{pkg.subtitle}</div>
                </div>
                <span className="font-mono-num shrink-0 text-sm font-extrabold text-cyan-300">
                  ₹{pkg.price}
                </span>
              </button>
            );
          })}
        </div>

        <div className="mt-3 space-y-3">
          <div>
            <label htmlFor="order-channel" className="mb-1 block text-xs font-semibold text-slate-300">
              তোমার YouTube চ্যানেলের নাম
            </label>
            <input
              id="order-channel"
              type="text"
              value={channelName}
              onChange={(e) => setChannelName(e.target.value)}
              placeholder="যেমন: My Vlog Channel"
              className="w-full rounded-xl border border-[#2b3a56] bg-[#0b1220] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="order-topic" className="mb-1 block text-xs font-semibold text-slate-300">
              ভিডিওর টাইটেল / থাম্বনেইলে কী লেখা থাকবে?
            </label>
            <textarea
              id="order-topic"
              rows={3}
              value={videoTopic}
              onChange={(e) => setVideoTopic(e.target.value)}
              placeholder="যেমন: TRAVELLING 24 HOURS IN TRAIN!"
              className="w-full resize-y rounded-xl border border-[#2b3a56] bg-[#0b1220] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none"
            />
          </div>
        </div>

        <div className="mt-3 flex items-center justify-between gap-2 rounded-xl border border-[#293954] bg-[#0b1220] px-3.5 py-2.5 text-xs">
          <span className="text-slate-300">
            Pay Amount: <strong className="font-mono-num text-white">₹{activePkg.price}</strong>
          </span>
          <span className="font-mono-num truncate text-[11px] text-slate-400">
            {settings.upiId}
          </span>
        </div>

        <div className="mt-3 grid gap-2">
          <a
            href={upiUrl}
            className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-cyan-400 px-4 text-xs font-extrabold text-[#06202b] hover:bg-cyan-300"
          >
            <Smartphone className="h-4 w-4" />
            Pay via PhonePe / GPay / Paytm
          </a>

          <a
            href={waOrderUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-400 to-indigo-500 px-4 text-xs font-extrabold text-slate-950 hover:brightness-105"
          >
            <MessageCircle className="h-4 w-4" />
            Send Order on WhatsApp →
          </a>

          <button
            type="button"
            onClick={() => onCopyText(orderSummary, 'অর্ডার ডিটেইলস কপি হয়েছে!')}
            className="inline-flex min-h-[40px] w-full items-center justify-center gap-2 rounded-xl border border-[#2b3a56] bg-[#162136] px-4 text-xs font-semibold text-slate-200 hover:bg-[#1d2b45]"
          >
            <Copy className="h-3.5 w-3.5" />
            Copy Order Details
          </button>
        </div>
      </div>
    </div>
  );
}
