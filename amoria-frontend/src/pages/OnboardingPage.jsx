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
  Crown,
} from 'lucide-react';
import profileApi from '../api/profileApi';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { PrimaryButton, SecondaryButton } from '../components/ui/Buttons';
import { ProgressBar } from '../components/ui/Feedback';
import { CONNECTION_CATEGORIES } from '../utils/connectionCategories';

export const OnboardingPage = () => {
  const { user, refreshUser } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();

  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);

  // Clean empty initial form state for new members
  const [form, setForm] = useState({
    gender: user?.gender || '',
    relationshipIntention: user?.relationshipIntention || 'FRIENDSHIP_SOCIAL',
    city: user?.city || '',
    country: user?.country || '',
    profession: user?.profession || '',
    education: user?.education || '',
    bio: user?.bio || '',
    interests: user?.interests ? (Array.isArray(user.interests) ? user.interests : user.interests.split(',')) : [],
  });

  const availableInterests = [
    'Architecture & Design',
    'Literature & Philosophy',
    'Specialty Coffee',
    'Hiking & Alpine Outdoors',
    'Fine Arts & Museums',
    'Classical, Acoustic & Jazz',
    'Culinary Arts & Cooking',
    'Mindfulness & Meditation',
    'Travel & Global Exploration',
    'Fitness, Running & Yoga',
    'Entrepreneurship & Innovation',
    'Social Impact & Volunteering',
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
        interests: Array.isArray(form.interests) ? form.interests.join(',') : form.interests,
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
      <div style={{ marginBottom: '28px', textAlign: 'center' }}>
        <h1 style={{ fontFamily: 'var(--font-family-brand)', fontSize: '28px', fontWeight: '800' }}>
          Let's Meet<span style={{ color: 'var(--color-primary)' }}>.</span>
        </h1>
        <p style={{ fontSize: '13px', color: 'var(--color-text-secondary)', marginTop: '4px' }}>
          Profile Curation • {step <= 3 ? `Step ${step} of 3` : "Welcome to Let's Meet"}
        </p>
      </div>

      {/* Progress Bar */}
      {step <= 3 && (
        <div style={{ width: '100%', maxWidth: '560px', marginBottom: '20px' }}>
          <ProgressBar
            value={step}
            max={3}
            showPercentage={false}
            color="var(--color-primary)"
          />
        </div>
      )}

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
          <div style={{ display: 'flex', flexDirection: 'column', gap: '22px' }}>
            <div>
              <h2 style={{ fontSize: '20px', fontWeight: '700', marginBottom: '6px' }}>
                Your Intentional Direction
              </h2>
              <p style={{ fontSize: '13px', color: 'var(--color-text-secondary)' }}>
                Let's Meet prioritizes members who are aligned on relationship goals and emotional readiness.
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
                      height: '46px',
                      borderRadius: 'var(--radius-md)',
                      border: `1.5px solid ${form.gender === g ? 'var(--color-primary)' : 'var(--color-border)'}`,
                      backgroundColor: form.gender === g ? 'var(--color-primary-soft)' : '#FFFFFF',
                      color: form.gender === g ? 'var(--color-primary)' : 'var(--color-text-primary)',
                      fontWeight: form.gender === g ? '600' : '500',
                      fontSize: '13.5px',
                      cursor: 'pointer',
                      transition: 'all var(--transition-fast)',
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
                {CONNECTION_CATEGORIES.map((item) => (
                  <button
                    key={item.value}
                    type="button"
                    onClick={() => setForm((p) => ({ ...p, relationshipIntention: item.value }))}
                    style={{
                      padding: '12px 14px',
                      borderRadius: 'var(--radius-lg)',
                      border: `1.5px solid ${form.relationshipIntention === item.value ? 'var(--color-primary)' : 'var(--color-border)'}`,
                      backgroundColor: form.relationshipIntention === item.value ? 'var(--color-primary-soft)' : '#FFFFFF',
                      color: form.relationshipIntention === item.value ? 'var(--color-primary)' : 'var(--color-text-primary)',
                      fontSize: '13px',
                      textAlign: 'left',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: '12px',
                      transition: 'all var(--transition-fast)',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <span style={{ fontSize: '18px' }}>{item.icon}</span>
                      <div>
                        <strong style={{ display: 'block', fontSize: '13px', marginBottom: '2px' }}>{item.label}</strong>
                        <span style={{ fontSize: '11px', color: 'var(--color-text-secondary)' }}>{item.description}</span>
                      </div>
                    </div>
                    {form.relationshipIntention === item.value && <Check size={18} strokeWidth={2.5} />}
                  </button>
                ))}
              </div>
            </div>

            <PrimaryButton onClick={handleNext} fullWidth size="md">
              Continue to Location & Career
            </PrimaryButton>
          </div>
        )}

        {/* Step 2: Location & Education/Career */}
        {step === 2 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <div>
              <h2 style={{ fontSize: '20px', fontWeight: '700', marginBottom: '6px' }}>
                Your Roots & Calling
              </h2>
              <p style={{ fontSize: '13px', color: 'var(--color-text-secondary)' }}>
                Help aligned members discover where you reside and what drives your everyday passions.
              </p>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '14px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', marginBottom: '6px' }}>
                  City *
                </label>
                <input
                  type="text"
                  value={form.city}
                  onChange={(e) => setForm((p) => ({ ...p, city: e.target.value }))}
                  placeholder="e.g. Mumbai, New York"
                  style={{
                    width: '100%',
                    height: '46px',
                    padding: '0 14px',
                    borderRadius: 'var(--radius-lg)',
                    border: '1.5px solid var(--color-border)',
                    fontSize: '14px',
                    outline: 'none',
                  }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', marginBottom: '6px' }}>
                  Country *
                </label>
                <input
                  type="text"
                  value={form.country}
                  onChange={(e) => setForm((p) => ({ ...p, country: e.target.value }))}
                  placeholder="e.g. India, United States"
                  style={{
                    width: '100%',
                    height: '46px',
                    padding: '0 14px',
                    borderRadius: 'var(--radius-lg)',
                    border: '1.5px solid var(--color-border)',
                    fontSize: '14px',
                    outline: 'none',
                  }}
                />
              </div>
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', marginBottom: '6px' }}>
                Profession / Calling
              </label>
              <input
                type="text"
                value={form.profession}
                onChange={(e) => setForm((p) => ({ ...p, profession: e.target.value }))}
                placeholder="e.g. Architect, Software Engineer, Physician"
                style={{
                  width: '100%',
                  height: '46px',
                  padding: '0 14px',
                  borderRadius: 'var(--radius-lg)',
                  border: '1.5px solid var(--color-border)',
                  fontSize: '14px',
                  outline: 'none',
                }}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', marginBottom: '6px' }}>
                Education
              </label>
              <input
                type="text"
                value={form.education}
                onChange={(e) => setForm((p) => ({ ...p, education: e.target.value }))}
                placeholder="e.g. Master of Architecture, MBA"
                style={{
                  width: '100%',
                  height: '46px',
                  padding: '0 14px',
                  borderRadius: 'var(--radius-lg)',
                  border: '1.5px solid var(--color-border)',
                  fontSize: '14px',
                  outline: 'none',
                }}
              />
            </div>

            <div style={{ display: 'flex', gap: '10px', marginTop: '10px' }}>
              <SecondaryButton onClick={() => setStep(1)} size="md">
                Back
              </SecondaryButton>
              <PrimaryButton onClick={handleNext} fullWidth size="md">
                Continue to Passions & Story
              </PrimaryButton>
            </div>
          </div>
        )}

        {/* Step 3: Bio & Passions */}
        {step === 3 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <div>
              <h2 style={{ fontSize: '20px', fontWeight: '700', marginBottom: '6px' }}>
                Your Passions & Story
              </h2>
              <p style={{ fontSize: '13px', color: 'var(--color-text-secondary)' }}>
                Share a thoughtful introduction and choose up to 6 core interests that define your leisure time.
              </p>
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', marginBottom: '6px' }}>
                Thoughtful Introduction / Personal Bio
              </label>
              <textarea
                value={form.bio}
                onChange={(e) => setForm((p) => ({ ...p, bio: e.target.value }))}
                placeholder="Share a glimpse into who you are, your profession or passions, and what connections or opportunities you are looking for..."
                rows={4}
                style={{
                  width: '100%',
                  padding: '12px 14px',
                  borderRadius: 'var(--radius-lg)',
                  border: '1.5px solid var(--color-border)',
                  fontSize: '14px',
                  outline: 'none',
                  lineHeight: '1.5',
                  resize: 'vertical',
                }}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', marginBottom: '8px' }}>
                Select Core Passions ({form.interests.length}/6):
              </label>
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
                        color: selected ? 'var(--color-primary)' : 'var(--color-text-secondary)',
                        fontSize: '12.5px',
                        fontWeight: selected ? '600' : '500',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '6px',
                        transition: 'all var(--transition-fast)',
                      }}
                    >
                      <span>{interest}</span>
                      {selected && <Check size={14} strokeWidth={2.5} />}
                    </button>
                  );
                })}
              </div>
            </div>

            <div style={{ display: 'flex', gap: '10px', marginTop: '10px' }}>
              <SecondaryButton onClick={() => setStep(2)} size="md">
                Back
              </SecondaryButton>
              <PrimaryButton onClick={handleFinish} loading={loading} disabled={loading} fullWidth size="md">
                Complete Onboarding
              </PrimaryButton>
            </div>
          </div>
        )}

        {/* Step 4: Celebration & Welcome */}
        {step === 4 && (() => {
          const isFemale = (form.gender || user?.gender)?.toUpperCase() === 'FEMALE';
          return (
            <div style={{ textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '18px', padding: '16px 0', width: '100%' }}>
              <div
                style={{
                  width: '72px',
                  height: '72px',
                  borderRadius: 'var(--radius-full)',
                  backgroundColor: 'var(--color-accent-gold-soft)',
                  color: 'var(--color-accent-gold-text)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  boxShadow: '0 4px 16px rgba(197, 160, 89, 0.2)',
                }}
              >
                <ShieldCheck size={40} />
              </div>

              <h2 style={{ fontSize: '24px', fontWeight: '800', color: 'var(--color-text-primary)', margin: 0 }}>
                Welcome to Let's Meet
              </h2>

              <p style={{ fontSize: '14px', color: 'var(--color-text-secondary)', lineHeight: '1.6', maxWidth: '420px', margin: 0 }}>
                Your intentional profile is ready! Begin discovering genuine partners committed to intentional relationships.
              </p>

              {/* Onboarding Subscription Privilege Offer Card */}
              <div
                style={{
                  width: '100%',
                  maxWidth: '440px',
                  borderRadius: 'var(--radius-xl)',
                  background: isFemale
                    ? 'linear-gradient(135deg, rgba(236, 72, 153, 0.08) 0%, rgba(244, 63, 94, 0.12) 100%)'
                    : 'linear-gradient(135deg, rgba(184, 50, 79, 0.06) 0%, rgba(197, 160, 89, 0.12) 100%)',
                  border: isFemale ? '1.5px solid #FBCFE8' : '1.5px solid var(--color-gold-soft)',
                  padding: '20px',
                  textAlign: 'left',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '12px',
                  boxShadow: '0 8px 24px rgba(0, 0, 0, 0.04)'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <Crown size={20} style={{ color: isFemale ? '#BE185D' : 'var(--color-gold-text)' }} />
                    <span style={{ fontSize: '13px', fontWeight: '700', color: isFemale ? '#9D174D' : 'var(--color-text-primary)' }}>
                      {isFemale ? "Special Women's Onboarding Privilege" : "Elevate Your Membership"}
                    </span>
                  </div>
                  <span
                    style={{
                      fontSize: '11px',
                      fontWeight: '700',
                      padding: '2px 8px',
                      borderRadius: 'var(--radius-full)',
                      backgroundColor: isFemale ? '#FCE7F3' : 'rgba(197, 160, 89, 0.2)',
                      color: isFemale ? '#9D174D' : 'var(--color-gold-text)'
                    }}
                  >
                    {isFemale ? '₹99 / mo' : '₹499 / mo'}
                  </span>
                </div>

                <p style={{ fontSize: '12.5px', color: 'var(--color-text-secondary)', margin: 0, lineHeight: 1.5 }}>
                  {isFemale
                    ? 'Unlock Let\'s Meet Premium for only ₹99 (Standard ₹499). Enjoy unlimited chat, voice & video calls, curated introductions, Photo Shield private gallery unblur, and direct Special Interest letters.'
                    : 'Upgrade to Let\'s Meet Premium for ₹499. Experience unlimited chat, voice & video calls, daily curated dossiers, priority compatibility alignment, and VIP concierge assistance.'}
                </p>

                <PrimaryButton
                  onClick={() => navigate('/membership')}
                  fullWidth
                  size="md"
                  icon={Crown}
                  style={{
                    background: isFemale ? 'linear-gradient(135deg, #E11D48, #DB2777)' : 'var(--gradient-romantic)',
                    boxShadow: isFemale ? '0 4px 14px rgba(219, 39, 119, 0.3)' : 'var(--shadow-romantic)'
                  }}
                >
                  {isFemale ? 'Unlock Premium for ₹99' : 'Unlock Premium for ₹499'}
                </PrimaryButton>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', width: '100%', maxWidth: '360px', marginTop: '6px' }}>
                <SecondaryButton onClick={() => navigate('/discover')} fullWidth size="md" icon={Compass}>
                  Continue with Free Tier
                </SecondaryButton>
                <button
                  type="button"
                  onClick={() => navigate('/questionnaire')}
                  style={{
                    background: 'none',
                    border: 'none',
                    color: 'var(--color-primary)',
                    fontSize: '12.5px',
                    fontWeight: '600',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '6px',
                    padding: '6px'
                  }}
                >
                  <Sparkles size={14} />
                  <span>Or Complete 5-Pillar Compatibility First</span>
                </button>
              </div>
            </div>
          );
        })()}
      </div>
    </div>
  );
};

export default OnboardingPage;
