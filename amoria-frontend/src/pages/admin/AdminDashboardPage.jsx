import React, { useState, useEffect } from 'react';
import { NavLink } from 'react-router-dom';
import {
  Users,
  ShieldCheck,
  AlertTriangle,
  CreditCard,
  ArrowRight,
  TrendingUp,
  Activity,
  Calendar,
} from 'lucide-react';
import adminApi from '../../api/adminApi';
import { useAuth } from '../../context/AuthContext';
import { SkeletonLoader, ErrorState } from '../../components/ui/Feedback';

export const AdminDashboardPage = () => {
  const { isSuperAdmin } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchDashboard = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await adminApi.getDashboard();
      if (res.success && res.data) {
        setData(res.data);
      } else {
        setError(res.message || 'Failed to load administration dashboard.');
      }
    } catch {
      setError('Connection interrupted.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, []);

  if (loading) {
    return <SkeletonLoader count={2} type="card" />;
  }

  if (error) {
    return <ErrorState message={error} onRetry={fetchDashboard} />;
  }

  const kpis = [
    {
      title: 'Total Members',
      value: data?.totalUsers ?? '—',
      icon: Users,
      color: 'var(--color-primary)',
      bg: 'var(--color-primary-soft)',
      link: '/admin/users',
      linkLabel: 'View directory',
    },
    {
      title: 'Pending Verifications',
      value: data?.pendingVerifications ?? '—',
      icon: ShieldCheck,
      color: 'var(--color-accent-gold)',
      bg: 'var(--color-accent-gold-soft)',
      link: '/admin/verifications',
      linkLabel: 'Review queue',
    },
    {
      title: 'Active Safety Reports',
      value: data?.pendingReports ?? '—',
      icon: AlertTriangle,
      color: 'var(--color-danger)',
      bg: 'var(--color-danger-soft)',
      link: '/admin/reports',
      linkLabel: 'Review reports',
    },
    {
      title: 'Meetups & Ticketing',
      value: 'Official',
      icon: Calendar,
      color: 'var(--color-primary)',
      bg: 'var(--color-primary-soft)',
      link: '/admin/meetups',
      linkLabel: 'Manage events',
    },
  ];

  if (isSuperAdmin) {
    kpis.push({
      title: 'Pending Payments',
      value: data?.pendingPayments ?? '—',
      icon: CreditCard,
      color: 'var(--color-success)',
      bg: 'var(--color-success-soft)',
      link: '/admin/payments',
      linkLabel: 'Review orders',
    });
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '28px' }}>
      <div>
        <h1 style={{ fontSize: '24px', fontWeight: '800' }}>Administrative Overview</h1>
        <p style={{ fontSize: '13px', color: 'var(--color-text-secondary)', marginTop: '4px' }}>
          Real-time metrics, queue health, and member governance overview.
        </p>
      </div>

      {/* KPI Cards Grid */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
          gap: '16px',
        }}
      >
        {kpis.map((kpi, idx) => {
          const Icon = kpi.icon;
          return (
            <div
              key={idx}
              style={{
                backgroundColor: '#FFFFFF',
                borderRadius: 'var(--radius-xl)',
                border: '1px solid var(--color-border)',
                boxShadow: 'var(--shadow-subtle)',
                padding: '24px',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                gap: '16px',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <span style={{ fontSize: '13px', fontWeight: '600', color: 'var(--color-text-secondary)' }}>
                  {kpi.title}
                </span>
                <div
                  style={{
                    width: '36px',
                    height: '36px',
                    borderRadius: 'var(--radius-md)',
                    backgroundColor: kpi.bg,
                    color: kpi.color,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Icon size={18} />
                </div>
              </div>

              <div style={{ fontSize: '32px', fontWeight: '800', fontFamily: 'var(--font-family-brand)' }}>
                {kpi.value}
              </div>

              <NavLink
                to={kpi.link}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  fontSize: '12px',
                  fontWeight: '600',
                  color: 'var(--color-primary)',
                  textDecoration: 'none',
                }}
              >
                <span>{kpi.linkLabel}</span>
                <ArrowRight size={13} />
              </NavLink>
            </div>
          );
        })}
      </div>

      {/* Quick Action Queues Section */}
      <div
        style={{
          backgroundColor: '#FFFFFF',
          borderRadius: 'var(--radius-xl)',
          border: '1px solid var(--color-border)',
          padding: '24px',
        }}
      >
        <h2 style={{ fontSize: '18px', fontWeight: '700', marginBottom: '8px' }}>
          Operations & Governance Directives
        </h2>
        <p style={{ fontSize: '13px', color: 'var(--color-text-secondary)', lineHeight: '1.5' }}>
          Identity verification requests and safety reports are prioritized to ensure members interact only with verified, authentic profiles. All financial actions and payment authorizations are restricted to super administrators.
        </p>
      </div>
    </div>
  );
};

export default AdminDashboardPage;
