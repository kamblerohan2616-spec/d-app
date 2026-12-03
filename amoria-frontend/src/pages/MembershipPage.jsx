import React, { useState, useEffect } from 'react';
import { NavLink } from 'react-router-dom';
import {
  Check,
  Sparkles,
  CheckCircle2,
  Crown,
  Receipt,
  ShieldCheck,
  AlertCircle,
  Clock,
  RefreshCw,
  CreditCard,
  ArrowRight,
  Lock,
} from 'lucide-react';
import subscriptionApi from '../api/subscriptionApi';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { SkeletonLoader, ErrorState } from '../components/ui/Feedback';
import { Badge, StatusBadge } from '../components/ui/Badges';
import { formatCurrency, formatDate } from '../utils/formatters';

const PREMIUM_BENEFITS = [
  'Unlimited daily curated introductions (Beyond Top 5)',
  'Direct "Special Interest" notes before connecting',
  'Priority compatibility engine calibration',
  'Access to Photo Shield & private gallery requests',
  'Unlimited real-life meeting proposals & community coordination',
  'VIP concierge & priority customer support',
  'Encrypted HD audio & video calls',
  'Deep neural compatibility alignment',
];

export const MembershipPage = () => {
  const toast = useToast();
  const { user } = useAuth();

  const [currentSub, setCurrentSub] = useState(null);
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [initiatingPhonePe, setInitiatingPhonePe] = useState(false);
  const [verifyingPayment, setVerifyingPayment] = useState(false);

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [subRes, paymentsRes] = await Promise.all([
        subscriptionApi.getMySubscription().catch(() => ({ success: false })),
        subscriptionApi.getMyPayments().catch(() => ({ success: false })),
      ]);

      if (subRes.success && subRes.data) {
        setCurrentSub(subRes.data);
      }

      if (paymentsRes.success && Array.isArray(paymentsRes.data)) {
        setPayments(paymentsRes.data);
      }
    } catch {
      setError('Unable to load membership details at this time.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();

    // Verify returning redirect from PhonePe checkout
    const params = new URLSearchParams(window.location.search);
    const orderId = params.get('orderId') || params.get('phonepe_order_id');
    const paymentSource = params.get('payment');

    if (orderId && (paymentSource === 'phonepe' || orderId.startsWith('LTM'))) {
      setVerifyingPayment(true);
      toast.info('Verifying PhonePe payment status with server...');
      subscriptionApi.getPhonePePaymentStatus(orderId)
        .then((res) => {
          if (res?.success && res?.data) {
            if (res.data.status === 'SUCCESS' || res.data.status === 'VERIFIED' || res.data.isMembershipActive) {
              toast.success("🎉 Payment verified! Your Let's Meet Premium membership is active!");
              fetchData();
            } else if (res.data.status === 'FAILED') {
              toast.error('Payment was not completed or failed on PhonePe.');
            } else {
              toast.info(`Payment status: ${res.data.state || res.data.status || 'PENDING'}. Refreshing...`);
              setTimeout(fetchData, 3000);
            }
          }
        })
        .catch((err) => {
          console.warn('PhonePe status check error:', err);
          toast.error('Could not verify status automatically. Please check your transaction history below.');
        })
        .finally(() => {
          setVerifyingPayment(false);
          window.history.replaceState({}, document.title, window.location.pathname);
        });
    }
  }, []);

  // Official PhonePe Standard Checkout V2 Initiation
  const handlePayNow = async () => {
    if (initiatingPhonePe) return;

    setInitiatingPhonePe(true);
    toast.info('Connecting to PhonePe Live Gateway...');

    try {
      const res = await subscriptionApi.initiatePhonePePayment({
        planCode: 'PREMIUM',
        billingCycle: 'MONTHLY',
        amount: 199,
        redirectUrl: 'https://letsmeet.tech/membership?payment=phonepe',
      });

      if (res?.success && res?.data?.redirectUrl) {
        toast.success('Redirecting to PhonePe Secure Gateway...');
        window.location.href = res.data.redirectUrl;
      } else {
        toast.error(res?.message || 'PhonePe payment gateway could not be initiated.');
        setInitiatingPhonePe(false);
      }
    } catch (err) {
      const errorMsg = err?.response?.data?.message || err?.message || 'Failed to connect to PhonePe gateway.';
      toast.error(errorMsg);
      setInitiatingPhonePe(false);
    }
  };

  const isCurrentActive = currentSub && (currentSub.status === 'ACTIVE' || currentSub.isActive);

  return (
    <div style={{
      maxWidth: '820px',
      width: '100%',
      margin: '0 auto',
      padding: '32px 16px 80px 16px',
      backgroundColor: '#FAFAF8',
      color: '#1F242C',
      fontFamily: 'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'
    }}>
      {/* Header */}
      <div style={{
        textAlign: 'center',
        maxWidth: '620px',
        margin: '0 auto 36px auto'
      }}>
        <div style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '8px',
          color: '#B8324F',
          fontSize: '12px',
          fontWeight: '700',
          textTransform: 'uppercase',
          letterSpacing: '0.1em',
          marginBottom: '8px'
        }}>
          <Crown size={16} />
          <span>Elevated Intentional Membership</span>
        </div>
        <h1 style={{
          fontSize: '32px',
          fontWeight: '700',
          color: '#1F242C',
          fontFamily: 'Poppins, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
          margin: 0
        }}>
          Invest in Meaningful Connection
        </h1>
        <p style={{ fontSize: '15px', color: '#6B7280', marginTop: '8px', lineHeight: 1.6 }}>
          Let's Meet Memberships are designed for individuals committed to long-term partnership.
          Transparent pricing, deliberate introductions, and absolute privacy.
        </p>
      </div>

      {loading ? (
        <SkeletonLoader count={2} type="card" />
      ) : error ? (
        <ErrorState message={error} onRetry={fetchData} />
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
          {/* Active Subscription Banner if user already has Premium */}
          {isCurrentActive && (
            <div style={{
              background: 'linear-gradient(135deg, rgba(184, 50, 79, 0.08) 0%, rgba(197, 160, 89, 0.12) 100%)',
              border: '1.5px solid #C5A059',
              borderRadius: '16px',
              padding: '24px 28px',
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '20px'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                <div style={{
                  width: '52px',
                  height: '52px',
                  borderRadius: '12px',
                  backgroundColor: '#FFFFFF',
                  color: '#C5A059',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
                  flexShrink: 0
                }}>
                  <Crown size={28} />
                </div>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <h3 style={{ fontSize: '20px', fontWeight: '700', color: '#1F242C', margin: 0, fontFamily: 'Poppins, sans-serif' }}>
                      {currentSub.planName || "Let's Meet Premium"}
                    </h3>
                    <StatusBadge status={currentSub.status || 'ACTIVE'} />
                  </div>
                  <p style={{ fontSize: '13px', color: '#6B7280', marginTop: '4px', margin: 0 }}>
                    {currentSub.endDate ? `Renews / Expires on ${formatDate(currentSub.endDate)}` : 'Full Intentional Privileges Active'}
                  </p>
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <Badge variant="gold" icon={CheckCircle2}>
                  Full Privileges Active
                </Badge>
              </div>
            </div>
          )}

          {/* Verification in Progress Alert */}
          {verifyingPayment && (
            <div style={{
              backgroundColor: '#EFF6FF',
              border: '1px solid #BFDBFE',
              borderRadius: '12px',
              padding: '16px 20px',
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              color: '#1E40AF',
              fontSize: '14px',
              fontWeight: '500'
            }}>
              <RefreshCw size={20} className="animate-spin" />
              <span>Verifying your PhonePe payment with our secure servers. Please wait a moment...</span>
            </div>
          )}

          {/* Single Clean Premium Card */}
          <div style={{
            backgroundColor: '#FFFFFF',
            borderRadius: '20px',
            border: '2px solid #B8324F',
            boxShadow: '0 12px 32px rgba(184, 50, 79, 0.08)',
            padding: '40px 32px',
            position: 'relative',
            display: 'flex',
            flexDirection: 'column',
            gap: '28px',
            maxWidth: '600px',
            margin: '0 auto',
            width: '100%',
          }}>
            {/* Top Ribbon */}
            <div style={{
              position: 'absolute',
              top: '-13px',
              left: '50%',
              transform: 'translateX(-50%)',
              background: 'linear-gradient(135deg, #B8324F 0%, #D43D61 100%)',
              color: '#FFFFFF',
              padding: '4px 20px',
              borderRadius: '9999px',
              fontSize: '11px',
              fontWeight: '700',
              letterSpacing: '0.08em',
              textTransform: 'uppercase',
              boxShadow: '0 4px 12px rgba(184, 50, 79, 0.25)',
              whiteSpace: 'nowrap',
              display: 'flex',
              alignItems: 'center',
              gap: '6px'
            }}>
              <Sparkles size={12} />
              <span>Recommended Membership</span>
            </div>

            {/* Plan Info */}
            <div style={{ textAlign: 'center', paddingTop: '4px' }}>
              <h2 style={{
                fontSize: '28px',
                fontWeight: '800',
                color: '#1F242C',
                margin: 0,
                fontFamily: 'Poppins, sans-serif'
              }}>
                Let's Meet Premium
              </h2>
              <p style={{ fontSize: '14px', color: '#6B7280', marginTop: '6px', marginBottom: '20px' }}>
                Full intentional membership with unlimited introductions, direct letters, and priority matching.
              </p>

              {/* Price Display: Strictly ₹199 */}
              <div style={{
                display: 'flex',
                alignItems: 'baseline',
                justifyContent: 'center',
                gap: '8px',
                paddingBottom: '16px',
                borderBottom: '1px solid #F3F4F6'
              }}>
                <span style={{
                  fontSize: '48px',
                  fontWeight: '800',
                  color: '#B8324F',
                  fontFamily: 'Poppins, sans-serif',
                  letterSpacing: '-0.02em'
                }}>
                  ₹199
                </span>
                <span style={{ fontSize: '15px', color: '#6B7280', fontWeight: '500' }}>
                  / 1 month
                </span>
              </div>
              <p style={{ fontSize: '12px', color: '#9CA3AF', margin: '8px 0 0 0' }}>
                All taxes included (18% GST) • 1-month unlimited access
              </p>
            </div>

            {/* Benefits List */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div style={{ fontSize: '12px', fontWeight: '700', color: '#6B7280', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '4px' }}>
                Included Premium Privileges:
              </div>
              {PREMIUM_BENEFITS.map((benefit, idx) => (
                <div key={idx} style={{ display: 'flex', alignItems: 'flex-start', gap: '12px' }}>
                  <div style={{
                    width: '20px',
                    height: '20px',
                    borderRadius: '50%',
                    backgroundColor: '#FDF1F3',
                    color: '#B8324F',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                    marginTop: '2px'
                  }}>
                    <Check size={13} strokeWidth={2.8} />
                  </div>
                  <span style={{ fontSize: '14px', color: '#374151', lineHeight: 1.5 }}>
                    {benefit}
                  </span>
                </div>
              ))}
            </div>

            {/* Action Section: ONLY ONE BUTTON "Pay Now" */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginTop: '8px' }}>
              <button
                type="button"
                onClick={handlePayNow}
                disabled={initiatingPhonePe}
                style={{
                  width: '100%',
                  padding: '16px 24px',
                  backgroundColor: initiatingPhonePe ? '#9CA3AF' : '#5f259f',
                  backgroundImage: initiatingPhonePe ? 'none' : 'linear-gradient(135deg, #5f259f 0%, #6739B7 100%)',
                  color: '#FFFFFF',
                  border: 'none',
                  borderRadius: '12px',
                  fontSize: '17px',
                  fontWeight: '700',
                  cursor: initiatingPhonePe ? 'wait' : 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '10px',
                  boxShadow: initiatingPhonePe ? 'none' : '0 8px 24px rgba(95, 37, 159, 0.35)',
                  transition: 'all 0.2s ease',
                  letterSpacing: '0.01em',
                }}
              >
                {initiatingPhonePe ? (
                  <>
                    <RefreshCw size={20} className="animate-spin" />
                    <span>Connecting to PhonePe...</span>
                  </>
                ) : (
                  <>
                    <span style={{
                      backgroundColor: '#FFFFFF',
                      color: '#5f259f',
                      fontWeight: '800',
                      width: '26px',
                      height: '26px',
                      borderRadius: '50%',
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '15px'
                    }}>
                      पे
                    </span>
                    <span>Pay Now (₹199)</span>
                    <ArrowRight size={18} />
                  </>
                )}
              </button>

              <div style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px',
                fontSize: '12px',
                color: '#6B7280',
                marginTop: '4px'
              }}>
                <Lock size={13} color="#059669" />
                <span>Official PhonePe Standard Checkout • 100% Secure & Encrypted</span>
              </div>
              <p style={{
                fontSize: '11px',
                color: '#9CA3AF',
                textAlign: 'center',
                margin: 0,
                lineHeight: 1.4
              }}>
                Supports UPI (PhonePe, GPay, Paytm), Debit/Credit Cards, and NetBanking.
                Subject to our{' '}
                <NavLink to="/refund-policy" target="_blank" rel="noreferrer" style={{ color: '#B8324F', fontWeight: '600' }}>
                  Refund Policy
                </NavLink>{' '}
                and{' '}
                <NavLink to="/terms" target="_blank" rel="noreferrer" style={{ color: '#B8324F', fontWeight: '600' }}>
                  Terms
                </NavLink>.
              </p>
            </div>
          </div>

          {/* Payment History Table (Clean & Compact) */}
          {payments.length > 0 && (
            <div style={{
              backgroundColor: '#FFFFFF',
              borderRadius: '16px',
              border: '1px solid #E5E7EB',
              padding: '24px',
              marginTop: '16px'
            }}>
              <div style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: '16px',
                paddingBottom: '12px',
                borderBottom: '1px solid #F3F4F6'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Receipt size={18} color="#B8324F" />
                  <h3 style={{ fontSize: '16px', fontWeight: '700', color: '#1F242C', margin: 0 }}>
                    Payment Records
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={fetchData}
                  style={{
                    background: 'none',
                    border: 'none',
                    color: '#6B7280',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '4px',
                    fontSize: '12px',
                    fontWeight: '500'
                  }}
                >
                  <RefreshCw size={13} />
                  <span>Refresh</span>
                </button>
              </div>

              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
                  <thead>
                    <tr style={{ borderBottom: '1px solid #E5E7EB', textAlign: 'left', color: '#6B7280' }}>
                      <th style={{ padding: '8px 12px', fontWeight: '600' }}>Date</th>
                      <th style={{ padding: '8px 12px', fontWeight: '600' }}>Order / Reference</th>
                      <th style={{ padding: '8px 12px', fontWeight: '600' }}>Gateway</th>
                      <th style={{ padding: '8px 12px', fontWeight: '600' }}>Amount</th>
                      <th style={{ padding: '8px 12px', fontWeight: '600' }}>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {payments.map((p) => (
                      <tr key={p.id} style={{ borderBottom: '1px solid #F3F4F6' }}>
                        <td style={{ padding: '10px 12px', color: '#374151' }}>
                          {p.paymentDate ? formatDate(p.paymentDate) : (p.createdAt ? formatDate(p.createdAt) : '—')}
                        </td>
                        <td style={{ padding: '10px 12px', fontFamily: 'monospace', color: '#1F242C', fontSize: '12px' }}>
                          {p.providerOrderId || p.customerReference || p.referenceId || `#${p.id}`}
                        </td>
                        <td style={{ padding: '10px 12px', color: '#6B7280' }}>
                          {p.paymentMethod || 'PhonePe'}
                        </td>
                        <td style={{ padding: '10px 12px', fontWeight: '600', color: '#1F242C' }}>
                          ₹{p.amount != null ? Number(p.amount).toFixed(0) : '199'}
                        </td>
                        <td style={{ padding: '10px 12px' }}>
                          <StatusBadge status={p.status} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default MembershipPage;
