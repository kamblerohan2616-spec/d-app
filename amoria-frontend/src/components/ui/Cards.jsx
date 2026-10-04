import React, { useState } from 'react';
import {
  Heart,
  X,
  Sparkles,
  MapPin,
  Briefcase,
  GraduationCap,
  Calendar,
  MessageCircle,
  ChevronLeft,
  ChevronRight,
  ShieldCheck,
  CheckCircle2,
} from 'lucide-react';
import { VerificationBadge, CompatibilityBadge, Badge } from './Badges';
import { PrimaryButton, IconButton } from './Buttons';

export const ProfileCard = ({
  profile = {
    id: 'elena-1',
    name: 'Elena Rostova',
    age: 29,
    location: 'San Francisco, CA (4 km away)',
    profession: 'Architectural Designer at Studio Arch',
    education: 'M.Arch, UC Berkeley',
    height: '5 ft 8 in',
    languages: ['English', 'French'],
    relationshipIntention: 'Committed Partnership leading to Marriage (1–2 yrs)',
    compatibilityScore: 94,
    compatibilityTier: 'Exceptional Resonance',
    photoUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=1000&q=80',
    additionalPhotos: [
      'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=800&q=80'
    ],
    verified: true,
    intro: '“Designing spaces that bring calm to chaotic cities. Looking for a partner who values thoughtful conversations over noisy bars, loves cooking Sunday dinners together, and is ready to build an enduring life.”',
    whyConnect: [
      'Both cherish deep, intentional conversations and emotional transparency.',
      'Shared love for Scandinavian design, weekend mountain trails, and specialty pour-over coffee.',
      'Complementary life rhythms: Early risers who prioritize work-life harmony and family ties.'
    ],
    interests: ['Modern Architecture', 'Trail Running', 'Specialty Coffee', 'Contemporary Art', 'Mindfulness', 'Acoustic Folk']
  },
  onLike,
  onPass,
  onSpecialInterest,
  compact = false,
}) => {
  const [currentPhotoIdx, setCurrentPhotoIdx] = useState(0);
  const allPhotos = [profile.photoUrl, ...(profile.additionalPhotos || [])];

  const handleNextPhoto = (e) => {
    e.stopPropagation();
    setCurrentPhotoIdx((prev) => (prev + 1) % allPhotos.length);
  };

  const handlePrevPhoto = (e) => {
    e.stopPropagation();
    setCurrentPhotoIdx((prev) => (prev - 1 + allPhotos.length) % allPhotos.length);
  };

  return (
    <div
      style={{
        backgroundColor: '#FFFFFF',
        borderRadius: 'var(--radius-xl)',
        border: '1px solid var(--color-border)',
        boxShadow: 'var(--shadow-card)',
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column',
        transition: 'all var(--transition-base)',
        maxWidth: compact ? '420px' : '720px',
        width: '100%',
        margin: '0 auto',
      }}
    >
      {/* Dossier Header Tag */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '12px 20px',
          borderBottom: '1px solid var(--color-border)',
          backgroundColor: '#FCFBF9',
          fontSize: '11px',
          fontFamily: 'var(--font-family-brand)',
          fontWeight: '600',
          color: 'var(--color-text-secondary)',
          letterSpacing: '0.06em',
          textTransform: 'uppercase',
        }}
      >
        <span>Curated Dossier • Daily Recommendation</span>
        {profile.verified && <VerificationBadge size="sm" label="Identity Verified" />}
      </div>

      {/* Main Image Frame with Photo Navigator */}
      <div
        style={{
          position: 'relative',
          width: '100%',
          height: compact ? '320px' : '440px',
          backgroundColor: '#EBE8E1',
          overflow: 'hidden',
        }}
      >
        <img
          src={allPhotos[currentPhotoIdx]}
          alt={profile.name}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            transition: 'opacity 300ms ease',
          }}
        />

        {/* Photo Navigation Overlays */}
        {allPhotos.length > 1 && (
          <>
            <button
              onClick={handlePrevPhoto}
              style={{
                position: 'absolute',
                left: '12px',
                top: '50%',
                transform: 'translateY(-50%)',
                width: '32px',
                height: '32px',
                borderRadius: 'var(--radius-full)',
                backgroundColor: 'rgba(255,255,255,0.85)',
                border: 'none',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                boxShadow: '0 2px 6px rgba(0,0,0,0.15)',
              }}
            >
              <ChevronLeft size={18} color="#1F242C" />
            </button>
            <button
              onClick={handleNextPhoto}
              style={{
                position: 'absolute',
                right: '12px',
                top: '50%',
                transform: 'translateY(-50%)',
                width: '32px',
                height: '32px',
                borderRadius: 'var(--radius-full)',
                backgroundColor: 'rgba(255,255,255,0.85)',
                border: 'none',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                boxShadow: '0 2px 6px rgba(0,0,0,0.15)',
              }}
            >
              <ChevronRight size={18} color="#1F242C" />
            </button>
            {/* Indicators */}
            <div
              style={{
                position: 'absolute',
                bottom: '12px',
                left: '50%',
                transform: 'translateX(-50%)',
                display: 'flex',
                gap: '6px',
              }}
            >
              {allPhotos.map((_, idx) => (
                <div
                  key={idx}
                  style={{
                    width: idx === currentPhotoIdx ? '20px' : '6px',
                    height: '6px',
                    borderRadius: 'var(--radius-full)',
                    backgroundColor: idx === currentPhotoIdx ? '#FFFFFF' : 'rgba(255,255,255,0.5)',
                    transition: 'all 200ms ease',
                  }}
                />
              ))}
            </div>
          </>
        )}

        {/* Compatibility Float Pill on Image */}
        <div style={{ position: 'absolute', top: '16px', right: '16px' }}>
          <CompatibilityBadge score={profile.compatibilityScore} tier={profile.compatibilityTier} />
        </div>
      </div>

      {/* Profile Details Container */}
      <div style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '18px' }}>
        {/* Identity & Career */}
        <div>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: '10px' }}>
            <h2 style={{ fontFamily: 'var(--font-family-brand)', fontSize: '24px', fontWeight: '700' }}>
              {profile.name}, {profile.age}
            </h2>
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '14px', marginTop: '6px', color: 'var(--color-text-secondary)', fontSize: '13px' }}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
              <Briefcase size={14} color="var(--color-text-tertiary)" /> {profile.profession}
            </span>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
              <MapPin size={14} color="var(--color-text-tertiary)" /> {profile.location}
            </span>
          </div>
        </div>

        {/* Relationship Intention Pill */}
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            padding: '8px 14px',
            backgroundColor: 'var(--color-primary-soft)',
            borderRadius: 'var(--radius-md)',
            border: '1px solid rgba(184, 50, 79, 0.15)',
            fontSize: '13px',
            color: 'var(--color-primary)',
            fontWeight: '600',
            fontFamily: 'var(--font-family-brand)',
          }}
        >
          <Heart size={14} fill="var(--color-primary)" />
          <span>Seeking: {profile.relationshipIntention}</span>
        </div>

        {/* "Why You May Connect" Section */}
        {profile.whyConnect && (
          <div
            style={{
              padding: '16px',
              backgroundColor: 'var(--color-success-soft)',
              borderRadius: 'var(--radius-lg)',
              border: '1px solid var(--color-success-border)',
              display: 'flex',
              flexDirection: 'column',
              gap: '10px',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--color-success)', fontWeight: '600', fontSize: '13px', fontFamily: 'var(--font-family-brand)' }}>
              <Sparkles size={15} />
              <span>Why You May Connect:</span>
            </div>
            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '6px' }}>
              {profile.whyConnect.map((reason, idx) => (
                <li key={idx} style={{ display: 'flex', alignItems: 'flex-start', gap: '8px', fontSize: '13px', color: 'var(--color-text-primary)', lineHeight: '1.45' }}>
                  <CheckCircle2 size={15} color="var(--color-success)" style={{ flexShrink: 0, marginTop: '2px' }} />
                  <span>{reason}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Introduction Quote */}
        {profile.intro && (
          <div
            style={{
              fontStyle: 'italic',
              fontSize: '14px',
              lineHeight: '1.6',
              color: 'var(--color-text-secondary)',
              padding: '12px 16px',
              backgroundColor: 'var(--color-surface-subtle)',
              borderRadius: 'var(--radius-md)',
              borderLeft: '3px solid var(--color-primary)',
            }}
          >
            {profile.intro}
          </div>
        )}

        {/* Interests Badges */}
        {profile.interests && (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
            {profile.interests.map((interest, idx) => (
              <Badge key={idx} variant="neutral">
                {interest}
              </Badge>
            ))}
          </div>
        )}

        {/* Editorial Action Suite */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '18px',
            paddingTop: '16px',
            borderTop: '1px solid var(--color-border)',
          }}
        >
          {/* Pass with Respect */}
          <IconButton
            icon={X}
            onClick={onPass}
            label="Pass with Respect"
            size={48}
            variant="secondary"
          />

          {/* Special Interest Note */}
          <IconButton
            icon={Sparkles}
            onClick={onSpecialInterest}
            label="Express Special Interest"
            size={48}
            variant="gold"
          />

          {/* Connect & Like */}
          <PrimaryButton
            onClick={onLike}
            icon={Heart}
            size="md"
            style={{ minWidth: '180px' }}
          >
            Connect with {profile.name.split(' ')[0]}
          </PrimaryButton>
        </div>
      </div>
    </div>
  );
};

export const MatchCard = ({
  match = {
    name: 'Elena Rostova',
    age: 29,
    profession: 'Architectural Designer',
    photoUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80',
    compatibilityScore: 94,
    matchedAt: '2 hours ago',
  },
  onMessage,
}) => (
  <div
    style={{
      backgroundColor: '#FFFFFF',
      borderRadius: 'var(--radius-lg)',
      border: '1px solid var(--color-border)',
      boxShadow: 'var(--shadow-card)',
      padding: '16px',
      display: 'flex',
      alignItems: 'center',
      gap: '16px',
      transition: 'all var(--transition-base)',
    }}
    onMouseEnter={(e) => {
      e.currentTarget.style.boxShadow = 'var(--shadow-card-hover)';
      e.currentTarget.style.borderColor = 'var(--color-border-hover)';
    }}
    onMouseLeave={(e) => {
      e.currentTarget.style.boxShadow = 'var(--shadow-card)';
      e.currentTarget.style.borderColor = 'var(--color-border)';
    }}
  >
    <div style={{ position: 'relative' }}>
      <img
        src={match.photoUrl}
        alt={match.name}
        style={{
          width: '64px',
          height: '64px',
          borderRadius: 'var(--radius-full)',
          objectFit: 'cover',
          border: '2px solid var(--color-accent-gold)',
        }}
      />
      <div
        style={{
          position: 'absolute',
          bottom: '0',
          right: '0',
          width: '14px',
          height: '14px',
          borderRadius: 'var(--radius-full)',
          backgroundColor: 'var(--color-success)',
          border: '2px solid #FFFFFF',
        }}
      />
    </div>

    <div style={{ flex: 1, minWidth: 0 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
        <h4 style={{ fontFamily: 'var(--font-family-brand)', fontSize: '15px', fontWeight: '600' }}>
          {match.name}, {match.age}
        </h4>
        <VerificationBadge size="sm" showText={false} />
      </div>
      <p style={{ fontSize: '12px', color: 'var(--color-text-secondary)', marginTop: '2px' }}>
        {match.profession}
      </p>
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '6px' }}>
        <CompatibilityBadge score={match.compatibilityScore} size="sm" />
        <span style={{ fontSize: '11px', color: 'var(--color-text-tertiary)' }}>Matched {match.matchedAt}</span>
      </div>
    </div>

    <IconButton
      icon={MessageCircle}
      onClick={onMessage}
      variant="primary"
      size={40}
      label="Start Conversation"
    />
  </div>
);

export const PhotoGallery = ({
  photos = [],
  onPhotoClick,
}) => (
  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '10px', width: '100%' }}>
    {photos.map((url, idx) => (
      <div
        key={idx}
        onClick={() => onPhotoClick && onPhotoClick(idx)}
        style={{
          aspectRatio: '1/1',
          borderRadius: 'var(--radius-md)',
          overflow: 'hidden',
          cursor: 'pointer',
          border: '1px solid var(--color-border)',
          transition: 'all var(--transition-fast)',
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.transform = 'scale(1.02)';
          e.currentTarget.style.boxShadow = 'var(--shadow-subtle)';
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.transform = 'scale(1)';
          e.currentTarget.style.boxShadow = 'none';
        }}
      >
        <img
          src={url}
          alt={`Gallery photo ${idx + 1}`}
          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
        />
      </div>
    ))}
  </div>
);
