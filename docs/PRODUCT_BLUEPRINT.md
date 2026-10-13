# Let's Meet — Intentional Dating & Committed Relationships
## Comprehensive Product Blueprint & Architecture

### 1. Executive Product Positioning
Let's Meet is a modern, high-trust relationship web application designed for emotionally intelligent singles seeking serious, committed partnerships and marriage. Eliminating the gamified, superficial swipe mechanics of legacy dating apps, Let's Meet is modeled after an editorial private members' club with verified identities, comprehensive compatibility dossiers, and high-signal communication.

### 2. Core Pillars & Value Proposition
1. **Meaningful Relationships:** Focus on shared life goals, family planning horizons, and emotional maturity.
2. **5-Pillar Compatibility Engine:** Weighted algorithmic matchmaking across Intentions (30%), Core Values (25%), Lifestyle Rhythms (20%), Shared Passions (15%), and Proximity (10%).
3. **Manual Identity Verification:** Identity details are reviewed manually by Let's Meet's Trust & Safety team to protect member authenticity.
4. **Photo Shield Privacy:** Members can keep high-resolution photos shielded until a mutual connection is established.
5. **Editorial Presentation:** Profiles presented as curated dossiers with *"Why You May Connect"* narrative alignment points.
6. **Conversational Messaging:** Guided icebreakers, rich media attachments, typing states, and read receipts.
7. **Enterprise Trust & Safety:** Proactive moderation, discreet block/report workflows, and 24/7 concierge support.

### 3. User Roles & RBAC Architecture
- **USER:** Standard member with access to discovery, profile customization, messaging, safety features, and membership tiers (Free, Plus, Premium, Elite).
- **ADMIN:** Operational moderator with access to user triage, reports queue, content flagging, and analytics.
- **SUPER_ADMIN:** Full platform authority with audit log inspection, tier management, manual verification review capabilities, and security configuration.

### 4. Technical Architecture
- **Frontend:** React 19 + Vite, Vanilla CSS Design System Tokens (`tokens.css`), Lucide React icons.
- **Design Language:** Stitch MCP Design System, Light-First Theme, Poppins & Inter typography, 12px standard curvature, soft ambient elevation.
- **Backend (Target):** Java 17 + Spring Boot 3, Spring Web, Spring Security, JWT stateless authentication, Spring Data JPA, Hibernate, WebSocket (STOMP).
- **Database (Target):** MySQL 8.0 with normalized schema, foreign key constraints, indexes, and soft-deletion.
