import React from 'react';
import {
  BarChart3,
  CheckCircle2,
  ClipboardList,
  Clock,
  LayoutGrid,
  Leaf,
  LogOut,
  KeyRound,
  Package,
  ShieldCheck,
  Sparkles,
  Trash2,
  Users,
  Warehouse,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { canAccessPage, type NavPage } from '../types/navigation';

interface SidebarProps {
  activePage: NavPage;
  onNavigate: (page: NavPage) => void;
}

interface NavSection {
  label: string;
  items: { id: NavPage; label: string; icon: React.ReactNode }[];
}

const NAV_SECTIONS: NavSection[] = [
  {
    label: 'Overview',
    items: [{ id: 'dashboard', label: 'Dashboard', icon: <LayoutGrid size={17} /> }],
  },
  {
    label: 'Groups',
    items: [
      { id: 'groups', label: 'Group List', icon: <Users size={17} /> },
      { id: 'basket', label: 'Basket', icon: <Package size={17} /> },
      { id: 'tunnel', label: 'Tunnel', icon: <Warehouse size={17} /> },
    ],
  },
  {
    label: 'Harvest',
    items: [
      { id: 'register-harvest', label: 'Register Harvest', icon: <Leaf size={17} /> },
      { id: 'harvest-history', label: 'Harvest History', icon: <Clock size={17} /> },
    ],
  },
  {
    label: 'Cleaning & Sorting',
    items: [
      { id: 'pending-processing', label: 'Pending Processing', icon: <Sparkles size={17} /> },
      { id: 'register-cleaning', label: 'Register Cleaning', icon: <CheckCircle2 size={17} /> },
      { id: 'processing-history', label: 'Processing History', icon: <ClipboardList size={17} /> },
      { id: 'rejection-disposal', label: 'Rejection & Disposal', icon: <Trash2 size={17} /> },
    ],
  },
  {
    label: 'Analytics',
    items: [{ id: 'reports', label: 'Production Reports', icon: <BarChart3 size={17} /> }],
  },
  {
    label: 'Administration',
    items: [
      { id: 'role-access', label: 'Role Access', icon: <KeyRound size={17} /> },
      { id: 'users-audit', label: 'Users & Audit Logs', icon: <ShieldCheck size={17} /> },
    ],
  },
];

export const Sidebar: React.FC<SidebarProps> = ({ activePage, onNavigate }) => {
  const { user, logout, hasRole, hasPermission } = useAuth();

  const item = (id: NavPage, label: string, icon: React.ReactNode) => (
    <button
      key={id}
      type="button"
      className={`nav-item ${activePage === id ? 'active' : ''}`}
      onClick={() => onNavigate(id)}
    >
      {icon}
      <span>{label}</span>
    </button>
  );

  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <div className="brand-logo">
          <Leaf size={22} />
        </div>
        <div>
          <div className="brand-title">
            Jordan Harvest Record
          </div>
          <div className="brand-subtitle">Agricultural Management</div>
        </div>
      </div>

      <nav className="sidebar-nav">
        {NAV_SECTIONS.map((section) => {
          const visibleItems = section.items.filter((navItem) =>
            canAccessPage(navItem.id, hasRole, hasPermission)
          );
          if (visibleItems.length === 0) return null;

          return (
            <React.Fragment key={section.label}>
              <div className="nav-section-label">{section.label}</div>
              {visibleItems.map((navItem) => item(navItem.id, navItem.label, navItem.icon))}
            </React.Fragment>
          );
        })}
      </nav>

      {/* Subtle agricultural hills silhouette */}
      <svg className="sidebar-hills" viewBox="0 0 248 70" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M0 45C55 20 110 55 170 30C205 15 230 25 248 35V70H0V45Z" fill="#22c55e" />
        <path d="M0 58C70 38 140 65 248 45V70H0V58Z" fill="#16a34a" />
      </svg>

      <div className="sidebar-footer">
        <div className="user-pill">
          <div className="user-info">
            <div className="user-name">{user?.fullName ?? 'User'}</div>
            <div className="user-role">{user?.roles.join(', ') || 'Member'}</div>
          </div>
          <button
            type="button"
            className="logout-btn"
            title="Sign out"
            onClick={logout}
          >
            <LogOut size={15} />
          </button>
        </div>
      </div>
    </aside>
  );
};
