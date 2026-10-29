import React, { useState } from 'react';
import { Outlet, NavLink, useNavigate, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  ShieldCheck,
  AlertTriangle,
  CreditCard,
  FileText,
  ArrowLeft,
  LogOut,
  Menu,
  X,
  Shield,
  HeartHandshake,
  Calendar,
  Crown,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export const AdminLayout = () => {
  const { user, logout, isSuperAdmin } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const toast = useToast();
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    toast.info('Signed out.');
    navigate('/login');
  };

  const navItems = [
    { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
    { to: '/admin/meetups', label: 'Meetups & Tickets', icon: Calendar },
    { to: '/admin/plans', label: 'Plans & Pricing', icon: Crown },
    { to: '/admin/users', label: 'User Directory', icon: Users },
    { to: '/admin/verifications', label: 'Verification Queue', icon: ShieldCheck },
    { to: '/admin/reports', label: 'Safety Reports', icon: AlertTriangle },
    { to: '/admin/matchmaker', label: 'Member Concierge', icon: HeartHandshake },
  ];

  // Super Admin restricted tabs
  if (isSuperAdmin) {
    navItems.push(
      { to: '/admin/payments', label: 'Payment Review', icon: CreditCard },
      { to: '/admin/audit-logs', label: 'Audit Logs', icon: FileText }
    );
  }

  const roleLabel = isSuperAdmin ? 'Super Admin' : 'Admin';

  const sidebarContent = (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      {/* Brand */}
      <div style={{ padding: '24px 20px', borderBottom: '1px solid var(--color-border)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span
            style={{
              fontFamily: 'var(--font-family-brand)',
              fontSize: '20px',
              fontWeight: '800',
              color: 'var(--color-text-primary)',
            }}
          >
            Let's Meet<span style={{ color: 'var(--color-primary)' }}>.</span>
          </span>
          <span
            style={{
              fontSize: '11px',
              fontFamily: 'var(--font-family-brand)',
              fontWeight: '700',
              color: 'var(--color-primary)',
              backgroundColor: 'var(--color-primary-soft)',
              padding: '2px 8px',
              borderRadius: 'var(--radius-full)',
              border: '1px solid rgba(184,50,79,0.2)',
            }}
          >
            Console
          </span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginTop: '6px' }}>
          <Shield size={12} color="var(--color-text-tertiary)" />
          <span style={{ fontSize: '12px', color: 'var(--color-text-secondary)', fontWeight: '500' }}>
            {user?.email} ({roleLabel})
          </span>
        </div>
      </div>

      {/* Nav List */}
      <nav style={{ flex: 1, padding: '16px 12px', display: 'flex', flexDirection: 'column', gap: '4px' }}>
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = item.end
            ? location.pathname === item.to
            : location.pathname.startsWith(item.to);

          return (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={() => setMobileSidebarOpen(false)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                padding: '10px 14px',
                borderRadius: 'var(--radius-md)',
                backgroundColor: isActive ? 'var(--color-primary-soft)' : 'transparent',
                color: isActive ? 'var(--color-primary)' : 'var(--color-text-secondary)',
                fontFamily: 'var(--font-family-brand)',
                fontSize: '13px',
                fontWeight: isActive ? '600' : '500',
                textDecoration: 'none',
                transition: 'all var(--transition-fast)',
              }}
            >
              <Icon size={18} />
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </nav>

      {/* Footer Controls */}
      <div style={{ padding: '16px 12px', borderTop: '1px solid var(--color-border)', display: 'flex', flexDirection: 'column', gap: '6px' }}>
        <NavLink
          to="/discover"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            padding: '10px 14px',
            borderRadius: 'var(--radius-md)',
            color: 'var(--color-text-primary)',
            fontSize: '13px',
            fontFamily: 'var(--font-family-brand)',
            fontWeight: '500',
            textDecoration: 'none',
          }}
        >
          <ArrowLeft size={16} />
          <span>Member Experience</span>
        </NavLink>

        <button
          onClick={handleLogout}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            padding: '10px 14px',
            borderRadius: 'var(--radius-md)',
            backgroundColor: 'transparent',
            border: 'none',
            color: 'var(--color-danger)',
            fontSize: '13px',
            fontFamily: 'var(--font-family-brand)',
            fontWeight: '500',
            cursor: 'pointer',
            textAlign: 'left',
          }}
        >
          <LogOut size={16} />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  );

  return (
    <div style={{ display: 'flex', minHeight: '100vh', backgroundColor: 'var(--color-canvas)' }}>
      {/* Desktop Sidebar */}
      <aside
        style={{
          width: '260px',
          backgroundColor: '#FFFFFF',
          borderRight: '1px solid var(--color-border)',
          display: 'none',
          flexDirection: 'column',
          position: 'sticky',
          top: 0,
          height: '100vh',
          flexShrink: 0,
        }}
        className="admin-desktop-sidebar"
      >
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileSidebarOpen && (
        <>
          <div
            style={{
              position: 'fixed',
              inset: 0,
              backgroundColor: 'rgba(31, 36, 44, 0.45)',
              zIndex: 'var(--z-overlay)',
            }}
            onClick={() => setMobileSidebarOpen(false)}
          />
          <div
            style={{
              position: 'fixed',
              top: 0,
              bottom: 0,
              left: 0,
              width: '280px',
              backgroundColor: '#FFFFFF',
              zIndex: 'var(--z-modal)',
              boxShadow: 'var(--shadow-float)',
              display: 'flex',
              flexDirection: 'column',
            }}
          >
            {sidebarContent}
          </div>
        </>
      )}

      {/* Main Area */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0 }}>
        {/* Mobile Header */}
        <header
          style={{
            height: '60px',
            backgroundColor: '#FFFFFF',
            borderBottom: '1px solid var(--color-border)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '0 16px',
          }}
          className="admin-mobile-header"
        >
          <button
            onClick={() => setMobileSidebarOpen(true)}
            style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '6px' }}
          >
            <Menu size={22} color="var(--color-text-primary)" />
          </button>
          <div style={{ fontFamily: 'var(--font-family-brand)', fontWeight: '700', fontSize: '16px' }}>
            Let's Meet Admin
          </div>
          <NavLink
            to="/discover"
            style={{ fontSize: '12px', color: 'var(--color-primary)', fontWeight: '600', textDecoration: 'none' }}
          >
            Exit
          </NavLink>
        </header>

        {/* Content Outlet */}
        <main style={{ flex: 1, padding: '24px', maxWidth: '1400px', width: '100%', margin: '0 auto' }}>
          <Outlet />
        </main>
      </div>

      <style>{`
        @media (min-width: 900px) {
          .admin-desktop-sidebar {
            display: flex !important;
          }
          .admin-mobile-header {
            display: none !important;
          }
        }
      `}</style>
    </div>
  );
};

export default AdminLayout;
