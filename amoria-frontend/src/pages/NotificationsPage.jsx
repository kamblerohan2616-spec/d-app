import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Bell,
  CheckCheck,
  Clock,
  Heart,
  CalendarHeart,
  ShieldCheck,
  MessageCircle,
  Eye,
  Sparkles,
  AlertTriangle,
  ChevronRight,
  Ticket,
  Calendar,
} from 'lucide-react';
import notificationApi from '../api/notificationApi';
import { useToast } from '../context/ToastContext';
import { SecondaryButton } from '../components/ui/Buttons';
import { EmptyState, ErrorState, SkeletonLoader } from '../components/ui/Feedback';
import { formatRelativeTime } from '../utils/formatters';

const CATEGORY_MAP = {
  MATCH: { label: 'Mutual Match', icon: Heart, color: '#B8324F', path: '/matches' },
  CONNECTION_REQUEST: { label: 'Connection Request', icon: Heart, color: '#B8324F', path: '/discover' },
  SPECIAL_INTEREST: { label: 'Special Interest', icon: Sparkles, color: '#C5A059', path: '/discover' },
  LIKE: { label: 'New Admirer', icon: Sparkles, color: '#C5A059', path: '/discover' },
  MESSAGE: { label: 'New Message', icon: MessageCircle, color: '#2D8A66', path: '/messages' },
  DATE_PROPOSAL: { label: 'Date Invitation', icon: CalendarHeart, color: '#B8324F', path: '/dates' },
  DATE_ACCEPTED: { label: 'Date Accepted', icon: CalendarHeart, color: '#2D8A66', path: '/dates' },
  DATE_CANCELLED: { label: 'Date Cancelled', icon: CalendarHeart, color: '#E03131', path: '/dates' },
  MEETUP_BOOKING: { label: 'Ticket Confirmed', icon: Ticket, color: '#2D8A66', path: '/my-tickets' },
  MEETUP_CANCELLED: { label: 'Meetup Update', icon: Calendar, color: '#E03131', path: '/my-tickets' },
  MEETUP_REMINDER: { label: 'Meetup Reminder', icon: Calendar, color: '#C5A059', path: '/my-tickets' },
  PROFILE_VIEW: { label: 'Profile Visitor', icon: Eye, color: '#6A5ACD', path: '/visitors' },
  VERIFICATION_APPROVED: { label: 'Verification Approved', icon: ShieldCheck, color: '#2D8A66', path: '/verification' },
  VERIFICATION_REJECTED: { label: 'Verification Update', icon: AlertTriangle, color: '#E03131', path: '/verification' },
  SAFETY: { label: 'Safety Alert', icon: ShieldCheck, color: '#C5A059', path: '/safety' },
  DEFAULT: { label: 'Notification', icon: Bell, color: '#B8324F', path: null }
};

export const NotificationsPage = () => {
  const navigate = useNavigate();
  const toast = useToast();
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState('ALL'); // ALL, MATCHES, DATES, SYSTEM

  const fetchNotifications = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await notificationApi.getNotifications();
      if (res && res.success && Array.isArray(res.data)) {
        setNotifications(res.data);
      } else if (Array.isArray(res?.data)) {
        setNotifications(res.data);
      } else if (Array.isArray(res)) {
        setNotifications(res);
      } else {
        setError(res?.message || 'Unable to retrieve notifications.');
      }
    } catch (err) {
      setError('Connection interrupted. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifications();

    const handleNewNotification = (event) => {
      const newNotif = event.detail;
      if (newNotif) {
        setNotifications((prev) => {
          if (prev.some((n) => n.id === newNotif.id)) return prev;
          return [newNotif, ...prev];
        });
      }
    };

    window.addEventListener('letsmeet_notification_received', handleNewNotification);
    return () => {
      window.removeEventListener('letsmeet_notification_received', handleNewNotification);
    };
  }, []);

  const handleMarkAsRead = async (id) => {
    try {
      await notificationApi.markAsRead(id);
      setNotifications((prev) =>
        prev.map((n) => (n.id === id ? { ...n, read: true } : n))
      );
    } catch {
      // Soft fail
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await notificationApi.markAllAsRead();
      setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
      window.dispatchEvent(new CustomEvent('letsmeet_notifications_read'));
      toast.success('All notifications marked as read.');
    } catch {
      toast.error('Failed to mark all as read.');
    }
  };

  const handleNotificationClick = (item) => {
    if (!item.read) {
      handleMarkAsRead(item.id);
    }
    const cat = CATEGORY_MAP[item.type] || CATEGORY_MAP.DEFAULT;
    const targetPath = item.link || cat.path;
    if (targetPath) {
      navigate(targetPath);
    }
  };

  const filteredNotifications = useMemo(() => {
    if (activeTab === 'ALL') return notifications;
    if (activeTab === 'MATCHES') {
      return notifications.filter(n => ['MATCH', 'SPECIAL_INTEREST', 'CONNECTION_REQUEST', 'LIKE', 'PROFILE_VIEW'].includes(n.type));
    }
    if (activeTab === 'DATES') {
      return notifications.filter(n => ['DATE_PROPOSAL', 'DATE_ACCEPTED', 'DATE_CANCELLED'].includes(n.type));
    }
    if (activeTab === 'SYSTEM') {
      return notifications.filter(n => ['VERIFICATION_APPROVED', 'VERIFICATION_REJECTED', 'SAFETY', 'SYSTEM'].includes(n.type));
    }
    return notifications;
  }, [notifications, activeTab]);

  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <div style={{ maxWidth: '780px', width: '100%', margin: '0 auto', padding: '24px 16px 80px 16px' }}>
      {/* Header */}
      <div style={{
        display: 'flex',
        flexWrap: 'wrap',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: '16px',
        marginBottom: '24px',
        paddingBottom: '16px',
        borderBottom: '1px solid var(--color-border)'
      }}>
        <div>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', color: 'var(--color-primary)', fontSize: '12px', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '4px' }}>
            <Bell size={14} />
            <span>Activity & Introductions</span>
          </div>
          <h1 style={{ fontSize: '26px', fontWeight: '700', color: 'var(--color-text-primary)', fontFamily: 'var(--font-brand)', margin: 0 }}>
            Notifications
          </h1>
          <p style={{ fontSize: '13px', color: 'var(--color-text-secondary)', marginTop: '4px', margin: 0 }}>
            Real-time updates regarding your introductions, mutual connections, date plans, and safety verification.
          </p>
        </div>

        {unreadCount > 0 && (
          <SecondaryButton onClick={handleMarkAllRead} icon={CheckCheck} size="sm">
            Mark all read ({unreadCount})
          </SecondaryButton>
        )}
      </div>

      {/* Category Pills */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        gap: '8px',
        overflowX: 'auto',
        paddingBottom: '10px',
        marginBottom: '20px',
        scrollbarWidth: 'none'
      }}>
        {[
          { key: 'ALL', label: 'All (' + notifications.length + ')' },
          { key: 'MATCHES', label: 'Connections & Introductions' },
          { key: 'DATES', label: 'Dates & Courtship' },
          { key: 'SYSTEM', label: 'Safety & System' },
        ].map(tab => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            style={{
              padding: '6px 14px',
              borderRadius: 'var(--radius-full)',
              fontSize: '12px',
              fontWeight: activeTab === tab.key ? '600' : '500',
              border: 'none',
              backgroundColor: activeTab === tab.key ? 'var(--color-primary)' : 'var(--color-surface)',
              color: activeTab === tab.key ? '#FFFFFF' : 'var(--color-text-secondary)',
              boxShadow: activeTab === tab.key ? 'var(--shadow-card)' : 'inset 0 0 0 1px var(--color-border)',
              cursor: 'pointer',
              whiteSpace: 'nowrap',
              transition: 'all var(--transition-fast)'
            }}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Notifications List */}
      {loading ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          <SkeletonLoader count={4} type="card" />
        </div>
      ) : error ? (
        <ErrorState message={error} onRetry={fetchNotifications} />
      ) : filteredNotifications.length === 0 ? (
        <EmptyState
          icon={Bell}
          title="All caught up"
          description="When someone connects with you, proposes a date, or updates your verification, it will appear here in real-time."
          actionLabel="Discover Introductions"
          onAction={() => navigate('/discover')}
        />
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          {filteredNotifications.map((n) => {
            const cat = CATEGORY_MAP[n.type] || CATEGORY_MAP.DEFAULT;
            const Icon = cat.icon;

            return (
              <div
                key={n.id}
                onClick={() => handleNotificationClick(n)}
                style={{
                  padding: '16px 20px',
                  borderRadius: 'var(--radius-xl)',
                  backgroundColor: n.read ? '#FFFFFF' : 'var(--color-primary-soft)',
                  border: `1px solid ${n.read ? 'var(--color-border)' : 'rgba(184, 50, 79, 0.25)'}`,
                  boxShadow: 'var(--shadow-subtle)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '16px',
                  cursor: 'pointer',
                  transition: 'all var(--transition-fast)'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '14px', flex: 1 }}>
                  {/* Category Icon Badge */}
                  <div style={{
                    width: '42px',
                    height: '42px',
                    borderRadius: 'var(--radius-lg)',
                    backgroundColor: n.read ? 'var(--color-surface-subtle)' : '#FFFFFF',
                    color: cat.color,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                    boxShadow: 'inset 0 0 0 1px var(--color-border)'
                  }}>
                    <Icon size={20} />
                  </div>

                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <span style={{
                        fontSize: '14.5px',
                        fontWeight: n.read ? '600' : '700',
                        color: 'var(--color-text-primary)'
                      }}>
                        {n.title || n.message}
                      </span>
                      {!n.read && (
                        <span style={{
                          width: '7px',
                          height: '7px',
                          borderRadius: 'var(--radius-full)',
                          backgroundColor: 'var(--color-primary)',
                          display: 'inline-block'
                        }} />
                      )}
                    </div>

                    {(n.body || (n.message && n.title && n.message !== n.title)) && (
                      <p style={{ fontSize: '13px', color: 'var(--color-text-secondary)', marginTop: '4px', margin: 0, lineHeight: '1.45' }}>
                        {n.body || n.message}
                      </p>
                    )}

                    <div style={{ fontSize: '11px', color: 'var(--color-text-tertiary)', marginTop: '5px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <Clock size={11} />
                      <span>{n.createdAt ? formatRelativeTime(n.createdAt) : 'Recently'}</span>
                    </div>
                  </div>
                </div>

                <ChevronRight size={18} style={{ color: 'var(--color-text-tertiary)', flexShrink: 0 }} />
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default NotificationsPage;
