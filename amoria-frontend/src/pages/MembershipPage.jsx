import React, { useState, useEffect } from 'react';
import { NavLink } from 'react-router-dom';
import {
  Check,
  Sparkles,
  CheckCircle2,
  Crown,
  Receipt,
  Copy,
  CheckCheck,
  QrCode,
  ShieldCheck,
  AlertCircle,
  Clock,
  RefreshCw,
  X,
  CreditCard,
  ArrowRight,
  Smartphone,
  Download,
  ExternalLink,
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

// Official 8 Benefits specified in Section 1
const DEFAULT_BENEFITS = [
  'Unlimited daily curated introductions (Beyond Top 5)',
  'Direct "Special Interest" notes before connecting',
  'Priority compatibility engine calibration',
  'Access to Photo Shield & private gallery requests',
  'Unlimited real-life meeting proposals & community coordination',
  'VIP concierge & priority customer support',
  'Encrypted HD audio & video calls',
  'Deep neural compatibility alignment'
];

export const MembershipPage = () => {
  const toast = useToast();
  const { user } = useAuth();

  const [plans, setPlans] = useState([]);
  const [currentSub, setCurrentSub] = useState(null);
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // UPI QR Payment Section state
  const [selectedPlanForPayment, setSelectedPlanForPayment] = useState(null);
  const [paymentRequest, setPaymentRequest] = useState(null);
  const [paymentSectionOpen, setPaymentSectionOpen] = useState(false);
  const [initiatingPayment, setInitiatingPayment] = useState(false);
  const [copiedUpi, setCopiedUpi] = useState(false);

  // Verification dialog & polling state
  const [verifyModalOpen, setVerifyModalOpen] = useState(false);
  const [utrNumber, setUtrNumber] = useState('');
  const [submittingVerification, setSubmittingVerification] = useState(false);
  const [paymentStatusData, setPaymentStatusData] = useState(null);
  const [pollingActive, setPollingActive] = useState(false);
  const [refreshingStatus, setRefreshingStatus] = useState(false);

  // Submit reference modal (legacy table)
  const [refModalOpen, setRefModalOpen] = useState(false);
  const [selectedPayment, setSelectedPayment] = useState(null);
  const [referenceText, setReferenceText] = useState('');
  const [submittingRef, setSubmittingRef] = useState(false);
  const [subscribingId, setSubscribingId] = useState(null);
  const [initiatingPhonePe, setInitiatingPhonePe] = useState(false);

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

    // Verify returning redirect from PhonePe checkout
    const params = new URLSearchParams(window.location.search);
    const orderId = params.get('orderId') || params.get('phonepe_order_id');
    const paymentSource = params.get('payment');

    if (orderId && (paymentSource === 'phonepe' || orderId.startsWith('LTM'))) {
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
              toast.info('Payment is pending confirmation from PhonePe. Refreshing...');
              setTimeout(fetchData, 4000);
            }
          }
        })
        .catch((err) => {
          console.warn('PhonePe status check:', err);
        })
        .finally(() => {
          window.history.replaceState({}, document.title, window.location.pathname);
        });
    }
  }, []);

  // Poll for payment verification status if user submitted payment
  useEffect(() => {
    if (!pollingActive || !paymentRequest?.referenceId) return;

    const interval = setInterval(async () => {
      try {
        const res = await subscriptionApi.getPaymentStatus(paymentRequest.referenceId);
        if (res.success && res.data) {
          setPaymentStatusData(res.data);
          if (res.data.status === 'VERIFIED' || res.data.status === 'SUCCESS' || res.data.isMembershipActive) {
            setPollingActive(false);
            toast.success("🎉 Payment verified! Let's Meet Premium has been activated!");
            fetchData();
          } else if (res.data.status === 'FAILED' || res.data.status === 'CANCELLED') {
            setPollingActive(false);
            toast.error('Payment verification was not approved.');
          }
        }
      } catch (err) {
        console.warn('Status poll check:', err);
      }
    }, 6000);

    return () => clearInterval(interval);
  }, [pollingActive, paymentRequest?.referenceId]);

  // Razorpay online checkout fallback
  const triggerRazorpayCheckout = (orderData, targetPlan) => {
    const key = orderData.keyId;
    const orderId = orderData.providerOrderId;
    const paymentId = orderData.paymentId;
    const currency = orderData.currency || 'INR';

    openRazorpayCheckout({
      key,
      orderId,
      amount: Math.round(Number(orderData.price != null ? orderData.price : (targetPlan.monthlyPrice != null ? targetPlan.monthlyPrice : targetPlan.price || 0)) * 100),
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
            setPaymentSectionOpen(false);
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

  // Official PhonePe Standard Checkout V2 Initiation
  const handlePayViaPhonePe = async (plan) => {
    if (initiatingPhonePe) return;

    const targetPlan = plan || selectedPlanForPayment || plans.find((p) => p.code === 'PREMIUM') || plans[0];
    if (!targetPlan) {
      toast.error('Please select a membership plan to proceed.');
      return;
    }

    setInitiatingPhonePe(true);
    toast.info('Connecting to PhonePe Secure Gateway...');

    try {
      const res = await subscriptionApi.initiatePhonePePayment({
        planId: targetPlan.id,
        planCode: targetPlan.code || 'PREMIUM',
        billingCycle: 'MONTHLY',
      });

      if (res.success && res.data?.redirectUrl) {
        toast.success('Redirecting to PhonePe checkout...');
        window.location.href = res.data.redirectUrl;
      } else {
        toast.error(res.message || 'PhonePe gateway is not configured or in sandbox. Please check credentials.');
      }
    } catch (err) {
      const errorMsg = err?.response?.data?.message || err?.message || 'Failed to connect to PhonePe gateway.';
      toast.error(errorMsg);
    } finally {
      setInitiatingPhonePe(false);
    }
  };

  // Membership Selection Interaction (Section 2)
  const handleSelectPlan = async (plan) => {
    if (initiatingPayment || subscribingId) return;

    const isPaid = Number(plan.monthlyPrice != null ? plan.monthlyPrice : plan.price || 0) > 0;
    if (!isPaid) {
      toast.info('Standard complimentary membership is already active on your account.');
      return;
    }

    const isFemale = user?.gender?.toUpperCase() === 'FEMALE';
    const effectivePrice = isFemale ? (plan.femaleMonthlyPrice || 99) : (plan.monthlyPrice || 499);

    setSelectedPlanForPayment(plan);
    setInitiatingPayment(true);
    try {
      const res = await subscriptionApi.createPaymentRequest({
        planId: plan.id,
        amount: effectivePrice,
        paymentMethod: 'UPI_QR',
        upiId: 'kamblerohan2616-3@okaxis',
        recipientName: 'Rohan Kamble',
      });

      if (res.success && res.data) {
        setPaymentRequest(res.data);
        setPaymentStatusData(res.data);
        setPaymentSectionOpen(true);

        // Smooth scroll to the payment section directly below
        setTimeout(() => {
          const el = document.getElementById('qr-payment-section');
          if (el) {
            el.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
          }
        }, 120);
      } else {
        toast.error(res.message || 'Unable to generate payment reference.');
      }
    } catch {
      toast.error('Network error while initiating payment request.');
    } finally {
      setInitiatingPayment(false);
    }
  };

  // Copy UPI ID to clipboard
  const handleCopyUpi = () => {
    const upiId = paymentRequest?.upiId || 'kamblerohan2616-3@okaxis';
    if (navigator?.clipboard?.writeText) {
      navigator.clipboard.writeText(upiId).then(() => {
        setCopiedUpi(true);
        toast.success(`UPI ID copied: ${upiId}`);
        setTimeout(() => setCopiedUpi(false), 2500);
      }).catch(() => {
        toast.info(`UPI ID: ${upiId}`);
      });
    } else {
      toast.info(`UPI ID: ${upiId}`);
    }
  };

  const handleDownloadQr = () => {
    const qrUrl = '/images/upi_qr_rohan_kamble.jpg';
    const a = document.createElement('a');
    a.href = qrUrl;
    a.download = 'letsmeet-upi-qr.jpg';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    toast.success('QR Code saved to your device. Open UPI app > Scan > Upload from Gallery.');
  };

  const getUpiIntentUrl = (appScheme = null) => {
    const upiId = paymentRequest?.upiId || 'kamblerohan2616-3@okaxis';
    const recipient = encodeURIComponent('Rohan Kamble');
    const amt = Number(paymentRequest?.amount != null ? paymentRequest.amount : (isFemale ? 99 : 499)).toFixed(2);
    const note = encodeURIComponent("Let's Meet Premium");
    const baseParams = `pa=${upiId}&pn=${recipient}&am=${amt}&cu=INR&tn=${note}`;

    if (appScheme === 'gpay') return `tez://upi/pay?${baseParams}`;
    if (appScheme === 'phonepe') return `phonepe://pay?${baseParams}`;
    if (appScheme === 'paytm') return `paytmmp://pay?${baseParams}`;
    return `upi://pay?${baseParams}`;
  };

  // Cancel payment flow
  const handleCancelPayment = () => {
    setPaymentSectionOpen(false);
    setVerifyModalOpen(false);
    setPollingActive(false);
    toast.info('Payment flow cancelled. Your account remains on its current tier.');
  };

  // Open confirmation dialog when user clicks "I've Completed Payment"
  const handleOpenCompletePaymentModal = () => {
    setVerifyModalOpen(true);
  };

  // Submit UTR / transaction ID for verification
  const handleConfirmUtrSubmit = async (e) => {
    if (e) e.preventDefault();
    if (!utrNumber.trim()) {
      toast.warning('Please enter your 12-digit UPI Transaction ID / UTR Number.');
      return;
    }

    if (!paymentRequest?.referenceId) {
      toast.error('No active payment reference found.');
      return;
    }

    setSubmittingVerification(true);
    try {
      const res = await subscriptionApi.confirmPayment(paymentRequest.referenceId, utrNumber.trim());
      if (res.success && res.data) {
        setPaymentStatusData(res.data);
        setVerifyModalOpen(false);
        setPollingActive(true);
        toast.success('Payment reference submitted! Verification is pending review by the concierge team.');
        fetchData();
      } else {
        toast.error(res.message || 'Failed to submit transaction reference.');
      }
    } catch {
      toast.error('Error submitting transaction reference.');
    } finally {
      setSubmittingVerification(false);
    }
  };

  // Manual status refresh
  const handleCheckStatusNow = async () => {
    if (!paymentRequest?.referenceId) return;
    setRefreshingStatus(true);
    try {
      const res = await subscriptionApi.getPaymentStatus(paymentRequest.referenceId);
      if (res.success && res.data) {
        setPaymentStatusData(res.data);
        if (res.data.status === 'VERIFIED' || res.data.status === 'SUCCESS' || res.data.isMembershipActive) {
          setPollingActive(false);
          toast.success("Payment verified! Your Let's Meet Premium membership is now active.");
          fetchData();
        } else if (res.data.status === 'FAILED') {
          toast.error('Payment verification failed. Please check the UTR and retry.');
        } else {
          toast.info('Payment verification is currently pending review by the concierge team.');
        }
      }
    } catch {
      toast.error('Could not fetch latest status. Please try again in a moment.');
    } finally {
      setRefreshingStatus(false);
    }
  };

  // Legacy manual reference submission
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
    } catch {
      toast.error('Error submitting payment reference.');
    } finally {
      setSubmittingRef(false);
    }
  };

  const isFemale = user?.gender?.toUpperCase() === 'FEMALE';
  const isMale = user?.gender?.toUpperCase() === 'MALE';

  return (
    <div style={{
      maxWidth: '1000px',
      width: '100%',
      margin: '0 auto',
      padding: '24px 16px 80px 16px',
      backgroundColor: '#FAFAF8',
      color: '#1F242C',
      fontFamily: 'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'
    }}>
      {/* Header */}
      <div style={{
        textAlign: 'center',
        maxWidth: '680px',
        margin: '0 auto 36px auto'
      }}>
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', color: '#B8324F', fontSize: '12px', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '8px' }}>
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
                    <h3 style={{ fontSize: '20px', fontWeight: '700', color: '#1F242C', margin: 0, fontFamily: 'Poppins, sans-serif' }}>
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
              gridTemplateColumns: 'repeat(auto-fit, minmax(310px, 1fr))',
              gap: '24px',
              alignItems: 'stretch'
            }}>
              {plans.length === 0 ? (
                <div style={{
                  gridColumn: '1 / -1',
                  textAlign: 'center',
                  padding: '40px',
                  backgroundColor: '#FFFFFF',
                  borderRadius: 'var(--radius-xl)',
                  border: '1px solid var(--color-border)'
                }}>
                  <p style={{ color: 'var(--color-text-secondary)', margin: 0 }}>
                    Standard free membership is currently active for all verified founding members.
                  </p>
                </div>
              ) : (
                plans
                  .filter((p) => p.isActive !== false && p.isPublic !== false)
                  .map((plan) => {
                    const isPaid = Number(plan.monthlyPrice != null ? plan.monthlyPrice : plan.price || 0) > 0;
                    const isCurrent = currentSub && (currentSub.planId === plan.id || currentSub.planName === plan.name);
                    const isPopular = isPaid || plan.isFeatured || plan.isPopular;

                    const effectivePrice = isPaid
                      ? (isFemale ? (plan.femaleMonthlyPrice || 99) : (plan.monthlyPrice || 499))
                      : 0;

                    // 8 Official Benefits specified in Section 1
                    const featureItems = isPaid ? DEFAULT_BENEFITS : [
                      '5 Daily Curated Dossiers',
                      'Standard 5-Pillar Compatibility Engine',
                      'High-Signal Audio & Video Calling',
                      'Direct Special Interest Letters (1/wk)',
                      'Access to Verified Community Meetups'
                    ];

                    const isCardSelected = paymentSectionOpen && selectedPlanForPayment?.id === plan.id;

                    return (
                      <div
                        key={plan.id}
                        style={{
                          backgroundColor: '#FFFFFF',
                          borderRadius: 'var(--radius-xl)',
                          border: isCardSelected
                            ? '2.5px solid #B8324F'
                            : isPopular
                              ? '2px solid #B8324F'
                              : '1px solid var(--color-border)',
                          boxShadow: isCardSelected || isPopular
                            ? '0 12px 32px rgba(184, 50, 79, 0.12)'
                            : 'var(--shadow-card)',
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
                            background: 'linear-gradient(135deg, #B8324F, #E11D48)',
                            color: '#FFFFFF',
                            padding: '4px 16px',
                            borderRadius: 'var(--radius-full)',
                            fontSize: '11px',
                            fontWeight: '700',
                            letterSpacing: '0.08em',
                            textTransform: 'uppercase',
                            boxShadow: 'var(--shadow-subtle)',
                            whiteSpace: 'nowrap'
                          }}>
                            {isFemale ? "Most Popular • Women's Privilege" : 'Recommended Membership'}
                          </div>
                        )}

                        <div>
                          <div style={{ marginBottom: '16px' }}>
                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
                              <h3 style={{
                                fontSize: '24px',
                                fontWeight: '700',
                                color: '#1F242C',
                                margin: 0,
                                fontFamily: 'Poppins, sans-serif'
                              }}>
                                {plan.name}
                              </h3>
                              {isPaid && isFemale && (
                                <span style={{
                                  backgroundColor: '#FDF2F8',
                                  color: '#BE185D',
                                  padding: '3px 9px',
                                  borderRadius: 'var(--radius-full)',
                                  fontSize: '10.5px',
                                  fontWeight: '700',
                                  border: '1px solid #FBCFE8'
                                }}>
                                  Save {Math.round((1 - (effectivePrice / (plan.monthlyPrice || 499))) * 100)}%
                                </span>
                              )}
                            </div>
                            <p style={{ fontSize: '13.5px', color: 'var(--color-text-secondary)', marginTop: '6px', minHeight: '36px', lineHeight: 1.5 }}>
                              {plan.description || 'Elevated intentional membership with full privileges, direct letters, and priority matching.'}
                            </p>
                          </div>

                          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', marginBottom: '24px', paddingBottom: '20px', borderBottom: '1px solid var(--color-border)' }}>
                            <div style={{ display: 'flex', alignItems: 'baseline', gap: '6px' }}>
                              <span style={{
                                fontSize: '38px',
                                fontWeight: '800',
                                color: isPaid ? '#B8324F' : '#1F242C',
                                fontFamily: 'Poppins, sans-serif'
                              }}>
                                {formatCurrency(effectivePrice, plan.currency || 'INR')}
                              </span>
                              {isPaid && isFemale && (
                                <span style={{ textDecoration: 'line-through', color: 'var(--color-text-tertiary)', fontSize: '18px', fontWeight: '500' }}>
                                  ₹499
                                </span>
                              )}
                              <span style={{ fontSize: '14px', color: 'var(--color-text-tertiary)' }}>
                                / {plan.durationDays ? `${Math.round(plan.durationDays / 30)} month` : '1 month'}
                              </span>
                            </div>

                            <span style={{ fontSize: '11.5px', color: 'var(--color-text-tertiary)', fontWeight: '500', marginTop: '2px' }}>
                              {isPaid
                                ? (isFemale
                                    ? "Special Women's Privilege Rate • Taxes included (18% GST)"
                                    : (isMale
                                        ? "Men's Standard Intentional Rate • Taxes included (18% GST)"
                                        : "Men's Standard Intentional Rate • Taxes included (18% GST)"))
                                : 'Complimentary lifetime access to community & standard discovery'}
                            </span>
                          </div>

                          {/* Features List (8 items) */}
                          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginBottom: '28px' }}>
                            {featureItems.map((feature, fIdx) => (
                              <div key={fIdx} style={{ display: 'flex', alignItems: 'flex-start', gap: '10px' }}>
                                <div style={{
                                  width: '18px',
                                  height: '18px',
                                  borderRadius: 'var(--radius-full)',
                                  backgroundColor: isPaid ? '#FDF1F3' : 'var(--color-surface-subtle)',
                                  color: isPaid ? '#B8324F' : 'var(--color-text-secondary)',
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  flexShrink: 0,
                                  marginTop: '2px'
                                }}>
                                  <Check size={11} strokeWidth={3} />
                                </div>
                                <span style={{ fontSize: '13px', color: '#1F242C', lineHeight: 1.45, fontWeight: fIdx === 0 ? '600' : '400' }}>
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
                                onClick={() => handleSelectPlan(plan)}
                                disabled={initiatingPayment}
                                style={{
                                  width: '100%',
                                  background: isPopular ? 'linear-gradient(135deg, #B8324F, #9B253F)' : 'var(--color-surface)',
                                  color: isPopular ? '#FFFFFF' : '#1F242C',
                                  border: isPopular ? 'none' : '1.5px solid var(--color-border)',
                                  fontSize: '15px',
                                  fontWeight: '700',
                                  padding: '14px',
                                  cursor: initiatingPayment ? 'not-allowed' : 'pointer'
                                }}
                              >
                                {initiatingPayment && selectedPlanForPayment?.id === plan.id
                                  ? 'Generating UPI QR...'
                                  : isPaid
                                    ? `Choose Let's Meet Premium (₹${effectivePrice})`
                                    : `Continue with ${plan.name}`}
                              </PrimaryButton>
                              {isPaid && (
                                <button
                                  type="button"
                                  onClick={() => handlePayViaPhonePe(plan)}
                                  disabled={initiatingPhonePe}
                                  style={{
                                    width: '100%',
                                    marginTop: '8px',
                                    background: 'linear-gradient(135deg, #5F259F 0%, #431572 100%)',
                                    color: '#FFFFFF',
                                    border: 'none',
                                    borderRadius: 'var(--radius-lg)',
                                    fontSize: '13.5px',
                                    fontWeight: '700',
                                    padding: '11px',
                                    cursor: initiatingPhonePe ? 'not-allowed' : 'pointer',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    gap: '7px',
                                    boxShadow: '0 3px 10px rgba(95, 37, 159, 0.22)',
                                    transition: 'all 0.15s ease'
                                  }}
                                >
                                  <span style={{ fontSize: '15px', fontWeight: '900', lineHeight: 1 }}>पे</span>
                                  <span>{initiatingPhonePe ? 'Connecting...' : `Pay via PhonePe (₹${effectivePrice})`}</span>
                                  <ArrowRight size={14} />
                                </button>
                              )}
                              <p style={{ fontSize: '11px', color: 'var(--color-text-tertiary)', textAlign: 'center', marginTop: '8px', lineHeight: 1.4 }}>
                                Instant UPI QR & Card Checkout. Subject to our{' '}
                                <NavLink to="/refund-policy" target="_blank" rel="noreferrer" style={{ color: '#B8324F', fontWeight: '600', textDecoration: 'underline' }}>
                                  Refund Policy
                                </NavLink>{' '}
                                and{' '}
                                <NavLink to="/terms" target="_blank" rel="noreferrer" style={{ color: '#B8324F', fontWeight: '600', textDecoration: 'underline' }}>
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

          {/* ─────────────────────────────────────────────────────────────────── */}
          {/* SECTION 2 & 3: DEDICATED UPI QR PAYMENT SECTION (Directly Below Plan) */}
          {/* ─────────────────────────────────────────────────────────────────── */}
          {paymentSectionOpen && (
            <div
              id="qr-payment-section"
              style={{
                backgroundColor: '#FFFFFF',
                borderRadius: 'var(--radius-xl)',
                border: '2px solid #B8324F',
                boxShadow: '0 16px 40px rgba(184, 50, 79, 0.1)',
                padding: '32px 24px',
                margin: '10px 0',
                position: 'relative',
                animation: 'fadeIn 0.3s ease-in-out'
              }}
            >
              {/* Close / Cancel Button */}
              <button
                onClick={handleCancelPayment}
                aria-label="Close Payment Section"
                style={{
                  position: 'absolute',
                  top: '18px',
                  right: '18px',
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  color: 'var(--color-text-tertiary)',
                  padding: '6px',
                  borderRadius: 'var(--radius-full)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <X size={20} />
              </button>

              {/* Header */}
              <div style={{ textAlign: 'center', maxWidth: '580px', margin: '0 auto 24px auto' }}>
                <div style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  backgroundColor: '#FDF1F3',
                  color: '#B8324F',
                  padding: '4px 12px',
                  borderRadius: 'var(--radius-full)',
                  fontSize: '11.5px',
                  fontWeight: '700',
                  textTransform: 'uppercase',
                  letterSpacing: '0.06em',
                  marginBottom: '10px'
                }}>
                  <QrCode size={14} />
                  <span>Direct UPI Payment Initiation</span>
                </div>
                <h2 style={{
                  fontSize: '24px',
                  fontWeight: '700',
                  color: '#1F242C',
                  margin: '0 0 6px 0',
                  fontFamily: 'Poppins, sans-serif'
                }}>
                  Complete Your Membership Payment
                </h2>
                <p style={{ fontSize: '13.5px', color: 'var(--color-text-secondary)', margin: 0 }}>
                  Selected Plan: <strong style={{ color: '#1F242C' }}>Let's Meet Premium</strong> (1 Month Duration)
                </p>
              </div>

              {/* Status Banner if payment is Under Review or Verified */}
              {paymentStatusData && paymentStatusData.status === 'UNDER_REVIEW' && (
                <div style={{
                  backgroundColor: '#FFFBEB',
                  border: '1.5px solid #FCD34D',
                  borderRadius: 'var(--radius-lg)',
                  padding: '16px 20px',
                  marginBottom: '24px',
                  display: 'flex',
                  flexWrap: 'wrap',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '12px'
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <div style={{
                      width: '36px',
                      height: '36px',
                      borderRadius: 'var(--radius-full)',
                      backgroundColor: '#FEF3C7',
                      color: '#D97706',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0
                    }}>
                      <Clock size={20} />
                    </div>
                    <div>
                      <h4 style={{ margin: 0, fontSize: '14.5px', fontWeight: '700', color: '#92400E' }}>
                        Payment Verification Pending (Under Review)
                      </h4>
                      <p style={{ margin: '3px 0 0 0', fontSize: '12.5px', color: '#B45309' }}>
                        Ref: <span style={{ fontFamily: 'monospace', fontWeight: '600' }}>{paymentStatusData.referenceId}</span>
                        {paymentStatusData.customerReference && ` • UTR: ${paymentStatusData.customerReference}`}
                      </p>
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <SecondaryButton
                      size="sm"
                      onClick={handleCheckStatusNow}
                      disabled={refreshingStatus}
                      icon={RefreshCw}
                    >
                      {refreshingStatus ? 'Checking...' : 'Check Status Now'}
                    </SecondaryButton>
                  </div>
                </div>
              )}

              {paymentStatusData && (paymentStatusData.status === 'VERIFIED' || paymentStatusData.status === 'SUCCESS' || paymentStatusData.isMembershipActive) && (
                <div style={{
                  backgroundColor: '#ECFDF5',
                  border: '1.5px solid #6EE7B7',
                  borderRadius: 'var(--radius-lg)',
                  padding: '16px 20px',
                  marginBottom: '24px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px'
                }}>
                  <div style={{
                    width: '36px',
                    height: '36px',
                    borderRadius: 'var(--radius-full)',
                    backgroundColor: '#D1FAE5',
                    color: '#059669',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0
                  }}>
                    <CheckCircle2 size={22} />
                  </div>
                  <div>
                    <h4 style={{ margin: 0, fontSize: '15px', fontWeight: '700', color: '#065F46' }}>
                      Payment Verified & Membership Activated!
                    </h4>
                    <p style={{ margin: '3px 0 0 0', fontSize: '13px', color: '#047857' }}>
                      Your Let's Meet Premium account has been successfully unlocked. Enjoy unlimited curations, chat, and HD calling.
                    </p>
                  </div>
                </div>
              )}

              {/* PhonePe Standard Checkout Gateway Card */}
              <div style={{
                background: 'linear-gradient(135deg, #5F259F 0%, #3B1566 100%)',
                color: '#FFFFFF',
                borderRadius: 'var(--radius-xl)',
                padding: '22px 26px',
                marginBottom: '26px',
                boxShadow: '0 8px 26px rgba(95, 37, 159, 0.25)',
                display: 'flex',
                flexWrap: 'wrap',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '16px'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '14px', maxWidth: '480px' }}>
                  <div style={{
                    width: '46px',
                    height: '46px',
                    borderRadius: '12px',
                    backgroundColor: '#FFFFFF',
                    color: '#5F259F',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontWeight: '900',
                    fontSize: '24px',
                    flexShrink: 0,
                    boxShadow: '0 2px 8px rgba(0,0,0,0.12)'
                  }}>
                    पे
                  </div>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                      <h3 style={{ margin: 0, fontSize: '17.5px', fontWeight: '700', color: '#FFFFFF' }}>
                        Pay via PhonePe Payment Gateway
                      </h3>
                      <span style={{
                        backgroundColor: '#10B981',
                        color: '#FFFFFF',
                        padding: '2px 8px',
                        borderRadius: 'var(--radius-full)',
                        fontSize: '10.5px',
                        fontWeight: '700',
                        textTransform: 'uppercase'
                      }}>
                        Instant Unlock
                      </span>
                    </div>
                    <p style={{ margin: '4px 0 0 0', fontSize: '12.5px', color: 'rgba(255, 255, 255, 0.88)', lineHeight: 1.4 }}>
                      Standard Checkout V2: UPI, Debit/Credit Cards, NetBanking & PhonePe Wallet with zero waiting time.
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => handlePayViaPhonePe(selectedPlanForPayment)}
                  disabled={initiatingPhonePe}
                  style={{
                    backgroundColor: '#FFFFFF',
                    color: '#5F259F',
                    border: 'none',
                    borderRadius: 'var(--radius-full)',
                    padding: '13px 26px',
                    fontSize: '14.5px',
                    fontWeight: '800',
                    cursor: initiatingPhonePe ? 'not-allowed' : 'pointer',
                    boxShadow: '0 4px 14px rgba(0,0,0,0.18)',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '8px',
                    transition: 'all 0.15s ease'
                  }}
                >
                  {initiatingPhonePe ? 'Connecting to PhonePe...' : `Pay ₹${paymentRequest?.amount != null ? paymentRequest.amount : (isFemale ? 99 : 499)} with PhonePe`}
                  <ArrowRight size={16} />
                </button>
              </div>

              {/* Or Divider */}
              <div style={{
                display: 'flex',
                alignItems: 'center',
                margin: '0 0 24px 0',
                gap: '14px'
              }}>
                <div style={{ flex: 1, height: '1px', backgroundColor: 'var(--color-border)' }} />
                <span style={{ fontSize: '11px', color: 'var(--color-text-tertiary)', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.07em' }}>
                  Or Pay Directly via UPI QR & Manual UTR Verification
                </span>
                <div style={{ flex: 1, height: '1px', backgroundColor: 'var(--color-border)' }} />
              </div>

              {/* Main Payment Content Grid: QR Card on Left, Instructions & Details on Right */}
              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))',
                gap: '28px',
                alignItems: 'center'
              }}>
                {/* Supplied UPI QR Code Card */}
                <div style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  textAlign: 'center',
                  backgroundColor: '#FAFAF8',
                  borderRadius: 'var(--radius-xl)',
                  border: '1px solid var(--color-border)',
                  padding: '24px 20px',
                  boxShadow: '0 4px 16px rgba(0, 0, 0, 0.03)'
                }}>
                  {/* Recipient Header */}
                  <div style={{ marginBottom: '14px', textAlign: 'center' }}>
                    <div style={{ fontSize: '11px', color: 'var(--color-text-tertiary)', textTransform: 'uppercase', letterSpacing: '0.06em', fontWeight: '600' }}>
                      Verified Payment Recipient
                    </div>
                    <div style={{ fontSize: '17px', fontWeight: '700', color: '#1F242C', marginTop: '2px' }}>
                      Rohan Kamble
                    </div>
                  </div>

                  {/* QR Image Box */}
                  <div style={{
                    backgroundColor: '#FFFFFF',
                    borderRadius: '16px',
                    border: '1.5px solid var(--color-border)',
                    padding: '12px',
                    boxShadow: '0 6px 20px rgba(0, 0, 0, 0.06)',
                    maxWidth: '240px',
                    width: '100%',
                    aspectRatio: '1 / 1.15',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    overflow: 'hidden'
                  }}>
                    <img
                      src="/images/upi_qr_rohan_kamble.jpg"
                      alt="UPI QR Code - Rohan Kamble (kamblerohan2616-3@okaxis)"
                      style={{
                        width: '100%',
                        height: '100%',
                        objectFit: 'contain',
                        borderRadius: '8px',
                        display: 'block'
                      }}
                    />
                  </div>

                  {/* Save QR Image for in-app scanning */}
                  <button
                    type="button"
                    onClick={handleDownloadQr}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '6px',
                      padding: '7px 14px',
                      borderRadius: 'var(--radius-full)',
                      backgroundColor: '#FFFFFF',
                      border: '1.2px solid var(--color-border)',
                      color: '#1F242C',
                      fontSize: '11.5px',
                      fontWeight: '600',
                      cursor: 'pointer',
                      marginTop: '10px',
                      boxShadow: '0 2px 6px rgba(0,0,0,0.04)'
                    }}
                  >
                    <Download size={13} color="#B8324F" />
                    <span>Save QR to Gallery</span>
                  </button>

                  <p style={{
                    fontSize: '12.5px',
                    color: 'var(--color-text-secondary)',
                    fontWeight: '600',
                    margin: '10px 0 0 0'
                  }}>
                    Scan to pay with any UPI app
                  </p>

                  <span style={{ fontSize: '11px', color: 'var(--color-text-tertiary)', marginTop: '2px' }}>
                    Google Pay • PhonePe • Paytm • BHIM • CRED
                  </span>
                </div>

                {/* Details & Actions Side */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                  {/* Amount Card */}
                  <div style={{
                    backgroundColor: '#FDF1F3',
                    border: '1.5px solid rgba(184, 50, 79, 0.2)',
                    borderRadius: 'var(--radius-lg)',
                    padding: '18px 20px'
                  }}>
                    <div style={{ fontSize: '11.5px', color: '#B8324F', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                      Payable Amount
                    </div>
                    <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px', marginTop: '4px' }}>
                      <span style={{ fontSize: '36px', fontWeight: '800', color: '#B8324F', fontFamily: 'Poppins, sans-serif' }}>
                        ₹{paymentRequest?.amount != null ? paymentRequest.amount : (isFemale ? 99 : 499)}
                      </span>
                      <span style={{ fontSize: '13px', color: '#9B253F', fontWeight: '600' }}>
                        INR (One-Time)
                      </span>
                    </div>
                    <p style={{ margin: '4px 0 0 0', fontSize: '11.5px', color: '#9B253F' }}>
                      {isFemale
                        ? "Special Women's Privilege Rate • Taxes included (18% GST)"
                        : "Men's Standard Intentional Rate • Taxes included (18% GST)"}
                    </p>
                  </div>

                  {/* UPI ID & Copy Box */}
                  <div style={{
                    backgroundColor: '#FFFFFF',
                    border: '1.5px solid var(--color-border)',
                    borderRadius: 'var(--radius-lg)',
                    padding: '14px 16px',
                    display: 'flex',
                    flexWrap: 'wrap',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '12px'
                  }}>
                    <div>
                      <div style={{ fontSize: '11px', color: 'var(--color-text-tertiary)', fontWeight: '600', textTransform: 'uppercase' }}>
                        Official UPI ID
                      </div>
                      <div style={{
                        fontSize: '14.5px',
                        fontWeight: '700',
                        color: '#1F242C',
                        fontFamily: 'monospace',
                        marginTop: '2px'
                      }}>
                        kamblerohan2616-3@okaxis
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={handleCopyUpi}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '6px',
                        padding: '8px 14px',
                        backgroundColor: copiedUpi ? '#ECFDF5' : '#FAFAF8',
                        color: copiedUpi ? '#059669' : '#1F242C',
                        border: copiedUpi ? '1px solid #6EE7B7' : '1px solid var(--color-border)',
                        borderRadius: 'var(--radius-md)',
                        fontSize: '12.5px',
                        fontWeight: '600',
                        cursor: 'pointer',
                        transition: 'all 0.2s ease'
                      }}
                    >
                      {copiedUpi ? <CheckCheck size={14} /> : <Copy size={14} />}
                      <span>{copiedUpi ? 'Copied!' : 'Copy UPI ID'}</span>
                    </button>
                  </div>

                  {/* Mobile 1-Tap UPI Intent Payment Card */}
                  <div style={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '10px',
                    padding: '14px 16px',
                    backgroundColor: '#FDF1F3',
                    borderRadius: 'var(--radius-lg)',
                    border: '1.5px solid rgba(184, 50, 79, 0.25)'
                  }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                      <span style={{ fontSize: '12px', fontWeight: '800', color: '#B8324F', textTransform: 'uppercase', letterSpacing: '0.04em', display: 'flex', alignItems: 'center', gap: '5px' }}>
                        <Smartphone size={14} />
                        Paying on this Phone?
                      </span>
                      <span style={{ fontSize: '11px', color: '#9B253F', fontWeight: '600' }}>
                        No scanning needed
                      </span>
                    </div>

                    <a
                      href={getUpiIntentUrl()}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '8px',
                        padding: '12px 18px',
                        borderRadius: 'var(--radius-full)',
                        background: 'linear-gradient(135deg, #B8324F 0%, #D84A6E 100%)',
                        color: '#FFFFFF',
                        textDecoration: 'none',
                        fontWeight: '700',
                        fontSize: '13.5px',
                        boxShadow: '0 4px 14px rgba(184, 50, 79, 0.28)'
                      }}
                    >
                      <Smartphone size={16} />
                      <span>Open Any Installed UPI App (1-Tap Pay)</span>
                      <ExternalLink size={14} />
                    </a>

                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '6px' }}>
                      <a
                        href={getUpiIntentUrl('gpay')}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          padding: '8px 4px',
                          borderRadius: '8px',
                          backgroundColor: '#FFFFFF',
                          border: '1px solid rgba(184, 50, 79, 0.2)',
                          color: '#1A1817',
                          textDecoration: 'none',
                          fontSize: '11.5px',
                          fontWeight: '700',
                          textAlign: 'center'
                        }}
                      >
                        Google Pay
                      </a>
                      <a
                        href={getUpiIntentUrl('phonepe')}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          padding: '8px 4px',
                          borderRadius: '8px',
                          backgroundColor: '#FFFFFF',
                          border: '1px solid rgba(184, 50, 79, 0.2)',
                          color: '#1A1817',
                          textDecoration: 'none',
                          fontSize: '11.5px',
                          fontWeight: '700',
                          textAlign: 'center'
                        }}
                      >
                        PhonePe
                      </a>
                      <a
                        href={getUpiIntentUrl('paytm')}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          padding: '8px 4px',
                          borderRadius: '8px',
                          backgroundColor: '#FFFFFF',
                          border: '1px solid rgba(184, 50, 79, 0.2)',
                          color: '#1A1817',
                          textDecoration: 'none',
                          fontSize: '11.5px',
                          fontWeight: '700',
                          textAlign: 'center'
                        }}
                      >
                        Paytm
                      </a>
                    </div>
                  </div>

                  {/* Step instructions */}
                  <div style={{ fontSize: '12.5px', color: 'var(--color-text-secondary)', lineHeight: 1.6 }}>
                    <div style={{ fontWeight: '700', color: '#1F242C', marginBottom: '4px' }}>
                      How to pay on mobile or desktop:
                    </div>
                    <ol style={{ margin: '0 0 0 16px', padding: 0 }}>
                      <li><strong>Option 1 (Fastest on Mobile):</strong> Tap <strong style={{ color: '#B8324F' }}>"Open Any Installed UPI App"</strong> above to pay directly without scanning.</li>
                      <li><strong>Option 2 (Scan from Gallery):</strong> Click <strong style={{ color: '#1F242C' }}>"Save QR to Gallery"</strong>, open your UPI app, tap Scan QR, and select the image from your gallery.</li>
                      <li><strong>Option 3 (Scan with Another Phone):</strong> Scan the QR code directly with any UPI camera.</li>
                      <li>After paying, click <strong style={{ color: '#1F242C' }}>"I've Completed Payment"</strong> below and enter your 12-digit UPI UTR number.</li>
                    </ol>
                  </div>

                  {/* Buttons */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginTop: '6px' }}>
                    <PrimaryButton
                      onClick={handleOpenCompletePaymentModal}
                      icon={Check}
                      style={{
                        width: '100%',
                        padding: '14px',
                        fontSize: '15px',
                        fontWeight: '700',
                        backgroundColor: '#B8324F'
                      }}
                    >
                      I've Completed Payment
                    </PrimaryButton>

                    <div style={{ display: 'flex', gap: '10px' }}>
                      <SecondaryButton
                        onClick={handleCancelPayment}
                        style={{ flex: 1 }}
                      >
                        Cancel Payment
                      </SecondaryButton>

                      {/* Razorpay instant online option */}
                      <button
                        type="button"
                        onClick={() => {
                          const targetPlan = selectedPlanForPayment || plans.find(p => p.id === 1);
                          if (targetPlan) {
                            subscriptionApi.subscribe(targetPlan.id).then(res => {
                              if (res.success && res.data?.keyId) {
                                triggerRazorpayCheckout(res.data, targetPlan);
                              } else {
                                toast.info('Initiating online checkout...');
                              }
                            });
                          }
                        }}
                        style={{
                          flex: 1,
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          gap: '6px',
                          padding: '10px 14px',
                          backgroundColor: '#FFFFFF',
                          border: '1px solid var(--color-border)',
                          borderRadius: 'var(--radius-md)',
                          fontSize: '12.5px',
                          fontWeight: '600',
                          color: 'var(--color-text-secondary)',
                          cursor: 'pointer'
                        }}
                      >
                        <CreditCard size={14} />
                        <span>Pay via Card / Netbanking</span>
                      </button>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', justifyContent: 'center', marginTop: '4px' }}>
                      <ShieldCheck size={14} style={{ color: 'var(--color-text-tertiary)' }} />
                      <span style={{ fontSize: '11px', color: 'var(--color-text-tertiary)' }}>
                        Security Policy: Premium access remains locked until verified by an authorized administrator.
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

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
                <Receipt size={20} style={{ color: '#B8324F' }} />
                <h3 style={{ fontSize: '18px', fontWeight: '700', color: '#1F242C', margin: 0, fontFamily: 'Poppins, sans-serif' }}>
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
                        <td style={{ padding: '12px', fontWeight: '600', color: '#1F242C' }}>
                          {p.planName || 'Membership'}
                        </td>
                        <td style={{ padding: '12px', color: '#1F242C' }}>
                          {formatCurrency(p.amount, p.currency || 'INR')}
                        </td>
                        <td style={{ padding: '12px' }}>
                          <StatusBadge status={p.status} />
                        </td>
                        <td style={{ padding: '12px', color: 'var(--color-text-secondary)', fontFamily: 'monospace' }}>
                          {p.referenceNumber || p.transactionReference || p.customerReference || '—'}
                        </td>
                        <td style={{ padding: '12px', textAlign: 'right' }}>
                          {['PENDING', 'AWAITING_PAYMENT', 'SUBMITTED', 'UNDER_REVIEW'].includes(p.status) && (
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
                                  setReferenceText(p.referenceNumber || p.customerReference || '');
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

      {/* ─────────────────────────────────────────────────────────────────── */}
      {/* SECTION 4: CONFIRMATION DIALOG (When user clicks I've Completed Payment) */}
      {/* ─────────────────────────────────────────────────────────────────── */}
      {verifyModalOpen && (
        <Modal
          isOpen={true}
          onClose={() => setVerifyModalOpen(false)}
          title="Confirm UPI Payment Submission"
          size="md"
        >
          <div style={{ padding: '4px' }}>
            {/* Security Explanation Alert */}
            <div style={{
              backgroundColor: '#FEF2F2',
              border: '1.5px solid #FCA5A5',
              borderRadius: 'var(--radius-md)',
              padding: '14px 16px',
              marginBottom: '18px',
              display: 'flex',
              gap: '12px',
              alignItems: 'flex-start'
            }}>
              <AlertCircle size={20} style={{ color: '#DC2626', flexShrink: 0, marginTop: '2px' }} />
              <div style={{ fontSize: '13px', color: '#991B1B', lineHeight: 1.5 }}>
                <strong style={{ display: 'block', marginBottom: '2px', color: '#7F1D1D' }}>
                  Verification Required Before Activation
                </strong>
                A button click is not proof of payment. Payment verification by an authorized administrator is required before Premium access is unlocked.
              </div>
            </div>

            <form onSubmit={handleConfirmUtrSubmit}>
              <div style={{ marginBottom: '16px' }}>
                <div style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  padding: '10px 14px',
                  backgroundColor: '#FAFAF8',
                  borderRadius: 'var(--radius-md)',
                  marginBottom: '14px',
                  fontSize: '13px'
                }}>
                  <span style={{ color: 'var(--color-text-secondary)' }}>Selected Plan:</span>
                  <strong>Let's Meet Premium (₹{paymentRequest?.amount != null ? paymentRequest.amount : (isFemale ? 99 : 499)})</strong>
                </div>

                <div style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  padding: '10px 14px',
                  backgroundColor: '#FAFAF8',
                  borderRadius: 'var(--radius-md)',
                  marginBottom: '16px',
                  fontSize: '13px'
                }}>
                  <span style={{ color: 'var(--color-text-secondary)' }}>Payment Reference ID:</span>
                  <strong style={{ fontFamily: 'monospace', color: '#B8324F' }}>
                    {paymentRequest?.referenceId || 'N/A'}
                  </strong>
                </div>

                <label style={{ display: 'block', fontSize: '13px', fontWeight: '700', marginBottom: '6px', color: '#1F242C' }}>
                  Enter UPI Transaction ID / 12-Digit UTR Number *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g., 4289XXXXXXXX or UPI Ref Number"
                  value={utrNumber}
                  onChange={(e) => setUtrNumber(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '12px 14px',
                    borderRadius: 'var(--radius-md)',
                    border: '1.5px solid var(--color-border)',
                    fontSize: '14.5px',
                    fontFamily: 'monospace',
                    boxSizing: 'border-box',
                    outline: 'none'
                  }}
                  autoFocus
                />
                <span style={{ display: 'block', fontSize: '11.5px', color: 'var(--color-text-tertiary)', marginTop: '6px' }}>
                  Found under transaction details in Google Pay, PhonePe, Paytm, or your banking app.
                </span>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '24px' }}>
                <SecondaryButton
                  type="button"
                  onClick={() => setVerifyModalOpen(false)}
                >
                  Back
                </SecondaryButton>
                <PrimaryButton
                  type="submit"
                  disabled={submittingVerification || !utrNumber.trim()}
                  style={{ backgroundColor: '#B8324F' }}
                >
                  {submittingVerification ? 'Submitting...' : 'Submit for Verification'}
                </PrimaryButton>
              </div>
            </form>
          </div>
        </Modal>
      )}

      {/* Legacy Payment Reference Modal */}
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
