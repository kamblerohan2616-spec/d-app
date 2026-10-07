import React, { useState, useEffect } from 'react';
import { Outlet, NavLink, useNavigate, useLocation } from 'react-router-dom';
import {
  Compass,
  Users,
  MessageCircle,
  Calendar,
  Eye,
  Bookmark,
  Bell,
  User,
  Shield,
  CreditCard,
  Settings,
  LogOut,
  Sparkles,
  ShieldAlert,
  Globe,
  Check,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTranslation } from '../i18n/LanguageContext';
import notificationApi from '../api/notificationApi';
import chatApi from '../api/chatApi';
import datePlanApi from '../api/datePlanApi';
import { VerificationBadge } from '../components/ui/Badges';

export const AppLayout = () => {
  const { user, logout, isAdmin } = useAuth();
  const { t, language, setLanguage, availableLanguages } = useTranslation();
  const navigate = useNavigate();
  const location = useLocation();

  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [langMenuOpen, setLangMenuOpen] = useState(false);
  const [unreadNotifCount, setUnreadNotifCount] = useState(0);
  const [unreadMsgCount, setUnreadMsgCount] = useState(0);
  const [unreadDatesCount, setUnreadDatesCount] = useState(0);

  // Poll unread counts periodically
  useEffect(() => {
    let isMounted = true;

    const fetchCounts = async () => {
      try {
        const [notifRes, chatRes, datesRes] = await Promise.allSettled([
          notificationApi.getUnreadCount(),
          chatApi.getUnreadCount(),
          datePlanApi.getMyDates(),
        ]);

        if (!isMounted) return;

        if (notifRes.status === 'fulfilled' && notifRes.value?.success) {
          setUnreadNotifCount(notifRes.value.data || 0);
        }
        if (chatRes.status === 'fulfilled' && chatRes.value?.success) {
          setUnreadMsgCount(chatRes.value.data || 0);
        }
        if (datesRes.status === 'fulfilled' && datesRes.value?.data) {
          // Count pending dates
          const pending = datesRes.value.data.filter((d) => d.status === 'PENDING').length;
          setUnreadDatesCount(pending);
        }
      } catch {
        // Non-critical background count sync
      }
    };

    fetchCounts();
    const interval = setInterval(fetchCounts, 30000);
    return () => {
      isMounted = false;
      clearInterval(interval);
    };
  }, []);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const languageLabels = {
    en: 'English',
    hi: 'हिंदी',
    mr: 'मराठी',
  };

  const navLinks = [
    { to: '/discover', label: t('nav.discover', 'Discover'), icon: Compass },
    { to: '/matches', label: t('nav.matches', 'Matches'), icon: Users },
    {
      to: '/messages',
      label: t('nav.messages', 'Messages'),
      icon: MessageCircle,
      badge: unreadMsgCount,
    },
    {
      to: '/dates',
      label: t('nav.dates', 'Dates'),
      icon: Calendar,
      badge: unreadDatesCount,
    },
    { to: '/visitors', label: t('nav.visitors', 'Visitors'), icon: Eye },
    { to: '/favorites', label: t('nav.favorites', 'Favorites'), icon: Bookmark },
    { to: '/matchmaker', label: t('nav.matchmaker', 'Matchmaker'), icon: Sparkles },
  ];

  const mobileNavTabs = [
    { to: '/discover', label: t('nav.discover', 'Discover'), icon: Compass },
    { to: '/matches', label: t('nav.matches', 'Matches'), icon: Users },
    {
      to: '/messages',
      label: t('nav.messages', 'Messages'),
      icon: MessageCircle,
      badge: unreadMsgCount,
    },
    {
      to: '/dates',
      label: t('nav.dates', 'Dates'),
      icon: Calendar,
      badge: unreadDatesCount,
    },
    { to: '/profile', label: t('nav.profile', 'Profile'), icon: User },
  ];

  return (
    <div style={{ minHeight: '100vh', minHeight: '100dvh', backgroundColor: 'var(--color-canvas)', display: 'flex', flexDirection: 'column' }}>
      {/* Top Header */}
      <header
        style={{
          height: 'var(--header-height)',
          position: 'sticky',
          top: 0,
          zIndex: 'var(--z-sticky)',
        }}
        className="glass-header"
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
            gap: '16px',
          }}
        >
          {/* Brand Logo */}
          <NavLink to="/discover" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span
              style={{
                fontFamily: 'var(--font-family-brand)',
                fontSize: '23px',
                fontWeight: '800',
                letterSpacing: '-0.02em',
                color: 'var(--color-text-primary)',
              }}
            >
              Amoria<span style={{ color: 'var(--color-primary)' }}>.</span>
            </span>
            <span
              style={{
                fontSize: '10px',
                fontFamily: 'var(--font-family-brand)',
                fontWeight: '700',
                letterSpacing: '0.06em',
                textTransform: 'uppercase',
                color: 'var(--color-accent-gold-text)',
                backgroundColor: 'var(--color-accent-gold-soft)',
                padding: '2px 8px',
                borderRadius: 'var(--radius-full)',
                border: '1px solid var(--color-accent-gold-border)',
              }}
            >
              Intentional
            </span>
          </NavLink>

          {/* Desktop Navigation Links */}
          <nav style={{ display: 'flex', alignItems: 'center', gap: '4px' }} className="desktop-nav">
            {navLinks.map((link) => {
              const Icon = link.icon;
              const isActive = location.pathname.startsWith(link.to);

              return (
                <NavLink
                  key={link.to}
                  to={link.to}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '7px',
                    padding: '8px 14px',
                    borderRadius: 'var(--radius-full)',
                    fontSize: '13.5px',
                    fontFamily: 'var(--font-family-brand)',
                    fontWeight: isActive ? '600' : '500',
                    color: isActive ? 'var(--color-primary)' : 'var(--color-text-secondary)',
                    backgroundColor: isActive ? 'var(--color-primary-soft)' : 'transparent',
                    transition: 'all var(--transition-fast)',
                    position: 'relative',
                  }}
                  onMouseEnter={(e) => {
                    if (!isActive) {
                      e.currentTarget.style.color = 'var(--color-text-primary)';
                      e.currentTarget.style.backgroundColor = 'var(--color-surface-subtle)';
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (!isActive) {
                      e.currentTarget.style.color = 'var(--color-text-secondary)';
                      e.currentTarget.style.backgroundColor = 'transparent';
                    }
                  }}
                >
                  <Icon size={17} strokeWidth={isActive ? 2.4 : 1.8} />
                  <span>{link.label}</span>
                  {link.badge > 0 && (
                    <span
                      style={{
                        backgroundColor: 'var(--color-primary)',
                        color: '#FFFFFF',
                        fontSize: '10px',
                        fontWeight: '700',
                        borderRadius: 'var(--radius-full)',
                        padding: '1px 6px',
                        minWidth: '16px',
                        textAlign: 'center',
                      }}
                    >
                      {link.badge}
                    </span>
                  )}
                </NavLink>
              );
            })}
          </nav>

          {/* Right Controls: Notifications, Language, Profile */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            {/* Notification Bell */}
            <NavLink
              to="/notifications"
              style={{
                width: '40px',
                height: '40px',
                borderRadius: 'var(--radius-full)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'var(--color-text-secondary)',
                backgroundColor: 'var(--color-surface)',
                border: '1.5px solid var(--color-border)',
                position: 'relative',
                transition: 'all var(--transition-fast)',
              }}
              title="Notifications"
              aria-label="Notifications"
            >
              <Bell size={18} />
              {unreadNotifCount > 0 && (
                <span
                  style={{
                    position: 'absolute',
                    top: '-2px',
                    right: '-2px',
                    backgroundColor: 'var(--color-primary)',
                    color: '#FFFFFF',
                    fontSize: '10px',
                    fontWeight: '700',
                    borderRadius: 'var(--radius-full)',
                    minWidth: '16px',
                    height: '16px',
                    padding: '0 4px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    boxShadow: '0 1px 4px rgba(184, 50, 79, 0.3)',
                  }}
                >
                  {unreadNotifCount}
                </span>
              )}
            </NavLink>

            {/* Language Switcher */}
            <div style={{ position: 'relative' }}>
              <button
                type="button"
                onClick={() => setLangMenuOpen(!langMenuOpen)}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  padding: '6px 12px',
                  borderRadius: 'var(--radius-full)',
                  backgroundColor: 'var(--color-surface)',
                  border: '1.5px solid var(--color-border)',
                  color: 'var(--color-text-primary)',
                  fontSize: '12.5px',
                  fontFamily: 'var(--font-family-brand)',
                  fontWeight: '600',
                  cursor: 'pointer',
                  height: '40px',
                  outline: 'none',
                  transition: 'all var(--transition-fast)',
                }}
                onMouseEnter={(e) => (e.currentTarget.style.borderColor = 'var(--color-border-hover)')}
                onMouseLeave={(e) => (e.currentTarget.style.borderColor = 'var(--color-border)')}
                title="Change language"
              >
                <Globe size={16} color="var(--color-primary)" />
                <span>{languageLabels[language] || 'English'}</span>
              </button>

              {langMenuOpen && (
                <>
                  <div
                    style={{ position: 'fixed', inset: 0, zIndex: 'var(--z-dropdown)' }}
                    onClick={() => setLangMenuOpen(false)}
                  />
                  <div
                    style={{
                      position: 'absolute',
                      right: 0,
                      top: 'calc(100% + 6px)',
                      backgroundColor: '#FFFFFF',
                      borderRadius: 'var(--radius-md)',
                      border: '1px solid var(--color-border)',
                      boxShadow: 'var(--shadow-float)',
                      width: '160px',
                      padding: '6px',
                      zIndex: 'var(--z-dropdown)',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '2px',
                      animation: 'fadeIn var(--transition-fast)',
                    }}
                  >
                    {availableLanguages.map((langKey) => (
                      <button
                        key={langKey}
                        type="button"
                        onClick={() => {
                          setLanguage(langKey);
                          setLangMenuOpen(false);
                        }}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          padding: '8px 12px',
                          borderRadius: 'var(--radius-sm)',
                          border: 'none',
                          backgroundColor: language === langKey ? 'var(--color-primary-soft)' : 'transparent',
                          color: language === langKey ? 'var(--color-primary)' : 'var(--color-text-primary)',
                          fontSize: '13px',
                          fontWeight: language === langKey ? '600' : '400',
                          cursor: 'pointer',
                          textAlign: 'left',
                          width: '100%',
                        }}
                      >
                        <span>{languageLabels[langKey]}</span>
                        {language === langKey && <Check size={14} strokeWidth={2.5} />}
                      </button>
                    ))}
                  </div>
                </>
              )}
            </div>

            {/* Profile Dropdown Trigger */}
            <div style={{ position: 'relative' }}>
              <button
                type="button"
                onClick={() => setUserMenuOpen(!userMenuOpen)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  padding: '3px 8px 3px 3px',
                  borderRadius: 'var(--radius-full)',
                  border: '1.5px solid var(--color-border)',
                  backgroundColor: 'var(--color-surface)',
                  cursor: 'pointer',
                  outline: 'none',
                  transition: 'all var(--transition-fast)',
                }}
                onMouseEnter={(e) => (e.currentTarget.style.borderColor = 'var(--color-border-hover)')}
                onMouseLeave={(e) => (e.currentTarget.style.borderColor = 'var(--color-border)')}
              >
                <div
                  style={{
                    width: '32px',
                    height: '32px',
                    borderRadius: 'var(--radius-full)',
                    backgroundColor: 'var(--color-primary-soft)',
                    color: 'var(--color-primary)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontFamily: 'var(--font-family-brand)',
                    fontWeight: '700',
                    fontSize: '13px',
                    overflow: 'hidden',
                  }}
                >
                  {user?.primaryPhotoUrl ? (
                    <img
                      src={user.primaryPhotoUrl}
                      alt={user.firstName || 'Profile'}
                      style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    />
                  ) : (
                    <span>{(user?.firstName || user?.email || 'M').charAt(0).toUpperCase()}</span>
                  )}
                </div>
                <span
                  style={{
                    fontSize: '13px',
                    fontWeight: '600',
                    fontFamily: 'var(--font-family-brand)',
                    color: 'var(--color-text-primary)',
                    maxWidth: '100px',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                  }}
                  className="user-name-text"
                >
                  {user?.firstName || 'Member'}
                </span>
              </button>

              {/* Profile Dropdown Menu */}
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
                      boxShadow: 'var(--shadow-modal)',
                      width: '260px',
                      padding: '8px',
                      zIndex: 'var(--z-dropdown)',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '3px',
                      animation: 'fadeIn var(--transition-fast)',
                    }}
                  >
                    {/* User Quick Info */}
                    <div
                      style={{
                        padding: '10px 12px',
                        borderBottom: '1px solid var(--color-border)',
                        marginBottom: '4px',
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                        <span style={{ fontFamily: 'var(--font-family-brand)', fontSize: '14px', fontWeight: '700', color: 'var(--color-text-primary)' }}>
                          {user?.firstName ? `${user.firstName} ${user.lastName || ''}`.trim() : user?.email}
                        </span>
                        <VerificationBadge status={user?.verificationStatus || (user?.isVerified ? 'APPROVED' : 'NOT_SUBMITTED')} size="sm" showText={false} />
                      </div>
                      <span style={{ fontSize: '11px', color: 'var(--color-text-tertiary)', wordBreak: 'break-all' }}>
                        {user?.email}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        setUserMenuOpen(false);
                        navigate('/profile');
                      }}
                      className="menu-btn"
                    >
                      <User size={16} />
                      <span>{t('nav.profile', 'Your Profile')}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setUserMenuOpen(false);
                        navigate('/matchmaker');
                      }}
                      className="menu-btn"
                    >
                      <Sparkles size={16} />
                      <span>{t('nav.matchmaker', 'Matchmaker Services')}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setUserMenuOpen(false);
                        navigate('/questionnaire');
                      }}
                      className="menu-btn"
                    >
                      <Sparkles size={16} />
                      <span>{t('nav.questionnaire', '5-Pillar Questionnaire')}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setUserMenuOpen(false);
                        navigate('/dates');
                      }}
                      className="menu-btn"
                    >
                      <Calendar size={16} />
                      <span>{t('nav.dates', 'First Date Journey')}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setUserMenuOpen(false);
                        navigate('/verification');
                      }}
                      className="menu-btn"
                    >
                      <Shield size={16} />
                      <span>{t('nav.verification', 'Identity Verification')}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setUserMenuOpen(false);
                        navigate('/membership');
                      }}
                      className="menu-btn"
                    >
                      <CreditCard size={16} />
                      <span>{t('nav.membership', 'Membership & Plans')}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setUserMenuOpen(false);
                        navigate('/safety');
                      }}
                      className="menu-btn"
                    >
                      <ShieldAlert size={16} />
                      <span>{t('nav.safety', 'Safety & Blocked List')}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setUserMenuOpen(false);
                        navigate('/settings');
                      }}
                      className="menu-btn"
                    >
                      <Settings size={16} />
                      <span>{t('nav.settings', 'Account Settings')}</span>
                    </button>

                    {isAdmin && (
                      <button
                        type="button"
                        onClick={() => {
                          setUserMenuOpen(false);
                          navigate('/admin');
                        }}
                        className="menu-btn"
                        style={{ color: 'var(--color-primary)', fontWeight: '600' }}
                      >
                        <Shield size={16} />
                        <span>{t('nav.admin', 'Admin Console')}</span>
                      </button>
                    )}

                    <div style={{ height: '1px', backgroundColor: 'var(--color-border)', margin: '4px 0' }} />

                    <button
                      type="button"
                      onClick={() => {
                        setUserMenuOpen(false);
                        handleLogout();
                      }}
                      className="menu-btn"
                      style={{ color: 'var(--color-danger)' }}
                    >
                      <LogOut size={16} />
                      <span>{t('nav.logout', 'Sign Out')}</span>
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Main Page Content */}
      <main style={{ flex: 1, display: 'flex', flexDirection: 'column' }} className="app-main">
        <Outlet />
      </main>

      {/* Mobile Bottom Navigation (Strictly Follows Section 6 of Specification) */}
      <nav
        style={{
          position: 'fixed',
          bottom: 0,
          left: 0,
          right: 0,
          height: 'calc(var(--bottom-nav-height) + env(safe-area-inset-bottom, 0px))',
          paddingBottom: 'env(safe-area-inset-bottom, 0px)',
          backgroundColor: 'rgba(255, 255, 255, 0.98)',
          backdropFilter: 'blur(16px)',
          WebkitBackdropFilter: 'blur(16px)',
          borderTop: '1px solid var(--color-border)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-around',
          zIndex: 'var(--z-bottom-nav)',
          boxShadow: '0 -2px 12px rgba(28, 32, 36, 0.05)',
        }}
        className="mobile-bottom-nav"
      >
        {mobileNavTabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = location.pathname.startsWith(tab.to);

          return (
            <NavLink
              key={tab.to}
              to={tab.to}
              className={`bottom-nav-item ${isActive ? 'active' : ''}`}
            >
              <div style={{ position: 'relative' }}>
                <Icon size={21} strokeWidth={isActive ? 2.4 : 1.8} />
                {tab.badge > 0 && (
                  <span
                    style={{
                      position: 'absolute',
                      top: '-4px',
                      right: '-7px',
                      backgroundColor: 'var(--color-primary)',
                      color: '#FFFFFF',
                      fontSize: '9px',
                      fontWeight: '700',
                      borderRadius: 'var(--radius-full)',
                      padding: '1px 4px',
                      minWidth: '15px',
                      textAlign: 'center',
                    }}
                  >
                    {tab.badge}
                  </span>
                )}
              </div>
              <span>{tab.label}</span>
            </NavLink>
          );
        })}
      </nav>

      {/* Inline Responsive Styles */}
      <style>{`
        @media (min-width: 820px) {
          .desktop-nav {
            display: flex !important;
          }
          .user-name-text {
            display: inline-block !important;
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
          justifyContent: center;
          gap: 3px;
          color: var(--color-text-tertiary);
          font-size: 11px;
          font-family: var(--font-family-brand);
          font-weight: 500;
          text-decoration: none;
          padding: 6px 12px;
          min-width: 52px;
          min-height: 48px;
          transition: color var(--transition-fast), transform var(--transition-fast);
          position: relative;
        }
        .bottom-nav-item:active {
          transform: scale(0.92);
        }
        .bottom-nav-item.active {
          color: var(--color-primary);
          font-weight: 700;
          transform: translateY(-1px);
        }
        .bottom-nav-item.active svg {
          filter: drop-shadow(0 2px 6px rgba(184, 50, 79, 0.32));
        }
      `}</style>
    </div>
  );
};

export default AppLayout;
