import React, { useState, useEffect } from 'react';
import {
  ShieldCheck,
  CheckCircle2,
  Clock,
  AlertCircle,
  FileText,
  Upload,
  Loader2,
  Lock,
} from 'lucide-react';
import safetyApi from '../api/safetyApi';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { PrimaryButton, SecondaryButton } from '../components/ui/Buttons';
import { VerificationBadge } from '../components/ui/Badges';
import { SkeletonLoader } from '../components/ui/Feedback';

export const VerificationPage = () => {
  const { user, refreshUser } = useAuth();
  const toast = useToast();

  const [statusData, setStatusData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [documentType, setDocumentType] = useState('PASSPORT');
  const [documentNumber, setDocumentNumber] = useState('');

  const fetchStatus = async () => {
    setLoading(true);
    try {
      const res = await safetyApi.getVerificationStatus();
      if (res.success && res.data) {
        setStatusData(res.data);
      }
    } catch {
      // Soft fail
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStatus();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!documentNumber.trim()) {
      toast.warning('Please enter your document identification number.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await safetyApi.submitVerification({
        documentType,
        documentNumber: documentNumber.trim(),
      });

      if (res.success) {
        toast.success('Verification request submitted for administrative review.');
        setDocumentNumber('');
        fetchStatus();
        refreshUser();
      } else {
        toast.error(res.message || 'Verification submission failed.');
      }
    } catch {
      toast.error('Network error during submission.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div style={{ maxWidth: '680px', width: '100%', margin: '0 auto', padding: '24px 16px' }}>
        <SkeletonLoader count={2} type="card" />
      </div>
    );
  }

  const isVerified = user?.isVerified || statusData?.status === 'APPROVED';
  const isPending = statusData?.status === 'PENDING';
  const isRejected = statusData?.status === 'REJECTED';

  return (
    <div style={{ maxWidth: '680px', width: '100%', margin: '0 auto', padding: '16px 16px 40px 16px' }}>
      <div style={{ textAlign: 'center', marginBottom: '32px' }}>
        <h1 style={{ fontSize: '26px', fontWeight: '800' }}>
          Identity & Trust Dossier
        </h1>
        <p style={{ fontSize: '14px', color: 'var(--color-text-secondary)', marginTop: '4px' }}>
          Amoria requires authenticated identities to ensure safety, authenticity, and respect across all introductions.
        </p>
      </div>

      {/* Current Status Banner */}
      <div
        style={{
          padding: '24px',
          backgroundColor: '#FFFFFF',
          borderRadius: 'var(--radius-xl)',
          border: '1px solid var(--color-border)',
          boxShadow: 'var(--shadow-card)',
          marginBottom: '24px',
          display: 'flex',
          alignItems: 'flex-start',
          gap: '16px',
        }}
      >
        <div
          style={{
            width: '48px',
            height: '48px',
            borderRadius: 'var(--radius-full)',
            backgroundColor: isVerified
              ? 'var(--color-success-soft)'
              : isPending
              ? 'var(--color-warning-soft)'
              : 'var(--color-primary-soft)',
            color: isVerified
              ? 'var(--color-success)'
              : isPending
              ? 'var(--color-warning)'
              : 'var(--color-primary)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
          }}
        >
          {isVerified ? (
            <CheckCircle2 size={26} />
          ) : isPending ? (
            <Clock size={26} />
          ) : (
            <ShieldCheck size={26} />
          )}
        </div>

        <div style={{ flex: 1 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <h3 style={{ fontSize: '18px', fontWeight: '700' }}>
              {isVerified
                ? 'Identity Confirmed & Verified'
                : isPending
                ? 'Verification Under Manual Review'
                : isRejected
                ? 'Verification Requires Resubmission'
                : 'Identity Not Yet Verified'}
            </h3>
            {isVerified && <VerificationBadge size="sm" showText={false} />}
          </div>

          <p style={{ fontSize: '13px', color: 'var(--color-text-secondary)', marginTop: '6px', lineHeight: '1.5' }}>
            {isVerified
              ? 'Your government identity credentials have been confirmed by our safety team. Your verified badge is visible on your introductions.'
              : isPending
              ? 'Your submitted identification documents are currently under review by Amoria Member Safety. Decisions are finalized within 24 hours.'
              : isRejected
              ? `Previous submission could not be verified: ${statusData?.rejectionReason || 'Document details were unclear'}. Please submit clear identification below.`
              : 'Submit your official identification document below to unlock your verified badge and elevate candidate resonance.'}
          </p>
        </div>
      </div>

      {/* Submission Form (Shown if not verified or if rejected) */}
      {!isVerified && !isPending && (
        <div
          style={{
            padding: '28px',
            backgroundColor: '#FFFFFF',
            borderRadius: 'var(--radius-xl)',
            border: '1px solid var(--color-border)',
            boxShadow: 'var(--shadow-card)',
          }}
        >
          <div style={{ marginBottom: '20px' }}>
            <h3 style={{ fontSize: '18px', fontWeight: '700' }}>Submit Identity Document</h3>
            <p style={{ fontSize: '13px', color: 'var(--color-text-secondary)' }}>
              All documents are stored in encrypted cold storage and never shared with other members.
            </p>
          </div>

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
              <label style={{ fontSize: '13px', fontWeight: '600' }}>Document Type *</label>
              <select
                value={documentType}
                onChange={(e) => setDocumentType(e.target.value)}
                style={{
                  height: '44px',
                  padding: '0 12px',
                  borderRadius: 'var(--radius-md)',
                  border: '1.5px solid var(--color-border)',
                  backgroundColor: '#FFFFFF',
                }}
              >
                <option value="PASSPORT">Passport</option>
                <option value="NATIONAL_ID">National Identity Card</option>
                <option value="DRIVERS_LICENSE">Driver’s License</option>
              </select>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
              <label style={{ fontSize: '13px', fontWeight: '600' }}>Document / Identification Number *</label>
              <input
                type="text"
                value={documentNumber}
                onChange={(e) => setDocumentNumber(e.target.value)}
                placeholder="e.g. Identification or Passport number"
                required
                disabled={submitting}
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

            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                padding: '12px 14px',
                backgroundColor: 'var(--color-canvas)',
                borderRadius: 'var(--radius-md)',
                fontSize: '12px',
                color: 'var(--color-text-secondary)',
              }}
            >
              <Lock size={16} color="var(--color-primary)" style={{ flexShrink: 0 }} />
              <span>
                Your privacy is paramount. Identification credentials are accessible strictly to authorized verification officers.
              </span>
            </div>

            <PrimaryButton
              type="submit"
              loading={submitting}
              disabled={submitting || !documentNumber.trim()}
              size="md"
              fullWidth
              style={{ marginTop: '8px' }}
            >
              Submit for Verification
            </PrimaryButton>
          </form>
        </div>
      )}
    </div>
  );
};

export default VerificationPage;
