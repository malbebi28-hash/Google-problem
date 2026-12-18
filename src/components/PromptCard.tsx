import { useState } from 'react';
import { Bookmark, Check, Copy, ExternalLink, ImageIcon, Lock } from 'lucide-react';
import { PromptItem } from '../types';

interface PromptCardProps {
  prompt: PromptItem;
  isSaved: boolean;
  isUnlocked: boolean;
  onToggleSave: (id: string) => void;
  onCopyPrompt: (prompt: PromptItem) => void;
  onUnlockClick: (prompt: PromptItem) => void;
}

export function PromptCard({
  prompt,
  isSaved,
  isUnlocked,
  onToggleSave,
  onCopyPrompt,
  onUnlockClick,
}: PromptCardProps) {
  const [imgError, setImgError] = useState(false);
  const [justCopied, setJustCopied] = useState(false);

  const handleCopy = () => {
    onCopyPrompt(prompt);
    setJustCopied(true);
    window.setTimeout(() => setJustCopied(false), 1600);
  };

  const fallbackGradient =
    prompt.placeholderStyle === 'golden'
      ? 'from-[#3d2614] via-[#1c1b29] to-[#111827]'
      : 'from-[#281e16] via-[#192334] to-[#132622]';

  return (
    <article className="flex flex-col overflow-hidden rounded-2xl border border-[#22304a] bg-[#11192b] transition-colors duration-200 hover:border-[#32466b]">
      {/* 16:9 Photo Preview */}
      <div className="relative aspect-video w-full overflow-hidden bg-[#0b1220]">
        {prompt.image && !imgError ? (
          <img
            src={prompt.image}
            alt={prompt.title}
            loading="lazy"
            referrerPolicy="no-referrer"
            onError={() => setImgError(true)}
            className="h-full w-full object-cover object-top"
          />
        ) : (
          <div
            className={`flex h-full w-full flex-col items-center justify-center bg-gradient-to-br ${fallbackGradient} p-4 text-center`}
          >
            <ImageIcon className="mb-2 h-7 w-7 text-slate-300/80" />
            <span className="text-xs font-semibold text-slate-100">
              Real Human Photo Preview
            </span>
            <span className="mt-0.5 text-[11px] text-slate-300/75">
              Admin Dashboard থেকে আসল ফটো আপলোড করো
            </span>
          </div>
        )}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-[#11192b]/90 via-[#11192b]/25 to-transparent"
        />
      </div>

      {/* Card Content */}
      <div className="flex flex-1 flex-col p-4">
        {/* Unboxed metadata & Save button */}
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-1.5 text-xs font-medium">
              <span className="text-slate-400">{prompt.category}</span>
              <span aria-hidden="true" className="text-slate-600">
                ·
              </span>
              {prompt.type === 'free' ? (
                <span className="font-semibold text-emerald-400">Free Prompt</span>
              ) : isUnlocked ? (
                <span className="font-semibold text-cyan-300">
                  Unlocked VIP (<span className="font-mono-num">₹{prompt.price}</span>)
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 font-semibold text-amber-400">
                  <Lock className="h-3 w-3" />
                  VIP <span className="font-mono-num">₹{prompt.price}</span>
                </span>
              )}
            </div>
            <h3 className="mt-1 text-base font-bold leading-snug text-white">
              {prompt.title}
            </h3>
          </div>

          <button
            type="button"
            onClick={() => onToggleSave(prompt.id)}
            aria-label={isSaved ? 'Remove from saved' : 'Save prompt'}
            className={`flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-xl border transition-colors ${
              isSaved
                ? 'border-cyan-400/50 bg-cyan-400/12 text-cyan-300'
                : 'border-[#253552] bg-[#0d1526] text-slate-400 hover:border-slate-500 hover:text-slate-200'
            }`}
          >
            <Bookmark className="h-4 w-4" fill={isSaved ? 'currentColor' : 'none'} />
          </button>
        </div>

        {/* Prompt Snippet + Primary Action */}
        <div className="mt-3 flex flex-1 flex-col justify-end gap-3">
          {isUnlocked ? (
            <>
              <div className="rounded-xl border border-[#21304a] bg-[#0b1220] px-3 py-2.5">
                <p className="line-clamp-3 text-xs leading-relaxed text-slate-300">
                  “{prompt.prompt}”
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleCopy}
                  className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-xl bg-cyan-400 px-4 text-xs font-extrabold text-[#06202b] transition-transform active:scale-[0.98] hover:bg-cyan-300 whitespace-nowrap"
                >
                  {justCopied ? (
                    <>
                      <Check className="h-4 w-4" />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy className="h-4 w-4" />
                      Copy Prompt
                    </>
                  )}
                </button>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#1e2c44] pt-2.5 text-[11px]">
                <div className="flex items-center gap-3">
                  <a
                    href="https://gemini.google.com"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-semibold text-indigo-300 hover:text-indigo-200 hover:underline whitespace-nowrap"
                  >
                    Open Gemini
                    <ExternalLink className="h-3 w-3" />
                  </a>
                  <a
                    href="https://chatgpt.com"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-semibold text-indigo-300 hover:text-indigo-200 hover:underline whitespace-nowrap"
                  >
                    Open ChatGPT
                    <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
                <span className="text-slate-400">নিজের ফটো + পেস্ট</span>
              </div>
            </>
          ) : (
            <div className="flex items-center justify-between gap-3 rounded-xl border border-amber-500/25 bg-[#0b1220] p-3">
              <div className="flex min-w-0 items-center gap-2 text-xs font-medium text-slate-300">
                <Lock className="h-4 w-4 shrink-0 text-amber-400" />
                <span className="truncate">Locked Real Photo Prompt</span>
              </div>
              <button
                type="button"
                onClick={() => onUnlockClick(prompt)}
                className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-1.5 rounded-xl bg-amber-400 px-4 text-xs font-extrabold text-[#1e1300] transition-transform active:scale-[0.98] hover:bg-amber-300 whitespace-nowrap"
              >
                <Lock className="h-3.5 w-3.5" />
                Unlock <span className="font-mono-num">₹{prompt.price}</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </article>
  );
}
