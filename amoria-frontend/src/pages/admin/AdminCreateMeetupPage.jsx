import React, { useState, useEffect } from 'react';
import { useNavigate, NavLink } from 'react-router-dom';
import {
  ArrowLeft,
  Calendar,
  Clock,
  MapPin,
  Sparkles,
  Ticket,
  Plus,
  Trash2,
  ShieldCheck,
} from 'lucide-react';
import { meetupApi } from '../../api/meetupApi';
import { useToast } from '../../context/ToastContext';
import { PrimaryButton, SecondaryButton } from '../../components/ui/Buttons';

export const AdminCreateMeetupPage = () => {
  const navigate = useNavigate();
  const toast = useToast();

  const [categories, setCategories] = useState([]);
  const [submitting, setSubmitting] = useState(false);

  // Form Fields
  const [title, setTitle] = useState('');
  const [categoryCode, setCategoryCode] = useState('EXPLORE');
  const [subcategory, setSubcategory] = useState('');
  const [shortSummary, setShortSummary] = useState('');
  const [description, setDescription] = useState('');
  const [coverImageUrl, setCoverImageUrl] = useState('');
  const [agenda, setAgenda] = useState('');
  const [rules, setRules] = useState('');
  const [city, setCity] = useState('Mumbai');
  const [venueName, setVenueName] = useState('');
  const [venueAddress, setVenueAddress] = useState('');
  const [mapLink, setMapLink] = useState('');
  const [meetingInstructions, setMeetingInstructions] = useState('');
  const [startDateTime, setStartDateTime] = useState('');
  const [endDateTime, setEndDateTime] = useState('');
  const [registrationDeadline, setRegistrationDeadline] = useState('');
  const [totalCapacity, setTotalCapacity] = useState(25);
  const [minAge, setMinAge] = useState('');
  const [maxAge, setMaxAge] = useState('');
  const [accessibilityInfo, setAccessibilityInfo] = useState('');
  const [contactInfo, setContactInfo] = useState('');
  const [cancellationPolicy, setCancellationPolicy] = useState('');

  // Initial Ticket Tiers
  const [ticketTiers, setTicketTiers] = useState([
    { name: 'Standard Admission', price: 499, totalQuantity: 25, perUserLimit: 5 },
  ]);

  useEffect(() => {
    const fetchCats = async () => {
      try {
        const res = await meetupApi.getCategories();
        if (res.data?.data) {
          setCategories(res.data.data);
          if (res.data.data.length > 0) {
            setCategoryCode(res.data.data[0].code);
          }
        }
      } catch (err) {
        console.error('Failed to load categories', err);
      }
    };
    fetchCats();

    // Default dates (e.g. 7 days from now)
    const future = new Date();
    future.setDate(future.getDate() + 7);
    future.setHours(18, 0, 0, 0);

    const futureEnd = new Date(future);
    futureEnd.setHours(21, 0, 0, 0);

    const deadline = new Date(future);
    deadline.setDate(deadline.getDate() - 1);
    deadline.setHours(23, 59, 0, 0);

    const toLocalISO = (d) => {
      const offset = d.getTimezoneOffset() * 60000;
      return new Date(d.getTime() - offset).toISOString().slice(0, 16);
    };

    setStartDateTime(toLocalISO(future));
    setEndDateTime(toLocalISO(futureEnd));
    setRegistrationDeadline(toLocalISO(deadline));
    setCoverImageUrl('https://images.unsplash.com/photo-1511795409834-ef04bbd61622?q=80&w=1200&auto=format&fit=crop');
  }, []);

  const handleAddTier = () => {
    setTicketTiers([
      ...ticketTiers,
      { name: 'VIP Pass', price: 999, totalQuantity: 10, perUserLimit: 4 },
    ]);
  };

  const handleRemoveTier = (idx) => {
    if (ticketTiers.length <= 1) return;
    setTicketTiers(ticketTiers.filter((_, i) => i !== idx));
  };

  const handleTierChange = (idx, field, value) => {
    const updated = [...ticketTiers];
    updated[idx][field] = value;
    setTicketTiers(updated);
  };

  const handleSubmit = async (e, shouldPublish = false) => {
    e.preventDefault();

    if (!title.trim() || !shortSummary.trim() || !description.trim() || !venueName.trim() || !venueAddress.trim() || !coverImageUrl.trim()) {
      toast.warning('Please complete all mandatory event fields.');
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        title: title.trim(),
        categoryCode,
        subcategory: subcategory.trim() || null,
        shortSummary: shortSummary.trim(),
        description: description.trim(),
        coverImageUrl: coverImageUrl.trim(),
        agenda: agenda.trim() || null,
        rules: rules.trim() || null,
        city: city.trim(),
        venueName: venueName.trim(),
        venueAddress: venueAddress.trim(),
        mapLink: mapLink.trim() || null,
        meetingInstructions: meetingInstructions.trim() || null,
        startDateTime: new Date(startDateTime).toISOString(),
        endDateTime: new Date(endDateTime).toISOString(),
        registrationDeadline: new Date(registrationDeadline).toISOString(),
        totalCapacity: Number(totalCapacity),
        minAge: minAge ? Number(minAge) : null,
        maxAge: maxAge ? Number(maxAge) : null,
        accessibilityInfo: accessibilityInfo.trim() || null,
        contactInfo: contactInfo.trim() || null,
        cancellationPolicy: cancellationPolicy.trim() || null,
      };

      const res = await meetupApi.createMeetup(payload);
      const created = res.data?.data;

      if (!created) {
        throw new Error('Meetup creation returned no data.');
      }

      // Add extra configured ticket tiers if any
      for (let i = 0; i < ticketTiers.length; i++) {
        const tier = ticketTiers[i];
        if (i === 0 && created.ticketTypes?.length > 0) {
          // Update default tier
          await meetupApi.updateTicketType(created.id, created.ticketTypes[0].id, {
            name: tier.name,
            price: Number(tier.price),
            totalQuantity: Number(tier.totalQuantity),
            perUserLimit: Number(tier.perUserLimit),
          });
        } else {
          // Create additional tier
          await meetupApi.addTicketType(created.id, {
            name: tier.name,
            price: Number(tier.price),
            totalQuantity: Number(tier.totalQuantity),
            perUserLimit: Number(tier.perUserLimit),
          });
        }
      }

      if (shouldPublish) {
        await meetupApi.publishMeetup(created.id);
        toast.success(`Meetup created & published successfully!`);
      } else {
        toast.success(`Meetup saved as DRAFT successfully.`);
      }

      navigate('/admin/meetups');
    } catch (err) {
      console.error('Failed to create meetup', err);
      toast.error(err.response?.data?.message || 'Failed to create meetup');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div style={{ padding: '24px 28px', maxWidth: '1000px', margin: '0 auto' }}>
      {/* Top Header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '24px' }}>
        <NavLink to="/admin/meetups" style={{ display: 'flex', alignItems: 'center', color: 'var(--color-text-secondary)', textDecoration: 'none' }}>
          <ArrowLeft size={18} />
        </NavLink>
        <div>
          <h1 style={{ fontSize: '24px', fontWeight: '800', margin: 0, color: 'var(--color-text-primary)' }}>
            Create New Meetup
          </h1>
          <p style={{ fontSize: '13px', color: 'var(--color-text-secondary)', margin: '4px 0 0' }}>
            Configure event dossier, venue details, agenda, and multi-tier ticket capacity.
          </p>
        </div>
      </div>

      <form onSubmit={(e) => handleSubmit(e, false)}>
        {/* 1. Core Information */}
        <div style={{ background: '#FFFFFF', padding: '24px', borderRadius: 'var(--radius-xl)', border: '1px solid var(--color-border)', marginBottom: '24px' }}>
          <h2 style={{ fontSize: '16px', fontWeight: '700', marginBottom: '18px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Sparkles size={18} color="var(--color-primary)" /> Core Details
          </h2>

          <div style={{ marginBottom: '16px' }}>
            <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', marginBottom: '6px' }}>
              Meetup Title *
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Sunset Vinyl & Rooftop Literary Salon"
              style={{ width: '100%', padding: '10px 14px', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)', fontSize: '14px', outline: 'none' }}
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', marginBottom: '6px' }}>
                Primary Category *
              </label>
              <select
                value={categoryCode}
                onChange={(e) => setCategoryCode(e.target.value)}
                style={{ width: '100%', padding: '10px 14px', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)', fontSize: '13px', background: '#FFFFFF', outline: 'none' }}
              >
                {categories.map((c) => (
                  <option key={c.code} value={c.code}>
                    {c.name} ({c.code})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', marginBottom: '6px' }}>
                Subcategory / Theme
              </label>
              <input
                type="text"
                value={subcategory}
                onChange={(e) => setSubcategory(e.target.value)}
                placeholder="e.g. Acoustic Sessions, Photography"
                style={{ width: '100%', padding: '10px 14px', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)', fontSize: '13px', outline: 'none' }}
              />
            </div>
          </div>

          <div style={{ marginBottom: '16px' }}>
            <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', marginBottom: '6px' }}>
              Short Summary (appears on event cards) *
            </label>
            <input
              type="text"
              required
              maxLength={500}
              value={shortSummary}
              onChange={(e) => setShortSummary(e.target.value)}
              placeholder="One or two sentences highlighting the vibe and experience"
              style={{ width: '100%', padding: '10px 14px', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)', fontSize: '13px', outline: 'none' }}
            />
          </div>

          <div style={{ marginBottom: '16px' }}>
            <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', marginBottom: '6px' }}>
              Full Description & Experience Story *
            </label>
            <textarea
              required
              rows={5}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe the experience, who it is for, and what makes it meaningful..."
              style={{ width: '100%', padding: '10px 14px', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)', fontSize: '13px', outline: 'none', resize: 'vertical' }}
            />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', marginBottom: '6px' }}>
              Cover Image URL *
            </label>
            <input
              type="url"
              required
              value={coverImageUrl}
              onChange={(e) => setCoverImageUrl(e.target.value)}
              placeholder="https://images.unsplash.com/..."
              style={{ width: '100%', padding: '10px 14px', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)', fontSize: '13px', outline: 'none' }}
            />
          </div>
        </div>

        {/* 2. Venue & Scheduling */}
        <div style={{ background: '#FFFFFF', padding: '24px', borderRadius: 'var(--radius-xl)', border: '1px solid var(--color-border)', marginBottom: '24px' }}>
          <h2 style={{ fontSize: '16px', fontWeight: '700', marginBottom: '18px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <MapPin size={18} color="var(--color-primary)" /> Venue & Date Schedule
          </h2>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '16px', marginBottom: '16px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', marginBottom: '6px' }}>
                City *
              </label>
              <input
                type="text"
                required
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="e.g. Mumbai, Bengaluru"
                style={{ width: '100%', padding: '10px 14px', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)', fontSize: '13px', outline: 'none' }}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', marginBottom: '6px' }}>
                Venue Name *
              </label>
              <input
                type="text"
                required
                value={venueName}
                onChange={(e) => setVenueName(e.target.value)}
                placeholder="e.g. Subko Coffee Roasters"
                style={{ width: '100%', padding: '10px 14px', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)', fontSize: '13px', outline: 'none' }}
              />
            </div>
          </div>

          <div style={{ marginBottom: '16px' }}>
            <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', marginBottom: '6px' }}>
              Full Address *
            </label>
            <input
              type="text"
              required
              value={venueAddress}
              onChange={(e) => setVenueAddress(e.target.value)}
              placeholder="e.g. 21 Craford Lane, Bandra West, Mumbai 400050"
              style={{ width: '100%', padding: '10px 14px', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)', fontSize: '13px', outline: 'none' }}
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px', marginBottom: '16px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', marginBottom: '6px' }}>
                Start Date & Time *
              </label>
              <input
                type="datetime-local"
                required
                value={startDateTime}
                onChange={(e) => setStartDateTime(e.target.value)}
                style={{ width: '100%', padding: '10px 14px', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)', fontSize: '13px', outline: 'none' }}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', marginBottom: '6px' }}>
                End Date & Time *
              </label>
              <input
                type="datetime-local"
                required
                value={endDateTime}
                onChange={(e) => setEndDateTime(e.target.value)}
                style={{ width: '100%', padding: '10px 14px', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)', fontSize: '13px', outline: 'none' }}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', marginBottom: '6px' }}>
                Registration Deadline *
              </label>
              <input
                type="datetime-local"
                required
                value={registrationDeadline}
                onChange={(e) => setRegistrationDeadline(e.target.value)}
                style={{ width: '100%', padding: '10px 14px', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)', fontSize: '13px', outline: 'none' }}
              />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', marginBottom: '6px' }}>
                Total Capacity (Max Seats) *
              </label>
              <input
                type="number"
                min={1}
                required
                value={totalCapacity}
                onChange={(e) => setTotalCapacity(e.target.value)}
                style={{ width: '100%', padding: '10px 14px', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)', fontSize: '13px', outline: 'none' }}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', marginBottom: '6px' }}>
                Google Maps Link
              </label>
              <input
                type="url"
                value={mapLink}
                onChange={(e) => setMapLink(e.target.value)}
                placeholder="https://maps.google.com/..."
                style={{ width: '100%', padding: '10px 14px', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)', fontSize: '13px', outline: 'none' }}
              />
            </div>
          </div>
        </div>

        {/* 3. Ticket Tiers */}
        <div style={{ background: '#FFFFFF', padding: '24px', borderRadius: 'var(--radius-xl)', border: '1px solid var(--color-border)', marginBottom: '28px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '18px' }}>
            <h2 style={{ fontSize: '16px', fontWeight: '700', margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Ticket size={18} color="var(--color-primary)" /> Ticket Tiers & Pricing
            </h2>
            <button
              type="button"
              onClick={handleAddTier}
              style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '12px', fontWeight: '600', color: 'var(--color-primary)', background: 'var(--color-primary-soft)', border: 'none', padding: '6px 12px', borderRadius: 'var(--radius-full)', cursor: 'pointer' }}
            >
              <Plus size={14} /> Add Tier
            </button>
          </div>

          {ticketTiers.map((tier, idx) => (
            <div
              key={idx}
              style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr 1fr auto', gap: '12px', alignItems: 'center', padding: '12px', background: '#FAF9F6', borderRadius: 'var(--radius-lg)', marginBottom: '10px' }}
            >
              <div>
                <label style={{ display: 'block', fontSize: '11px', fontWeight: '600', color: 'var(--color-text-secondary)', marginBottom: '4px' }}>
                  Tier Name
                </label>
                <input
                  type="text"
                  required
                  value={tier.name}
                  onChange={(e) => handleTierChange(idx, 'name', e.target.value)}
                  style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid var(--color-border)', fontSize: '13px' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '11px', fontWeight: '600', color: 'var(--color-text-secondary)', marginBottom: '4px' }}>
                  Price (₹ INR)
                </label>
                <input
                  type="number"
                  min={0}
                  required
                  value={tier.price}
                  onChange={(e) => handleTierChange(idx, 'price', e.target.value)}
                  style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid var(--color-border)', fontSize: '13px' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '11px', fontWeight: '600', color: 'var(--color-text-secondary)', marginBottom: '4px' }}>
                  Quantity
                </label>
                <input
                  type="number"
                  min={1}
                  required
                  value={tier.totalQuantity}
                  onChange={(e) => handleTierChange(idx, 'totalQuantity', e.target.value)}
                  style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid var(--color-border)', fontSize: '13px' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '11px', fontWeight: '600', color: 'var(--color-text-secondary)', marginBottom: '4px' }}>
                  Per-User Max
                </label>
                <input
                  type="number"
                  min={1}
                  required
                  value={tier.perUserLimit}
                  onChange={(e) => handleTierChange(idx, 'perUserLimit', e.target.value)}
                  style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid var(--color-border)', fontSize: '13px' }}
                />
              </div>

              <div style={{ paddingTop: '18px' }}>
                <button
                  type="button"
                  onClick={() => handleRemoveTier(idx)}
                  disabled={ticketTiers.length <= 1}
                  style={{ background: 'transparent', border: 'none', cursor: ticketTiers.length <= 1 ? 'not-allowed' : 'pointer', color: '#E03131', padding: '6px' }}
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Action Buttons */}
        <div style={{ display: 'flex', gap: '14px', justifyContent: 'flex-end' }}>
          <SecondaryButton onClick={() => navigate('/admin/meetups')}>
            Cancel
          </SecondaryButton>
          <SecondaryButton type="submit" loading={submitting}>
            Save as Draft
          </SecondaryButton>
          <PrimaryButton type="button" loading={submitting} onClick={(e) => handleSubmit(e, true)}>
            Create & Publish Now
          </PrimaryButton>
        </div>
      </form>
    </div>
  );
};

export default AdminCreateMeetupPage;
