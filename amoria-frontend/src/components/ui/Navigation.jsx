import React from 'react';
import {
  Compass,
  Users,
  MessageCircle,
  Calendar,
  User,
  LogOut,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';

export const MobileBottomNavigation = ({
  activeTab = 'discover',
  onSelect,
  unreadMsgCount = 0,
  unreadDatesCount = 0,
}) => {
  const tabs = [
    { id: 'discover', label: 'Discover', icon: Compass },
    { id: 'matches', label: 'Matches', icon: Users },
    { id: 'messages', label: 'Messages', icon: MessageCircle, badge: unreadMsgCount },
    { id: 'dates', label: 'Dates', icon: Calendar, badge: unreadDatesCount },
    { id: 'profile', label: 'Profile', icon: User },
  ];

  return (
    <nav
      style={{
        position: 'fixed',
        bottom: 0,
        left: 0,
        right: 0,
        height: 'calc(var(--bottom-nav-height) + env(safe-area-inset-bottom, 0px))',
        paddingBottom: 'env(safe-area-inset-bottom, 0px)',
        backgroundColor: 'rgba(255, 255, 255, 0.96)',
        backdropFilter: 'blur(12px)',
        WebkitBackdropFilter: 'blur(12px)',
        borderTop: '1px solid var(--color-border)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-around',
        zIndex: 'var(--z-bottom-nav)',
        boxShadow: '0 -3px 14px rgba(28, 32, 36, 0.05)',
      }}
    >
      {tabs.map((tab) => {
        const Icon = tab.icon;
        const isActive = activeTab === tab.id;

        return (
          <button
            key={tab.id}
            type="button"
            onClick={() => onSelect && onSelect(tab.id)}
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '3px',
              backgroundColor: 'transparent',
              border: 'none',
              color: isActive ? 'var(--color-primary)' : 'var(--color-text-tertiary)',
              cursor: 'pointer',
              position: 'relative',
              padding: '6px 12px',
              minWidth: '48px',
              minHeight: '48px',
              transition: 'color var(--transition-fast), transform var(--transition-fast)',
            }}
          >
            <div style={{ position: 'relative' }}>
              <Icon size={22} strokeWidth={isActive ? 2.4 : 1.8} />
              {tab.badge > 0 && (
                <span
                  style={{
                    position: 'absolute',
                    top: '-4px',
                    right: '-7px',
                    minWidth: '16px',
                    height: '16px',
                    padding: '0 4px',
                    borderRadius: 'var(--radius-full)',
                    backgroundColor: 'var(--color-primary)',
                    color: '#FFFFFF',
                    fontSize: '10px',
                    fontWeight: '700',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    boxShadow: '0 1px 3px rgba(184, 50, 79, 0.3)',
                  }}
                >
                  {tab.badge}
                </span>
              )}
            </div>
            <span style={{ fontSize: '11px', fontFamily: 'var(--font-family-brand)', fontWeight: isActive ? '600' : '500' }}>
              {tab.label}
            </span>
          </button>
        );
      })}
    </nav>
  );
};

export const Tabs = ({
  tabs = [], // { id, label, count }
  activeTab,
  onChange,
  variant = 'underline', // underline, pill
}) => (
  <div style={{ display: 'flex', gap: variant === 'pill' ? '8px' : '20px', borderBottom: variant === 'underline' ? '1px solid var(--color-border)' : 'none' }}>
    {tabs.map((tab) => {
      const isActive = activeTab === tab.id;
      return (
        <button
          key={tab.id}
          type="button"
          onClick={() => onChange(tab.id)}
          style={{
            padding: variant === 'pill' ? '8px 16px' : '12px 6px',
            borderRadius: variant === 'pill' ? 'var(--radius-full)' : '0',
            backgroundColor: variant === 'pill' && isActive ? 'var(--color-primary)' : 'transparent',
            color: variant === 'pill'
              ? isActive ? '#FFFFFF' : 'var(--color-text-secondary)'
              : isActive ? 'var(--color-primary)' : 'var(--color-text-secondary)',
            border: 'none',
            borderBottom: variant === 'underline' && isActive ? '2px solid var(--color-primary)' : 'none',
            fontFamily: 'var(--font-family-brand)',
            fontSize: '14px',
            fontWeight: isActive ? '600' : '500',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            transition: 'all var(--transition-fast)',
            outline: 'none',
          }}
        >
          <span>{tab.label}</span>
          {tab.count !== undefined && (
            <span
              style={{
                fontSize: '11px',
                padding: '1px 6px',
                borderRadius: 'var(--radius-full)',
                backgroundColor: isActive ? 'rgba(255,255,255,0.25)' : 'var(--color-surface-subtle)',
              }}
            >
              {tab.count}
            </span>
          )}
        </button>
      );
    })}
  </div>
);

export const Sidebar = ({
  items = [], // { id, label, icon: Icon, badge, active }
  activeId,
  onSelect,
  adminTitle = "Let's Meet Operations",
  role = 'SUPER_ADMIN',
  onLogout,
}) => (
  <aside
    style={{
      width: '260px',
      height: '100vh',
      backgroundColor: '#FFFFFF',
      borderRight: '1px solid var(--color-border)',
      display: 'flex',
      flexDirection: 'column',
      padding: '24px 16px',
      position: 'sticky',
      top: 0,
      flexShrink: 0,
    }}
  >
    {/* Admin Brand */}
    <div style={{ marginBottom: '28px', paddingLeft: '8px' }}>
      <h2 style={{ fontFamily: 'var(--font-family-brand)', fontSize: '20px', fontWeight: '800' }}>
        Let's Meet<span style={{ color: 'var(--color-primary)' }}>.</span>
      </h2>
      <span style={{
        fontSize: '11px',
        fontWeight: '600',
        color: 'var(--color-primary)',
        textTransform: 'uppercase',
        letterSpacing: '0.05em',
      }}>
        {adminTitle} • {role}
      </span>
    </div>

    {/* Menu Items */}
    <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', flex: 1 }}>
      {items.map((item) => {
        const Icon = item.icon;
        const isActive = activeId === item.id;
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => onSelect(item.id)}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '10px 14px',
              borderRadius: 'var(--radius-md)',
              border: 'none',
              backgroundColor: isActive ? 'var(--color-primary-soft)' : 'transparent',
              color: isActive ? 'var(--color-primary)' : 'var(--color-text-secondary)',
              cursor: 'pointer',
              fontFamily: 'var(--font-family-brand)',
              fontSize: '13px',
              fontWeight: isActive ? '600' : '500',
              textAlign: 'left',
              transition: 'all var(--transition-fast)',
              outline: 'none',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              {Icon && <Icon size={18} />}
              <span>{item.label}</span>
            </div>
            {item.badge !== undefined && (
              <span
                style={{
                  fontSize: '11px',
                  fontWeight: '600',
                  padding: '2px 7px',
                  borderRadius: 'var(--radius-full)',
                  backgroundColor: isActive ? 'var(--color-primary)' : 'var(--color-surface-subtle)',
                  color: isActive ? '#FFFFFF' : 'var(--color-text-primary)',
                }}
              >
                {item.badge}
              </span>
            )}
          </button>
        );
      })}
    </div>

    {/* Bottom Logout */}
    {onLogout && (
      <button
        type="button"
        onClick={onLogout}
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '10px',
          padding: '10px 14px',
          borderRadius: 'var(--radius-md)',
          border: 'none',
          backgroundColor: 'transparent',
          color: 'var(--color-danger)',
          fontSize: '13px',
          fontFamily: 'var(--font-family-brand)',
          fontWeight: '600',
          cursor: 'pointer',
        }}
      >
        <LogOut size={16} />
        <span>Sign Out</span>
      </button>
    )}
  </aside>
);

export const Pagination = ({
  currentPage = 1,
  totalPages = 10,
  onPageChange,
}) => (
  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', padding: '16px 0' }}>
    <button
      type="button"
      onClick={() => onPageChange(Math.max(1, currentPage - 1))}
      disabled={currentPage === 1}
      style={{
        width: '36px',
        height: '36px',
        borderRadius: 'var(--radius-md)',
        border: '1px solid var(--color-border)',
        backgroundColor: '#FFFFFF',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        cursor: currentPage === 1 ? 'not-allowed' : 'pointer',
        color: currentPage === 1 ? 'var(--color-text-tertiary)' : 'var(--color-text-primary)',
      }}
    >
      <ChevronLeft size={16} />
    </button>
    <span style={{ fontSize: '13px', fontFamily: 'var(--font-family-body)', color: 'var(--color-text-secondary)', padding: '0 8px' }}>
      Page <strong>{currentPage}</strong> of <strong>{totalPages}</strong>
    </span>
    <button
      type="button"
      onClick={() => onPageChange(Math.min(totalPages, currentPage + 1))}
      disabled={currentPage === totalPages}
      style={{
        width: '36px',
        height: '36px',
        borderRadius: 'var(--radius-md)',
        border: '1px solid var(--color-border)',
        backgroundColor: '#FFFFFF',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        cursor: currentPage === totalPages ? 'not-allowed' : 'pointer',
        color: currentPage === totalPages ? 'var(--color-text-tertiary)' : 'var(--color-text-primary)',
      }}
    >
      <ChevronRight size={16} />
    </button>
  </div>
);
