import React, { useState } from 'react';
import {
  Sparkles,
  Check,
  Crown,
  X,
  RefreshCw,
  ArrowRight,
  Lock,
} from 'lucide-react';
import { subscriptionApi } from '../../api/subscriptionApi';
import { useToast } from '../../context/ToastContext';
import { useAuth } from '../../context/AuthContext';

const MODAL_BENEFITS = [
  'Unlimited daily curated introductions (Beyond Top 5)',
  'Direct "Special Interest" notes before connecting',
  'Priority compatibility engine calibration',
  'Access to Photo Shield & private gallery requests',
  'Unlimited real-life meeting proposals & community coordination',
  'VIP concierge & priority customer support',
  'Encrypted HD audio & video calls',
  'Deep neural compatibility alignment',
];

export const MembershipModal = ({ isOpen, onClose, onSuccess }) => {
  const toast = useToast();
  const { user } = useAuth();
  const price = 199;

  const [initiatingPhonePe, setInitiatingPhonePe] = useState(false);

  if (!isOpen) return null;

  const handleClose = (e) => {
    if (e) {
      if (typeof e.preventDefault === 'function') e.preventDefault();
      if (typeof e.stopPropagation === 'function') e.stopPropagation();
    }
    if (typeof onClose === 'function') {
      onClose();
    }
  };

  const handlePhonePeCheckout = async () => {
    if (initiatingPhonePe) return;
    setInitiatingPhonePe(true);
    toast.info('Connecting to PhonePe Live Gateway...');
    try {
      const res = await subscriptionApi.initiatePhonePePayment({
        planCode: 'PREMIUM',
        billingCycle: 'MONTHLY',
        amount: price,
        redirectUrl: 'https://letsmeet.tech/membership?payment=phonepe',
      });
      if (res?.success && res?.data?.redirectUrl) {
        toast.success('Redirecting to PhonePe checkout...');
        window.location.href = res.data.redirectUrl;
      } else {
        toast.error(res?.message || 'Unable to initialize PhonePe payment.');
        setInitiatingPhonePe(false);
      }
    } catch (err) {
      toast.error(err?.response?.data?.message || err?.message || 'Error connecting to PhonePe.');
      setInitiatingPhonePe(false);
    }
  };

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        backgroundColor: 'rgba(15, 17, 21, 0.65)',
        backdropFilter: 'blur(6px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 9999,
        padding: '16px',
      }}
      onClick={handleClose}
    >
      <div
        style={{
          backgroundColor: '#FFFFFF',
          borderRadius: '24px',
          width: '100%',
          maxWidth: '520px',
          padding: '36px 28px',
          position: 'relative',
          boxShadow: '0 25px 60px rgba(0, 0, 0, 0.25)',
          animation: 'fadeIn 0.2s ease-out',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <button
          type="button"
          onClick={handleClose}
          aria-label="Close"
          style={{
            position: 'absolute',
            top: '18px',
            right: '18px',
            background: '#F3F4F6',
            border: 'none',
            borderRadius: '50%',
            width: '32px',
            height: '32px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            color: '#6B7280',
          }}
        >
          <X size={18} />
        </button>

        {/* Header Ribbon */}
        <div style={{ textAlign: 'center', marginBottom: '20px' }}>
          <div style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
            backgroundColor: '#FDF1F3',
            color: '#B8324F',
            padding: '4px 14px',
            borderRadius: '9999px',
            fontSize: '11px',
            fontWeight: '700',
            textTransform: 'uppercase',
            letterSpacing: '0.06em',
            marginBottom: '10px',
          }}>
            <Crown size={14} />
            <span>Elevated Membership</span>
          </div>
          <h2 style={{
            fontSize: '26px',
            fontWeight: '800',
            color: '#1F242C',
            margin: '0 0 6px 0',
            fontFamily: 'Poppins, sans-serif'
          }}>
            Let's Meet Premium
          </h2>
          <p style={{ fontSize: '13.5px', color: '#6B7280', margin: 0 }}>
            Unlock unlimited meaningful introductions and intentional dating features.
          </p>
        </div>

        {/* Pricing Badge */}
        <div style={{
          backgroundColor: '#FAFAF8',
          borderRadius: '16px',
          padding: '16px',
          border: '1.5px solid #F3F4F6',
          textAlign: 'center',
          marginBottom: '20px',
        }}>
          <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'center', gap: '6px' }}>
            <span style={{ fontSize: '38px', fontWeight: '800', color: '#B8324F', fontFamily: 'Poppins, sans-serif' }}>
              ₹{price}
            </span>
            <span style={{ fontSize: '14px', color: '#6B7280', fontWeight: '500' }}>
              / month
            </span>
          </div>
          <span style={{ fontSize: '11.5px', color: '#9CA3AF' }}>
            Includes 18% GST • 1 Month Unlimited Intentional Access
          </span>
        </div>

        {/* Benefits List */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '24px' }}>
          {MODAL_BENEFITS.slice(0, 5).map((benefit, idx) => (
            <div key={idx} style={{ display: 'flex', alignItems: 'flex-start', gap: '10px' }}>
              <div style={{
                width: '18px',
                height: '18px',
                borderRadius: '50%',
                backgroundColor: '#FDF1F3',
                color: '#B8324F',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
                marginTop: '2px',
              }}>
                <Check size={12} strokeWidth={3} />
              </div>
              <span style={{ fontSize: '13px', color: '#374151', lineHeight: 1.4 }}>
                {benefit}
              </span>
            </div>
          ))}
        </div>

        {/* Single Action Button: Pay Now (₹199) via PhonePe */}
        <button
          type="button"
          onClick={handlePhonePeCheckout}
          disabled={initiatingPhonePe}
          style={{
            width: '100%',
            padding: '15px 24px',
            backgroundColor: initiatingPhonePe ? '#9CA3AF' : '#5f259f',
            backgroundImage: initiatingPhonePe ? 'none' : 'linear-gradient(135deg, #5f259f 0%, #6739B7 100%)',
            color: '#FFFFFF',
            border: 'none',
            borderRadius: '12px',
            fontSize: '16px',
            fontWeight: '700',
            cursor: initiatingPhonePe ? 'wait' : 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '10px',
            boxShadow: initiatingPhonePe ? 'none' : '0 8px 24px rgba(95, 37, 159, 0.35)',
            transition: 'all 0.2s ease',
          }}
        >
          {initiatingPhonePe ? (
            <>
              <RefreshCw size={18} className="animate-spin" />
              <span>Connecting to PhonePe...</span>
            </>
          ) : (
            <>
              <span style={{
                backgroundColor: '#FFFFFF',
                color: '#5f259f',
                fontWeight: '800',
                width: '24px',
                height: '24px',
                borderRadius: '50%',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '14px',
              }}>
                पे
              </span>
              <span>Pay Now (₹{price})</span>
              <ArrowRight size={18} />
            </>
          )}
        </button>

        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '6px',
          fontSize: '11.5px',
          color: '#6B7280',
          marginTop: '12px',
        }}>
          <Lock size={12} color="#059669" />
          <span>Official PhonePe Standard Checkout • 100% Encrypted & Instant</span>
        </div>
      </div>
    </div>
  );
};

export default MembershipModal;
