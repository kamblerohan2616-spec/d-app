/**
 * Connection / Relationship Intention categories for Let's Meet platform.
 * 8 Official Categories designed for Business Meetings, Professional Networking,
 * Social Connections & Real-Life Meetups.
 */

export const CONNECTION_CATEGORIES = [
  {
    value: 'COMMITTED_RELATIONSHIP',
    label: 'Committed Relationship',
    icon: '❤️',
    description: 'Seeking a genuine, long-term romantic relationship and emotional commitment.',
  },
  {
    value: 'MARRIAGE',
    label: 'Marriage & Life Partnership',
    icon: '💍',
    description: 'Seeking a life partner with shared values, family planning, and marriage intentions.',
  },
  {
    value: 'MEANINGFUL_PERSONAL',
    label: 'Meaningful Dating',
    icon: '✨',
    description: 'Intentional dating focused on shared values, deep resonance, and mutual growth.',
  },
  {
    value: 'FRIENDSHIP_SOCIAL',
    label: 'Companionship & Friendship',
    icon: '🤝',
    description: 'Meet new people, make trusted friends, and build genuine social connections.',
  },
  {
    value: 'SHARED_INTERESTS_HOBBIES',
    label: 'Shared Interests & Passions',
    icon: '🎨',
    description: 'Connect with people who share active lifestyle, creative hobbies, and passions.',
  },
  {
    value: 'COMMUNITY_LOCAL',
    label: 'Community & Local Meetups',
    icon: '📍',
    description: 'Connect with verified members for community activities and local gatherings.',
  },
  {
    value: 'BUSINESS_NETWORKING',
    label: 'Professional Networking',
    icon: '💼',
    description: 'Connect with founders, entrepreneurs, and professionals.',
  },
  {
    value: 'PROFESSIONAL_COLLABORATION',
    label: 'Professional Collaboration',
    icon: '💡',
    description: 'Find people for projects, teamwork, skills exchange, and collaboration.',
  },
];

// Additional & Legacy Categories (for backward compatibility with existing accounts/data)
export const LEGACY_INTENTIONS = [
  { value: 'CAREER_MENTORSHIP', label: 'Career & Mentorship', icon: '🎯', description: 'Connect with professionals and mentors' },
  { value: 'EVENTS_MEETUPS', label: 'Events & Meetups', icon: '📍', description: 'Find people to attend events with' },
  { value: 'BUSINESS_MEETINGS', label: 'Business Meetings', icon: '💼', description: 'Schedule and conduct business meetings' },
  { value: 'PROFESSIONAL_NETWORKING', label: 'Professional Networking', icon: '🤝', description: 'Grow your professional network' },
  { value: 'SOCIAL_CONNECTIONS', label: 'Social Connections', icon: '🌐', description: 'Meet new people and build friendships' },
  { value: 'REAL_LIFE_MEETUPS', label: 'Real-Life Meetups', icon: '📍', description: 'Organize and join local meetups' },
  { value: 'COFFEE_MEETUPS', label: 'Coffee Meetups', icon: '☕', description: 'Casual coffee catch-ups' },
  { value: 'STUDY_GROUPS', label: 'Study Groups', icon: '📚', description: 'Find study partners and groups' },
  { value: 'TRAVEL_BUDDIES', label: 'Travel Buddies', icon: '✈️', description: 'Find companions for trips and adventures' },
  { value: 'FITNESS_PARTNERS', label: 'Fitness Partners', icon: '🏋️', description: 'Workout together, stay motivated' },
  { value: 'MARRIAGE', label: 'Marriage', icon: '💍', description: 'Seeking marriage' },
  { value: 'COMMITTED_RELATIONSHIP', label: 'Committed Relationship', icon: '❤️', description: 'Seeking a committed relationship' },
  { value: 'CASUAL', label: 'Casual', icon: '🤙', description: 'Casual connections' },
];

/**
 * Get the display label for any relationship/connection intention value.
 * Handles both new and legacy enum values gracefully.
 */
export function getIntentionLabel(value) {
  if (!value) return '';
  const all = [...CONNECTION_CATEGORIES, ...LEGACY_INTENTIONS];
  const match = all.find((c) => c.value === value);
  if (match) return match.label;
  // Fallback: humanize the enum value
  return value.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
}

/**
 * Get the icon emoji for any intention value.
 */
export function getIntentionIcon(value) {
  if (!value) return '🤝';
  const all = [...CONNECTION_CATEGORIES, ...LEGACY_INTENTIONS];
  const match = all.find((c) => c.value === value);
  return match?.icon || '🤝';
}

/**
 * Get the description for any intention value.
 */
export function getIntentionDescription(value) {
  if (!value) return '';
  const all = [...CONNECTION_CATEGORIES, ...LEGACY_INTENTIONS];
  const match = all.find((c) => c.value === value);
  return match?.description || '';
}

export default CONNECTION_CATEGORIES;
