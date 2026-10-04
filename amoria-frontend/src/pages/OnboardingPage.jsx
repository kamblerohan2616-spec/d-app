import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Compass,
  Heart,
  Briefcase,
  GraduationCap,
  MapPin,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  Check,
} from 'lucide-react';
import profileApi from '../api/profileApi';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { PrimaryButton, SecondaryButton } from '../components/ui/Buttons';

export const OnboardingPage = () => {
  const { user, refreshUser } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();

  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);

  // Clean empty initial form state for new members
  const [form, setForm] = useState({
    gender: user?.gender || '',
    relationshipIntention: user?.relationshipIntention || 'MARRIAGE',
    city: user?.city || '',
    country: user?.country || '',
    profession: user?.profession || '',
    education: user?.education || '',
    bio: user?.bio || '',
    interests: user?.interests ? user.interests.split(',') : [],
  });

  const availableInterests = [
    'Architecture & Design',
    'Literature',
    'Specialty Coffee',
    'Hiking & Outdoors',
    'Fine Arts',
    'Classical & Folk Music',
    'Culinary Arts',
    'Mindfulness & Meditation',
    'Travel & Exploration',
    'Philosophy & Ethics',
    'Fitness & Running',
    'Entrepreneurship',
  ];

  const handleInterestToggle = (interest) => {
    setForm((prev) => {
      const exists = prev.interests.includes(interest);
      if (exists) {
        return { ...prev, interests: prev.interests.filter((i) => i !== interest) };
      } else {
        if (prev.interests.length >= 6) {
          toast.warning('You can select up to 6 core interests.');
          return prev;
        }
        return { ...prev, interests: [...prev.interests, interest] };
      }
    });
  };

  const handleNext = () => {
    if (step === 1 && !form.gender) {
      toast.warning('Please select your gender identity.');
      return;
    }
    if (step === 2 && (!form.city.trim() || !form.country.trim())) {
      toast.warning('Please specify your current city and country.');
      return;
    }
    setStep((prev) => prev + 1);
  };

  const handleFinish = async () => {
    setLoading(true);
    try {
      const payload = {
        gender: form.gender,
        relationshipIntention: form.relationshipIntention,
        city: form.city.trim(),
        country: form.country.trim(),
        profession: form.profession.trim(),
        education: form.education.trim(),
        bio: form.bio.trim(),
        interests: form.interests.join(','),
      };

      const res = await profileApi.updateMyProfile(payload);
      if (res.success) {
        await refreshUser();
        setStep(4); // Success step
      } else {
        toast.error(res.message || 'Failed to update profile.');
      }
    } catch {
      toast.error('A network error occurred while saving your profile.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        minHeight: '100vh',
        backgroundColor: 'var(--color-canvas)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        padding: '36px 16px',
      }}
    >
      {/* Brand Header */}
      <div style={{ marginBottom: '32px', textAlign: 'center' }}>
        <h1 style={{ fontFamily: 'var(--font-family-brand)', fontSize: '26px', fontWeight: '800' }}>
          Amoria<span style={{ color: 'var(--color-primary)' }}>.</span>
        </h1>
        <p style={{ fontSize: '13px', color: 'var(--color-text-secondary)', marginTop: '4px' }}>
          Profile Curation • Step {step} of 3
        </p>
      </div>

      {/* Card Container */}
      <div
        style={{
          width: '100%',
          maxWidth: '560px',
          backgroundColor: '#FFFFFF',
          borderRadius: 'var(--radius-xl)',
          border: '1px solid var(--color-border)',
          boxShadow: 'var(--shadow-card)',
          padding: '36px 32px',
        }}
      >
        {/* Step 1: Intention & Gender */}
        {step === 1 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <div>
              <h2 style={{ fontSize: '20px', fontWeight: '700', marginBottom: '6px' }}>
                Your Intentional Direction
              </h2>
              <p style={{ fontSize: '13px', color: 'var(--color-text-secondary)' }}>
                Amoria prioritizes members who are aligned on relationship goals.
              </p>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <label style={{ fontSize: '13px', fontWeight: '600', color: 'var(--color-text-primary)' }}>
                Gender Identity *
              </label>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '10px' }}>
                {['MALE', 'FEMALE', 'NON_BINARY'].map((g) => (
                  <button
                    key={g}
                    type="button"
                    onClick={() => setForm((p) => ({ ...p, gender: g }))}
                    style={{
                      height: '44px',
                      borderRadius: 'var(--radius-md)',
                      border: `1.5px solid ${form.gender === g ? 'var(--color-primary)' : 'var(--color-border)'}`,
                      backgroundColor: form.gender === g ? 'var(--color-primary-soft)' : '#FFFFFF',
                      color: form.gender === g ? 'var(--color-primary)' : 'var(--color-text-primary)',
                      fontWeight: form.gender === g ? '600' : '500',
                      fontSize: '13px',
                      cursor: 'pointer',
                    }}
                  >
                    {g === 'MALE' ? 'Man' : g === 'FEMALE' ? 'Woman' : 'Non-Binary'}
                  </button>
                ))}
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <label style={{ fontSize: '13px', fontWeight: '600', color: 'var(--color-text-primary)' }}>
                Relationship Intention *
              </label>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {[
                  { id: 'MARRIAGE', label: 'Committed Partnership leading to Marriage (1–2 yrs)' },
                  { id: 'LONG_TERM', label: 'Long-term Intentional Relationship' },
                  { id: 'COMPANIONSHIP', label: 'Deep Emotional Companionship' },
                ].map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setForm((p) => ({ ...p, relationshipIntention: item.id }))}
                    style={{
                      padding: '12px 16px',
                      borderRadius: 'var(--radius-md)',
                      border: `1.5px solid ${form.relationshipIntention === item.id ? 'var(--color-primary)' : 'var(--color-border)'}`,
                      backgroundColor: form.relationshipIntention === item.id ? 'var(--color-primary-soft)' : '#FFFFFF',
                      color: form.relationshipIntention === item.id ? 'var(--color-primary)' : 'var(--color-text-primary)',
                      fontWeight: form.relationshipIntention === item.id ? '600' : '500',
                      fontSize: '13px',
                      textAlign: 'left',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                    }}
                  >
                    <span>{item.label}</span>
                    {form.relationshipIntention === item.id && <Check size={16} />}
                  </button>
                ))}
              </div>
            </div>

            <PrimaryButton onClick={handleNext} fullWidth size="md">
              Continue to Location & Bio
            </PrimaryButton>
          </div>
        )}

        {/* Step 2: Location, Profession, Education */}
        {step === 2 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
            <div>
              <h2 style={{ fontSize: '20px', fontWeight: '700', marginBottom: '6px' }}>
                Location & Career
              </h2>
              <p style={{ fontSize: '13px', color: 'var(--color-text-secondary)' }}>
                Help prospective matches understand your background and geography.
              </p>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', width: '100%' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', minWidth: 0 }}>
                <label style={{ fontSize: '12px', fontWeight: '600' }}>City *</label>
                <input
                  type="text"
                  value={form.city}
                  onChange={(e) => setForm({ ...form, city: e.target.value })}
                  placeholder="e.g. San Francisco"
                  style={{
                    width: '100%',
                    height: '44px',
                    padding: '0 12px',
                    fontSize: '14px',
                    border: '1.5px solid var(--color-border)',
                    borderRadius: 'var(--radius-md)',
                    outline: 'none',
                  }}
                />
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', minWidth: 0 }}>
                <label style={{ fontSize: '12px', fontWeight: '600' }}>Country *</label>
                <input
                  type="text"
                  value={form.country}
                  onChange={(e) => setForm({ ...form, country: e.target.value })}
                  placeholder="e.g. United States"
                  style={{
                    width: '100%',
                    height: '44px',
                    padding: '0 12px',
                    fontSize: '14px',
                    border: '1.5px solid var(--color-border)',
                    borderRadius: 'var(--radius-md)',
                    outline: 'none',
                  }}
                />
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
              <label style={{ fontSize: '12px', fontWeight: '600' }}>Profession / Role</label>
              <input
                type="text"
                value={form.profession}
                onChange={(e) => setForm({ ...form, profession: e.target.value })}
                placeholder="e.g. Architectural Designer"
                style={{
                  height: '44px',
                  padding: '0 12px',
                  fontSize: '14px',
                  border: '1.5px solid var(--color-border)',
                  borderRadius: 'var(--radius-md)',
                  outline: 'none',
                }}
              />
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
              <label style={{ fontSize: '12px', fontWeight: '600' }}>Education</label>
              <input
                type="text"
                value={form.education}
                onChange={(e) => setForm({ ...form, education: e.target.value })}
                placeholder="e.g. M.Arch, UC Berkeley"
                style={{
                  height: '44px',
                  padding: '0 12px',
                  fontSize: '14px',
                  border: '1.5px solid var(--color-border)',
                  borderRadius: 'var(--radius-md)',
                  outline: 'none',
                }}
              />
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
              <label style={{ fontSize: '12px', fontWeight: '600' }}>About You / Introduction</label>
              <textarea
                value={form.bio}
                onChange={(e) => setForm({ ...form, bio: e.target.value })}
                placeholder="Share your values, what makes you feel alive, and what you cherish in a partner..."
                rows={3}
                style={{
                  padding: '10px 12px',
                  fontSize: '14px',
                  border: '1.5px solid var(--color-border)',
                  borderRadius: 'var(--radius-md)',
                  outline: 'none',
                  resize: 'vertical',
                  fontFamily: 'inherit',
                }}
              />
            </div>

            <div style={{ display: 'flex', gap: '10px' }}>
              <SecondaryButton onClick={() => setStep(1)} size="md" style={{ width: '120px' }}>
                Back
              </SecondaryButton>
              <PrimaryButton onClick={handleNext} fullWidth size="md">
                Continue to Interests
              </PrimaryButton>
            </div>
          </div>
        )}

        {/* Step 3: Interests */}
        {step === 3 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <div>
              <h2 style={{ fontSize: '20px', fontWeight: '700', marginBottom: '6px' }}>
                Select Your Passions
              </h2>
              <p style={{ fontSize: '13px', color: 'var(--color-text-secondary)' }}>
                Choose 3 to 6 interests that reflect your lifestyle and weekend rhythms.
              </p>
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
              {availableInterests.map((interest) => {
                const selected = form.interests.includes(interest);
                return (
                  <button
                    key={interest}
                    type="button"
                    onClick={() => handleInterestToggle(interest)}
                    style={{
                      padding: '8px 14px',
                      borderRadius: 'var(--radius-full)',
                      border: `1.5px solid ${selected ? 'var(--color-primary)' : 'var(--color-border)'}`,
                      backgroundColor: selected ? 'var(--color-primary-soft)' : '#FFFFFF',
                      color: selected ? 'var(--color-primary)' : 'var(--color-text-primary)',
                      fontSize: '13px',
                      fontWeight: selected ? '600' : '400',
                      cursor: 'pointer',
                      transition: 'all var(--transition-fast)',
                    }}
                  >
                    {selected ? `✓ ${interest}` : interest}
                  </button>
                );
              })}
            </div>

            <div style={{ display: 'flex', gap: '10px', marginTop: '10px' }}>
              <SecondaryButton onClick={() => setStep(2)} size="md" style={{ width: '120px' }}>
                Back
              </SecondaryButton>
              <PrimaryButton
                onClick={handleFinish}
                loading={loading}
                disabled={loading}
                fullWidth
                size="md"
              >
                Complete Profile
              </PrimaryButton>
            </div>
          </div>
        )}

        {/* Step 4: Truthful Completion State */}
        {step === 4 && (
          <div style={{ textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '16px' }}>
            <div
              style={{
                width: '64px',
                height: '64px',
                borderRadius: 'var(--radius-full)',
                backgroundColor: 'var(--color-success-soft)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'var(--color-success)',
              }}
            >
              <Check size={36} />
            </div>

            <h2 style={{ fontSize: '22px', fontWeight: '700' }}>
              Your Profile is Ready
            </h2>

            {/* Truthful copy requirement 8 */}
            <p style={{ fontSize: '14px', color: 'var(--color-text-secondary)', lineHeight: '1.6' }}>
              Your member dossier has been saved. Complete identity verification to unlock your verified badge and elevate your introduction ranking.
            </p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', width: '100%', marginTop: '12px' }}>
              <PrimaryButton onClick={() => navigate('/verification')} fullWidth size="md">
                Verify Identity Now
              </PrimaryButton>
              <SecondaryButton onClick={() => navigate('/discover')} fullWidth size="md">
                Explore Discover First
              </SecondaryButton>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default OnboardingPage;
