import React, { useState, useEffect } from 'react';
import { NavLink } from 'react-router-dom';
import {
  Check,
  Sparkles,
  CheckCircle2,
  Crown,
  Receipt
} from 'lucide-react';
import subscriptionApi from '../api/subscriptionApi';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { PrimaryButton, SecondaryButton } from '../components/ui/Buttons';
import { Modal } from '../components/ui/Overlays';
import { SkeletonLoader, ErrorState } from '../components/ui/Feedback';
import { Badge, StatusBadge } from '../components/ui/Badges';
import { formatCurrency, formatDate } from '../utils/formatters';
import { openRazorpayCheckout } from '../utils/razorpay';

const DEFAULT_BENEFITS = [
  'Unlimited daily curated introductions (Beyond Top 5)',
  'Direct "Special Interest" notes before connecting',
  'Priority compatibility engine calibration',
  'Access to Photo Shield & private gallery requests',
  'Unlimited real-life meeting proposals & community coordination',
  'VIP concierge & priority customer support'
];

export const MembershipPage = () => {
  const toast = useToast();
  const { user } = useAuth();

  const [plans, setPlans] = useState([]);
  const [currentSub, setCurrentSub] = useState(null);
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Submit reference modal
  const [refModalOpen, setRefModalOpen] = useState(false);
  const [selectedPayment, setSelectedPayment] = useState(null);
  const [referenceText, setReferenceText] = useState('');
  const [submittingRef, setSubmittingRef] = useState(false);
  const [subscribingId, setSubscribingId] = useState(null);

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [plansRes, subRes, paymentsRes] = await Promise.all([
        subscriptionApi.getPlans(),
        subscriptionApi.getMySubscription().catch(() => ({ success: false })),
        subscriptionApi.getMyPayments().catch(() => ({ success: false })),
      ]);

      if (plansRes.success && Array.isArray(plansRes.data)) {
        setPlans(plansRes.data);
      }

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
  }, []);

  const triggerRazorpayCheckout = (orderData, targetPlan) => {
    const key = orderData.keyId;
    const orderId = orderData.providerOrderId;
    const paymentId = orderData.paymentId;
    const currency = orderData.currency || 'INR';

    openRazorpayCheckout({
      key,
      orderId,
      amount: Math.round(Number(targetPlan.monthlyPrice != null ? targetPlan.monthlyPrice : targetPlan.price || 0) * 100),
      currency,
      name: "Let's Meet Membership",
      description: `Elevated Intentional Membership — ${targetPlan.name}`,
      prefill: {
        name: user?.fullName || '',
        email: user?.email || '',
      },
      onSuccess: async (rzpResponse) => {
        try {
          toast.info("Verifying secure checkout with Let's Meet...");
          const verifyRes = await subscriptionApi.verifyPayment(paymentId, {
            providerOrderId: rzpResponse.razorpay_order_id,
            providerPaymentId: rzpResponse.razorpay_payment_id,
            providerSignature: rzpResponse.razorpay_signature,
          });

          if (verifyRes.success) {
            toast.success(`Membership activated! Welcome to ${targetPlan.name}.`);
            fetchData();
          } else {
            toast.error(verifyRes.message || 'Payment verification failed.');
          }
        } catch (err) {
          toast.error(err.response?.data?.message || 'Payment verification encountered an issue.');
        }
      },
      onDismiss: () => {
        toast.info('Checkout closed. You can complete verification anytime from payment records.');
        fetchData();
      },
      onError: (err) => {
        toast.error(`Checkout incomplete: ${err.description || err.message || 'Payment failed'}`);
      },
    });
  };

  const handleSubscribe = async (planId) => {
    const targetPlan = plans.find((p) => p.id === planId) || { name: 'Tier', price: 0 };
    try {
      setSubscribingId(planId);
      const res = await subscriptionApi.subscribe(planId);
      if (res.success && res.data) {
        const orderData = res.data;
        if (orderData.keyId && orderData.providerOrderId) {
          triggerRazorpayCheckout(orderData, targetPlan);
        } else {
          toast.info('Order registered. Please submit your payment reference for concierge verification.');
          setSelectedPayment(orderData.payment || orderData);
          setRefModalOpen(true);
        }
        fetchData();
      } else {
        toast.error(res.message || 'Failed to initiate membership order.');
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to initiate membership checkout.');
    } finally {
      setSubscribingId(null);
    }
  };

  const handleReferenceSubmit = async (e) => {
    e.preventDefault();
    if (!referenceText.trim() || !selectedPayment) {
      toast.warning('Please enter your transaction ID or reference.');
      return;
    }

    setSubmittingRef(true);
    try {
      const paymentId = selectedPayment.id || selectedPayment.paymentId;
      const res = await subscriptionApi.submitPaymentReference(paymentId, referenceText.trim());

      if (res.success) {
        toast.success('Transaction reference submitted. Our team will verify and activate your membership.');
        setRefModalOpen(false);
        setReferenceText('');
        fetchData();
      } else {
        toast.error(res.message || 'Failed to submit transaction reference.');
      }
    } catch (err) {
      toast.error('Error submitting payment reference.');
    } finally {
      setSubmittingRef(false);
    }
  };

  return (
    <div style={{ maxWidth: '1000px', width: '100%', margin: '0 auto', padding: '24px 16px 80px 16px' }}>
      {/* Header */}
      <div style={{
        textAlign: 'center',
        maxWidth: '680px',
        margin: '0 auto 36px auto'
      }}>
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', color: 'var(--color-gold-text)', fontSize: '12px', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '8px' }}>
          <Crown size={16} />
          <span>Elevated Intentional Membership</span>
        </div>
        <h1 style={{ fontSize: '32px', fontWeight: '700', color: 'var(--color-text-primary)', fontFamily: 'var(--font-brand)', margin: 0 }}>
          Invest in Meaningful Connection
        </h1>
        <p style={{ fontSize: '15px', color: 'var(--color-text-secondary)', marginTop: '8px', lineHeight: 1.6 }}>
          Let's Meet Memberships are designed for individuals committed to long-term partnership. Transparent pricing, deliberate introductions, and absolute privacy.
        </p>
      </div>

      {loading ? (
        <SkeletonLoader count={3} type="card" />
      ) : error ? (
        <ErrorState message={error} onRetry={fetchData} />
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '40px' }}>
          {/* Active Subscription Banner if exists */}
          {currentSub && (
            <div style={{
              background: 'linear-gradient(135deg, rgba(184, 50, 79, 0.08) 0%, rgba(197, 160, 89, 0.12) 100%)',
              border: '1.5px solid var(--color-gold-soft)',
              borderRadius: 'var(--radius-xl)',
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
                  borderRadius: 'var(--radius-lg)',
                  backgroundColor: '#FFFFFF',
                  color: 'var(--color-gold-text)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  boxShadow: 'var(--shadow-subtle)',
                  flexShrink: 0
                }}>
                  <Crown size={28} />
                </div>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <h3 style={{ fontSize: '20px', fontWeight: '700', color: 'var(--color-text-primary)', margin: 0 }}>
                      {currentSub.planName || 'Active Membership'}
                    </h3>
                    <StatusBadge status={currentSub.status || 'ACTIVE'} />
                  </div>
                  <p style={{ fontSize: '13px', color: 'var(--color-text-secondary)', marginTop: '4px', margin: 0 }}>
                    {currentSub.endDate ? `Renews / Expires on ${formatDate(currentSub.endDate)}` : 'Permanent Intentional Access'}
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

          {/* Pricing Plans Grid */}
          <div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '24px' }}>
              <span style={{ fontSize: '13px', fontWeight: '600', color: 'var(--color-text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                Available Membership Tiers
              </span>
            </div>

            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
              gap: '24px'
            }}>
              {plans.length === 0 ? (
                <div style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '40px', backgroundColor: '#FFFFFF', borderRadius: 'var(--radius-xl)', border: '1px solid var(--color-border)' }}>
                  <Sparkles size={32} style={{ color: 'var(--color-gold-text)', marginBottom: '12px' }} />
                  <p style={{ fontSize: '15px', color: 'var(--color-text-secondary)', margin: 0 }}>
                    Standard free membership is currently active for all verified founding members.
                  </p>
                </div>
              ) : (
                plans.map((plan, idx) => {
                  const isCurrent = currentSub && (currentSub.planId === plan.id || currentSub.planName === plan.name);
                  const isPopular = plan.isFeatured || plan.isPopular || idx === 1;

                  const featureItems = (() => {
                    if (plan.features) {
                      try {
                        const parsed = JSON.parse(plan.features);
                        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
                      } catch {
                        const split = plan.features.split('\n').map((s) => s.trim()).filter(Boolean);
                        if (split.length > 0) return split;
                      }
                    }
                    return DEFAULT_BENEFITS;
                  })();

                  const planPrice = plan.monthlyPrice != null ? plan.monthlyPrice : plan.price;

                  return (
                    <div
                      key={plan.id}
                      style={{
                        backgroundColor: '#FFFFFF',
                        borderRadius: 'var(--radius-xl)',
                        border: isPopular ? '2px solid var(--color-primary)' : '1px solid var(--color-border)',
                        boxShadow: isPopular ? 'var(--shadow-card-hover)' : 'var(--shadow-card)',
                        padding: '32px 24px',
                        display: 'flex',
                        flexDirection: 'column',
                        justifyContent: 'space-between',
                        position: 'relative',
                        transform: isPopular ? 'scale(1.02)' : 'none',
                        transition: 'all var(--transition-normal)'
                      }}
                    >
                      {isPopular && (
                        <div style={{
                          position: 'absolute',
                          top: '-12px',
                          left: '50%',
                          transform: 'translateX(-50%)',
                          backgroundColor: 'var(--color-primary)',
                          color: '#FFFFFF',
                          padding: '4px 16px',
                          borderRadius: 'var(--radius-full)',
                          fontSize: '11px',
                          fontWeight: '700',
                          letterSpacing: '0.08em',
                          textTransform: 'uppercase',
                          boxShadow: 'var(--shadow-subtle)'
                        }}>
                          Most Selected
                        </div>
                      )}

                      <div>
                        <div style={{ marginBottom: '16px' }}>
                          <h3 style={{ fontSize: '20px', fontWeight: '700', color: 'var(--color-text-primary)', margin: 0 }}>
                            {plan.name}
                          </h3>
                          <p style={{ fontSize: '13px', color: 'var(--color-text-secondary)', marginTop: '4px', minHeight: '36px' }}>
                            {plan.description || 'Designed for individuals seeking purposeful partnership.'}
                          </p>
                        </div>

                        <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', marginBottom: '24px', paddingBottom: '20px', borderBottom: '1px solid var(--color-border)' }}>
                          <div style={{ display: 'flex', alignItems: 'baseline', gap: '4px' }}>
                            <span style={{ fontSize: '34px', fontWeight: '800', color: 'var(--color-text-primary)', fontFamily: 'var(--font-brand)' }}>
                              {formatCurrency(planPrice, plan.currency || 'INR')}
                            </span>
                            <span style={{ fontSize: '13px', color: 'var(--color-text-tertiary)' }}>
                              / {plan.durationDays ? `${Math.round(plan.durationDays / 30)} mo` : 'tier'}
                            </span>
                          </div>
                          <span style={{ fontSize: '11px', color: 'var(--color-text-tertiary)', fontWeight: '500' }}>
                            Taxes included (18% GST) • Fixed non-recurring duration
                          </span>
                        </div>

                        {/* Features List */}
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginBottom: '24px' }}>
                          {featureItems.map((feature, fIdx) => (
                            <div key={fIdx} style={{ display: 'flex', alignItems: 'flex-start', gap: '10px' }}>
                              <div style={{
                                width: '18px',
                                height: '18px',
                                borderRadius: 'var(--radius-full)',
                                backgroundColor: 'var(--color-primary-soft)',
                                color: 'var(--color-primary)',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                flexShrink: 0,
                                marginTop: '2px'
                              }}>
                                <Check size={11} strokeWidth={3} />
                              </div>
                              <span style={{ fontSize: '13px', color: 'var(--color-text-secondary)', lineHeight: 1.4 }}>
                                {feature}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* CTA Button & Legal Policy Link */}
                      <div>
                        {isCurrent ? (
                          <SecondaryButton disabled style={{ width: '100%' }}>
                            Current Active Plan
                          </SecondaryButton>
                        ) : (
                          <>
                            <PrimaryButton
                              onClick={() => handleSubscribe(plan.id)}
                              disabled={subscribingId === plan.id}
                              style={{
                                width: '100%',
                                background: isPopular ? 'var(--gradient-romantic)' : 'var(--color-surface)',
                                color: isPopular ? '#FFFFFF' : 'var(--color-text-primary)',
                                border: isPopular ? 'none' : '1.5px solid var(--color-border)',
                                boxShadow: isPopular ? 'var(--shadow-romantic)' : 'var(--shadow-subtle)',
                              }}
                            >
                              {subscribingId === plan.id ? 'Processing...' : 'Choose ' + plan.name}
                            </PrimaryButton>
                            <p style={{ fontSize: '11px', color: 'var(--color-text-tertiary)', textAlign: 'center', marginTop: '8px', lineHeight: 1.4 }}>
                              Secured via Razorpay. Subject to our{' '}
                              <NavLink to="/refund-policy" target="_blank" rel="noreferrer" style={{ color: 'var(--color-primary)', fontWeight: '600', textDecoration: 'underline' }}>
                                Refund Policy
                              </NavLink>{' '}
                              and{' '}
                              <NavLink to="/terms" target="_blank" rel="noreferrer" style={{ color: 'var(--color-primary)', fontWeight: '600', textDecoration: 'underline' }}>
                                Terms
                              </NavLink>.
                            </p>
                          </>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* Luxury Feature Comparison Table */}
          <div
            style={{
              backgroundColor: '#FFFFFF',
              borderRadius: 'var(--radius-xl)',
              border: '1px solid var(--color-border)',
              boxShadow: 'var(--shadow-card)',
              padding: '28px 24px',
              overflow: 'hidden',
            }}
          >
            <div style={{ marginBottom: '20px', textAlign: 'center' }}>
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', color: 'var(--color-accent-gold-text)', fontSize: '12px', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '6px' }}>
                <Sparkles size={14} />
                <span>Transparent Privilege Matrix</span>
              </div>
              <h3 style={{ fontSize: '20px', fontWeight: '700', color: 'var(--color-text-primary)' }}>
                Feature & Privilege Comparison
              </h3>
            </div>

            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13.5px', textAlign: 'left' }}>
                <thead>
                  <tr style={{ borderBottom: '2px solid var(--color-border)', color: 'var(--color-text-primary)' }}>
                    <th style={{ padding: '12px 14px', fontWeight: '700' }}>Privilege</th>
                    <th style={{ padding: '12px 14px', fontWeight: '700', textAlign: 'center', color: 'var(--color-text-secondary)' }}>Complimentary</th>
                    <th style={{ padding: '12px 14px', fontWeight: '700', textAlign: 'center', color: 'var(--color-primary)' }}>Let's Meet Premium</th>
                  </tr>
                </thead>
                <tbody>
                  {[
                    { feat: 'Daily Curated Dossiers', free: '5 per day', prem: 'Unlimited Curations' },
                    { feat: 'Special Interest Letters', free: '1 per week', prem: 'Unlimited Letters' },
                    { feat: '5-Pillar Compatibility Calibration', free: 'Standard Engine', prem: 'Deep Neural Alignment' },
                    { feat: 'Photo Shield Private Unblur Requests', free: 'Mutual Match Only', prem: 'Direct Requests' },
                    { feat: 'High-Signal Audio & Video Calling', free: 'Encrypted HD', prem: 'Encrypted HD + Priority Bandwidth' },
                    { feat: 'Real-Life Meeting & Meetup Coordination', free: 'Standard Coordination', prem: 'Dedicated Assistance' },
                    { feat: 'VIP Matchmaker Consultation', free: '—', prem: 'Priority Calibration' },
                  ].map((row, rIdx) => (
                    <tr key={rIdx} style={{ borderBottom: '1px solid var(--color-border-subtle)', backgroundColor: rIdx % 2 === 0 ? 'transparent' : 'var(--color-canvas)' }}>
                      <td style={{ padding: '12px 14px', fontWeight: '600', color: 'var(--color-text-primary)' }}>{row.feat}</td>
                      <td style={{ padding: '12px 14px', textAlign: 'center', color: 'var(--color-text-secondary)' }}>{row.free}</td>
                      <td style={{ padding: '12px 14px', textAlign: 'center', color: 'var(--color-primary)', fontWeight: '700' }}>{row.prem}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Payment History & Manual Verification */}
          <div style={{
            backgroundColor: '#FFFFFF',
            borderRadius: 'var(--radius-xl)',
            border: '1px solid var(--color-border)',
            boxShadow: 'var(--shadow-card)',
            padding: '28px',
            marginTop: '12px'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <Receipt size={20} style={{ color: 'var(--color-primary)' }} />
                <h3 style={{ fontSize: '18px', fontWeight: '700', color: 'var(--color-text-primary)', margin: 0 }}>
                  Payment Records & Verification
                </h3>
              </div>
              <span style={{ fontSize: '12px', color: 'var(--color-text-tertiary)' }}>
                Secure, Encrypted Billing
              </span>
            </div>

            {payments.length === 0 ? (
              <p style={{ fontSize: '13px', color: 'var(--color-text-secondary)', margin: 0, fontStyle: 'italic' }}>
                No transaction records on file.
              </p>
            ) : (
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px', textAlign: 'left' }}>
                  <thead>
                    <tr style={{ borderBottom: '1px solid var(--color-border)', color: 'var(--color-text-tertiary)' }}>
                      <th style={{ padding: '10px 12px', fontWeight: '600' }}>Date</th>
                      <th style={{ padding: '10px 12px', fontWeight: '600' }}>Plan</th>
                      <th style={{ padding: '10px 12px', fontWeight: '600' }}>Amount</th>
                      <th style={{ padding: '10px 12px', fontWeight: '600' }}>Status</th>
                      <th style={{ padding: '10px 12px', fontWeight: '600' }}>Reference</th>
                      <th style={{ padding: '10px 12px', fontWeight: '600', textAlign: 'right' }}>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {payments.map(p => (
                      <tr key={p.id} style={{ borderBottom: '1px solid var(--color-surface-subtle)' }}>
                        <td style={{ padding: '12px', color: 'var(--color-text-secondary)' }}>
                          {formatDate(p.createdAt || p.date)}
                        </td>
                        <td style={{ padding: '12px', fontWeight: '600', color: 'var(--color-text-primary)' }}>
                          {p.planName || 'Membership'}
                        </td>
                        <td style={{ padding: '12px', color: 'var(--color-text-primary)' }}>
                          {formatCurrency(p.amount, p.currency || 'INR')}
                        </td>
                        <td style={{ padding: '12px' }}>
                          <StatusBadge status={p.status} />
                        </td>
                        <td style={{ padding: '12px', color: 'var(--color-text-secondary)', fontFamily: 'monospace' }}>
                          {p.referenceNumber || p.transactionReference || '—'}
                        </td>
                        <td style={{ padding: '12px', textAlign: 'right' }}>
                          {['PENDING', 'AWAITING_PAYMENT', 'SUBMITTED'].includes(p.status) && (
                            <div style={{ display: 'inline-flex', gap: '6px' }}>
                              {p.providerOrderId && p.keyId && (
                                <PrimaryButton
                                  size="sm"
                                  onClick={() => triggerRazorpayCheckout({
                                    keyId: p.keyId,
                                    providerOrderId: p.providerOrderId,
                                    paymentId: p.id,
                                    currency: p.currency,
                                  }, { name: p.planName || 'Membership', price: p.amount })}
                                >
                                  Pay Online
                                </PrimaryButton>
                              )}
                              <SecondaryButton
                                size="sm"
                                onClick={() => {
                                  setSelectedPayment(p);
                                  setReferenceText(p.referenceNumber || '');
                                  setRefModalOpen(true);
                                }}
                              >
                                Submit Ref
                              </SecondaryButton>
                            </div>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Payment Reference Modal */}
      {refModalOpen && (
        <Modal
          isOpen={true}
          onClose={() => setRefModalOpen(false)}
          title="Submit Payment Reference"
          size="sm"
        >
          <div style={{ padding: '4px' }}>
            <p style={{ fontSize: '13px', color: 'var(--color-text-secondary)', marginBottom: '16px', lineHeight: 1.5 }}>
              Please enter your UPI reference number, UTR, or bank transaction ID so our operations team can verify and approve your membership.
            </p>

            <form onSubmit={handleReferenceSubmit}>
              <div style={{ marginBottom: '20px' }}>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', marginBottom: '6px' }}>
                  Transaction / UTR Reference
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g., UPI / UTR 4291829102"
                  value={referenceText}
                  onChange={(e) => setReferenceText(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '10px 14px',
                    borderRadius: 'var(--radius-md)',
                    border: '1px solid var(--color-border)',
                    fontSize: '14px',
                    fontFamily: 'inherit',
                    boxSizing: 'border-box'
                  }}
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
                <SecondaryButton type="button" onClick={() => setRefModalOpen(false)}>
                  Cancel
                </SecondaryButton>
                <PrimaryButton type="submit" disabled={submittingRef}>
                  {submittingRef ? 'Submitting...' : 'Submit for Review'}
                </PrimaryButton>
              </div>
            </form>
          </div>
        </Modal>
      )}
    </div>
  );
};

export default MembershipPage;
