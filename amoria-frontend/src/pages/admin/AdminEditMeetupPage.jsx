import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, NavLink } from 'react-router-dom';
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

export const AdminEditMeetupPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast();

  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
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
  const [city, setCity] = useState('');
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

  // Ticket Tiers
  const [ticketTiers, setTicketTiers] = useState([]);

  useEffect(() => {
    const fetchCatsAndData = async () => {
      setLoading(true);
      try {
        const catRes = await meetupApi.getCategories();
        if (catRes.data?.data) {
          setCategories(catRes.data.data);
        }

        const res = await meetupApi.getAdminMeetupDetail(id);
        if (res.data?.data) {
          const m = res.data.data;
          setTitle(m.title || '');
          setCategoryCode(m.categoryCode || 'EXPLORE');
          setSubcategory(m.subcategory || '');
          setShortSummary(m.shortSummary || '');
          setDescription(m.description || '');
          setCoverImageUrl(m.coverImageUrl || '');
          setAgenda(m.agenda || '');
          setRules(m.rules || '');
          setCity(m.city || '');
          setVenueName(m.venueName || '');
          setVenueAddress(m.venueAddress || '');
          setMapLink(m.mapLink || '');
          setMeetingInstructions(m.meetingInstructions || '');

          const toLocalISO = (isoStr) => {
            if (!isoStr) return '';
            const d = new Date(isoStr);
            const offset = d.getTimezoneOffset() * 60000;
            return new Date(d.getTime() - offset).toISOString().slice(0, 16);
          };

          setStartDateTime(toLocalISO(m.startDateTime));
          setEndDateTime(toLocalISO(m.endDateTime));
          setRegistrationDeadline(toLocalISO(m.registrationDeadline));
          setTotalCapacity(m.totalCapacity || 25);
          setMinAge(m.minAge || '');
          setMaxAge(m.maxAge || '');
          setAccessibilityInfo(m.accessibilityInfo || '');
          setContactInfo(m.contactInfo || '');
          setCancellationPolicy(m.cancellationPolicy || '');
          setTicketTiers(m.ticketTypes || []);
        }
      } catch (err) {
        console.error('Failed to load meetup', err);
        toast.error('Could not load meetup details');
      } finally {
        setLoading(false);
      }
    };

    fetchCatsAndData();
  }, [id]);

  const handleUpdate = async (e) => {
    e.preventDefault();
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

      await meetupApi.updateMeetup(id, payload);
      toast.success('Meetup details updated successfully!');
      navigate('/admin/meetups');
    } catch (err) {
      console.error('Update failed', err);
      toast.error(err.response?.data?.message || 'Failed to update meetup');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '80px 20px' }}>
        <div className="spinner-romantic" style={{ margin: '0 auto 16px' }} />
        <p style={{ color: 'var(--color-text-secondary)' }}>Loading meetup configuration...</p>
      </div>
    );
  }

  return (
    <div style={{ padding: '24px 28px', maxWidth: '1000px', margin: '0 auto' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '24px' }}>
        <NavLink to="/admin/meetups" style={{ display: 'flex', alignItems: 'center', color: 'var(--color-text-secondary)', textDecoration: 'none' }}>
          <ArrowLeft size={18} />
        </NavLink>
        <div>
          <h1 style={{ fontSize: '24px', fontWeight: '800', margin: 0, color: 'var(--color-text-primary)' }}>
            Edit Meetup: {title}
          </h1>
          <p style={{ fontSize: '13px', color: 'var(--color-text-secondary)', margin: '4px 0 0' }}>
            Modify event dossier, venue details, and capacity parameters.
          </p>
        </div>
      </div>

      <form onSubmit={handleUpdate}>
        {/* Core Details */}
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
              style={{ width: '100%', padding: '10px 14px', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)', fontSize: '14px', outline: 'none' }}
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', marginBottom: '6px' }}>
                Primary Category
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
                Subcategory
              </label>
              <input
                type="text"
                value={subcategory}
                onChange={(e) => setSubcategory(e.target.value)}
                style={{ width: '100%', padding: '10px 14px', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)', fontSize: '13px', outline: 'none' }}
              />
            </div>
          </div>

          <div style={{ marginBottom: '16px' }}>
            <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', marginBottom: '6px' }}>
              Short Summary *
            </label>
            <input
              type="text"
              required
              maxLength={500}
              value={shortSummary}
              onChange={(e) => setShortSummary(e.target.value)}
              style={{ width: '100%', padding: '10px 14px', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)', fontSize: '13px', outline: 'none' }}
            />
          </div>

          <div style={{ marginBottom: '16px' }}>
            <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', marginBottom: '6px' }}>
              Full Description *
            </label>
            <textarea
              required
              rows={5}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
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
              style={{ width: '100%', padding: '10px 14px', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)', fontSize: '13px', outline: 'none' }}
            />
          </div>
        </div>

        {/* Venue & Scheduling */}
        <div style={{ background: '#FFFFFF', padding: '24px', borderRadius: 'var(--radius-xl)', border: '1px solid var(--color-border)', marginBottom: '24px' }}>
          <h2 style={{ fontSize: '16px', fontWeight: '700', marginBottom: '18px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <MapPin size={18} color="var(--color-primary)" /> Venue & Schedule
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
                style={{ width: '100%', padding: '10px 14px', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)', fontSize: '13px', outline: 'none' }}
              />
            </div>
          </div>
        </div>

        {/* Buttons */}
        <div style={{ display: 'flex', gap: '14px', justifyContent: 'flex-end' }}>
          <SecondaryButton onClick={() => navigate('/admin/meetups')}>
            Cancel
          </SecondaryButton>
          <PrimaryButton type="submit" loading={submitting}>
            Save Changes
          </PrimaryButton>
        </div>
      </form>
    </div>
  );
};

export default AdminEditMeetupPage;
