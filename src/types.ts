export type PromptType = 'free' | 'vip';

export type PromptCategory = 'Portraits' | 'Street' | 'Traditional';

export interface PromptItem {
  id: string;
  title: string;
  category: PromptCategory | string;
  type: PromptType;
  price: number;
  unlockCode: string;
  placeholderStyle?: 'cafe' | 'golden';
  image: string;
  prompt: string;
}

export interface ThumbnailPackage {
  id: string;
  title: string;
  subtitle: string;
  price: number;
  badge: string;
  image: string;
}

export interface EditorPermissions {
  prompts: boolean;
  thumbnails: boolean;
  prices: boolean;
  delete: boolean;
}

export interface EditorUser {
  id: string;
  name: string;
  pin: string;
  active: boolean;
  perms: EditorPermissions;
}

export interface AppSettings {
  siteName: string;
  upiId: string;
  whatsapp: string;
  ownerPin: string;
  globalVipCode: string;
}

export interface AppState {
  settings: AppSettings;
  prompts: PromptItem[];
  thumbnails: ThumbnailPackage[];
  users: EditorUser[];
}

export interface Session {
  role: 'owner' | 'editor';
  name: string;
  perms: EditorPermissions;
}

export type NavTab = 'home' | 'explore' | 'saved' | 'admin';

export type FilterType =
  | 'all'
  | 'free'
  | 'vip'
  | 'thumbnails'
  | 'Portraits'
  | 'Street'
  | 'Traditional';

export type AdminTab = 'prompts' | 'thumbs' | 'perms' | 'settings';
