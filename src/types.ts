export interface Profile {
  name: string;
  role: string;
}

export interface Section {
  id: string;
  title: string;
  color: string;
  navLabel?: string;
  navColor?: string;
  scale?: number;
}

export interface Item {
  id: string;
  label: string;
  url: string;
  icon: string;
  color?: string;
}

export interface ThemeColors {
  primary: string;
  bg: string;
  text: string;
  textMuted: string;
  accent: string;
  accent2: string;
  accent3: string;
  secondary: string;
  surface: string;
  glassBorder: string;
}

export const DEFAULT_THEME_COLORS: ThemeColors = {
  primary: '#0f172a',
  bg: '#0b1120',
  text: '#f1f5f9',
  textMuted: '#94a3b8',
  accent: '#06b6d4',
  accent2: '#14b8a6',
  accent3: '#8b5cf6',
  secondary: '#1e3a8a',
  surface: 'rgba(15, 23, 42, 0.75)',
  glassBorder: 'rgba(255, 255, 255, 0.1)',
};

export interface DashboardState {
  uid: string;
  profile: Profile;
  itemScale: number;
  theme: 'light' | 'dark' | 'sunset' | 'forest' | 'ocean';
  colors: ThemeColors;
  backgroundImage: string;
  sectionOrder: string[];
  sections: Record<string, Section>;
  items: Record<string, Item[]>;
  updatedAt: string;
}

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
  };
}
