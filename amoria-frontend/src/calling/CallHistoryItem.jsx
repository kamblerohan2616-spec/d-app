import React from 'react';
import { Phone, Video, PhoneMissed, PhoneIncoming, PhoneOutgoing, Clock } from 'lucide-react';

export const CallHistoryItem = ({
  message,
  currentUserId,
}) => {
  if (!message) return null;

  const content = message.content || '';
  const isVideo = content.toLowerCase().includes('video');
  const isMissed = content.toLowerCase().includes('missed');
  const isDeclined = content.toLowerCase().includes('declined') || content.toLowerCase().includes('busy');
  const isMe = message.senderId === currentUserId;

  let IconComponent = Phone;
  if (isVideo) {
    IconComponent = Video;
  }
  if (isMissed || isDeclined) {
    IconComponent = PhoneMissed;
  }

  const iconBg = isMissed || isDeclined ? 'var(--color-danger-soft)' : 'var(--color-accent-gold-soft)';
  const iconColor = isMissed || isDeclined ? 'var(--color-danger)' : 'var(--color-accent-gold-text)';

  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        margin: '10px auto',
        maxWidth: '85%',
      }}
    >
      <div
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '10px',
          padding: '8px 16px',
          borderRadius: 'var(--radius-full)',
          backgroundColor: '#FFFFFF',
          border: '1px solid var(--color-border)',
          boxShadow: 'var(--shadow-subtle)',
          fontSize: '13px',
          color: 'var(--color-text-secondary)',
        }}
      >
        <div
          style={{
            width: '28px',
            height: '28px',
            borderRadius: 'var(--radius-full)',
            backgroundColor: iconBg,
            color: iconColor,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <IconComponent size={15} />
        </div>

        <span style={{ fontWeight: '600', color: 'var(--color-text-primary)' }}>
          {content}
        </span>

        {message.time && (
          <span style={{ fontSize: '11px', color: 'var(--color-text-tertiary)' }}>
            · {message.time}
          </span>
        )}
      </div>
    </div>
  );
};

export default CallHistoryItem;
