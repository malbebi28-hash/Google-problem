import { useEffect, useState } from 'react';
import QRCode from 'qrcode';

interface QrCodeBoxProps {
  value: string;
  alt: string;
}

export function QrCodeBox({ value, alt }: QrCodeBoxProps) {
  const [dataUrl, setDataUrl] = useState<string>('');
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let active = true;
    setFailed(false);
    QRCode.toDataURL(value, {
      width: 200,
      margin: 1,
      color: { dark: '#080d17', light: '#ffffff' },
    })
      .then((url) => {
        if (active) setDataUrl(url);
      })
      .catch(() => {
        if (active) setFailed(true);
      });
    return () => {
      active = false;
    };
  }, [value]);

  return (
    <div className="mx-auto my-3 flex h-44 w-44 items-center justify-center rounded-xl bg-white p-2.5 shadow-inner">
      {dataUrl && !failed ? (
        <img src={dataUrl} alt={alt} className="h-full w-full object-contain" />
      ) : (
        <span className="text-center text-xs font-semibold text-slate-700">
          UPI ID কপি করে পেমেন্ট করো
        </span>
      )}
    </div>
  );
}
