import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Sparkles,
  CheckCircle2,
  Copy,
  Check,
  ShieldCheck,
  Clock,
  ArrowRight,
  ExternalLink,
  QrCode,
  X,
  AlertCircle,
  RefreshCw,
  Smartphone,
  Download,
  CreditCard,
  Zap,
} from 'lucide-react';
import { subscriptionApi } from '../../api/subscriptionApi';
import { useToast } from '../../context/ToastContext';
import { useAuth } from '../../context/AuthContext';
import { openRazorpayCheckout } from '../../utils/razorpay';

export const MembershipModal = ({ isOpen, onClose, onSuccess }) => {
  const navigate = useNavigate();
  const toast = useToast();
  const { user } = useAuth();
  const isFemale = user?.gender?.toUpperCase() === 'FEMALE';
  const price = isFemale ? 99 : 499;

  const [initiatingPayment, setInitiatingPayment] = useState(false);
  const [showQr, setShowQr] = useState(false);
  const [paymentRequest, setPaymentRequest] = useState(null);
  const [copiedUpi, setCopiedUpi] = useState(false);
  const [utrNumber, setUtrNumber] = useState('');
  const [confirmingUtr, setConfirmingUtr] = useState(false);
  const [paymentStatusData, setPaymentStatusData] = useState(null);
  const [pollingActive, setPollingActive] = useState(false);
  const [refreshingStatus, setRefreshingStatus] = useState(false);
  const [existingPendingPayment, setExistingPendingPayment] = useState(null);

  // Check for any existing pending / under-review payments when modal opens
  useEffect(() => {
    if (!isOpen) {
      setExistingPendingPayment(null);
      return;
    }

    let isMounted = true;
    subscriptionApi.getMyPayments()
      .then((res) => {
        if (isMounted && res.success && Array.isArray(res.data)) {
          const pending = res.data.find(
            (p) => p.status === 'UNDER_REVIEW' || (p.status === 'PENDING' && p.customerReference)
          );
          if (pending) {
            setExistingPendingPayment(pending);
          }
        }
      })
      .catch(() => {});

    return () => {
      isMounted = false;
    };
  }, [isOpen]);

  // Reset state on close
  useEffect(() => {
    if (!isOpen) {
      setShowQr(false);
      setPaymentRequest(null);
      setPaymentStatusData(null);
      setPollingActive(false);
      setUtrNumber('');
    }
  }, [isOpen]);

  const handleClose = (e) => {
    if (e) {
      if (typeof e.preventDefault === 'function') e.preventDefault();
      if (typeof e.stopPropagation === 'function') e.stopPropagation();
    }
    if (typeof onClose === 'function') {
      onClose();
    }
  };

  // Close on Escape key press
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        handleClose(e);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  // Polling for admin verification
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
            if (onSuccess) onSuccess();
            onClose();
          } else if (res.data.status === 'FAILED' || res.data.status === 'CANCELLED') {
            setPollingActive(false);
            toast.error('Payment request was not completed or was rejected.');
          }
        }
      } catch {
        // Polling network blip ignored
      }
    }, 6000);

    return () => clearInterval(interval);
  }, [pollingActive, paymentRequest, toast, onSuccess, onClose]);

  const [initiatingRazorpay, setInitiatingRazorpay] = useState(false);
  const [initiatingPhonePe, setInitiatingPhonePe] = useState(false);

  const handlePhonePeCheckout = async () => {
    if (initiatingPhonePe) return;
    setInitiatingPhonePe(true);
    toast.info('Connecting to PhonePe Secure Gateway...');
    try {
      const res = await subscriptionApi.initiatePhonePePayment({
        planCode: 'PREMIUM',
        billingCycle: 'MONTHLY'
      });
      if (res?.success && res?.data?.redirectUrl) {
        toast.success('Redirecting to PhonePe checkout...');
        window.location.href = res.data.redirectUrl;
      } else {
        toast.error(res?.message || 'Unable to initialize PhonePe payment.');
      }
    } catch (err) {
      toast.error(err?.response?.data?.message || err?.message || 'Error connecting to PhonePe.');
    } finally {
      setInitiatingPhonePe(false);
    }
  };

  const handleRazorpayCheckout = async () => {
    setInitiatingRazorpay(true);
    try {
      // 1. Initiate subscription & Razorpay Order on backend
      const subRes = await subscriptionApi.subscribe({ planCode: 'PREMIUM', billingCycle: 'MONTHLY' });
      if (!subRes.success || !subRes.data) {
        toast.error(subRes.message || 'Failed to initialize Razorpay order.');
        setInitiatingRazorpay(false);
        return;
      }

      const orderData = subRes.data;
      if (!orderData.keyId || !orderData.providerOrderId) {
        toast.error('Razorpay gateway is not configured on server. Please use the UPI QR option.');
        setInitiatingRazorpay(false);
        return;
      }

      // 2. Launch official Razorpay Checkout popup
      await openRazorpayCheckout({
        key: orderData.keyId,
        orderId: orderData.providerOrderId,
        amount: Math.round(Number(orderData.price != null ? orderData.price : price) * 100),
        currency: orderData.currency || 'INR',
        name: "Let's Meet",
        description: `Let's Meet Premium (${isFemale ? "Women's Privilege" : "Intentional Rate"})`,
        prefill: {
          name: `${user?.firstName || ''} ${user?.lastName || ''}`.trim() || user?.fullName || '',
          email: user?.email || '',
        },
        onSuccess: async (rzpResponse) => {
          try {
            toast.info('Verifying payment with Let’s Meet...');
            const verifyRes = await subscriptionApi.verifyPayment(orderData.paymentId, {
              providerOrderId: rzpResponse.razorpay_order_id,
              providerPaymentId: rzpResponse.razorpay_payment_id,
              providerSignature: rzpResponse.razorpay_signature,
            });

            if (verifyRes.success) {
              toast.success("🎉 Payment verified! Welcome to Let's Meet Premium!");
              if (onSuccess) onSuccess();
              onClose();
            } else {
              toast.error(verifyRes.message || 'Payment verification failed.');
            }
          } catch (err) {
            toast.error(err.response?.data?.message || 'Payment verification encountered an issue.');
          } finally {
            setInitiatingRazorpay(false);
          }
        },
        onDismiss: () => {
          toast.info('Razorpay checkout window closed.');
          setInitiatingRazorpay(false);
        },
        onError: (err) => {
          toast.error(`Checkout issue: ${err.description || err.message || 'Payment failed'}`);
          setInitiatingRazorpay(false);
        },
      });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not connect to payment server. Please try UPI QR.');
      setInitiatingRazorpay(false);
    }
  };

  const handleInitiateQr = async () => {
    setInitiatingPayment(true);
    try {
      const res = await subscriptionApi.createPaymentRequest({ planCode: 'PREMIUM', amount: price });
      if (res.success && res.data) {
        setPaymentRequest(res.data);
        setShowQr(true);
      } else {
        toast.error(res.message || 'Unable to generate QR code at this time.');
      }
    } catch {
      toast.error('Network connection issue. Please retry.');
    } finally {
      setInitiatingPayment(false);
    }
  };

  const handleCopyUpi = () => {
    const upi = paymentRequest?.upiId || 'kamblerohan2616-3@okaxis';
    navigator.clipboard.writeText(upi);
    setCopiedUpi(true);
    toast.success('UPI ID copied to clipboard');
    setTimeout(() => setCopiedUpi(false), 2500);
  };

  const handleDownloadQr = () => {
    const qrUrl = '/images/upi_qr_rohan_kamble.jpg';
    const a = document.createElement('a');
    a.href = qrUrl;
    a.download = 'letsmeet-upi-qr.jpg';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    toast.success('QR Code image saved to your device. Open UPI app > Scan > Upload from Gallery.');
  };

  const getUpiIntentUrl = (appScheme = null) => {
    const upiId = paymentRequest?.upiId || 'kamblerohan2616-3@okaxis';
    const recipient = encodeURIComponent('Rohan Kamble');
    const amt = Number(paymentRequest?.amount != null ? paymentRequest.amount : price).toFixed(2);
    const note = encodeURIComponent("Let's Meet Premium");
    const baseParams = `pa=${upiId}&pn=${recipient}&am=${amt}&cu=INR&tn=${note}`;

    if (appScheme === 'gpay') return `tez://upi/pay?${baseParams}`;
    if (appScheme === 'phonepe') return `phonepe://pay?${baseParams}`;
    if (appScheme === 'paytm') return `paytmmp://pay?${baseParams}`;
    return `upi://pay?${baseParams}`;
  };

  const handleConfirmPayment = async (e) => {
    e.preventDefault();
    const cleaned = utrNumber.trim();
    if (!cleaned || cleaned.length < 8) {
      toast.error('Please enter a valid 12-digit UPI UTR / Transaction reference number.');
      return;
    }

    setConfirmingUtr(true);
    try {
      const res = await subscriptionApi.confirmPayment(paymentRequest.referenceId, cleaned);
      if (res.success) {
        setPaymentStatusData(res.data);
        setPollingActive(true);
        toast.success('UTR submitted! Status is now Under Review. Concierge will verify shortly.');
      } else {
        toast.error(res.message || 'Failed to submit transaction reference.');
      }
    } catch {
      toast.error('Error submitting transaction reference. Please try again.');
    } finally {
      setConfirmingUtr(false);
    }
  };

  const handleManualCheckStatus = async () => {
    if (!paymentRequest?.referenceId) return;
    setRefreshingStatus(true);
    try {
      const res = await subscriptionApi.getPaymentStatus(paymentRequest.referenceId);
      if (res.success && res.data) {
        setPaymentStatusData(res.data);
        if (res.data.status === 'VERIFIED' || res.data.status === 'SUCCESS' || res.data.isMembershipActive) {
          toast.success("🎉 Payment verified! Let's Meet Premium is active!");
          if (onSuccess) onSuccess();
          onClose();
        } else {
          toast.info(`Payment status: ${res.data.status}. Under concierge review.`);
        }
      }
    } catch {
      toast.error('Failed to refresh status.');
    } finally {
      setRefreshingStatus(false);
    }
  };

  const benefits = [
    'Unlimited daily curated introductions (Beyond Top 5)',
    'Unlimited chat, voice & video calls',
    'Direct "Special Interest" notes before connecting',
    'Priority compatibility engine calibration',
    'Access to Photo Shield & private gallery requests',
    'VIP concierge & priority customer support',
  ];

  if (!isOpen) return null;

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        backgroundColor: 'rgba(26, 24, 23, 0.75)',
        backdropFilter: 'blur(6px)',
        zIndex: 1050,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '16px',
        overflowY: 'auto',
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) handleClose(e);
      }}
    >
      <div
        style={{
          width: '100%',
          maxWidth: '560px',
          backgroundColor: '#FFFFFF',
          borderRadius: 'var(--radius-2xl, 24px)',
          boxShadow: '0 24px 64px -12px rgba(0, 0, 0, 0.35)',
          border: '1px solid rgba(197, 160, 89, 0.35)',
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column',
          maxHeight: '90vh',
        }}
      >
        {/* Header */}
        <div
          style={{
            padding: '24px 28px 18px',
            background: 'linear-gradient(135deg, #1A1817 0%, #2A2421 100%)',
            color: '#FFFFFF',
            position: 'relative',
          }}
        >
          <button
            type="button"
            onClick={handleClose}
            onTouchEnd={handleClose}
            aria-label="Close modal"
            style={{
              position: 'absolute',
              top: '18px',
              right: '18px',
              width: '36px',
              height: '36px',
              borderRadius: 'var(--radius-full)',
              border: '1px solid rgba(255, 255, 255, 0.25)',
              backgroundColor: 'rgba(255, 255, 255, 0.16)',
              color: '#FFFFFF',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              zIndex: 50,
              touchAction: 'manipulation',
              transition: 'all 0.2s ease',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.3)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.16)';
            }}
          >
            <X size={20} style={{ pointerEvents: 'none' }} />
          </button>

          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '4px 10px', borderRadius: 'var(--radius-full)', backgroundColor: 'rgba(197, 160, 89, 0.2)', border: '1px solid rgba(197, 160, 89, 0.4)', color: '#E5C07B', fontSize: '11px', fontWeight: '800', letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: '12px' }}>
            <Sparkles size={12} />
            Elevated Intentional Membership
          </div>

          <h2 style={{ fontFamily: 'var(--font-family-display)', fontSize: '24px', fontWeight: '400', margin: '0 0 6px 0', letterSpacing: '-0.02em', color: '#FAF8F5' }}>
            Unlock Unlimited Connections
          </h2>
          <p style={{ margin: 0, fontSize: '13px', color: '#D4CEBF', lineHeight: 1.45 }}>
            You've used all 5 free connections. Upgrade to Premium to continue connecting with exceptional, intentional candidates.
          </p>
        </div>

        {/* Content body */}
        <div style={{ padding: '24px 28px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '18px' }}>
          {/* Plan Highlight Card */}
          <div
            style={{
              padding: '20px',
              borderRadius: 'var(--radius-xl, 16px)',
              backgroundColor: '#FAF8F5',
              border: '1.5px solid rgba(197, 160, 89, 0.45)',
              boxShadow: '0 8px 24px -6px rgba(197, 160, 89, 0.15)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', marginBottom: '4px' }}>
              <div>
                <h3 style={{ margin: 0, fontFamily: 'var(--font-family-display)', fontSize: '20px', color: '#1A1817' }}>
                  Let's Meet Premium
                </h3>
                <div style={{ fontSize: '11px', color: '#8C827A', fontWeight: '600', marginTop: '2px' }}>
                  {isFemale
                    ? "Special Women's Privilege Rate • Taxes included (18% GST)"
                    : "Men's Standard Intentional Rate • Taxes included (18% GST)"}
                </div>
              </div>
              <div style={{ textAlign: 'right' }}>
                {isFemale && (
                  <span style={{ textDecoration: 'line-through', color: '#8C827A', fontSize: '16px', marginRight: '6px' }}>
                    ₹499
                  </span>
                )}
                <span style={{ fontSize: '26px', fontWeight: '700', color: isFemale ? '#B8324F' : '#1A1817' }}>₹{price}</span>
                <span style={{ fontSize: '12px', color: '#8C827A', marginLeft: '3px' }}>/ 1 mo</span>
              </div>
            </div>

            {/* Benefits list */}
            <div style={{ marginTop: '16px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {benefits.map((b, idx) => (
                <div key={idx} style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12px', color: '#3B3835' }}>
                  <CheckCircle2 size={14} color="#8F6B2A" style={{ flexShrink: 0 }} />
                  <span>{b}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Payment Under Review Alert or Dual Payment Options */}
          {existingPendingPayment ? (
            <div
              style={{
                padding: '20px',
                borderRadius: 'var(--radius-xl, 16px)',
                backgroundColor: '#FFFBEB',
                border: '1.5px solid #FCD34D',
                textAlign: 'center',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: '12px',
              }}
            >
              <div
                style={{
                  width: '48px',
                  height: '48px',
                  borderRadius: '50%',
                  backgroundColor: '#FEF3C7',
                  color: '#D97706',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Clock size={26} />
              </div>

              <div>
                <div style={{ fontSize: '11px', fontWeight: '800', color: '#B45309', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '4px' }}>
                  Payment Under Review
                </div>
                <h4 style={{ margin: 0, fontSize: '17px', fontWeight: '700', color: '#1A1817' }}>
                  Verification In Progress
                </h4>
              </div>

              <p style={{ margin: 0, fontSize: '13px', color: '#78350F', lineHeight: '1.5', maxWidth: '420px' }}>
                Your payment of <strong>₹{Number(existingPendingPayment.amount).toFixed(0)}</strong> with reference / UTR{' '}
                <strong style={{ color: '#1A1817', wordBreak: 'break-all' }}>
                  {existingPendingPayment.customerReference || existingPendingPayment.providerOrderId}
                </strong>{' '}
                is currently being verified by our Concierge team.
              </p>

              <div
                style={{
                  backgroundColor: 'rgba(255, 255, 255, 0.75)',
                  border: '1px solid rgba(245, 158, 11, 0.3)',
                  borderRadius: '10px',
                  padding: '10px 14px',
                  fontSize: '12px',
                  color: '#92400E',
                  lineHeight: '1.4',
                  textAlign: 'left',
                  width: '100%',
                  boxSizing: 'border-box',
                }}
              >
                <strong>What happens next?</strong> Once our administrator confirms your transaction with bank records, your account will immediately unlock unlimited connections.
              </div>

              <div style={{ display: 'flex', gap: '10px', marginTop: '6px' }}>
                <button
                  type="button"
                  onClick={async () => {
                    try {
                      const res = await subscriptionApi.getMyPayments();
                      if (res.success && Array.isArray(res.data)) {
                        const pending = res.data.find(
                          (p) => p.status === 'UNDER_REVIEW' || (p.status === 'PENDING' && p.customerReference)
                        );
                        if (!pending) {
                          toast.success('Your subscription is now active!');
                          if (onSuccess) onSuccess();
                          onClose();
                        } else {
                          toast.info('Verification in progress. Please check again shortly.');
                        }
                      }
                    } catch {
                      toast.error('Network error checking status.');
                    }
                  }}
                  style={{
                    padding: '8px 18px',
                    borderRadius: 'var(--radius-full)',
                    backgroundColor: '#1A1817',
                    color: '#FFFFFF',
                    border: 'none',
                    fontSize: '12px',
                    fontWeight: '700',
                    cursor: 'pointer',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px',
                  }}
                >
                  <RefreshCw size={13} />
                  Check Status
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  style={{
                    padding: '8px 18px',
                    borderRadius: 'var(--radius-full)',
                    backgroundColor: '#FFFFFF',
                    color: '#1A1817',
                    border: '1px solid #D1D5DB',
                    fontSize: '12px',
                    fontWeight: '600',
                    cursor: 'pointer',
                  }}
                >
                  Close
                </button>
              </div>
            </div>
          ) : !showQr ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {/* Option 1: PhonePe Standard Checkout Gateway */}
              <button
                type="button"
                onClick={handlePhonePeCheckout}
                disabled={initiatingPhonePe || initiatingRazorpay || initiatingPayment}
                style={{
                  width: '100%',
                  padding: '14px 20px',
                  borderRadius: 'var(--radius-full)',
                  background: 'linear-gradient(135deg, #5F259F 0%, #3B1566 100%)',
                  color: '#FFFFFF',
                  border: 'none',
                  fontSize: '14px',
                  fontWeight: '800',
                  cursor: initiatingPhonePe ? 'wait' : 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '8px',
                  boxShadow: '0 8px 24px rgba(95, 37, 159, 0.3)',
                  transition: 'all 0.2s ease',
                }}
              >
                <span style={{ fontSize: '17px', fontWeight: '900', lineHeight: 1 }}>पे</span>
                <span>
                  {initiatingPhonePe ? 'Opening PhonePe Checkout...' : `Pay via PhonePe Gateway (₹${price})`}
                </span>
                <ArrowRight size={16} />
              </button>
              <div style={{ textAlign: 'center', fontSize: '11px', color: '#5F259F', marginTop: '-4px', fontWeight: '600' }}>
                ⚡ Recommended • PhonePe UPI, Cards, NetBanking & Wallets
              </div>

              {/* Option 2: Razorpay Online Payment */}
              <button
                type="button"
                onClick={handleRazorpayCheckout}
                disabled={initiatingRazorpay || initiatingPayment}
                style={{
                  width: '100%',
                  padding: '14px 20px',
                  borderRadius: 'var(--radius-full)',
                  background: 'linear-gradient(135deg, #1A1817 0%, #2A2421 100%)',
                  color: '#FFFFFF',
                  border: '1.5px solid #C5A059',
                  fontSize: '14px',
                  fontWeight: '700',
                  cursor: initiatingRazorpay ? 'wait' : 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '8px',
                  boxShadow: '0 8px 24px rgba(26, 24, 23, 0.25)',
                  transition: 'all 0.2s ease',
                }}
              >
                <Zap size={18} color="#E5C07B" />
                <span>
                  {initiatingRazorpay ? 'Opening Razorpay...' : `Pay Online with Razorpay (₹${price})`}
                </span>
              </button>
              <div style={{ textAlign: 'center', fontSize: '11px', color: '#8C827A', marginTop: '-4px' }}>
                ⚡ Instant Activation • Credit/Debit Cards, UPI, NetBanking & Wallets
              </div>

              {/* Option 2: Direct UPI QR / Mobile Intent */}
              <button
                type="button"
                onClick={handleInitiateQr}
                disabled={initiatingPayment || initiatingRazorpay}
                style={{
                  width: '100%',
                  padding: '12px 20px',
                  borderRadius: 'var(--radius-full)',
                  background: 'linear-gradient(135deg, #B8324F 0%, #D84A6E 100%)',
                  color: '#FFFFFF',
                  border: 'none',
                  fontSize: '13.5px',
                  fontWeight: '700',
                  cursor: initiatingPayment ? 'wait' : 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '8px',
                  boxShadow: '0 4px 16px rgba(184, 50, 79, 0.25)',
                }}
              >
                <QrCode size={16} />
                <span>{initiatingPayment ? 'Initiating UPI Request...' : `Or Pay with UPI QR / App (₹${price})`}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  onClose();
                  navigate('/membership');
                }}
                style={{
                  width: '100%',
                  padding: '10px 20px',
                  borderRadius: 'var(--radius-full)',
                  backgroundColor: 'transparent',
                  color: '#8C827A',
                  border: '1px solid var(--color-border)',
                  fontSize: '12px',
                  fontWeight: '600',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '6px',
                  marginTop: '2px',
                }}
              >
                <span>View Full Membership Details</span>
                <ArrowRight size={13} />
              </button>
            </div>
          ) : (
            /* Inline QR Payment Section */
            <div
              style={{
                borderRadius: 'var(--radius-xl, 16px)',
                backgroundColor: '#FFFFFF',
                border: '1.5px solid rgba(197, 160, 89, 0.5)',
                padding: '20px',
                display: 'flex',
                flexDirection: 'column',
                gap: '16px',
              }}
            >
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: '11px', fontWeight: '800', letterSpacing: '0.06em', textTransform: 'uppercase', color: '#8F6B2A' }}>
                  Reference #{paymentRequest?.referenceId}
                </div>
                <div style={{ fontSize: '14px', fontWeight: '700', color: '#1A1817', marginTop: '2px' }}>
                  Scan with any UPI App to Pay ₹{paymentRequest?.amount != null ? paymentRequest.amount : price}
                </div>
              </div>

              {/* Mobile 1-Tap UPI Payment Option */}
              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '10px',
                  padding: '14px',
                  backgroundColor: '#FDF1F3',
                  borderRadius: 'var(--radius-lg, 12px)',
                  border: '1.5px solid rgba(184, 50, 79, 0.25)',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <span style={{ fontSize: '12px', fontWeight: '800', color: '#B8324F', textTransform: 'uppercase', letterSpacing: '0.04em', display: 'flex', alignItems: 'center', gap: '5px' }}>
                    <Smartphone size={14} />
                    On Mobile? Pay in 1-Tap
                  </span>
                  <span style={{ fontSize: '11px', color: '#9B253F', fontWeight: '600' }}>
                    No scanning needed
                  </span>
                </div>

                {/* Primary 1-Tap Universal UPI Chooser */}
                <a
                  href={getUpiIntentUrl()}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '8px',
                    padding: '12px 16px',
                    borderRadius: 'var(--radius-full)',
                    background: 'linear-gradient(135deg, #B8324F 0%, #D84A6E 100%)',
                    color: '#FFFFFF',
                    textDecoration: 'none',
                    fontWeight: '700',
                    fontSize: '13px',
                    boxShadow: '0 4px 14px rgba(184, 50, 79, 0.28)',
                  }}
                >
                  <Smartphone size={16} />
                  <span>Open Any Installed UPI App</span>
                  <ExternalLink size={14} />
                </a>

                {/* Direct App Launch Shortcuts */}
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
                      textAlign: 'center',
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
                      textAlign: 'center',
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
                      textAlign: 'center',
                    }}
                  >
                    Paytm
                  </a>
                </div>
              </div>

              {/* QR Code Container with Save to Gallery */}
              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: '10px',
                  padding: '14px',
                  backgroundColor: '#FAF8F5',
                  borderRadius: 'var(--radius-lg, 12px)',
                  border: '1px solid rgba(232, 229, 221, 0.8)',
                }}
              >
                <div style={{ fontSize: '12px', fontWeight: '700', color: '#1A1817' }}>
                  Or Scan QR from Another Device / Gallery
                </div>

                <img
                  src="/images/upi_qr_rohan_kamble.jpg"
                  alt="UPI QR Code - Rohan Kamble"
                  style={{
                    width: '190px',
                    height: '190px',
                    objectFit: 'contain',
                    borderRadius: '8px',
                    boxShadow: '0 4px 14px rgba(0, 0, 0, 0.08)',
                  }}
                  onError={(e) => {
                    e.target.src = `https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=upi://pay?pa=kamblerohan2616-3@okaxis&pn=Rohan%20Kamble&am=${paymentRequest?.amount != null ? paymentRequest.amount : price}.00&cu=INR`;
                  }}
                />

                {/* Save QR Image Button */}
                <button
                  type="button"
                  onClick={handleDownloadQr}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px',
                    padding: '8px 16px',
                    borderRadius: 'var(--radius-full)',
                    backgroundColor: '#FFFFFF',
                    border: '1px solid var(--color-border)',
                    color: '#1A1817',
                    fontSize: '12px',
                    fontWeight: '600',
                    cursor: 'pointer',
                    boxShadow: '0 2px 6px rgba(0,0,0,0.04)',
                  }}
                >
                  <Download size={13} color="#B8324F" />
                  <span>Save QR to Gallery (Scan in UPI App)</span>
                </button>
              </div>

              {/* Payee Info & Copy UPI ID */}
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '10px 14px',
                  backgroundColor: '#FAF8F5',
                  borderRadius: 'var(--radius-md, 8px)',
                  border: '1px solid rgba(232, 229, 221, 0.9)',
                }}
              >
                <div>
                  <div style={{ fontSize: '11px', color: '#8C827A' }}>Recipient: Rohan Kamble</div>
                  <div style={{ fontSize: '13px', fontWeight: '700', color: '#1A1817' }}>kamblerohan2616-3@okaxis</div>
                </div>
                <button
                  type="button"
                  onClick={handleCopyUpi}
                  style={{
                    padding: '6px 12px',
                    borderRadius: 'var(--radius-full)',
                    border: '1px solid #C5A059',
                    backgroundColor: copiedUpi ? '#C5A059' : '#FFFFFF',
                    color: copiedUpi ? '#FFFFFF' : '#8F6B2A',
                    fontSize: '11px',
                    fontWeight: '700',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '4px',
                  }}
                >
                  {copiedUpi ? <Check size={12} /> : <Copy size={12} />}
                  <span>{copiedUpi ? 'Copied!' : 'Copy UPI ID'}</span>
                </button>
              </div>

              {/* Status Notice if Under Review */}
              {paymentStatusData?.status === 'UNDER_REVIEW' ? (
                <div
                  style={{
                    padding: '14px',
                    borderRadius: 'var(--radius-lg, 12px)',
                    backgroundColor: 'rgba(197, 160, 89, 0.1)',
                    border: '1px solid rgba(197, 160, 89, 0.35)',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#8F6B2A', fontWeight: '700', fontSize: '13px' }}>
                    <Clock size={16} />
                    <span>Payment Under Concierge Review</span>
                  </div>
                  <div style={{ fontSize: '12px', color: '#5A544E', marginTop: '4px', lineHeight: 1.4 }}>
                    UTR Ref: <strong>{paymentStatusData.customerReference}</strong>. Your payment is being verified by the trust & safety desk. Auto-refreshing status every 6 seconds.
                  </div>
                  <div style={{ marginTop: '10px', display: 'flex', gap: '8px' }}>
                    <button
                      type="button"
                      onClick={handleManualCheckStatus}
                      disabled={refreshingStatus}
                      style={{
                        padding: '6px 14px',
                        borderRadius: 'var(--radius-full)',
                        backgroundColor: '#8F6B2A',
                        color: '#FFFFFF',
                        border: 'none',
                        fontSize: '11px',
                        fontWeight: '700',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '4px',
                      }}
                    >
                      <RefreshCw size={12} className={refreshingStatus ? 'animate-spin' : ''} />
                      <span>{refreshingStatus ? 'Checking...' : 'Check Status Now'}</span>
                    </button>
                  </div>
                </div>
              ) : (
                /* UTR Submission Form */
                <form onSubmit={handleConfirmPayment} style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  <label style={{ fontSize: '12px', fontWeight: '700', color: '#1A1817' }}>
                    Enter 12-Digit UPI Transaction / UTR Number
                  </label>
                  <div style={{ display: 'flex', gap: '8px' }}>
                    <input
                      type="text"
                      placeholder="e.g. 512345678901"
                      value={utrNumber}
                      onChange={(e) => setUtrNumber(e.target.value.replace(/[^0-9A-Za-z]/g, ''))}
                      maxLength={18}
                      style={{
                        flex: 1,
                        padding: '10px 14px',
                        borderRadius: 'var(--radius-lg, 12px)',
                        border: '1.5px solid var(--color-border)',
                        fontSize: '13px',
                        fontFamily: 'monospace',
                        outline: 'none',
                      }}
                    />
                    <button
                      type="submit"
                      disabled={confirmingUtr || !utrNumber.trim()}
                      style={{
                        padding: '10px 18px',
                        borderRadius: 'var(--radius-lg, 12px)',
                        background: 'linear-gradient(135deg, #B8324F 0%, #D84A6E 100%)',
                        color: '#FFFFFF',
                        border: 'none',
                        fontSize: '12px',
                        fontWeight: '700',
                        cursor: confirmingUtr || !utrNumber.trim() ? 'not-allowed' : 'pointer',
                        opacity: confirmingUtr || !utrNumber.trim() ? 0.6 : 1,
                      }}
                    >
                      {confirmingUtr ? 'Submitting...' : "I've Paid"}
                    </button>
                  </div>
                  <div style={{ fontSize: '11px', color: '#8C827A', display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <ShieldCheck size={13} color="#2A7B4C" />
                    <span>Verified by authorized concierge • Premium unlocks immediately upon approval</span>
                  </div>
                </form>
              )}
            </div>
          )}
          {/* Maybe Later Dismiss Link */}
          <div style={{ textAlign: 'center', paddingTop: '8px', paddingBottom: '4px' }}>
            <button
              type="button"
              onClick={handleClose}
              style={{
                background: 'none',
                border: 'none',
                color: '#8C827A',
                fontSize: '13px',
                fontWeight: '600',
                cursor: 'pointer',
                padding: '8px 16px',
                textDecoration: 'underline',
                transition: 'color 0.2s',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.color = '#1A1817';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.color = '#8C827A';
              }}
            >
              Maybe Later, Return to Discover
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MembershipModal;
