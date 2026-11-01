import React, { useState, useEffect } from 'react';
import LegalLayout from './LegalLayout';
import { legalApi } from '../../api';
import { useToast } from '../../context/ToastContext';
import {
  AlertCircle,
  Clock,
  ShieldCheck,
  CheckCircle2,
  Send,
  Copy,
  Scale,
  Building,
  Mail,
  User,
  Phone,
  FileText
} from 'lucide-react';
import { PrimaryButton } from '../../components/ui/Buttons';

export const GrievancePage = () => {
  const toast = useToast();
  const [metadata, setMetadata] = useState(null);
  const [loading, setLoading] = useState(false);
  const [submittedTicket, setSubmittedTicket] = useState(null);
  const [copied, setCopied] = useState(false);

  const [formData, setFormData] = useState({
    complainantName: '',
    complainantEmail: '',
    complainantPhone: '',
    category: 'CONTENT_VIOLATION',
    reportedSubject: '',
    description: '',
    declarationAccepted: false,
  });

  useEffect(() => {
    legalApi.getMetadata()
      .then((res) => {
        if (res && res.success && res.data) {
          setMetadata(res.data);
        }
      })
      .catch(() => {});
  }, []);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.declarationAccepted) {
      toast.warning('Please confirm the accuracy declaration before submitting.');
      return;
    }

    if (!formData.complainantName.trim() || !formData.complainantEmail.trim() || !formData.description.trim()) {
      toast.warning('Please fill in all mandatory fields.');
      return;
    }

    setLoading(true);
    try {
      const res = await legalApi.submitGrievance({
        complainantName: formData.complainantName.trim(),
        complainantEmail: formData.complainantEmail.trim().toLowerCase(),
        complainantPhone: formData.complainantPhone.trim(),
        category: formData.category,
        reportedSubject: formData.reportedSubject.trim(),
        description: formData.description.trim(),
      });

      if (res.success && res.data) {
        setSubmittedTicket(res.data);
        toast.success('Grievance ticket created with statutory acknowledgement.');
      } else {
        toast.error(res.message || 'Failed to submit grievance. Please try again.');
      }
    } catch {
      toast.error('Network error filing grievance. Please retry or email directly.');
    } finally {
      setLoading(false);
    }
  };

  const copyTicket = () => {
    if (submittedTicket?.ticketNumber) {
      navigator.clipboard.writeText(submittedTicket.ticketNumber);
      setCopied(true);
      toast.info('Ticket reference copied to clipboard.');
      setTimeout(() => setCopied(false), 2500);
    }
  };

  return (
    <LegalLayout
      title="Statutory Grievance Redressal Mechanism"
      subtitle="Public redressal channel appointed in strict compliance with Rule 3(2) of the Information Technology (Intermediary Guidelines and Digital Media Ethics Code) Rules, 2021."
      badgeText="IT Rules 2021 Rule 3(2)"
      effectiveDate="October 2026"
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
        {/* Statutory Officer Disclosure Card */}
        <div style={{
          backgroundColor: '#FFFFFF',
          borderRadius: 'var(--radius-xl, 16px)',
          border: '1.5px solid var(--color-border, #E8E5DD)',
          padding: '28px 24px',
          boxShadow: 'var(--shadow-card, 0 2px 8px rgba(0,0,0,0.04))',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '18px' }}>
            <Scale size={22} style={{ color: 'var(--color-primary, #B8324F)' }} />
            <h3 style={{ fontSize: '18px', fontWeight: '700', color: 'var(--color-text-primary, #1C2024)', margin: 0 }}>
              Designated Grievance Officer Details
            </h3>
          </div>

          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
            gap: '16px',
            fontSize: '14px',
            lineHeight: 1.6,
          }}>
            <div style={{ padding: '14px', borderRadius: 'var(--radius-md)', backgroundColor: 'var(--color-surface-subtle)', border: '1px solid var(--color-border)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--color-text-tertiary)', fontSize: '12px', fontWeight: '700', textTransform: 'uppercase', marginBottom: '4px' }}>
                <User size={14} /> Name & Designation
              </div>
              <div style={{ fontWeight: '700', color: 'var(--color-text-primary)' }}>
                {metadata?.grievanceOfficerName || 'Shwetlana Hanumant Wavare'}
              </div>
              <div style={{ fontSize: '12px', color: 'var(--color-text-secondary)' }}>
                {metadata?.grievanceOfficerDesignation || 'Chief Compliance & Grievance Officer'}
              </div>
            </div>

            <div style={{ padding: '14px', borderRadius: 'var(--radius-md)', backgroundColor: 'var(--color-surface-subtle)', border: '1px solid var(--color-border)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--color-text-tertiary)', fontSize: '12px', fontWeight: '700', textTransform: 'uppercase', marginBottom: '4px' }}>
                <Building size={14} /> Entity & Registered Seat
              </div>
              <div style={{ fontWeight: '700', color: 'var(--color-text-primary)' }}>
                {metadata?.operatorLegalName || "Let's Meet Technologies Private Limited"}
              </div>
              <div style={{ fontSize: '12px', color: 'var(--color-text-secondary)' }}>
                {metadata?.registeredAddress || 'B-402, Spectrum Tower, Mindspace, Malad West, Mumbai, Maharashtra 400064, India'}
              </div>
            </div>

            <div style={{ padding: '14px', borderRadius: 'var(--radius-md)', backgroundColor: 'var(--color-surface-subtle)', border: '1px solid var(--color-border)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--color-text-tertiary)', fontSize: '12px', fontWeight: '700', textTransform: 'uppercase', marginBottom: '4px' }}>
                <Mail size={14} /> Direct Contacts & Phone
              </div>
              <div style={{ fontWeight: '700', color: 'var(--color-primary)' }}>
                <a href="tel:+917710836333" style={{ color: 'var(--color-primary)', textDecoration: 'none' }}>+91 77108 36333</a>
              </div>
              <div style={{ fontSize: '12px', color: 'var(--color-text-secondary)' }}>
                Grievance: {metadata?.grievanceOfficerEmail || 'grievance@letsmeet.in'}
              </div>
              <div style={{ fontSize: '12px', color: 'var(--color-text-secondary)' }}>
                Support: {metadata?.supportEmail || 'support@letsmeet.in'}
              </div>
            </div>
          </div>

          {/* Statutory Timelines Bar */}
          <div style={{
            marginTop: '20px',
            padding: '16px',
            borderRadius: 'var(--radius-md)',
            backgroundColor: 'var(--color-primary-soft)',
            border: '1px solid var(--color-primary-border)',
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '12px',
            fontSize: '13px',
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Clock size={16} style={{ color: 'var(--color-primary)' }} />
              <span><strong>Receipt Acknowledgement SLA:</strong> Within 24 hours of ticket receipt</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <ShieldCheck size={16} style={{ color: 'var(--color-success)' }} />
              <span><strong>Resolution SLA:</strong> Within 15 calendar days (24 hours for NCII / nudity)</span>
            </div>
          </div>
        </div>

        {/* Success Confirmation Modal / Banner if Submitted */}
        {submittedTicket ? (
          <div style={{
            padding: '32px 24px',
            borderRadius: 'var(--radius-xl, 16px)',
            backgroundColor: 'var(--color-success-soft, #EDF7F1)',
            border: '2px solid var(--color-success-border, #BCE2CE)',
            textAlign: 'center',
          }}>
            <CheckCircle2 size={48} style={{ color: 'var(--color-success, #267A49)', margin: '0 auto 12px' }} />
            <h3 style={{ fontSize: '22px', fontWeight: '700', color: 'var(--color-text-primary)', marginBottom: '6px' }}>
              Statutory Grievance Ticket Logged
            </h3>
            <p style={{ fontSize: '14px', color: 'var(--color-text-secondary)', maxWidth: '580px', margin: '0 auto 20px' }}>
              Your formal grievance has been officially registered under Rule 3(2) of the IT Rules, 2021. An automated statutory acknowledgement has been generated.
            </p>

            <div style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '12px',
              padding: '12px 20px',
              backgroundColor: '#FFFFFF',
              borderRadius: 'var(--radius-lg)',
              border: '1.5px solid var(--color-border)',
              marginBottom: '20px',
            }}>
              <div>
                <div style={{ fontSize: '11px', color: 'var(--color-text-tertiary)', textTransform: 'uppercase', fontWeight: '700' }}>
                  Unique Ticket Reference Number
                </div>
                <div style={{ fontSize: '18px', fontWeight: '800', color: 'var(--color-primary)', letterSpacing: '0.04em' }}>
                  {submittedTicket.ticketNumber}
                </div>
              </div>
              <button
                type="button"
                onClick={copyTicket}
                style={{
                  background: 'none',
                  border: '1px solid var(--color-border)',
                  borderRadius: 'var(--radius-md)',
                  padding: '6px 10px',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '4px',
                  fontSize: '12px',
                  fontWeight: '600',
                  color: 'var(--color-text-secondary)',
                }}
              >
                <Copy size={14} />
                <span>{copied ? 'Copied' : 'Copy'}</span>
              </button>
            </div>

            <div style={{ fontSize: '13px', color: 'var(--color-text-secondary)', maxWidth: '600px', margin: '0 auto 24px', lineHeight: 1.5 }}>
              <strong>Acknowledgement Timestamp:</strong> {new Date(submittedTicket.acknowledgedAt || Date.now()).toLocaleString('en-IN')}<br />
              <strong>Expected Resolution Window:</strong> Within {submittedTicket.resolutionDeadlineDays || 15} calendar days.<br />
              Updates will be communicated to <code>{formData.complainantEmail}</code>.
            </div>

            <button
              type="button"
              onClick={() => {
                setSubmittedTicket(null);
                setFormData({
                  complainantName: '',
                  complainantEmail: '',
                  complainantPhone: '',
                  category: 'CONTENT_VIOLATION',
                  reportedSubject: '',
                  description: '',
                  declarationAccepted: false,
                });
              }}
              style={{
                padding: '10px 20px',
                borderRadius: 'var(--radius-md)',
                backgroundColor: 'var(--color-surface, #FFFFFF)',
                border: '1px solid var(--color-border)',
                fontWeight: '600',
                fontSize: '13px',
                cursor: 'pointer',
              }}
            >
              Submit Another Inquiry or Grievance
            </button>
          </div>
        ) : (
          /* Grievance Submission Form */
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <div style={{ borderBottom: '1px solid var(--color-border)', paddingBottom: '12px' }}>
              <h3 style={{ fontSize: '18px', fontWeight: '700', color: 'var(--color-text-primary)', margin: 0 }}>
                File a Formal Statutory Complaint
              </h3>
              <p style={{ fontSize: '13px', color: 'var(--color-text-secondary)', marginTop: '4px' }}>
                Please provide detailed facts and verifiable evidence to expedite prompt investigation and remediation.
              </p>
            </div>

            {/* Complainant Name & Email */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '16px' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <label style={{ fontSize: '13px', fontWeight: '600', color: 'var(--color-text-primary)' }}>
                  Your Full Legal Name *
                </label>
                <input
                  type="text"
                  name="complainantName"
                  value={formData.complainantName}
                  onChange={handleChange}
                  placeholder="e.g. Rahul Sharma"
                  required
                  disabled={loading}
                  style={{
                    height: '42px',
                    padding: '0 14px',
                    borderRadius: 'var(--radius-md)',
                    border: '1.5px solid var(--color-border)',
                    fontSize: '14px',
                    outline: 'none',
                  }}
                />
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <label style={{ fontSize: '13px', fontWeight: '600', color: 'var(--color-text-primary)' }}>
                  Your Official Email Address *
                </label>
                <input
                  type="email"
                  name="complainantEmail"
                  value={formData.complainantEmail}
                  onChange={handleChange}
                  placeholder="name@example.com"
                  required
                  disabled={loading}
                  style={{
                    height: '42px',
                    padding: '0 14px',
                    borderRadius: 'var(--radius-md)',
                    border: '1.5px solid var(--color-border)',
                    fontSize: '14px',
                    outline: 'none',
                  }}
                />
              </div>
            </div>

            {/* Phone & Category */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '16px' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <label style={{ fontSize: '13px', fontWeight: '600', color: 'var(--color-text-primary)' }}>
                  Contact Phone (Optional)
                </label>
                <input
                  type="tel"
                  name="complainantPhone"
                  value={formData.complainantPhone}
                  onChange={handleChange}
                  placeholder="+91 98765 43210"
                  disabled={loading}
                  style={{
                    height: '42px',
                    padding: '0 14px',
                    borderRadius: 'var(--radius-md)',
                    border: '1.5px solid var(--color-border)',
                    fontSize: '14px',
                    outline: 'none',
                  }}
                />
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <label style={{ fontSize: '13px', fontWeight: '600', color: 'var(--color-text-primary)' }}>
                  Grievance Category *
                </label>
                <select
                  name="category"
                  value={formData.category}
                  onChange={handleChange}
                  disabled={loading}
                  style={{
                    height: '42px',
                    padding: '0 14px',
                    borderRadius: 'var(--radius-md)',
                    border: '1.5px solid var(--color-border)',
                    fontSize: '14px',
                    outline: 'none',
                    backgroundColor: '#FFFFFF',
                  }}
                >
                  <option value="CONTENT_VIOLATION">Prohibited / Obscene / Unlawful Content (Rule 3(1)(b))</option>
                  <option value="HARASSMENT">Harassment, Threats or Cyber Stalking</option>
                  <option value="IMPERSONATION">Impersonation / Fake Profile / Identity Fraud</option>
                  <option value="DATA_PRIVACY">Data Privacy / Personal Data Breach (DPDP Act)</option>
                  <option value="PAYMENT_ISSUE">Payment Dispute / Unverified Billing / Refund Issue</option>
                  <option value="MEETUP_DISPUTE">Meetup Admission, Ticketing or On-site Conduct</option>
                  <option value="OTHER">Other Regulatory / Statutory Concern</option>
                </select>
              </div>
            </div>

            {/* Reported Subject */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <label style={{ fontSize: '13px', fontWeight: '600', color: 'var(--color-text-primary)' }}>
                Reported Member Profile / Order ID / Content Identifier
              </label>
              <input
                type="text"
                name="reportedSubject"
                value={formData.reportedSubject}
                onChange={handleChange}
                placeholder="e.g. Member Name, Profile URL, Order ID pay_..., or Meetup Name"
                disabled={loading}
                style={{
                  height: '42px',
                  padding: '0 14px',
                  borderRadius: 'var(--radius-md)',
                  border: '1.5px solid var(--color-border)',
                  fontSize: '14px',
                  outline: 'none',
                }}
              />
            </div>

            {/* Detailed Description */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <label style={{ fontSize: '13px', fontWeight: '600', color: 'var(--color-text-primary)' }}>
                Detailed Statement of Grievance *
              </label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleChange}
                placeholder="Please describe the sequence of events, approximate timestamps, exact messages or conduct, and specific remedy requested..."
                required
                rows={5}
                disabled={loading}
                style={{
                  padding: '12px 14px',
                  borderRadius: 'var(--radius-md)',
                  border: '1.5px solid var(--color-border)',
                  fontSize: '14px',
                  outline: 'none',
                  resize: 'vertical',
                  lineHeight: 1.5,
                }}
              />
            </div>

            {/* Truthfulness Declaration Checkbox */}
            <label style={{ display: 'flex', alignItems: 'flex-start', gap: '10px', cursor: 'pointer', marginTop: '6px' }}>
              <input
                type="checkbox"
                name="declarationAccepted"
                checked={formData.declarationAccepted}
                onChange={handleChange}
                disabled={loading}
                style={{ marginTop: '3px' }}
              />
              <span style={{ fontSize: '13px', color: 'var(--color-text-secondary)', lineHeight: 1.5 }}>
                I hereby solemnly affirm that the information submitted above is true, complete, and correct to the best of my knowledge and belief, and that I have not suppressed any material facts.
              </span>
            </label>

            {/* Submit Button */}
            <div style={{ marginTop: '8px' }}>
              <PrimaryButton
                type="submit"
                disabled={loading || !formData.declarationAccepted}
                loading={loading}
                icon={Send}
                size="lg"
              >
                Submit Statutory Grievance
              </PrimaryButton>
            </div>
          </form>
        )}
      </div>
    </LegalLayout>
  );
};

export default GrievancePage;
