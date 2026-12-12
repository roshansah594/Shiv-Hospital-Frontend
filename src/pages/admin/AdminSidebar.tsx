import React, { useState } from 'react';
import {
  LayoutDashboard,
  TrendingUp,
  Users,
  Stethoscope,
  UserCheck,
  Building2,
  Calendar,
  HeartPulse,
  BedDouble,
  FlaskConical,
  Pill,
  Boxes,
  Truck,
  ShoppingCart,
  ClipboardList,
  BookOpen,
  BarChart3,
  CreditCard,
  ShieldCheck,
  Bot,
  Settings,
  History,
  Search,
  ChevronDown,
  ChevronRight,
} from 'lucide-react';
import type { AdminTabId, AdminNavCategory } from './types';
import './AdminSidebar.css';

interface AdminSidebarProps {
  activeTab: AdminTabId;
  onSelectTab: (tab: AdminTabId) => void;
  userRoles?: string[];
}

export const navCategories: AdminNavCategory[] = [
  {
    title: 'Overview',
    items: [
      { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, roles: ['Admin', 'Hospital Management'] },
      { id: 'reports', label: 'Reports & Analytics', icon: TrendingUp, roles: ['Admin', 'Hospital Management', 'Accountant', 'Doctor'] },
    ],
  },
  {
    title: 'Clinical Care',
    items: [
      { id: 'patients', label: 'Patients Management', icon: Users, roles: ['Admin', 'Doctor', 'Nurse', 'Receptionist'] },
      { id: 'doctors', label: 'Doctors Management', icon: Stethoscope, roles: ['Admin', 'Hospital Management'] },
      { id: 'staff', label: 'Staff Management', icon: UserCheck, roles: ['Admin', 'Hospital Management'] },
      { id: 'departments', label: 'Department Management', icon: Building2, roles: ['Admin', 'Hospital Management'] },
      { id: 'appointments', label: 'Appointments Management', icon: Calendar, roles: ['Admin', 'Doctor', 'Nurse', 'Receptionist'] },
      { id: 'ipd', label: 'IPD Management', icon: HeartPulse, roles: ['Admin', 'Doctor', 'Nurse'] },
      { id: 'beds', label: 'Ward & Bed Management', icon: BedDouble, roles: ['Admin', 'Doctor', 'Nurse', 'Hospital Management'] },
    ],
  },
  {
    title: 'Diagnostic & Records',
    items: [
      { id: 'laboratory', label: 'Laboratory Management', icon: FlaskConical, roles: ['Admin', 'Laboratory Staff', 'Doctor'] },
    ],
  },
  {
    title: 'Pharmacy & Stock',
    items: [
      { id: 'pharmacy', label: 'Products Catalog', icon: Pill, roles: ['Admin', 'Pharmacist', 'Doctor'] },
      { id: 'pharmacy-pos', label: 'Sales (POS)', icon: ShoppingCart, roles: ['Admin', 'Pharmacist'] },
      { id: 'inventory', label: 'Inventory & FEFO', icon: Boxes, roles: ['Admin', 'Pharmacist'] },
      { id: 'purchases', label: 'Suppliers & Purchases', icon: Truck, roles: ['Admin', 'Pharmacist', 'Accountant'] },
      { id: 'pharmacy-rx', label: 'Rx Dispensing Queue', icon: ClipboardList, roles: ['Admin', 'Pharmacist', 'Doctor'] },
      { id: 'pharmacy-ledger', label: 'Customer Ledger', icon: BookOpen, roles: ['Admin', 'Pharmacist', 'Accountant'] },
      { id: 'pharmacy-analytics', label: 'Pharmacy Analytics', icon: BarChart3, roles: ['Admin', 'Pharmacist', 'Accountant', 'Hospital Management'] },
    ],
  },
  {
    title: 'Finance',
    items: [
      { id: 'billing', label: 'Billing & Payments', icon: CreditCard, roles: ['Admin', 'Accountant', 'Receptionist'] },
    ],
  },
  {
    title: 'Administration',
    items: [
      { id: 'users', label: 'User & Role Management', icon: ShieldCheck, roles: ['Admin'] },
      { id: 'chatbot', label: 'AI Chatbot Management', icon: Bot, roles: ['Admin', 'Hospital Management'] },
      { id: 'settings', label: 'Hospital Settings', icon: Settings, roles: ['Admin', 'Hospital Management'] },
      { id: 'audit', label: 'Audit Logs', icon: History, roles: ['Admin', 'Hospital Management'] },
    ],
  },
];

export const AdminSidebar: React.FC<AdminSidebarProps> = ({ activeTab, onSelectTab, userRoles = [] }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [collapsedSections, setCollapsedSections] = useState<Record<string, boolean>>({});

  const toggleSection = (title: string) => {
    setCollapsedSections((prev) => ({ ...prev, [title]: !prev[title] }));
  };

  // Check if item is accessible
  const isAccessible = (itemRoles?: string[]) => {
    if (!itemRoles || itemRoles.length === 0) return true;
    if (userRoles.includes('Admin')) return true;
    return itemRoles.some((r) => userRoles.includes(r));
  };

  // Filter categories based on search and roles
  const filteredCategories = navCategories
    .map((category) => {
      const items = category.items.filter((item) => {
        const matchesRole = isAccessible(item.roles);
        const matchesSearch = item.label.toLowerCase().includes(searchQuery.toLowerCase());
        return matchesRole && matchesSearch;
      });
      return { ...category, items };
    })
    .filter((category) => category.items.length > 0);

  return (
    <div
      className="card admin-sidebar"
      style={{
        border: '1px solid var(--gray-200)',
        overflow: 'hidden',
        padding: '12px 8px',
      }}
    >
      {/* Search Bar */}
      <div className="admin-sidebar__search" style={{ padding: '0 8px 12px 8px', borderBottom: '1px solid var(--gray-200)' }}>
        <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
          <Search size={14} style={{ position: 'absolute', left: '10px', color: 'var(--gray-400)' }} />
          <input
            type="text"
            placeholder="Search 20 modules..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{
              width: '100%',
              padding: '6px 10px 6px 30px',
              borderRadius: 'var(--radius-sm)',
              border: '1px solid var(--gray-300)',
              fontSize: '12.5px',
              fontFamily: 'var(--font-sans)',
              background: '#fff',
            }}
          />
        </div>
      </div>

      <label className="admin-sidebar__mobile-label" htmlFor="admin-mobile-section">
        Go to section
      </label>
      <select
        id="admin-mobile-section"
        className="input admin-sidebar__mobile-select"
        value={activeTab}
        onChange={(event) => onSelectTab(event.target.value as AdminTabId)}
      >
        {filteredCategories.map((category) => (
          <optgroup key={category.title} label={category.title}>
            {category.items.map((item) => (
              <option key={item.id} value={item.id}>{item.label}</option>
            ))}
          </optgroup>
        ))}
      </select>

      {/* Nav Categories list */}
      <div className="admin-sidebar__nav">
        {filteredCategories.map((category) => {
          const isCollapsed = collapsedSections[category.title];
          return (
            <div key={category.title} style={{ marginBottom: '12px' }}>
              <div
                onClick={() => toggleSection(category.title)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '6px 10px',
                  fontSize: '11px',
                  fontWeight: 700,
                  textTransform: 'uppercase',
                  letterSpacing: '0.06em',
                  color: 'var(--gray-400)',
                  cursor: 'pointer',
                  userSelect: 'none',
                }}
              >
                <span>{category.title}</span>
                {isCollapsed ? <ChevronRight size={13} /> : <ChevronDown size={13} />}
              </div>

              {!isCollapsed && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '2px', marginTop: '2px' }}>
                  {category.items.map((item) => {
                    const isActive = activeTab === item.id;
                    const IconComponent = item.icon;
                    return (
                      <button
                        key={item.id}
                        id={`admin-nav-${item.id}`}
                        onClick={() => onSelectTab(item.id)}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          gap: '10px',
                          width: '100%',
                          padding: '9px 12px',
                          border: 'none',
                          borderRadius: 'var(--radius-sm)',
                          background: isActive ? 'var(--brand-teal-xlight)' : 'transparent',
                          color: isActive ? 'var(--brand-teal)' : 'var(--gray-700)',
                          fontFamily: 'var(--font-sans)',
                          fontSize: '13px',
                          fontWeight: isActive ? 600 : 400,
                          cursor: 'pointer',
                          textAlign: 'left',
                          transition: 'background 0.15s, color 0.15s',
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: '9px' }}>
                          <IconComponent
                            size={16}
                            color={isActive ? 'var(--brand-teal)' : 'var(--gray-500)'}
                          />
                          <span>{item.label}</span>
                        </div>
                        {item.badge && (
                          <span
                            style={{
                              fontSize: '10px',
                              padding: '1px 6px',
                              borderRadius: 'var(--radius-full)',
                              background: isActive ? 'var(--brand-teal)' : 'var(--gray-200)',
                              color: isActive ? '#fff' : 'var(--gray-600)',
                              fontWeight: 600,
                            }}
                          >
                            {item.badge}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
