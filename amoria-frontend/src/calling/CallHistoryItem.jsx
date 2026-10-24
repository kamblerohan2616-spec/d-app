import React from 'react';
import { useParams } from 'react-router-dom';
import { Phone, Video, PhoneMissed, PhoneIncoming, PhoneOutgoing, Clock } from 'lucide-react';
import { useCall } from './CallContext';

export const CallHistoryItem = ({
  message,
  currentUserId,
}) => {
  if (!message) return null;

  const { startCall } = useCall();
  const { matchId } = useParams();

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

  const iconBg = isMissed || isDeclined ? 'var(--color-danger-soft)' : isVideo ? '#F0FDF4' : 'var(--color-primary-soft)';
  const iconColor = isMissed || isDeclined ? 'var(--color-danger)' : isVideo ? '#15803D' : 'var(--color-primary)';

  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        margin: '12px auto',
        maxWidth: '90%',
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
          flexWrap: 'wrap',
          justifyContent: 'center',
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
            flexShrink: 0,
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

        {matchId && (
          <button
            type="button"
            onClick={() => startCall(Number(matchId), isVideo ? 'VIDEO' : 'AUDIO')}
            title={`Call back with ${isVideo ? 'video' : 'audio'}`}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '4px',
              padding: '4px 10px',
              borderRadius: 'var(--radius-full)',
              backgroundColor: isVideo ? '#F0FDF4' : 'var(--color-primary-soft)',
              color: isVideo ? '#15803D' : 'var(--color-primary)',
              border: `1px solid ${isVideo ? '#BBF7D0' : 'var(--color-primary-border)'}`,
              fontSize: '11.5px',
              fontWeight: '700',
              cursor: 'pointer',
              marginLeft: '4px',
              transition: 'all 0.2s ease',
            }}
          >
            {isVideo ? <Video size={12} /> : <Phone size={12} />}
            <span>Call Back</span>
          </button>
        )}
      </div>
    </div>
  );
};

export default CallHistoryItem;
