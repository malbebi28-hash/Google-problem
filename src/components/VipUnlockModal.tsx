import { useEffect, useState } from 'react';
import { Check, Copy, Lock, MessageCircle, Smartphone, X } from 'lucide-react';
import { AppSettings, PromptItem } from '../types';
import { buildUpiUrl, buildWhatsAppUrl } from '../data/initialData';
import { QrCodeBox } from './QrCodeBox';

interface VipUnlockModalProps {
  prompt: PromptItem | null;
  settings: AppSettings;
  onClose: () => void;
  onCopyText: (text: string, msg: string) => void;
  onUnlockSuccess: (prompt: PromptItem) => void;
  onNotify: (msg: string) => void;
}

export function VipUnlockModal({
  prompt,
  settings,
  onClose,
  onCopyText,
  onUnlockSuccess,
  onNotify,
}: VipUnlockModalProps) {
  const [code, setCode] = useState('');
  const [copiedUpi, setCopiedUpi] = useState(false);

  useEffect(() => {
    setCode('');
    setCopiedUpi(false);
  }, [prompt]);

  useEffect(() => {
    if (!prompt) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [prompt, onClose]);

  if (!prompt) return null;

  const upiUrl = buildUpiUrl(
    settings.upiId,
    settings.siteName,
    prompt.price,
    `VIP Prompt: ${prompt.title}`,
  );
  const waMsg = `হ্যালো, আমি ${settings.siteName} থেকে "${prompt.title}" (₹${prompt.price}) VIP প্রম্পটের পেমেন্ট করেছি। অনুগ্রহ করে আনলক কোডটি দাও।`;
  const waUrl = buildWhatsAppUrl(settings.whatsapp, waMsg);

  const handleCopyUpi = () => {
    onCopyText(settings.upiId, 'UPI ID কপি হয়েছে!');
    setCopiedUpi(true);
    window.setTimeout(() => setCopiedUpi(false), 1500);
  };

  const handleVerify = (e: React.FormEvent) => {
    e.preventDefault();
    const entered = code.trim().toLowerCase();
    const promptCode = prompt.unlockCode.trim().toLowerCase();
    const globalCode = settings.globalVipCode.trim().toLowerCase();

    if (!entered || (entered !== promptCode && entered !== globalCode)) {
      onNotify('ভুল আনলক কোড! আবার চেক করো।');
      return;
    }
    onUnlockSuccess(prompt);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="vip-modal-title"
    >
      <div className="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-2xl border border-[#2d3e5e] bg-[#121b2d] p-5 shadow-2xl">
        <div className="flex items-start justify-between gap-3">
          <h3 id="vip-modal-title" className="flex items-center gap-2 text-base font-extrabold text-white">
            <Lock className="h-4 w-4 text-amber-400" />
            <span>
              Unlock: {prompt.title} (<span className="font-mono-num">₹{prompt.price}</span>)
            </span>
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

        <p className="mt-3 rounded-xl border border-amber-500/30 bg-amber-500/10 px-3.5 py-2.5 text-xs leading-relaxed text-amber-200">
          পেমেন্ট করার পর স্ক্রিনশট WhatsApp-এ পাঠালে আনলক কোড পাবে। কোড বসালেই রিয়েল ফটো প্রম্পট আনলক ও কপি হয়ে যাবে!
        </p>

        <QrCodeBox value={upiUrl} alt={`UPI QR for ₹${prompt.price}`} />

        <div className="flex items-center justify-between gap-2 rounded-xl border border-[#293954] bg-[#0b1220] px-3 py-2 text-xs">
          <span className="truncate text-slate-300">
            UPI: <strong className="font-mono-num text-white">{settings.upiId}</strong>
          </span>
          <button
            type="button"
            onClick={handleCopyUpi}
            className="inline-flex min-h-[36px] shrink-0 items-center gap-1.5 rounded-lg border border-[#344769] bg-[#17233b] px-3 font-semibold text-slate-100 hover:bg-[#1e2d4a]"
          >
            {copiedUpi ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
            {copiedUpi ? 'Copied' : 'Copy UPI'}
          </button>
        </div>

        <div className="mt-3 grid gap-2">
          <a
            href={upiUrl}
            className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-amber-400 px-4 text-xs font-extrabold text-[#1e1300] hover:bg-amber-300"
          >
            <Smartphone className="h-4 w-4" />
            Pay <span className="font-mono-num">₹{prompt.price}</span> via UPI App
          </a>
          <a
            href={waUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-[#304263] bg-[#1a263d] px-4 text-xs font-bold text-blue-100 hover:bg-[#22314f]"
          >
            <MessageCircle className="h-4 w-4 text-emerald-400" />
            WhatsApp-এ স্ক্রিনশট পাঠাও
          </a>
        </div>

        <form onSubmit={handleVerify} className="mt-4 border-t border-[#22304a] pt-4">
          <label htmlFor="vip-code-input" className="mb-1.5 block text-xs font-semibold text-slate-300">
            আনলক কোড বসাও (Unlock Code)
          </label>
          <input
            id="vip-code-input"
            type="text"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder="যেমন: VIP1"
            className="w-full rounded-xl border border-[#2b3a56] bg-[#0b1220] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none"
          />
          <button
            type="submit"
            className="mt-2.5 inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-cyan-400 px-4 text-xs font-extrabold text-[#06202b] hover:bg-cyan-300"
          >
            Unlock & Copy Prompt
          </button>
        </form>
      </div>
    </div>
  );
}
