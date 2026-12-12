import type { ComponentType } from 'react';

export type AdminTabId =
  | 'dashboard'
  | 'patients'
  | 'doctors'
  | 'staff'
  | 'departments'
  | 'appointments'
  | 'ipd'
  | 'beds'
  | 'pharmacy'
  | 'pharmacy-pos'
  | 'inventory'
  | 'purchases'
  | 'pharmacy-rx'
  | 'pharmacy-ledger'
  | 'pharmacy-analytics'
  | 'laboratory'
  | 'billing'
  | 'reports'
  | 'users'
  | 'chatbot'
  | 'settings'
  | 'audit';

export interface AdminNavItem {
  id: AdminTabId;
  label: string;
  icon: ComponentType<{ size?: number; color?: string; className?: string }>;
  badge?: string;
  roles?: string[]; // Allowed roles (undefined means accessible to all authenticated)
}

export interface AdminNavCategory {
  title: string;
  items: AdminNavItem[];
}
