/**
 * Connection / Relationship Intention categories for Let's Meet platform.
 * 8 Official Categories designed for Business Meetings, Professional Networking,
 * Social Connections & Real-Life Meetups.
 */

export const CONNECTION_CATEGORIES = [
  {
    value: 'BUSINESS_NETWORKING',
    label: 'Professional & Business Networking',
    icon: '💼',
    description: 'Connect with founders, entrepreneurs, industry professionals, and leaders.',
  },
  {
    value: 'COMMUNITY_LOCAL',
    label: 'Community & Local Meetups',
    icon: '📍',
    description: 'Participate in local meetups, city trails, and curated community activities.',
  },
  {
    value: 'PROFESSIONAL_COLLABORATION',
    label: 'Project & Startup Collaboration',
    icon: '💡',
    description: 'Find collaborators for projects, creative initiatives, and skills exchange.',
  },
  {
    value: 'SHARED_INTERESTS_HOBBIES',
    label: 'Shared Interests & Hobbies',
    icon: '🎨',
    description: 'Connect around photography, design, reading, music, and outdoor sports.',
  },
  {
    value: 'FRIENDSHIP_SOCIAL',
    label: 'Social Connections & Community',
    icon: '🤝',
    description: 'Meet like-minded people and expand your social and creative circle.',
  },
  {
    value: 'CAREER_MENTORSHIP',
    label: 'Career & Skills Mentorship',
    icon: '🎯',
    description: 'Connect with mentors, industry specialists, and career peers.',
  },
  {
    value: 'EVENTS_MEETUPS',
    label: 'Events & Workshops',
    icon: '🎟️',
    description: 'Discover and attend workshops, cultural sessions, and community roundtables.',
  },
  {
    value: 'COFFEE_MEETUPS',
    label: 'Coffee & Networking Catch-ups',
    icon: '☕',
    description: 'Casual coffee catch-ups and professional one-on-one discussions.',
  },
];

// Additional & Legacy Categories (for backward compatibility with existing accounts/data)
export const LEGACY_INTENTIONS = [
  { value: 'CAREER_MENTORSHIP', label: 'Career & Mentorship', icon: '🎯', description: 'Connect with professionals and mentors' },
  { value: 'EVENTS_MEETUPS', label: 'Events & Meetups', icon: '🎟️', description: 'Find people to attend events with' },
  { value: 'BUSINESS_MEETINGS', label: 'Business Meetings', icon: '💼', description: 'Schedule and conduct business meetings' },
  { value: 'PROFESSIONAL_NETWORKING', label: 'Professional Networking', icon: '🤝', description: 'Grow your professional network' },
  { value: 'SOCIAL_CONNECTIONS', label: 'Social Connections', icon: '🌐', description: 'Meet new people and build friendships' },
  { value: 'REAL_LIFE_MEETUPS', label: 'Real-Life Meetups', icon: '📍', description: 'Organize and join local meetups' },
  { value: 'COFFEE_MEETUPS', label: 'Coffee Meetups', icon: '☕', description: 'Casual coffee catch-ups' },
  { value: 'STUDY_GROUPS', label: 'Study Groups', icon: '📚', description: 'Find study partners and groups' },
  { value: 'TRAVEL_BUDDIES', label: 'Travel Buddies', icon: '✈️', description: 'Find companions for trips and adventures' },
  { value: 'FITNESS_PARTNERS', label: 'Fitness Partners', icon: '🏋️', description: 'Workout together, stay motivated' },
  { value: 'MARRIAGE', label: 'Family & Life Partner Focus', icon: '🤝', description: 'Family and life partnership focus' },
  { value: 'COMMITTED_RELATIONSHIP', label: 'Meaningful Personal Connection', icon: '✨', description: 'Meaningful personal connections' },
  { value: 'CASUAL', label: 'Casual Community Catch-up', icon: '☕', description: 'Casual community catch-ups' },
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
