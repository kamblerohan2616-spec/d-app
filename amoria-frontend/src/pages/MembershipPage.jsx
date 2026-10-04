import React, { useState, useEffect } from 'react';
import {
  CreditCard,
  Check,
  ShieldCheck,
  Sparkles,
  Clock,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
} from 'lucide-react';
import subscriptionApi from '../api/subscriptionApi';
import { useToast } from '../context/ToastContext';
import { PrimaryButton, SecondaryButton } from '../components/ui/Buttons';
import { Modal } from '../components/ui/Overlays';
import { SkeletonLoader, ErrorState } from '../components/ui/Feedback';
import { formatCurrency, formatDate } from '../utils/formatters';

export const MembershipPage = () => {
  const toast = useToast();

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
      setError('Unable to load membership details.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleSubscribe = async (planId) => {
    try {
      const res = await subscriptionApi.subscribe(planId);
      if (res.success && res.data) {
        toast.info('Payment order created. Please submit your transaction reference for review.');
        setSelectedPayment(res.data.payment || res.data);
        setRefModalOpen(true);
        fetchData();
      } else {
        toast.error(res.message || 'Unable to initiate membership order.');
      }
    } catch {
      toast.error('Network error during order creation.');
    }
  };

  const handleSubmitReference = async (e) => {
    e.preventDefault();
    if (!selectedPayment || !referenceText.trim()) return;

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
        toast.error(res.message || 'Failed to submit payment reference.');
      }
    } catch {
      toast.error('Network error.');
    } finally {
      setSubmittingRef(false);
    }
  };

  if (loading) {
    return (
      <div style={{ maxWidth: '960px', width: '100%', margin: '0 auto', padding: '24px 16px' }}>
        <SkeletonLoader count={2} type="card" />
      </div>
    );
  }

  if (error) {
    return (
      <div style={{ maxWidth: '960px', width: '100%', margin: '0 auto', padding: '24px 16px' }}>
        <ErrorState message={error} onRetry={fetchData} />
      </div>
    );
  }

  return (
    <div style={{ maxWidth: '960px', width: '100%', margin: '0 auto', padding: '16px 16px 48px 16px' }}>
      <div style={{ textAlign: 'center', marginBottom: '32px' }}>
        <h1 style={{ fontSize: '28px', fontWeight: '800' }}>
          Amoria Membership & Plans
        </h1>
        <p style={{ fontSize: '14px', color: 'var(--color-text-secondary)', maxWidth: '580px', margin: '6px auto 0 auto', lineHeight: '1.5' }}>
          Designed for intentional dating and serious relationship seekers with priority profile placement and verified member protections.
        </p>
      </div>

      {/* Current Subscription Status */}
      {currentSub && (
        <div
          style={{
            padding: '20px 24px',
            backgroundColor: '#FFFFFF',
            borderRadius: 'var(--radius-xl)',
            border: '1px solid var(--color-border)',
            boxShadow: 'var(--shadow-subtle)',
            marginBottom: '32px',
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '16px',
          }}
        >
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span style={{ fontSize: '13px', fontWeight: '600', textTransform: 'uppercase', color: 'var(--color-accent-gold)', letterSpacing: '0.04em' }}>
                Current Membership
              </span>
              <span
                style={{
                  fontSize: '11px',
                  fontWeight: '700',
                  padding: '2px 8px',
                  borderRadius: 'var(--radius-full)',
                  backgroundColor: currentSub.status === 'ACTIVE' ? 'var(--color-success-soft)' : 'var(--color-warning-soft)',
                  color: currentSub.status === 'ACTIVE' ? 'var(--color-success)' : 'var(--color-warning)',
                }}
              >
                {currentSub.status === 'ACTIVE' ? 'Active' : currentSub.status || 'Pending'}
              </span>
            </div>
            <h3 style={{ fontSize: '20px', fontWeight: '700', marginTop: '4px' }}>
              {currentSub.planName || 'Standard Tier'}
            </h3>
            {currentSub.expiresAt && (
              <span style={{ fontSize: '12px', color: 'var(--color-text-secondary)' }}>
                Valid until {formatDate(currentSub.expiresAt)}
              </span>
            )}
          </div>
        </div>
      )}

      {/* Available Plans Grid */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
          gap: '24px',
          marginBottom: '40px',
        }}
      >
        {plans.map((plan) => {
          const isFeatured = plan.name?.toLowerCase().includes('platinum') || plan.tier === 'PREMIUM';
          const currency = plan.currency || 'INR';

          return (
            <div
              key={plan.id}
              style={{
                backgroundColor: '#FFFFFF',
                borderRadius: 'var(--radius-xl)',
                border: isFeatured ? '2px solid var(--color-accent-gold)' : '1px solid var(--color-border)',
                boxShadow: isFeatured ? 'var(--shadow-card-hover)' : 'var(--shadow-card)',
                padding: '32px 24px',
                display: 'flex',
                flexDirection: 'column',
                position: 'relative',
              }}
            >
              {isFeatured && (
                <div
                  style={{
                    position: 'absolute',
                    top: '-12px',
                    left: '50%',
                    transform: 'translateX(-50%)',
                    backgroundColor: 'var(--color-accent-gold)',
                    color: '#FFFFFF',
                    fontSize: '11px',
                    fontWeight: '700',
                    letterSpacing: '0.05em',
                    textTransform: 'uppercase',
                    padding: '3px 12px',
                    borderRadius: 'var(--radius-full)',
                  }}
                >
                  Recommended
                </div>
              )}

              <h3 style={{ fontSize: '20px', fontWeight: '700', marginBottom: '6px' }}>{plan.name}</h3>
              <p style={{ fontSize: '13px', color: 'var(--color-text-secondary)', minHeight: '38px' }}>
                {plan.description || 'Intentional dating tools and verified community access.'}
              </p>

              <div style={{ margin: '20px 0', display: 'flex', alignItems: 'baseline', gap: '6px' }}>
                <span style={{ fontSize: '32px', fontWeight: '800', fontFamily: 'var(--font-family-brand)', color: 'var(--color-text-primary)' }}>
                  {formatCurrency(plan.price, currency)}
                </span>
                <span style={{ fontSize: '13px', color: 'var(--color-text-secondary)' }}>
                  / {plan.billingCycle?.toLowerCase() || 'month'}
                </span>
              </div>

              <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '24px' }}>
                {(plan.features || [
                  'Unlimited intentional introductions',
                  'Priority profile placement in Discover',
                  'Photo Shield privacy protection',
                  'Identity verification fast-track',
                  'Message read confirmations',
                ]).map((feat, idx) => (
                  <div key={idx} style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px' }}>
                    <Check size={16} color="var(--color-primary)" style={{ flexShrink: 0 }} />
                    <span>{feat}</span>
                  </div>
                ))}
              </div>

              <PrimaryButton
                onClick={() => handleSubscribe(plan.id)}
                size="md"
                fullWidth
                style={isFeatured ? { backgroundColor: 'var(--color-accent-gold)' } : {}}
              >
                Choose {plan.name}
              </PrimaryButton>
            </div>
          );
        })}
      </div>

      {/* Payment Process Guide */}
      <div
        style={{
          padding: '24px',
          backgroundColor: '#FFFFFF',
          borderRadius: 'var(--radius-xl)',
          border: '1px solid var(--color-border)',
          boxShadow: 'var(--shadow-subtle)',
          marginBottom: '28px',
        }}
      >
        <h3 style={{ fontSize: '16px', fontWeight: '700', marginBottom: '14px' }}>
          How Membership Activation Works
        </h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px', fontSize: '13px' }}>
          <div>
            <div style={{ fontWeight: '700', color: 'var(--color-primary)', marginBottom: '4px' }}>1. Select Plan</div>
            <p style={{ color: 'var(--color-text-secondary)', lineHeight: '1.4' }}>Choose your desired tier to generate a pending order.</p>
          </div>
          <div>
            <div style={{ fontWeight: '700', color: 'var(--color-primary)', marginBottom: '4px' }}>2. Transfer Funds</div>
            <p style={{ color: 'var(--color-text-secondary)', lineHeight: '1.4' }}>Complete payment via bank transfer or UPI.</p>
          </div>
          <div>
            <div style={{ fontWeight: '700', color: 'var(--color-primary)', marginBottom: '4px' }}>3. Submit Reference</div>
            <p style={{ color: 'var(--color-text-secondary)', lineHeight: '1.4' }}>Enter your payment UTR/transaction ID below.</p>
          </div>
          <div>
            <div style={{ fontWeight: '700', color: 'var(--color-primary)', marginBottom: '4px' }}>4. Verification & Activation</div>
            <p style={{ color: 'var(--color-text-secondary)', lineHeight: '1.4' }}>Admin confirms the funds and activates your plan.</p>
          </div>
        </div>
      </div>

      {/* Payment Orders History */}
      <div
        style={{
          backgroundColor: '#FFFFFF',
          borderRadius: 'var(--radius-xl)',
          border: '1px solid var(--color-border)',
          padding: '24px',
        }}
      >
        <h3 style={{ fontSize: '18px', fontWeight: '700', marginBottom: '6px' }}>
          Payment Orders & Review Status
        </h3>
        <p style={{ fontSize: '13px', color: 'var(--color-text-secondary)', marginBottom: '16px' }}>
          All membership payments are verified by Amoria team prior to activation.
        </p>

        {payments.length === 0 ? (
          <div style={{ padding: '24px', textAlign: 'center', color: 'var(--color-text-tertiary)', fontSize: '13px' }}>
            No payment records found.
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {payments.map((p) => {
              const paymentId = p.id || p.paymentId;
              const isPending = p.status === 'PENDING';
              const isVerified = p.status === 'SUCCESS' || p.status === 'VERIFIED';
              const currency = p.currency || 'INR';

              return (
                <div
                  key={paymentId}
                  style={{
                    padding: '14px 18px',
                    borderRadius: 'var(--radius-lg)',
                    border: '1px solid var(--color-border)',
                    backgroundColor: 'var(--color-canvas)',
                    display: 'flex',
                    flexWrap: 'wrap',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '12px',
                  }}
                >
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <span style={{ fontSize: '14px', fontWeight: '700' }}>
                        Order #{paymentId}
                      </span>
                      <span
                        style={{
                          fontSize: '11px',
                          fontWeight: '700',
                          padding: '2px 8px',
                          borderRadius: 'var(--radius-full)',
                          backgroundColor: isVerified
                            ? 'var(--color-success-soft)'
                            : isPending
                            ? 'var(--color-warning-soft)'
                            : 'var(--color-danger-soft)',
                          color: isVerified
                            ? 'var(--color-success)'
                            : isPending
                            ? 'var(--color-warning)'
                            : 'var(--color-danger)',
                        }}
                      >
                        {isPending ? 'Pending Review' : isVerified ? 'Verified & Active' : 'Rejected'}
                      </span>
                    </div>

                    <div style={{ fontSize: '12px', color: 'var(--color-text-secondary)', marginTop: '4px' }}>
                      Amount: {formatCurrency(p.amount, currency)} • Ref: {p.customerReference || 'Pending submission'} • Created: {formatDate(p.createdAt)}
                    </div>
                  </div>

                  {isPending && !p.customerReference && (
                    <SecondaryButton
                      onClick={() => {
                        setSelectedPayment(p);
                        setRefModalOpen(true);
                      }}
                      size="sm"
                    >
                      Submit Transaction Reference
                    </SecondaryButton>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Submit Payment Reference Modal */}
      <Modal
        isOpen={refModalOpen}
        onClose={() => setRefModalOpen(false)}
        title="Submit Transaction Reference"
        subtitle="Enter the reference number from your external bank or UPI payment."
      >
        <form onSubmit={handleSubmitReference} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
            <label style={{ fontSize: '12px', fontWeight: '600' }}>Bank Reference / UPI Transaction ID *</label>
            <input
              type="text"
              value={referenceText}
              onChange={(e) => setReferenceText(e.target.value)}
              placeholder="e.g. UPI Ref / UTR / TXN-928172901"
              required
              disabled={submittingRef}
              style={{
                height: '44px',
                padding: '0 12px',
                fontSize: '14px',
                borderRadius: 'var(--radius-md)',
                border: '1.5px solid var(--color-border)',
                outline: 'none',
              }}
            />
          </div>

          <p style={{ fontSize: '12px', color: 'var(--color-text-secondary)', lineHeight: '1.4' }}>
            Once submitted, your order status updates to <strong>Pending Review</strong>. Our team confirms the transaction and activates your membership benefits within 1 business day.
          </p>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '6px' }}>
            <SecondaryButton onClick={() => setRefModalOpen(false)} size="sm">
              Cancel
            </SecondaryButton>
            <PrimaryButton
              type="submit"
              loading={submittingRef}
              disabled={submittingRef || !referenceText.trim()}
              size="sm"
            >
              Submit Reference
            </PrimaryButton>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default MembershipPage;
