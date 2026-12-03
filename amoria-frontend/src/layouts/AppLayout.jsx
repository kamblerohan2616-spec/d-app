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
  Ticket,
  Crown,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTranslation } from '../i18n/LanguageContext';
import { useToast } from '../context/ToastContext';
import wsService from '../api/websocket';
import notificationApi from '../api/notificationApi';
import chatApi from '../api/chatApi';
import datePlanApi from '../api/datePlanApi';
import { VerificationBadge } from '../components/ui/Badges';

export const AppLayout = () => {
  const { user, logout, isAdmin } = useAuth();
  const { t, language, setLanguage, availableLanguages } = useTranslation();
  const toast = useToast();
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

  // Real-time WebSocket notifications & unread counter
  useEffect(() => {
    if (!user?.id) return;

    let notifSub = null;
    let unreadSub = null;

    const handleNotification = (notif) => {
      if (!notif) return;

      // Increment unread count locally
      setUnreadNotifCount((prev) => prev + 1);

      // Display real-time toast alert
      const title = notif.title || '';
      const message = notif.message || notif.body || '';
      const displayMsg = title && message && title !== message
        ? `${title}: ${message}`
        : (message || title || 'You received a new notification');

      toast.info(displayMsg, 5500);

      // Dispatch custom event for notifications page
      window.dispatchEvent(new CustomEvent('letsmeet_notification_received', { detail: notif }));
    };

    const handleUnreadCount = (count) => {
      if (typeof count === 'number') {
        setUnreadNotifCount(count);
      }
    };

    const setupSubscriptions = () => {
      if (notifSub) notifSub.unsubscribe();
      if (unreadSub) unreadSub.unsubscribe();

      notifSub = wsService.subscribe(`/topic/user.${user.id}.notifications`, handleNotification);
      unreadSub = wsService.subscribe(`/topic/user.${user.id}.unread-count`, handleUnreadCount);
    };

    if (wsService.connected) {
      setupSubscriptions();
    }

    const unsubStatus = wsService.addStatusListener((status) => {
      if (status === 'connected') {
        setupSubscriptions();
      }
    });

    const handleNotificationsRead = () => {
      setUnreadNotifCount(0);
    };
    window.addEventListener('letsmeet_notifications_read', handleNotificationsRead);

    return () => {
      if (notifSub) notifSub.unsubscribe();
      if (unreadSub) unreadSub.unsubscribe();
      unsubStatus();
      window.removeEventListener('letsmeet_notifications_read', handleNotificationsRead);
    };
  }, [user?.id, toast]);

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
      to: '/meetups',
      label: t('nav.meetups', 'Meetups'),
      icon: Calendar,
    },
    { to: '/visitors', label: t('nav.visitors', 'Visitors'), icon: Eye },
    { to: '/favorites', label: t('nav.favorites', 'Favorites'), icon: Bookmark },
    { to: '/matchmaker', label: t('nav.matchmaker', 'Matchmaker'), icon: Sparkles },
    ...(isAdmin ? [{ to: '/admin', label: 'Admin Console', icon: Shield }] : []),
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
      to: '/meetups',
      label: t('nav.meetups', 'Meetups'),
      icon: Calendar,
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
            width: '100%',
            boxSizing: 'border-box',
          }}
          className="header-inner"
        >
          {/* Brand Logo */}
          <NavLink to="/discover" style={{ display: 'flex', alignItems: 'center', gap: '8px', flexShrink: 0, minWidth: 0, textDecoration: 'none' }}>
            <img src="/favicon.svg" alt="Let's Meet" style={{ height: '32px', width: '32px', flexShrink: 0 }} />
            <span
              style={{
                fontFamily: 'var(--font-family-brand)',
                fontSize: '21px',
                fontWeight: '800',
                letterSpacing: '-0.02em',
                background: 'linear-gradient(135deg, #FF6B35, #FF3CAC, #A855F7)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                backgroundClip: 'text',
              }}
              className="brand-title"
            >
              Let's Meet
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

          {/* Right Controls: Buy Now, Notifications, Language, Profile */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexShrink: 0 }} className="header-right-controls">
            {/* Instant Buy Now Button linking to /membership */}
            <NavLink
              to="/membership"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                padding: '7px 14px',
                borderRadius: 'var(--radius-full)',
                background: 'linear-gradient(135deg, #B8324F 0%, #D43D61 100%)',
                color: '#FFFFFF',
                fontWeight: '700',
                fontSize: '13px',
                textDecoration: 'none',
                boxShadow: '0 2px 10px rgba(184, 50, 79, 0.35)',
                transition: 'all 0.2s ease',
                whiteSpace: 'nowrap',
              }}
              title="Buy Premium Membership (₹199)"
            >
              <Crown size={15} />
              <span>Buy Now (₹199)</span>
            </NavLink>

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
                flexShrink: 0,
              }}
              className="header-icon-btn"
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
            <div style={{ position: 'relative', flexShrink: 0 }}>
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
                  boxSizing: 'border-box',
                }}
                className="lang-switcher-btn"
                onMouseEnter={(e) => (e.currentTarget.style.borderColor = 'var(--color-border-hover)')}
                onMouseLeave={(e) => (e.currentTarget.style.borderColor = 'var(--color-border)')}
                title="Change language"
              >
                <Globe size={16} color="var(--color-primary)" />
                <span className="lang-switcher-text">{languageLabels[language] || 'English'}</span>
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
                        navigate('/meetups');
                      }}
                      className="menu-btn"
                    >
                      <Calendar size={16} />
                      <span>{t('nav.meetups', 'Meetups & Events')}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setUserMenuOpen(false);
                        navigate('/my-tickets');
                      }}
                      className="menu-btn"
                    >
                      <Ticket size={16} />
                      <span>{t('nav.myTickets', 'My Tickets & Passes')}</span>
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
      <main style={{ flex: 1, display: 'flex', flexDirection: 'column', width: '100%', maxWidth: '100%', boxSizing: 'border-box' }} className="app-main">
        <Outlet />
      </main>

      {/* Mobile Bottom Navigation (Strictly Follows Section 6 of Specification) */}
      <nav
        style={{
          position: 'fixed',
          bottom: 0,
          left: 0,
          right: 0,
          width: '100%',
          maxWidth: '100%',
          boxSizing: 'border-box',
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
                <Icon size={20} strokeWidth={isActive ? 2.4 : 1.8} />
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
              <span className="bottom-nav-label">{tab.label}</span>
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
          .header-inner {
            padding: 0 12px !important;
            gap: 8px !important;
          }
          .app-main {
            padding-bottom: calc(var(--bottom-nav-height) + 16px + env(safe-area-inset-bottom, 0px)) !important;
          }
        }
        @media (max-width: 420px) {
          .header-inner {
            padding: 0 8px !important;
            gap: 6px !important;
          }
          .brand-title {
            font-size: 19px !important;
          }
          .brand-pill {
            display: none !important;
          }
          .header-right-controls {
            gap: 6px !important;
          }
          .lang-switcher-text {
            display: none !important;
          }
          .lang-switcher-btn {
            padding: 0 !important;
            width: 36px !important;
            height: 36px !important;
            justify-content: center !important;
          }
          .header-icon-btn {
            width: 36px !important;
            height: 36px !important;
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
          gap: 2px;
          color: var(--color-text-tertiary);
          font-size: 10.5px;
          font-family: var(--font-family-brand);
          font-weight: 500;
          text-decoration: none;
          padding: 4px 2px;
          flex: 1 1 0;
          width: 20%;
          min-width: 0;
          min-height: 48px;
          box-sizing: border-box;
          transition: color var(--transition-fast), transform var(--transition-fast);
          position: relative;
        }
        .bottom-nav-item .bottom-nav-label {
          max-width: 100%;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
          font-size: 10px;
          display: block;
          line-height: 1.2;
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
