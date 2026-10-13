import React, { useState } from 'react';
import {
  Heart,
  X,
  Sparkles,
  MapPin,
  Briefcase,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  Bookmark,
  MessageCircle,
} from 'lucide-react';
import { PrimaryButton, IconButton } from './Buttons';
import { VerificationBadge, CompatibilityBadge, Badge } from './Badges';
import { getIntentionLabel, getIntentionIcon } from '../../utils/connectionCategories';

export const Card = ({
  children,
  className = '',
  style = {},
  onClick,
  hoverable = false,
}) => (
  <div
    onClick={onClick}
    style={{
      backgroundColor: 'var(--color-surface)',
      borderRadius: 'var(--radius-xl)',
      border: '1px solid var(--color-border)',
      boxShadow: 'var(--shadow-card)',
      padding: '24px',
      transition: 'all var(--transition-base)',
      cursor: onClick ? 'pointer' : 'default',
      ...style,
    }}
    onMouseEnter={(e) => {
      if (hoverable) {
        e.currentTarget.style.transform = 'translateY(-2px)';
        e.currentTarget.style.boxShadow = 'var(--shadow-card-hover)';
        e.currentTarget.style.borderColor = 'var(--color-border-hover)';
      }
    }}
    onMouseLeave={(e) => {
      if (hoverable) {
        e.currentTarget.style.transform = 'translateY(0)';
        e.currentTarget.style.boxShadow = 'var(--shadow-card)';
        e.currentTarget.style.borderColor = 'var(--color-border)';
      }
    }}
    className={className}
  >
    {children}
  </div>
);

export const ProfileCard = ({
  profile = {},
  onLike,
  onPass,
  onSpecialInterest,
  onFavorite,
  isFavorite = false,
  actionLoading = false,
  className = '',
}) => {
  const [photoIdx, setPhotoIdx] = useState(0);

  // Normalize photo array
  const photos = profile.photos && profile.photos.length > 0
    ? profile.photos.map((p) => (typeof p === 'string' ? p : p.photoUrl))
    : profile.primaryPhotoUrl
    ? [profile.primaryPhotoUrl]
    : ['https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=800'];

  const currentPhoto = photos[photoIdx] || photos[0];

  const handlePrevPhoto = (e) => {
    e.stopPropagation();
    setPhotoIdx((prev) => (prev > 0 ? prev - 1 : photos.length - 1));
  };

  const handleNextPhoto = (e) => {
    e.stopPropagation();
    setPhotoIdx((prev) => (prev < photos.length - 1 ? prev + 1 : 0));
  };

  const candidateName = profile.name || (profile.firstName ? (profile.firstName + ' ' + (profile.lastName || '')).trim() : 'Member');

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
        width: '100%',
        maxWidth: '540px',
        margin: '0 auto',
        transition: 'box-shadow var(--transition-base)',
      }}
      className={className}
    >
      {/* Photo Area with Segmented Progress Bar */}
      <div
        style={{
          position: 'relative',
          width: '100%',
          aspectRatio: '4/5',
          maxHeight: '480px',
          backgroundColor: '#EDEAE3',
          overflow: 'hidden',
          userSelect: 'none',
        }}
      >
        <img
          src={currentPhoto}
          alt={candidateName}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            display: 'block',
            transition: 'transform 0.4s ease',
          }}
        />

        {/* Photo segmented progress bars */}
        {photos.length > 1 && (
          <div
            style={{
              position: 'absolute',
              top: '12px',
              left: '12px',
              right: '12px',
              display: 'flex',
              gap: '4px',
              zIndex: 2,
            }}
          >
            {photos.map((_, idx) => (
              <div
                key={idx}
                style={{
                  flex: 1,
                  height: '3px',
                  borderRadius: 'var(--radius-full)',
                  backgroundColor: idx === photoIdx ? '#FFFFFF' : 'rgba(255, 255, 255, 0.45)',
                  boxShadow: '0 1px 3px rgba(0, 0, 0, 0.4)',
                  transition: 'background-color 0.2s ease',
                }}
              />
            ))}
          </div>
        )}

        {/* Left / Right Photo Tap Zones */}
        {photos.length > 1 && (
          <>
            <div
              onClick={handlePrevPhoto}
              style={{
                position: 'absolute',
                top: 0,
                bottom: 0,
                left: 0,
                width: '35%',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                paddingLeft: '12px',
                zIndex: 3,
              }}
            >
              <div
                style={{
                  width: '32px',
                  height: '32px',
                  borderRadius: 'var(--radius-full)',
                  backgroundColor: 'rgba(0, 0, 0, 0.35)',
                  backdropFilter: 'blur(4px)',
                  color: '#FFFFFF',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  opacity: 0.8,
                }}
              >
                <ChevronLeft size={20} />
              </div>
            </div>

            <div
              onClick={handleNextPhoto}
              style={{
                position: 'absolute',
                top: 0,
                bottom: 0,
                right: 0,
                width: '35%',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'flex-end',
                paddingRight: '12px',
                zIndex: 3,
              }}
            >
              <div
                style={{
                  width: '32px',
                  height: '32px',
                  borderRadius: 'var(--radius-full)',
                  backgroundColor: 'rgba(0, 0, 0, 0.35)',
                  backdropFilter: 'blur(4px)',
                  color: '#FFFFFF',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  opacity: 0.8,
                }}
              >
                <ChevronRight size={20} />
              </div>
            </div>
          </>
        )}

        {/* Top Floating Badges */}
        <div
          style={{
            position: 'absolute',
            bottom: '16px',
            left: '16px',
            right: '16px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            zIndex: 2,
            pointerEvents: 'none',
          }}
        >
          <CompatibilityBadge
            score={profile.compatibilityScore}
            tier={profile.compatibilityLabel}
            size="md"
          />

          <div style={{ pointerEvents: 'auto' }}>
            <VerificationBadge status={profile?.verificationStatus || (profile?.isVerified ? 'APPROVED' : 'NOT_SUBMITTED')} size="md" showText={false} />
          </div>
        </div>
      </div>

      {/* Profile Details Content */}
      <div style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '18px' }}>
        {/* Name, Age, Verification */}
        <div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
            <h2 style={{ fontFamily: 'var(--font-family-brand)', fontSize: '24px', fontWeight: '700', color: 'var(--color-text-primary)' }}>
              {candidateName}{profile.age ? ', ' + profile.age : ''}
            </h2>
            <VerificationBadge status={profile?.verificationStatus || (profile?.isVerified ? 'APPROVED' : 'NOT_SUBMITTED')} size="sm" showText={true} />
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '14px', marginTop: '6px', color: 'var(--color-text-secondary)', fontSize: '13px' }}>
            {(profile.profession || profile.occupation) && (
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
                <Briefcase size={14} color="var(--color-text-tertiary)" />
                <span>{profile.profession || profile.occupation}</span>
              </span>
            )}
            {(profile.location || profile.city) && (
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
                <MapPin size={14} color="var(--color-text-tertiary)" />
                <span>{profile.location || profile.city}</span>
              </span>
            )}
          </div>
        </div>

        {/* Relationship Intention Pill */}
        {profile.relationshipIntention && (
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              padding: '8px 14px',
              backgroundColor: 'var(--color-primary-soft)',
              borderRadius: 'var(--radius-md)',
              border: '1px solid rgba(184, 50, 79, 0.16)',
              fontSize: '13px',
              color: 'var(--color-primary)',
              fontWeight: '600',
              fontFamily: 'var(--font-family-brand)',
              alignSelf: 'flex-start',
            }}
          >
            <span>{getIntentionIcon(profile.relationshipIntention)}</span>
            <span>{getIntentionLabel(profile.relationshipIntention)}</span>
          </div>
        )}

        {/* "Why You May Connect" Section */}
        {profile.whyConnect && profile.whyConnect.length > 0 && (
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
              <span>Why You May Connect</span>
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

        {/* Personal Intro / Quote */}
        {(profile.intro || profile.bio) && (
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
            "{profile.intro || profile.bio}"
          </div>
        )}

        {/* Interests Badges */}
        {profile.interests && (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
            {(Array.isArray(profile.interests) ? profile.interests : profile.interests.split(',')).map((interest, idx) => (
              <Badge key={idx} variant="neutral" size="sm">
                {typeof interest === 'string' ? interest.trim() : interest}
              </Badge>
            ))}
          </div>
        )}

        {/* Action Suite - Thumb Friendly */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '14px',
            paddingTop: '16px',
            borderTop: '1px solid var(--color-border)',
          }}
        >
          {/* Pass with Respect */}
          <IconButton
            icon={X}
            onClick={onPass}
            disabled={actionLoading}
            label="Pass with Respect"
            size={46}
            variant="secondary"
          />

          {/* Special Interest Note */}
          <IconButton
            icon={Sparkles}
            onClick={onSpecialInterest}
            disabled={actionLoading}
            label="Express Special Interest"
            size={46}
            variant="gold"
          />

          {/* Connect & Like */}
          <PrimaryButton
            onClick={onLike}
            disabled={actionLoading}
            loading={actionLoading}
            icon={Heart}
            size="md"
            style={{ flex: 1, maxWidth: '240px' }}
          >
            Connect
          </PrimaryButton>

          {/* Favorite */}
          {onFavorite && (
            <IconButton
              icon={Bookmark}
              onClick={onFavorite}
              disabled={actionLoading}
              label={isFavorite ? 'Remove Favorite' : 'Save to Favorites'}
              size={46}
              variant={isFavorite ? 'gold' : 'secondary'}
            />
          )}
        </div>
      </div>
    </div>
  );
};

export const MatchCard = ({
  match = {},
  onMessage,
  className = '',
}) => {
  const partner = match.matchedUser || match.otherUser || match;
  const photoUrl = partner.primaryPhotoUrl || partner.photoUrl || (partner.photos && partner.photos[0]?.photoUrl);
  const displayName = partner.firstName ? (partner.firstName + ' ' + (partner.lastName || '')).trim() : partner.name || 'Member';

  return (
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
        e.currentTarget.style.transform = 'translateY(-1px)';
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.boxShadow = 'var(--shadow-card)';
        e.currentTarget.style.borderColor = 'var(--color-border)';
        e.currentTarget.style.transform = 'translateY(0)';
      }}
      className={className}
    >
      <div style={{ position: 'relative' }}>
        <img
          src={photoUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=200'}
          alt={displayName}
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
          <h4 style={{ fontFamily: 'var(--font-family-brand)', fontSize: '15px', fontWeight: '600', color: 'var(--color-text-primary)' }}>
            {displayName}{partner.age ? ', ' + partner.age : ''}
          </h4>
          <VerificationBadge status={partner?.verificationStatus || (partner?.isVerified ? 'APPROVED' : 'NOT_SUBMITTED')} size="sm" showText={false} />
        </div>
        <p style={{ fontSize: '12px', color: 'var(--color-text-secondary)', marginTop: '2px' }}>
          {partner.profession || partner.occupation || 'Intentional Member'}
        </p>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '6px' }}>
          <CompatibilityBadge score={match.compatibilityScore} size="sm" />
        </div>
      </div>

      <IconButton
        icon={MessageCircle}
        onClick={onMessage}
        variant="primary"
        size={42}
        label="Start Conversation"
      />
    </div>
  );
};

export const PhotoGallery = ({
  photos = [],
  onPhotoClick,
}) => (
  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(120px, 1fr))', gap: '10px', width: '100%' }}>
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
          src={typeof url === 'string' ? url : url.photoUrl}
          alt={'Gallery photo ' + (idx + 1)}
          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
        />
      </div>
    ))}
  </div>
);

export const SelectableCard = ({
  title,
  description,
  icon: Icon,
  selected = false,
  onClick,
  className = '',
}) => (
  <div
    onClick={onClick}
    style={{
      padding: '16px 20px',
      borderRadius: 'var(--radius-lg)',
      border: '1.5px solid ' + (selected ? 'var(--color-primary)' : 'var(--color-border)'),
      backgroundColor: selected ? 'var(--color-primary-soft)' : '#FFFFFF',
      boxShadow: selected ? '0 2px 10px rgba(184, 50, 79, 0.12)' : 'var(--shadow-subtle)',
      cursor: 'pointer',
      display: 'flex',
      alignItems: 'center',
      gap: '16px',
      transition: 'all var(--transition-fast)',
      userSelect: 'none',
    }}
    onMouseEnter={(e) => {
      if (!selected) {
        e.currentTarget.style.borderColor = 'var(--color-border-hover)';
        e.currentTarget.style.backgroundColor = 'var(--color-surface-subtle)';
      }
    }}
    onMouseLeave={(e) => {
      if (!selected) {
        e.currentTarget.style.borderColor = 'var(--color-border)';
        e.currentTarget.style.backgroundColor = '#FFFFFF';
      }
    }}
    className={className}
  >
    {Icon && (
      <div
        style={{
          width: '42px',
          height: '42px',
          borderRadius: 'var(--radius-md)',
          backgroundColor: selected ? '#FFFFFF' : 'var(--color-surface-subtle)',
          color: selected ? 'var(--color-primary)' : 'var(--color-text-secondary)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexShrink: 0,
          border: selected ? '1px solid rgba(184, 50, 79, 0.2)' : 'none',
        }}
      >
        <Icon size={20} />
      </div>
    )}

    <div style={{ flex: 1, minWidth: 0 }}>
      <h4 style={{ fontFamily: 'var(--font-family-brand)', fontSize: '14px', fontWeight: '600', color: selected ? 'var(--color-primary)' : 'var(--color-text-primary)' }}>
        {title}
      </h4>
      {description && (
        <p style={{ fontSize: '12px', color: 'var(--color-text-secondary)', marginTop: '2px', lineHeight: '1.4' }}>
          {description}
        </p>
      )}
    </div>

    <div
      style={{
        width: '20px',
        height: '20px',
        borderRadius: 'var(--radius-full)',
        border: '2px solid ' + (selected ? 'var(--color-primary)' : 'var(--color-border)'),
        backgroundColor: selected ? 'var(--color-primary)' : '#FFFFFF',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0,
      }}
    >
      {selected && <CheckCircle2 size={14} color="#FFFFFF" />}
    </div>
  </div>
);
