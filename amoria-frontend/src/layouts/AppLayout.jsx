import React, { useState, useEffect } from 'react';
import { Outlet, NavLink, useNavigate, useLocation } from 'react-router-dom';
import {
  Compass,
  Users,
  MessageCircle,
  User,
  Shield,
  CreditCard,
  Settings,
  LogOut,
  SlidersHorizontal,
  ChevronDown,
  ShieldAlert,
  Bell,
  CheckCircle,
  Bookmark,
  Eye,
  Sparkles,
  Calendar,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import matchApi from '../api/matchApi';
import notificationApi from '../api/notificationApi';
import { useTranslation } from '../i18n/LanguageContext';
import { Globe } from 'lucide-react';

export const AppLayout = () => {
  const { user, logout, isAdmin } = useAuth();
  const { language, setLanguage } = useTranslation();
  const navigate = useNavigate();
  const location = useLocation();
  const toast = useToast();

  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [unreadMsgCount, setUnreadMsgCount] = useState(0);
  const [unreadNotifCount, setUnreadNotifCount] = useState(0);

  // Poll for counts on navigation
  useEffect(() => {
    const fetchCounters = async () => {
      try {
        const [matchesRes, notifsRes] = await Promise.all([
          matchApi.getMyMatches(),
          notificationApi.getNotifications().catch(() => ({ success: false })),
        ]);

        if (matchesRes.success && Array.isArray(matchesRes.data)) {
          const unread = matchesRes.data.reduce((acc, m) => acc + (m.unreadCount || 0), 0);
          setUnreadMsgCount(unread);
        }

        if (notifsRes.success && Array.isArray(notifsRes.data)) {
          const unreadN = notifsRes.data.filter((n) => !n.read).length;
          setUnreadNotifCount(unreadN);
        }
      } catch {
        // Soft fail
      }
    };

    fetchCounters();
  }, [location.pathname]);

  const handleLogout = async () => {
    await logout();
    toast.info('Signed out successfully.');
    navigate('/login');
  };

  const navLinks = [
    { to: '/discover', label: 'Discover', icon: Compass },
    { to: '/matches', label: 'Matches', icon: Users },
    { to: '/messages', label: 'Messages', icon: MessageCircle, badge: unreadMsgCount },
    { to: '/membership', label: 'Membership', icon: CreditCard },
  ];

  const userInitial = user?.firstName?.charAt(0) || user?.email?.charAt(0)?.toUpperCase() || 'A';
  const displayName = user?.firstName ? `${user.firstName} ${user.lastName || ''}`.trim() : user?.email || 'Member';

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', backgroundColor: 'var(--color-canvas)' }}>
      {/* Top Desktop Navigation */}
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
            padding: '0 20px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          {/* Brand */}
          <NavLink
            to="/discover"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              textDecoration: 'none',
            }}
          >
            <span
              style={{
                fontFamily: 'var(--font-family-brand)',
                fontSize: '22px',
                fontWeight: '800',
                letterSpacing: '-0.02em',
                color: 'var(--color-text-primary)',
              }}
            >
              Amoria<span style={{ color: 'var(--color-primary)' }}>.</span>
            </span>
            <span
              style={{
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
              }}
            >
              Intentional
            </span>
          </NavLink>

          {/* Center Nav Items (Desktop) */}
          <nav
            style={{
              display: 'none',
              alignItems: 'center',
              gap: '4px',
              height: '100%',
            }}
            className="desktop-nav"
          >
            {navLinks.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname.startsWith(item.to);
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  style={{
                    height: '100%',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    padding: '0 16px',
                    color: isActive ? 'var(--color-primary)' : 'var(--color-text-secondary)',
                    borderBottom: isActive ? '3px solid var(--color-primary)' : '3px solid transparent',
                    fontFamily: 'var(--font-family-brand)',
                    fontSize: '14px',
                    fontWeight: isActive ? '600' : '500',
                    transition: 'all var(--transition-fast)',
                    position: 'relative',
                  }}
                >
                  <Icon size={18} />
                  <span>{item.label}</span>
                  {item.badge > 0 && (
                    <span
                      style={{
                        backgroundColor: 'var(--color-primary)',
                        color: '#FFFFFF',
                        fontSize: '10px',
                        fontWeight: '700',
                        padding: '1px 6px',
                        borderRadius: 'var(--radius-full)',
                      }}
                    >
                      {item.badge}
                    </span>
                  )}
                </NavLink>
              );
            })}
          </nav>

          {/* Right Tools & User Dropdown */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            {/* Language Switcher Pill */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '4px',
                backgroundColor: 'var(--color-surface-subtle)',
                borderRadius: 'var(--radius-full)',
                padding: '4px 8px',
                border: '1px solid var(--color-border)',
              }}
              title="Select Platform Language"
            >
              <Globe size={14} color="var(--color-text-secondary)" />
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                aria-label="Language selection"
                style={{
                  background: 'transparent',
                  border: 'none',
                  fontSize: '12px',
                  fontWeight: '600',
                  color: 'var(--color-text-secondary)',
                  cursor: 'pointer',
                  outline: 'none',
                  fontFamily: 'var(--font-family-brand)',
                }}
              >
                <option value="en">English</option>
                <option value="hi">हिंदी</option>
                <option value="mr">मराठी</option>
              </select>
            </div>

            {/* Notifications Bell */}
            <NavLink
              to="/notifications"
              style={{
                position: 'relative',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: '40px',
                height: '40px',
                borderRadius: 'var(--radius-full)',
                backgroundColor: location.pathname === '/notifications' ? 'var(--color-primary-soft)' : 'var(--color-surface-subtle)',
                color: location.pathname === '/notifications' ? 'var(--color-primary)' : 'var(--color-text-secondary)',
              }}
              title="Notifications"
            >
              <Bell size={18} />
              {unreadNotifCount > 0 && (
                <span
                  style={{
                    position: 'absolute',
                    top: '8px',
                    right: '8px',
                    width: '8px',
                    height: '8px',
                    borderRadius: 'var(--radius-full)',
                    backgroundColor: 'var(--color-primary)',
                  }}
                />
              )}
            </NavLink>

            {/* Profile Avatar & Dropdown Trigger */}
            <div style={{ position: 'relative' }}>
              <button
                onClick={() => setUserMenuOpen((prev) => !prev)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  backgroundColor: 'transparent',
                  border: 'none',
                  cursor: 'pointer',
                  padding: '4px 6px',
                  borderRadius: 'var(--radius-md)',
                  outline: 'none',
                }}
              >
                <div
                  style={{
                    width: '36px',
                    height: '36px',
                    borderRadius: 'var(--radius-full)',
                    backgroundColor: 'var(--color-primary)',
                    color: '#FFFFFF',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontWeight: '700',
                    fontSize: '14px',
                    fontFamily: 'var(--font-family-brand)',
                    overflow: 'hidden',
                  }}
                >
                  {user?.primaryPhotoUrl ? (
                    <img
                      src={user.primaryPhotoUrl}
                      alt={displayName}
                      style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                      onError={(e) => {
                        e.currentTarget.style.display = 'none';
                      }}
                    />
                  ) : (
                    userInitial
                  )}
                </div>
                <div style={{ display: 'none', flexDirection: 'column', textAlign: 'left' }} className="user-name-text">
                  <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <span style={{ fontSize: '13px', fontWeight: '600', color: 'var(--color-text-primary)' }}>
                      {displayName}
                    </span>
                    {user?.isVerified && (
                      <CheckCircle size={14} color="var(--color-accent-gold)" />
                    )}
                  </div>
                  <span style={{ fontSize: '11px', color: 'var(--color-text-tertiary)' }}>
                    {user?.role === 'ROLE_SUPER_ADMIN' ? 'Super Admin' : user?.role === 'ROLE_ADMIN' ? 'Admin' : 'Member'}
                  </span>
                </div>
                <ChevronDown size={14} color="var(--color-text-tertiary)" />
              </button>

              {/* User Dropdown Menu */}
              {userMenuOpen && (
                <>
                  <div
                    style={{ position: 'fixed', inset: 0, zIndex: 'var(--z-dropdown)' }}
                    onClick={() => setUserMenuOpen(false)}
                  />
                  <div
                    style={{
                      position: 'absolute',
                      right: 0,
                      top: 'calc(100% + 8px)',
                      backgroundColor: '#FFFFFF',
                      borderRadius: 'var(--radius-lg)',
                      border: '1px solid var(--color-border)',
                      boxShadow: 'var(--shadow-float)',
                      width: '220px',
                      padding: '6px',
                      zIndex: 'var(--z-dropdown)',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '2px',
                    }}
                  >
                    <div style={{ padding: '10px 12px', borderBottom: '1px solid var(--color-border)', marginBottom: '4px' }}>
                      <div style={{ fontSize: '13px', fontWeight: '700', color: 'var(--color-text-primary)' }}>
                        {displayName}
                      </div>
                      <div style={{ fontSize: '11px', color: 'var(--color-text-secondary)', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {user?.email}
                      </div>
                    </div>

                    <button
                      onClick={() => {
                        setUserMenuOpen(false);
                        navigate('/profile');
                      }}
                      className="menu-btn"
                    >
                      <User size={16} />
                      <span>My Profile</span>
                    </button>

                    <button
                      onClick={() => {
                        setUserMenuOpen(false);
                        navigate('/favorites');
                      }}
                      className="menu-btn"
                    >
                      <Bookmark size={16} />
                      <span>Curated Favorites</span>
                    </button>

                    <button
                      onClick={() => {
                        setUserMenuOpen(false);
                        navigate('/visitors');
                      }}
                      className="menu-btn"
                    >
                      <Eye size={16} />
                      <span>Profile Visitors</span>
                    </button>

                    <button
                      onClick={() => {
                        setUserMenuOpen(false);
                        navigate('/questionnaire');
                      }}
                      className="menu-btn"
                    >
                      <Sparkles size={16} />
                      <span>Compatibility Questionnaire</span>
                    </button>

                    <button
                      onClick={() => {
                        setUserMenuOpen(false);
                        navigate('/dates');
                      }}
                      className="menu-btn"
                    >
                      <Calendar size={16} />
                      <span>First Date Journey</span>
                    </button>

                    <button
                      onClick={() => {
                        setUserMenuOpen(false);
                        navigate('/verification');
                      }}
                      className="menu-btn"
                    >
                      <Shield size={16} />
                      <span>Identity Verification</span>
                    </button>

                    <button
                      onClick={() => {
                        setUserMenuOpen(false);
                        navigate('/membership');
                      }}
                      className="menu-btn"
                    >
                      <CreditCard size={16} />
                      <span>Membership & Plans</span>
                    </button>

                    <button
                      onClick={() => {
                        setUserMenuOpen(false);
                        navigate('/safety');
                      }}
                      className="menu-btn"
                    >
                      <ShieldAlert size={16} />
                      <span>Safety & Blocked List</span>
                    </button>

                    <button
                      onClick={() => {
                        setUserMenuOpen(false);
                        navigate('/settings');
                      }}
                      className="menu-btn"
                    >
                      <Settings size={16} />
                      <span>Account Settings</span>
                    </button>

                    {isAdmin && (
                      <button
                        onClick={() => {
                          setUserMenuOpen(false);
                          navigate('/admin');
                        }}
                        className="menu-btn"
                        style={{ color: 'var(--color-primary)', fontWeight: '600' }}
                      >
                        <Shield size={16} />
                        <span>Admin Console</span>
                      </button>
                    )}

                    <div style={{ height: '1px', backgroundColor: 'var(--color-border)', margin: '4px 0' }} />

                    <button
                      onClick={() => {
                        setUserMenuOpen(false);
                        handleLogout();
                      }}
                      className="menu-btn"
                      style={{ color: 'var(--color-danger)' }}
                    >
                      <LogOut size={16} />
                      <span>Sign Out</span>
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Main Page Content */}
      <main style={{ flex: 1, display: 'flex', flexDirection: 'column', paddingBottom: '72px' }} className="app-main">
        <Outlet />
      </main>

      {/* Mobile Bottom Navigation */}
      <nav
        style={{
          position: 'fixed',
          bottom: 0,
          left: 0,
          right: 0,
          height: 'calc(var(--bottom-nav-height) + env(safe-area-inset-bottom, 0px))',
          paddingBottom: 'env(safe-area-inset-bottom, 0px)',
          backgroundColor: '#FFFFFF',
          borderTop: '1px solid var(--color-border)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-around',
          zIndex: 'var(--z-bottom-nav)',
          boxShadow: '0 -2px 10px rgba(31, 36, 44, 0.05)',
        }}
        className="mobile-bottom-nav"
      >
        <NavLink
          to="/discover"
          className={({ isActive }) => `bottom-nav-item ${isActive ? 'active' : ''}`}
        >
          <Compass size={22} />
          <span>Discover</span>
        </NavLink>

        <NavLink
          to="/matches"
          className={({ isActive }) => `bottom-nav-item ${isActive ? 'active' : ''}`}
        >
          <Users size={22} />
          <span>Matches</span>
        </NavLink>

        <NavLink
          to="/messages"
          className={({ isActive }) => `bottom-nav-item ${isActive ? 'active' : ''}`}
          style={{ position: 'relative' }}
        >
          <div style={{ position: 'relative' }}>
            <MessageCircle size={22} />
            {unreadMsgCount > 0 && (
              <span
                style={{
                  position: 'absolute',
                  top: '-4px',
                  right: '-6px',
                  backgroundColor: 'var(--color-primary)',
                  color: '#FFFFFF',
                  fontSize: '9px',
                  fontWeight: '700',
                  borderRadius: 'var(--radius-full)',
                  padding: '1px 4px',
                }}
              >
                {unreadMsgCount}
              </span>
            )}
          </div>
          <span>Messages</span>
        </NavLink>

        <NavLink
          to="/membership"
          className={({ isActive }) => `bottom-nav-item ${isActive ? 'active' : ''}`}
        >
          <CreditCard size={22} />
          <span>Plans</span>
        </NavLink>

        <NavLink
          to="/profile"
          className={({ isActive }) => `bottom-nav-item ${isActive ? 'active' : ''}`}
        >
          <User size={22} />
          <span>Profile</span>
        </NavLink>
      </nav>

      {/* Responsive Inline CSS */}
      <style>{`
        @media (min-width: 820px) {
          .desktop-nav {
            display: flex !important;
          }
          .user-name-text {
            display: flex !important;
          }
          .mobile-bottom-nav {
            display: none !important;
          }
          .app-main {
            padding-bottom: 24px !important;
          }
        }
        @media (max-width: 819px) {
          .desktop-nav {
            display: none !important;
          }
          .user-name-text {
            display: none !important;
          }
          .mobile-bottom-nav {
            display: flex !important;
          }
          .app-main {
            padding-bottom: calc(var(--bottom-nav-height) + 16px + env(safe-area-inset-bottom, 0px)) !important;
          }
        }
        .menu-btn {
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 8px 12px;
          border-radius: var(--radius-sm);
          border: none;
          background: transparent;
          color: var(--color-text-primary);
          font-size: 13px;
          font-family: var(--font-family-body);
          cursor: pointer;
          width: 100%;
          text-align: left;
          transition: background var(--transition-fast);
        }
        .menu-btn:hover {
          background-color: var(--color-surface-subtle);
        }
        .bottom-nav-item {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 3px;
          color: var(--color-text-tertiary);
          font-size: 11px;
          font-family: var(--font-family-brand);
          font-weight: 500;
          text-decoration: none;
          padding: 6px 12px;
          min-width: 44px;
          min-height: 44px;
          transition: color var(--transition-fast);
        }
        .bottom-nav-item.active {
          color: var(--color-primary);
          font-weight: 600;
        }
      `}</style>
    </div>
  );
};

export default AppLayout;
