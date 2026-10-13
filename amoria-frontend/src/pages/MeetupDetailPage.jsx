import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, NavLink } from 'react-router-dom';
import {
  Calendar,
  Clock,
  MapPin,
  ShieldCheck,
  Users,
  Compass,
  ArrowLeft,
  Share2,
  CheckCircle2,
  AlertTriangle,
  Info,
  ChevronRight,
  Sparkles,
  Ticket,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { meetupApi } from '../api/meetupApi';
import { PrimaryButton, SecondaryButton } from '../components/ui/Buttons';
import { Modal } from '../components/ui/Overlays';
import TicketPassModal from '../components/TicketPassModal';
import { openRazorpayCheckout } from '../utils/razorpay';
import '../styles/meetups.css';

export const MeetupDetailPage = () => {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();
  const toast = useToast();

  const [meetup, setMeetup] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Ticket Selection State
  const [selectedTier, setSelectedTier] = useState(null);
  const [quantity, setQuantity] = useState(1);

  // Checkout Modal State
  const [checkoutModalOpen, setCheckoutModalOpen] = useState(false);
  const [attendeeName, setAttendeeName] = useState('');
  const [attendeeEmail, setAttendeeEmail] = useState('');
  const [customerNotes, setCustomerNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Success Pass Modal State
  const [confirmedBooking, setConfirmedBooking] = useState(null);
  const [selectedTicketForPass, setSelectedTicketForPass] = useState(null);
  const [passModalOpen, setPassModalOpen] = useState(false);

  useEffect(() => {
    const fetchDetail = async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await meetupApi.getMeetupDetail(slug);
        if (res.data?.data) {
          const data = res.data.data;
          setMeetup(data);
          // Preselect first available ticket tier
          const firstAvail = data.ticketTypes?.find((t) => t.isAvailable);
          if (firstAvail) {
            setSelectedTier(firstAvail);
          } else if (data.ticketTypes?.length > 0) {
            setSelectedTier(data.ticketTypes[0]);
          }
        } else {
          setError('Meetup gathering not found.');
        }
      } catch (err) {
        console.error('Failed to load meetup detail', err);
        setError('Unable to load event details. Please verify the URL or try again later.');
      } finally {
        setLoading(false);
      }
    };

    fetchDetail();
  }, [slug]);

  useEffect(() => {
    if (user) {
      setAttendeeName(user.fullName || user.email?.split('@')[0] || '');
      setAttendeeEmail(user.email || '');
    }
  }, [user]);

  const handleOpenCheckout = () => {
    if (!isAuthenticated) {
      navigate(`/login?redirect=/meetups/${slug}`);
      return;
    }
    if (!selectedTier || !selectedTier.isAvailable) {
      toast.warning('Please select an available ticket tier.');
      return;
    }
    setCheckoutModalOpen(true);
  };

  const handleExecuteCheckout = async (e) => {
    e.preventDefault();
    if (!attendeeName.trim() || !attendeeEmail.trim()) {
      toast.warning('Please enter attendee name and email.');
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        ticketTypeId: selectedTier.id,
        quantity,
        attendeeName: attendeeName.trim(),
        attendeeEmail: attendeeEmail.trim(),
        customerNotes: customerNotes.trim(),
      };

      const res = await meetupApi.checkout(meetup.id, payload);
      const bookingData = res.data?.data;

      if (!bookingData) {
        throw new Error('No booking response received from server.');
      }

      setCheckoutModalOpen(false);

      // If complimentary / free, booking is already CONFIRMED
      if (bookingData.status === 'CONFIRMED') {
        toast.success('Your complimentary pass has been confirmed!');
        setConfirmedBooking(bookingData);
        if (bookingData.tickets && bookingData.tickets.length > 0) {
          setSelectedTicketForPass(bookingData.tickets[0]);
          setPassModalOpen(true);
        } else {
          navigate('/my-tickets');
        }
        return;
      }

      // If Paid Booking: Launch genuine Razorpay checkout
      if (bookingData.payment?.providerOrderId && bookingData.payment?.keyId) {
        toast.info('Opening secure checkout...');
        openRazorpayCheckout({
          key: bookingData.payment.keyId,
          orderId: bookingData.payment.providerOrderId,
          amount: Math.round(Number(bookingData.totalAmount || 0) * 100),
          currency: bookingData.currency || 'INR',
          name: 'Let's Meet Gatherings',
          description: `${meetup.title} — ${selectedTier.name} (${quantity} pass${quantity > 1 ? 'es' : ''})`,
          prefill: {
            name: attendeeName.trim(),
            email: attendeeEmail.trim(),
          },
          onSuccess: async (rzpResponse) => {
            try {
              toast.info('Payment confirmed! Issuing admission passes...');
              const verifyRes = await meetupApi.verifyPayment(bookingData.bookingReference, {
                provider: 'RAZORPAY',
                providerOrderId: rzpResponse.razorpay_order_id,
                providerPaymentId: rzpResponse.razorpay_payment_id,
                providerSignature: rzpResponse.razorpay_signature,
              });

              const confirmedData = verifyRes.data?.data || bookingData;
              toast.success('Admission passes successfully issued!');
              setConfirmedBooking(confirmedData);

              if (confirmedData.tickets && confirmedData.tickets.length > 0) {
                setSelectedTicketForPass(confirmedData.tickets[0]);
                setPassModalOpen(true);
              } else {
                navigate('/my-tickets');
              }
            } catch (vErr) {
              toast.error(vErr.response?.data?.message || 'Pass issuance verification failed.');
            }
          },
          onDismiss: () => {
            toast.warn('Checkout window closed. Your reservation is temporarily held for 15 minutes in My Bookings.');
            navigate('/my-bookings');
          },
          onError: (err) => {
            toast.error(`Payment failed: ${err.description || err.message || 'Transaction could not be completed'}`);
          },
        });
        return;
      }

      // If gateway is unconfigured
      toast.info('Booking held. Please complete payment from your bookings dashboard.');
      navigate('/my-bookings');
    } catch (err) {
      console.error('Checkout failed', err);
      const msg = err.response?.data?.message || err.message || 'Checkout failed. Please try again.';
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div style={{ minHeight: '80vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ textAlign: 'center' }}>
          <div className="spinner-romantic" style={{ margin: '0 auto 16px' }} />
          <p style={{ color: 'var(--color-text-secondary)', fontSize: '15px' }}>Loading event dossier...</p>
        </div>
      </div>
    );
  }

  if (error || !meetup) {
    return (
      <div style={{ minHeight: '70vh', padding: '60px 16px', textAlign: 'center', maxWidth: '520px', margin: '0 auto' }}>
        <h2 style={{ fontSize: '22px', fontWeight: '800', marginBottom: '12px' }}>Event Not Found</h2>
        <p style={{ color: 'var(--color-text-secondary)', marginBottom: '24px' }}>{error}</p>
        <NavLink to="/meetups">
          <PrimaryButton icon={ArrowLeft}>Back to All Meetups</PrimaryButton>
        </NavLink>
      </div>
    );
  }

  const formatDate = (isoStr) => {
    if (!isoStr) return '';
    try {
      const d = new Date(isoStr);
      return d.toLocaleDateString('en-IN', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      });
    } catch {
      return isoStr;
    }
  };

  const formatTime = (isoStr) => {
    if (!isoStr) return '';
    try {
      const d = new Date(isoStr);
      return d.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
    } catch {
      return '';
    }
  };

  const unitPrice = selectedTier?.price || 0;
  const subtotal = Number(unitPrice) * quantity;
  const taxPct = Number(selectedTier?.taxPercentage || 0);
  const taxAmount = (subtotal * taxPct) / 100;
  const grandTotal = subtotal + taxAmount;

  return (
    <div style={{ minHeight: '100vh', backgroundColor: 'var(--color-canvas)', paddingBottom: '80px' }}>
      {/* Detail Container */}
      <div className="meetup-detail-container">
        {/* Breadcrumb Navigation */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', color: 'var(--color-text-tertiary)', marginBottom: '20px' }}>
          <NavLink to="/meetups" style={{ color: 'var(--color-text-secondary)', textDecoration: 'none' }}>
            Meetups
          </NavLink>
          <ChevronRight size={14} />
          <span>{meetup.categoryName || meetup.categoryCode}</span>
          <ChevronRight size={14} />
          <span style={{ color: 'var(--color-text-primary)', fontWeight: '600' }}>{meetup.title}</span>
        </div>

        {/* Hero Banner */}
        <div className="meetup-detail-hero-banner">
          <img src={meetup.coverImageUrl} alt={meetup.title} className="meetup-detail-hero-img" />
          <div
            style={{
              position: 'absolute',
              inset: 0,
              background: 'linear-gradient(to top, rgba(0,0,0,0.85) 0%, rgba(0,0,0,0.2) 60%, transparent 100%)',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'flex-end',
              padding: 'clamp(20px, 4vw, 36px)',
              color: '#FFFFFF',
            }}
          >
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', backgroundColor: 'rgba(255, 255, 255, 0.2)', backdropFilter: 'blur(8px)', padding: '4px 12px', borderRadius: 'var(--radius-full)', fontSize: '12px', fontWeight: '700', width: 'fit-content', marginBottom: '12px' }}>
              <span>{meetup.categoryName || meetup.categoryCode}</span>
              {meetup.subcategory && <span>• {meetup.subcategory}</span>}
            </div>

            <h1 style={{ fontSize: 'clamp(24px, 3.5vw, 36px)', fontWeight: '800', margin: '0 0 10px', lineHeight: 1.25 }}>
              {meetup.title}
            </h1>

            <div style={{ display: 'flex', alignItems: 'center', gap: '16px', flexWrap: 'wrap', fontSize: '14px', color: '#EAE7E1' }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <Calendar size={16} color="var(--color-accent-gold, #C5A059)" />
                {formatDate(meetup.startDateTime)}
              </span>
              <span>•</span>
              <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <Clock size={16} />
                {formatTime(meetup.startDateTime)} - {formatTime(meetup.endDateTime)}
              </span>
              <span>•</span>
              <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <MapPin size={16} />
                {meetup.venueName}, {meetup.city}
              </span>
            </div>
          </div>
        </div>

        {/* Two Column Layout */}
        <div className="meetup-detail-layout">
          {/* Left Column: Details & Agenda */}
          <div>
            {/* Overview / Story */}
            <div className="meetup-section-card">
              <h2 className="meetup-section-title">
                <Sparkles size={20} color="var(--color-primary)" />
                About This Gathering
              </h2>
              <p style={{ fontSize: '15px', color: 'var(--color-text-secondary)', lineHeight: '1.7', whiteSpace: 'pre-line' }}>
                {meetup.description}
              </p>
            </div>

            {/* Structured Agenda */}
            {meetup.agenda && (
              <div className="meetup-section-card">
                <h2 className="meetup-section-title">
                  <Clock size={20} color="var(--color-primary)" />
                  Event Flow & Agenda
                </h2>
                <div style={{ fontSize: '14px', color: 'var(--color-text-secondary)', lineHeight: '1.8', whiteSpace: 'pre-line', paddingLeft: '8px', borderLeft: '2px solid var(--color-primary-soft)' }}>
                  {meetup.agenda}
                </div>
              </div>
            )}

            {/* Venue & Location */}
            <div className="meetup-section-card">
              <h2 className="meetup-section-title">
                <MapPin size={20} color="var(--color-primary)" />
                Venue & Meeting Instructions
              </h2>
              <div style={{ marginBottom: '14px' }}>
                <div style={{ fontSize: '16px', fontWeight: '700', color: 'var(--color-text-primary)' }}>
                  {meetup.venueName}
                </div>
                <div style={{ fontSize: '14px', color: 'var(--color-text-secondary)', marginTop: '4px' }}>
                  {meetup.venueAddress}
                </div>
              </div>

              {meetup.meetingInstructions && (
                <div style={{ backgroundColor: 'var(--color-surface, #F8F7F5)', padding: '14px 18px', borderRadius: 'var(--radius-lg)', fontSize: '13px', color: 'var(--color-text-secondary)', marginBottom: '16px' }}>
                  <strong>Instructions: </strong> {meetup.meetingInstructions}
                </div>
              )}

              {meetup.mapLink && (
                <a
                  href={meetup.mapLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '13px', fontWeight: '600', color: 'var(--color-primary)', textDecoration: 'none' }}
                >
                  <span>Open in Google Maps</span>
                  <ChevronRight size={14} />
                </a>
              )}
            </div>

            {/* Gathering Etiquette & Policies */}
            <div className="meetup-section-card">
              <h2 className="meetup-section-title">
                <ShieldCheck size={20} color="var(--color-primary)" />
                House Etiquette & Attendee Policies
              </h2>
              {meetup.rules && (
                <div style={{ fontSize: '14px', color: 'var(--color-text-secondary)', lineHeight: '1.6', marginBottom: '14px', whiteSpace: 'pre-line' }}>
                  {meetup.rules}
                </div>
              )}
              <div style={{ fontSize: '13px', color: 'var(--color-text-tertiary)', borderTop: '1px solid var(--color-border)', paddingTop: '12px' }}>
                {meetup.cancellationPolicy || 'Cancellations permitted up to 24 hours prior to event start. Verified refunds are credited to original payment source.'}
              </div>
            </div>
          </div>

          {/* Right Column: Sticky Ticket Box */}
          <div>
            <div className="ticket-checkout-box">
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
                <h3 style={{ fontSize: '18px', fontWeight: '800', margin: 0 }}>Select Tickets</h3>
                <span style={{ fontSize: '12px', color: 'var(--color-text-tertiary)' }}>
                  {meetup.remainingCapacity} spots left
                </span>
              </div>

              {/* Tiers List */}
              <div style={{ marginBottom: '20px' }}>
                {meetup.ticketTypes?.map((tier) => (
                  <div
                    key={tier.id}
                    className={`ticket-tier-row ${selectedTier?.id === tier.id ? 'selected' : ''}`}
                    onClick={() => tier.isAvailable && setSelectedTier(tier)}
                    style={{ opacity: tier.isAvailable ? 1 : 0.5, cursor: tier.isAvailable ? 'pointer' : 'not-allowed' }}
                  >
                    <div>
                      <div style={{ fontSize: '14px', fontWeight: '700', color: 'var(--color-text-primary)' }}>
                        {tier.name}
                      </div>
                      <div style={{ fontSize: '12px', color: 'var(--color-text-tertiary)', marginTop: '2px' }}>
                        {tier.description || `${tier.availableQuantity} available`}
                      </div>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <div style={{ fontSize: '16px', fontWeight: '800', color: 'var(--color-text-primary)' }}>
                        {Number(tier.price) === 0 ? 'Free' : `₹${tier.price}`}
                      </div>
                      {!tier.isAvailable && (
                        <span style={{ fontSize: '10px', color: '#E03131', fontWeight: '700' }}>Sold Out</span>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              {/* Quantity Counter */}
              {selectedTier && selectedTier.isAvailable && (
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 0', borderTop: '1px solid var(--color-border)', borderBottom: '1px solid var(--color-border)', marginBottom: '20px' }}>
                  <span style={{ fontSize: '14px', fontWeight: '600' }}>Quantity</span>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <button
                      onClick={() => setQuantity(Math.max(1, quantity - 1))}
                      disabled={quantity <= 1}
                      style={{ width: '32px', height: '32px', borderRadius: '50%', border: '1px solid var(--color-border)', background: '#FFFFFF', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: '700' }}
                    >
                      -
                    </button>
                    <span style={{ fontSize: '16px', fontWeight: '700', minWidth: '20px', textAlign: 'center' }}>
                      {quantity}
                    </span>
                    <button
                      onClick={() => setQuantity(Math.min(selectedTier.perUserLimit || 5, Math.min(selectedTier.availableQuantity, quantity + 1)))}
                      disabled={quantity >= (selectedTier.perUserLimit || 5) || quantity >= selectedTier.availableQuantity}
                      style={{ width: '32px', height: '32px', borderRadius: '50%', border: '1px solid var(--color-border)', background: '#FFFFFF', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: '700' }}
                    >
                      +
                    </button>
                  </div>
                </div>
              )}

              {/* Price Breakdown */}
              <div style={{ fontSize: '13px', color: 'var(--color-text-secondary)', marginBottom: '24px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                  <span>Pass Subtotal</span>
                  <span>₹{subtotal.toFixed(2)}</span>
                </div>
                {taxAmount > 0 && (
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                    <span>Applicable GST / Taxes</span>
                    <span>₹{taxAmount.toFixed(2)}</span>
                  </div>
                )}
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '16px', fontWeight: '800', color: 'var(--color-text-primary)', borderTop: '1px solid var(--color-border)', paddingTop: '10px', marginTop: '6px' }}>
                  <span>Final Total</span>
                  <span>{grandTotal === 0 ? 'Complimentary' : `₹${grandTotal.toFixed(2)}`}</span>
                </div>
              </div>

              {/* Action Button */}
              <PrimaryButton
                fullWidth
                size="lg"
                icon={Ticket}
                onClick={handleOpenCheckout}
                disabled={!selectedTier || !selectedTier.isAvailable || meetup.isSoldOut}
              >
                {!isAuthenticated
                  ? 'Sign in to Reserve'
                  : meetup.isSoldOut
                  ? 'Meetup Sold Out'
                  : grandTotal === 0
                  ? 'Claim Complimentary Pass'
                  : 'Proceed to Checkout'}
              </PrimaryButton>

              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '6px', fontSize: '11px', color: 'var(--color-text-tertiary)', marginTop: '14px', textAlign: 'center' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <ShieldCheck size={14} color="#2D8A66" />
                  <span>Encrypted checkout & verified digital QR ticket</span>
                </div>
                <div style={{ fontSize: '11px', color: 'var(--color-text-tertiary)' }}>
                  By reserving, you agree to our{' '}
                  <NavLink to="/ticket-policy" target="_blank" rel="noreferrer" style={{ color: 'var(--color-primary)', fontWeight: '600', textDecoration: 'underline' }}>
                    Ticket Policy
                  </NavLink>{' '}
                  and{' '}
                  <NavLink to="/community-guidelines" target="_blank" rel="noreferrer" style={{ color: 'var(--color-primary)', fontWeight: '600', textDecoration: 'underline' }}>
                    Guidelines
                  </NavLink>.
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Checkout Drawer / Modal */}
      <Modal
        isOpen={checkoutModalOpen}
        onClose={() => setCheckoutModalOpen(false)}
        title="Complete Ticket Reservation"
        maxWidth="480px"
      >
        <form onSubmit={handleExecuteCheckout} style={{ padding: '20px' }}>
          <div style={{ marginBottom: '16px' }}>
            <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', marginBottom: '6px' }}>
              Full Attendee Name *
            </label>
            <input
              type="text"
              required
              value={attendeeName}
              onChange={(e) => setAttendeeName(e.target.value)}
              placeholder="Your full name for venue check-in"
              style={{ width: '100%', padding: '12px 14px', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)', fontSize: '14px', outline: 'none' }}
            />
          </div>

          <div style={{ marginBottom: '16px' }}>
            <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', marginBottom: '6px' }}>
              Email Address (for QR pass delivery) *
            </label>
            <input
              type="email"
              required
              value={attendeeEmail}
              onChange={(e) => setAttendeeEmail(e.target.value)}
              placeholder="name@domain.com"
              style={{ width: '100%', padding: '12px 14px', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)', fontSize: '14px', outline: 'none' }}
            />
          </div>

          <div style={{ marginBottom: '20px' }}>
            <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', marginBottom: '6px' }}>
              Special Dietary / Access Notes (Optional)
            </label>
            <textarea
              rows={2}
              value={customerNotes}
              onChange={(e) => setCustomerNotes(e.target.value)}
              placeholder="Any dietary preferences or accessibility accommodations"
              style={{ width: '100%', padding: '10px 14px', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)', fontSize: '13px', outline: 'none', resize: 'vertical' }}
            />
          </div>

          <div style={{ backgroundColor: '#FAF9F6', padding: '14px', borderRadius: 'var(--radius-md)', marginBottom: '24px', fontSize: '13px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
              <span style={{ color: 'var(--color-text-secondary)' }}>Event:</span>
              <strong>{meetup.title}</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
              <span style={{ color: 'var(--color-text-secondary)' }}>Pass Tier:</span>
              <strong>{selectedTier?.name} (x{quantity})</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', borderTop: '1px solid var(--color-border)', paddingTop: '8px', marginTop: '8px', fontWeight: '800' }}>
              <span>Total Payable:</span>
              <span>{grandTotal === 0 ? '₹0.00 (Free)' : `₹${grandTotal.toFixed(2)}`}</span>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '10px' }}>
            <SecondaryButton fullWidth onClick={() => setCheckoutModalOpen(false)}>
              Cancel
            </SecondaryButton>
            <PrimaryButton fullWidth type="submit" loading={submitting}>
              {grandTotal === 0 ? 'Confirm Free Pass' : 'Complete & Pay'}
            </PrimaryButton>
          </div>
        </form>
      </Modal>

      {/* Ticket Pass Modal */}
      <TicketPassModal
        isOpen={passModalOpen}
        onClose={() => {
          setPassModalOpen(false);
          navigate('/my-tickets');
        }}
        ticket={selectedTicketForPass}
      />
    </div>
  );
};

export default MeetupDetailPage;
