import React from 'react';
import {
  Compass,
  Heart,
  Users,
  MessageCircle,
  User,
  Shield,
  Bell,
  Search,
  ChevronLeft,
  ChevronRight,
  LogOut,
  SlidersHorizontal,
} from 'lucide-react';
import { VerificationBadge } from './Badges';

export const DesktopNav = ({
  activeTab = 'discover',
  onTabChange,
  unreadMessages = 1,
  pendingLikes = 4,
  mutualMatches = 2,
  user = { name: 'Julian M.', avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80', verified: true },
  onOpenFilters,
}) => {
  const tabs = [
    { id: 'discover', label: 'Discover', icon: Compass },
    { id: 'likes', label: 'Likes Received', icon: Heart, badge: pendingLikes },
    { id: 'matches', label: 'Matches', icon: Users, badge: mutualMatches },
    { id: 'messages', label: 'Messages', icon: MessageCircle, badge: unreadMessages },
  ];

  return (
    <header
      style={{
        height: 'var(--header-height)',
        backgroundColor: '#FFFFFF',
        borderBottom: '1px solid var(--color-border)',
        position: 'sticky',
        top: 0,
        zIndex: 'var(--z-sticky)',
        boxShadow: 'var(--shadow-subtle)',
      }}
    >
      <div
        style={{
          maxWidth: 'var(--container-max-width)',
          height: '100%',
          margin: '0 auto',
          padding: '0 24px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        {/* Brand Logo */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
          <span style={{
            fontFamily: 'var(--font-family-brand)',
            fontSize: '22px',
            fontWeight: '800',
            letterSpacing: '-0.02em',
            color: 'var(--color-text-primary)',
          }}>
            Amoria<span style={{ color: 'var(--color-primary)' }}>.</span>
          </span>
          <span style={{
            fontSize: '11px',
            fontFamily: 'var(--font-family-brand)',
            fontWeight: '600',
            letterSpacing: '0.04em',
            textTransform: 'uppercase',
            color: 'var(--color-accent-gold)',
            backgroundColor: 'var(--color-accent-gold-soft)',
            padding: '2px 8px',
            borderRadius: 'var(--radius-full)',
            border: '1px solid var(--color-accent-gold-border)',
          }}>
            Intentional
          </span>
        </div>

        {/* Center Navigation Tabs */}
        <nav style={{ display: 'flex', alignItems: 'center', gap: '8px', height: '100%' }}>
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => onTabChange && onTabChange(tab.id)}
                style={{
                  height: '100%',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  padding: '0 16px',
                  backgroundColor: 'transparent',
                  border: 'none',
                  borderBottom: isActive ? '3px solid var(--color-primary)' : '3px solid transparent',
                  color: isActive ? 'var(--color-primary)' : 'var(--color-text-secondary)',
                  fontFamily: 'var(--font-family-brand)',
                  fontSize: '14px',
                  fontWeight: isActive ? '600' : '500',
                  cursor: 'pointer',
                  transition: 'all var(--transition-fast)',
                }}
              >
                <Icon size={18} />
                <span>{tab.label}</span>
                {tab.badge > 0 && (
                  <span
                    style={{
                      backgroundColor: isActive ? 'var(--color-primary)' : 'var(--color-surface-subtle)',
                      color: isActive ? '#FFFFFF' : 'var(--color-text-primary)',
                      fontSize: '11px',
                      fontWeight: '700',
                      padding: '2px 7px',
                      borderRadius: 'var(--radius-full)',
                      border: isActive ? 'none' : '1px solid var(--color-border)',
                    }}
                  >
                    {tab.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Right Tools & User Avatar */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
          {onOpenFilters && (
            <button
              onClick={onOpenFilters}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                padding: '8px 12px',
                borderRadius: 'var(--radius-lg)',
                border: '1px solid var(--color-border)',
                backgroundColor: 'var(--color-surface-subtle)',
                color: 'var(--color-text-secondary)',
                fontSize: '13px',
                cursor: 'pointer',
                fontFamily: 'var(--font-family-brand)',
                fontWeight: '500',
              }}
            >
              <SlidersHorizontal size={15} />
              <span>Filters</span>
            </button>
          )}

          {/* User Avatar with Verification and Online Dot */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer' }}>
            <div style={{ position: 'relative' }}>
              <img
                src={user.avatarUrl}
                alt={user.name}
                style={{
                  width: '38px',
                  height: '38px',
                  borderRadius: 'var(--radius-full)',
                  objectFit: 'cover',
                  border: '1.5px solid var(--color-border)',
                }}
              />
              <div
                style={{
                  position: 'absolute',
                  bottom: '0',
                  right: '0',
                  width: '10px',
                  height: '10px',
                  borderRadius: 'var(--radius-full)',
                  backgroundColor: 'var(--color-success)',
                  border: '1.5px solid #FFFFFF',
                }}
              />
            </div>
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                <span style={{ fontSize: '13px', fontWeight: '600', color: 'var(--color-text-primary)' }}>
                  {user.name}
                </span>
                {user.verified && <VerificationBadge size="sm" showText={false} />}
              </div>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};

export const MobileBottomNav = ({
  activeTab = 'discover',
  onTabChange,
  unreadMessages = 1,
  pendingLikes = 4,
}) => {
  const tabs = [
    { id: 'discover', label: 'Discover', icon: Compass },
    { id: 'likes', label: 'Likes', icon: Heart, badge: pendingLikes },
    { id: 'matches', label: 'Matches', icon: Users },
    { id: 'messages', label: 'Messages', icon: MessageCircle, badge: unreadMessages },
    { id: 'profile', label: 'Profile', icon: User },
  ];

  return (
    <nav
      style={{
        position: 'fixed',
        bottom: 0,
        left: 0,
        right: 0,
        height: 'var(--bottom-nav-height)',
        backgroundColor: '#FFFFFF',
        borderTop: '1px solid var(--color-border)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-around',
        zIndex: 'var(--z-bottom-nav)',
        boxShadow: '0 -2px 10px rgba(31, 36, 44, 0.05)',
      }}
    >
      {tabs.map((tab) => {
        const Icon = tab.icon;
        const isActive = activeTab === tab.id;
        return (
          <button
            key={tab.id}
            onClick={() => onTabChange && onTabChange(tab.id)}
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '4px',
              backgroundColor: 'transparent',
              border: 'none',
              color: isActive ? 'var(--color-primary)' : 'var(--color-text-tertiary)',
              cursor: 'pointer',
              position: 'relative',
              padding: '6px 12px',
            }}
          >
            <div style={{ position: 'relative' }}>
              <Icon size={22} strokeWidth={isActive ? 2.4 : 1.8} />
              {tab.badge > 0 && (
                <span
                  style={{
                    position: 'absolute',
                    top: '-4px',
                    right: '-6px',
                    width: '16px',
                    height: '16px',
                    borderRadius: 'var(--radius-full)',
                    backgroundColor: 'var(--color-primary)',
                    color: '#FFFFFF',
                    fontSize: '10px',
                    fontWeight: '700',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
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
          onClick={() => onChange(tab.id)}
          style={{
            padding: variant === 'pill' ? '8px 16px' : '12px 4px',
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
  adminTitle = 'Amoria Admin',
  role = 'SUPER_ADMIN',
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
        Amoria<span style={{ color: 'var(--color-primary)' }}>.</span>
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
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              {Icon && <Icon size={18} />}
              <span>{item.label}</span>
            </div>
            {item.badge && (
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
    <button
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
  </aside>
);

export const Pagination = ({
  currentPage = 1,
  totalPages = 10,
  onPageChange,
}) => (
  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', padding: '16px 0' }}>
    <button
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
