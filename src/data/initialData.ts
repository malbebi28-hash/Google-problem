import { AppState } from '../types';

export const INITIAL_DATA: AppState = {
  settings: {
    siteName: 'RealPrompt AI',
    upiId: '6297198453@ybl',
    whatsapp: '916297198453',
    ownerPin: '123456',
    globalVipCode: 'REALVIP1',
  },
  prompts: [
    {
      id: 'p1',
      title: 'Candid Street Cafe Portrait',
      category: 'Portraits',
      type: 'free',
      price: 0,
      unlockCode: '',
      placeholderStyle: 'cafe',
      image: '/src/assets/images/cafe_chai_portrait_1797568765332.jpg',
      prompt:
        'Keep the exact face, facial features, skin tone, and expression from the uploaded reference photo unchanged. Create a candid 35mm DSLR photograph of the person sitting at an outdoor Indian street cafe table holding a clay kulhad chai cup, smiling warmly. Natural morning sunlight, soft bokeh background with blurred cafe chairs and street trees, realistic skin texture, natural hair strands, authentic film grain, zero 3D or cartoon look.',
    },
    {
      id: 'p2',
      title: 'Cinematic Golden Hour Street Portrait',
      category: 'Street',
      type: 'vip',
      price: 1,
      unlockCode: 'GOLDEN1',
      placeholderStyle: 'golden',
      image: '/src/assets/images/golden_street_portrait_1797568765603.jpg',
      prompt:
        'Use the exact face and identity from the uploaded photo without altering facial structure. Generate a raw cinematic golden-hour street portrait photographed on an 85mm f/1.8 lens in a heritage Indian city lane. Wearing an olive-brown jacket over a dark t-shirt, walking toward the camera, warm sunset rim lighting hitting the shoulders, realistic skin pores, subtle shadows, shallow depth of field, natural color grading, ultra-realistic candid photography.',
    },
    {
      id: 'p3',
      title: 'Festival Evening Kurta Portrait',
      category: 'Traditional',
      type: 'free',
      price: 0,
      unlockCode: '',
      placeholderStyle: 'cafe',
      image: '/src/assets/images/festival_kurta_portrait_1797568765024.jpg',
      prompt:
        'Preserve the exact face, beard/hairstyle, and natural identity from the uploaded selfie. Place the person standing outdoors during an Indian festival evening wearing a crisp cream cotton kurta. Warm glowing marigold lights and soft bokeh string lamps in the background, shot on DSLR 50mm lens, authentic natural skin texture, balanced low-light photography, realistic shadows, no AI plastic smoothing.',
    },
  ],
  thumbnails: [
    {
      id: 't1',
      title: 'Vlog YouTube Thumbnail Design',
      subtitle: 'Custom 4K CTR-Boosted Thumbnail',
      price: 10,
      badge: 'CUSTOM',
      image: '/src/assets/images/vlog_thumbnail_sample_1797568762200.jpg',
    },
    {
      id: 't2',
      title: 'Gaming Thumbnail Design',
      subtitle: 'Pro High-Contrast Gaming Edit',
      price: 15,
      badge: 'POPULAR',
      image: '/src/assets/images/gaming_thumbnail_sample_1797568766701.jpg',
    },
    {
      id: 't3',
      title: 'Premium Creator Thumbnail',
      subtitle: 'Advanced Color Grade + Glow Pack',
      price: 30,
      badge: 'PRO',
      image: '/src/assets/images/creator_thumbnail_sample_1797568767835.jpg',
    },
  ],
  users: [],
};

export const STORAGE_KEY = 'realprompt_ai_state_v2';
export const SAVED_KEY = 'realprompt_ai_saved_v2';
export const UNLOCKED_KEY = 'realprompt_ai_unlocked_v2';

export function loadJSON<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : structuredClone(fallback);
  } catch {
    return structuredClone(fallback);
  }
}

export function saveJSON<T>(key: string, value: T): boolean {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

export function buildUpiUrl(
  upiId: string,
  siteName: string,
  amount: number,
  note: string,
): string {
  return `upi://pay?pa=${encodeURIComponent(upiId)}&pn=${encodeURIComponent(siteName)}&am=${encodeURIComponent(
    amount,
  )}&cu=INR&tn=${encodeURIComponent(note)}`;
}

export function buildWhatsAppUrl(whatsappNumber: string, message: string): string {
  const cleanNumber = whatsappNumber.replace(/\D/g, '') || '916297198453';
  return `https://wa.me/${cleanNumber}?text=${encodeURIComponent(message)}`;
}

export function compressImage(
  file: File,
  maxWidth = 840,
  quality = 0.76,
): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, maxWidth / img.width);
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Canvas context unavailable'));
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.onerror = reject;
      img.src = String(reader.result);
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}
