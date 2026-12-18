import { useState } from 'react';
import { ArrowRight, Sparkles } from 'lucide-react';
import { ThumbnailPackage } from '../types';

interface ThumbnailCardProps {
  item: ThumbnailPackage;
  onOrder: (item: ThumbnailPackage) => void;
}

export function ThumbnailCard({ item, onOrder }: ThumbnailCardProps) {
  const [imgError, setImgError] = useState(false);

  return (
    <article className="flex flex-col overflow-hidden rounded-2xl border border-[#22304a] bg-[#11192b] transition-colors duration-200 hover:border-cyan-400/45">
      <div className="relative aspect-video w-full overflow-hidden bg-[#0b1220]">
        {item.image && !imgError ? (
          <img
            src={item.image}
            alt={item.title}
            loading="lazy"
            referrerPolicy="no-referrer"
            onError={() => setImgError(true)}
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#2a1742] via-[#102945] to-[#0b1b2d] p-4 text-center">
            <Sparkles className="mb-2 h-7 w-7 text-cyan-300/80" />
            <span className="text-xs font-semibold text-slate-100">
              Custom Thumbnail Sample
            </span>
            <span className="mt-0.5 text-[11px] text-slate-300/75">
              Admin Dashboard থেকে থাম্বনেইল স্যাম্পল আপলোড করো
            </span>
          </div>
        )}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-[#11192b]/90 via-[#11192b]/25 to-transparent"
        />
      </div>

      <div className="flex flex-1 flex-col justify-between p-4">
        <div>
          <div className="flex items-center gap-1.5 text-xs font-medium">
            <span className="text-cyan-300">{item.badge || 'CUSTOM'}</span>
            <span aria-hidden="true" className="text-slate-600">
              ·
            </span>
            <span className="font-mono-num font-bold text-white">₹{item.price}</span>
          </div>
          <h3 className="mt-1 text-base font-bold leading-snug text-white">
            {item.title}
          </h3>
          <p className="mt-1 text-xs text-slate-400">{item.subtitle}</p>
        </div>

        <button
          type="button"
          onClick={() => onOrder(item)}
          className="mt-4 inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-400 to-indigo-500 px-4 text-xs font-extrabold text-slate-950 transition-transform active:scale-[0.98] hover:brightness-105 whitespace-nowrap"
        >
          Order Thumbnail
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </article>
  );
}
