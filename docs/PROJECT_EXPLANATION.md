# Let's Meet — Full Project Explanation & Technical Architecture Document

> **Domain:** [https://letsmeet.tech](https://letsmeet.tech)  
> **Repository:** `Dating-app-main`  
> **Tech Stack:** Spring Boot 3.3.4 (Java 17) + React 19 (Vite) + MySQL 8.0 / H2 + WebSockets (STOMP) + WebRTC + Razorpay  

---

## 1. Executive Summary & Vision

### 1.1 What is "Let's Meet"?
**Let's Meet** is an intentional relationship and matchmaking platform designed for emotionally intelligent individuals seeking serious, committed partnerships and marriage. 

Unlike conventional dating apps (such as Tinder or Bumble) that depend on superficial, gamified swiping mechanics, Let's Meet is modeled as an **editorial private members' club**:
- **Intentional Profiles over Superficial Cards:** Profiles are rich, structured **dossiers** covering core values, communication styles, life rhythms, family planning, and education/career backgrounds.
- **Scientific 5-Pillar Compatibility:** A weighted matching algorithm computes compatibility scores across relationship intent, core values, lifestyle rhythms, shared passions, and geographic roots.
- **Verified Trust & High Privacy:** Includes manual government ID verification, Photo Shield privacy (discreet photo blurring until mutual trust/request is established), and strict IDOR/RBAC security.
- **Offline & Social Integration:** Integrated Singles Meetup ticketing platform allowing members to book curated offline mixer events with QR-based digital check-ins.
- **Matchmaker Concierge & Profile Coach:** Algorithmic and human matchmaker recommendations paired with profile coaching to improve match quality.

---

## 2. System Architecture

Let's Meet follows a decoupled client-server architecture with real-time bidirectional communication channels and external service integrations.

```mermaid
graph TD
    UserClient[Web Client: React 19 + Vite]
    AdminClient[Admin Portal: React 19 SPA]
    
    subgraph ReverseProxy [Web Server / Ingress]
        Nginx[Nginx Reverse Proxy & SSL Termination]
    end

    subgraph BackendApp [Spring Boot 3.3.4 Core Backend]
        Security[Spring Security 6 + JWT Filter]
        REST[REST Controllers - 28 APIs]
        WSEndpoint[WebSocket STOMP Broker]
        WebRTCServer[WebRTC Signaling Engine]
        CompatibilityEngine[5-Pillar Compatibility Engine]
        PaymentEngine[Razorpay Payment & Webhook Handler]
        EventEngine[Meetup & Ticketing Engine]
    end

    subgraph Storage [Persistence & Storage]
        MySQL[(MySQL 8.0 Production / H2 Dev)]
        FileStore[(Local Disk / Photo Storage)]
    end

    subgraph ExternalServices [Third-Party Integrations]
        RazorpayAPI[Razorpay Payment Gateway]
        TwilioAPI[Twilio SMS OTP Provider]
        SMTPServer[SMTP Mail Gateway]
    end

    UserClient -->|HTTPS / WSS| Nginx
    AdminClient -->|HTTPS / WSS| Nginx
    Nginx -->|Reverse Proxy :8081| Security
    Security --> REST
    Security --> WSEndpoint
    Security --> WebRTCServer

    REST --> CompatibilityEngine
    REST --> PaymentEngine
    REST --> EventEngine

    PaymentEngine <-->|Orders & Webhooks| RazorpayAPI
    REST -->|SMS OTP| TwilioAPI
    REST -->|Transactional Mail| SMTPServer

    CompatibilityEngine --> MySQL
    PaymentEngine --> MySQL
    EventEngine --> MySQL
    REST --> FileStore
```

---

## 3. Technology Stack Breakdown

| Layer | Technologies Used | Description & Purpose |
| :--- | :--- | :--- |
| **Frontend Framework** | **React 19, Vite 8, JSX** | High-performance single-page application with modern hooks and state management. |
| **Frontend Styling** | **Stitch MCP Design System (CSS Tokens)** | Pure Light-First editorial aesthetic, zero reliance on bloated utility frameworks. |
| **Icons & UI** | **Lucide React** | Consistent, modern vector iconography. |
| **Real-time Client** | **@stomp/stompjs, sockjs-client** | WebSocket transport for instant messaging, notifications, and presence. |
| **Video/Audio Calling** | **WebRTC + WebSocket Signaling** | Peer-to-peer encrypted media streams for face-to-face dates. |
| **Backend Framework** | **Java 17, Spring Boot 3.3.4** | Enterprise-grade backend with inversion of control and robust MVC structure. |
| **Security & Auth** | **Spring Security 6, JJWT (0.12.5)** | Stateless JWT authentication, role-based access control, bcrypt hashing. |
| **ORM / Data Access** | **Spring Data JPA, Hibernate 6** | Object-relational mapping with 48+ persistent domain entities. |
| **Database** | **MySQL 8.0 (Prod) / H2 (Local Dev)** | InnoDB engine with normalized schema, foreign keys, and transaction management. |
| **Database Migration**| **Flyway** | Versioned database schema evolution and seed data management. |
| **Payments** | **Razorpay Java SDK (1.4.3)** | Subscription tier payments, Meetup ticket checkout, webhook signature verification. |
| **Communication APIs**| **Twilio SDK, Spring Mail (JavaMail)** | SMS OTP generation/verification and transactional email verification. |
| **Documentation** | **SpringDoc OpenAPI (Swagger 3.0)** | Auto-generated interactive API documentation at `/swagger-ui.html`. |
| **Deployment** | **Ubuntu VPS, Systemd, Nginx, Docker** | Production deployment on Hostinger VPS with automated system services. |

---

## 4. Key Functional Modules

### 4.1 Authentication & Member Verification
- **Dual Identifier Auth:** Registration and login support via email and mobile phone.
- **Stateless JWT Architecture:** Short-lived JWT Access Tokens (24h) with secure persistent Refresh Tokens (7 days).
- **Email & SMS Verification:** One-Time Passwords (OTP) sent via Twilio SMS and email verification links.
- **Manual Identity Verification:** Members upload government-issued photo identification. Verification is reviewed through the admin verification triage console.

### 4.2 Editorial Dossier & Photo Shield Privacy
- **Rich Personal Dossiers:** Replaces short bios with deep dimensions:
  - Life priorities, religion, family goals, pet preferences, exercise habits, drinking/smoking rhythms.
  - Education level, college, occupation, and employer.
  - Prompt-based answers ("A life principle I hold dear...", "My ideal Sunday...").
- **Photo Shield System:**
  - Members can enable Photo Shield to keep their portrait photos discreetly blurred to general discovery visitors.
  - Mutual connections automatically unlock photos, or users can explicitly send and accept a `PhotoAccessRequest`.

### 4.3 5-Pillar Compatibility Matching Engine
The proprietary algorithmic engine computes a compatibility percentage between any two users based on 5 weighted pillars:

$$\text{Overall Compatibility} = \sum_{i=1}^{5} (W_i \times S_i)$$

1. **Relationship Intentions (30%):** Marriage timeline, commitment readiness, family planning.
2. **Core Values & Ethics (25%):** Moral compass, spirituality, cultural perspectives, financial alignment.
3. **Lifestyle & Habits (20%):** Social energy (introvert/extrovert), sleep schedules, diet, substance habits.
4. **Shared Passions & Interests (15%):** Overlap in hobbies, creative pursuits, sports, travel styles.
5. **Proximity & Roots (10%):** Geographic proximity (calculated via Haversine latitude/longitude) and hometown roots.

### 4.4 Discovery, Matches & Daily Introductions
- **Discovery Queue:** Filtering by age range, distance, education, height, religious preferences, and verification status.
- **Curated Daily Introductions:** Everyday at midnight, users receive a tailored set of high-compatibility introductions.
- **Connection Pipeline:**
  - **Like / Connect Request:** Send an intentional like with an optional initial note.
  - **Mutual Match:** When both members connect, a `Match` record is generated, unlocking the real-time chat room.
- **Profile Visits & Boosts:** Members can view profile visitor history and activate time-limited `ProfileBoost` sessions for higher discovery ranking.

### 4.5 Real-Time Chat & Interaction
- **WebSocket STOMP Channel:** Instant messaging powered by Spring WebSocket and SockJS.
- **Communication Features:**
  - Typing indicators (`/topic/typing/{matchId}`).
  - Delivered and Read receipts (`/topic/read/{matchId}`).
  - Curated Icebreaker prompts embedded directly into chat windows.
  - Photo Shield permission grants and media exchange.

### 4.6 WebRTC Audio & Video Calling
- Built-in calling module for face-to-face virtual dates without sharing phone numbers.
- WebSocket-assisted signaling handles `offer`, `answer`, and `ice-candidate` exchange.
- Comprehensive session lifecycle management (`RINGING`, `CONNECTED`, `ENDED`, `REJECTED`, `MISSED`).

### 4.7 Curated Meetups & Social Events Platform
- Single members can browse curated offline social events (cocktail mixers, speed-dating dinners, outdoor workshops).
- **Ticketing & Inventory:** Tiered tickets (Early Bird, General Admission, VIP) with inventory controls.
- **Booking & Razorpay Checkout:** Secure ticket purchasing and automated receipt generation.
- **QR Code Check-In:** Attendees receive digital ticket passes with unique QR codes for on-venue check-in.

### 4.8 Matchmaker Concierge & AI Profile Coach
- **Personalized Matchmaker:** Users can request personal matchmaking assistance; administrators/matchmakers curate manual recommendations.
- **Profile Coach:** Algorithmic diagnosis that reviews profile completeness, photo count, and prompt depth to suggest optimizations for higher connection rates.

### 4.9 Monetization & Subscriptions
- **Subscription Tiers:**
  - **Free:** Standard discovery, limited daily likes (5/day), basic matching.
  - **Plus:** Unlimited likes, see who viewed your profile, 1 monthly boost.
  - **Premium:** Photo Shield bypass on approval, advanced filters, read receipts, 3 monthly boosts.
  - **Elite:** Full concierge access, direct matchmaker requests, priority meetup booking, unlimited boosts.
- **Payment Processing:** Integrated with Razorpay checkout flow, automated order generation, webhook signature verification (`HMAC-SHA256`), and invoice tracking.

### 4.10 Trust, Safety & Compliance
- **Safety Center:** One-click member blocking and reporting with granular categories (harassment, fake profile, inappropriate content).
- **Legal Compliance:** Consent records, terms acceptance tracking, and privacy request handling (Right to Be Forgotten, Data Export) aligned with GDPR and Indian DPDP Act standards.
- **Grievance Redressal:** In-app grievance ticketing system with SLA tracking.

### 4.11 Administration & Moderation Console
- Comprehensive back-office dashboard for platform operators:
  - **User Management:** Search, review dossiers, suspend, or ban accounts.
  - **Verification Queue:** Review uploaded identity documents and approve/reject verification badges.
  - **Meetup Event Manager:** Create events, manage venues, set ticket tiers, and view attendance.
  - **Moderation Queue:** Investigate user reports and take disciplinary action.
  - **Financial & Analytics:** View revenue metrics, active subscriptions, and audit logs.

---

## 5. Relational Database Architecture

The system utilizes a relational schema containing over 45 database tables. Below are the core entity clusters:

```
┌────────────────────────────────────────────────────────────────────────┐
│                          CORE DOMAIN CLUSTERS                          │
├────────────────────┬────────────────────┬──────────────────────────────┤
│ Identity & Auth    │ Matching & Social  │ Events & Commerce            │
├────────────────────┼────────────────────┼──────────────────────────────┤
│ • users            │ • matches          │ • meetups                    │
│ • roles            │ • likes            │ • meetup_ticket_types        │
│ • user_roles       │ • connection_reqs  │ • meetup_bookings            │
│ • refresh_tokens   │ • messages         │ • meetup_tickets             │
│ • user_profiles    │ • favorites        │ • meetup_checkin_logs        │
│ • user_photos      │ • profile_visits   │ • subscription_plans         │
│ • user_preferences │ • profile_boosts   │ • subscriptions              │
│ • user_verif       │ • daily_intros     │ • payments                   │
│ • phone_otps       │ • call_sessions    │ • webhook_events             │
└────────────────────┴────────────────────┴──────────────────────────────┘
```

---

## 6. Design System & Frontend Architecture

The user interface follows the **Stitch MCP Design System**:

### 6.1 Color Palette
- **Canvas (Background):** `#FAFAF8` — Warm Alabaster Cream (eliminates harsh white glare).
- **Surface (Cards):** `#FFFFFF` — Crisp Studio White.
- **Surface Subtle:** `#F4F2EE` — Soft Input and Panel Fill.
- **Primary Brand:** `#B8324F` — Crimson Dahlia (intentional passion, avoiding neon reds).
- **Primary Hover:** `#9B253F` — Darkened Crimson.
- **Accent Gold:** `#D4AF37` — Champagne Gold for VIP tiers & Verified badges.
- **Forest Sage:** `#2D7A4F` — Trust & Compatibility score indicator.
- **Text Primary:** `#1F242C` — Deep Warm Slate (high readability contrast).

### 6.2 Typography
- **Headings & Display:** `Poppins` (600 SemiBold, 700 Bold, 800 ExtraBold).
- **Body & Data Inputs:** `Inter` (400 Regular, 500 Medium, 600 SemiBold).

### 6.3 30 Reusable Design System Components
Structured under `amoria-frontend/src/components/ui/`:
`PrimaryButton`, `SecondaryButton`, `GhostButton`, `IconButton`, `Input`, `Select`, `SearchInput`, `Checkbox`, `Radio`, `Toggle`, `Badge`, `VerificationBadge`, `CompatibilityBadge`, `ProfileCard`, `MatchCard`, `PhotoGallery`, `Modal`, `BottomSheet`, `Toast`, `Tooltip`, `Dropdown`, `Tabs`, `DesktopNav`, `MobileBottomNav`, `Sidebar`, `Pagination`, `SkeletonLoader`, `EmptyState`, `ErrorState`, `Avatar`.

---

## 7. Production Deployment & Infrastructure

The application is deployed on a **Hostinger Linux VPS**:
- **Public Domain:** `https://letsmeet.tech`
- **Server IP:** `187.126.125.36`
- **Reverse Proxy:** Nginx handles SSL certificates (Let's Encrypt), static file serving for the React frontend, and reverse-proxying API traffic to port `8081`.
- **Process Supervision:** Systemd manages the backend process via `amoria.service`.

### Automated Deployment Pipeline:
```powershell
# 1. Compile & Build Frontend Bundle
npm --prefix "amoria-frontend" run build

# 2. Compile & Package Spring Boot Executable JAR
cd backend
.\mvnw.cmd package -DskipTests
cd ..

# 3. Create Compressed Deployment Archive
tar -czvf deploy.tar.gz -C backend\target amoria-backend-1.0.0-SNAPSHOT.jar app.jar -C "..\..\amoria-frontend" dist

# 4. Upload to Hostinger VPS
scp deploy.tar.gz root@187.126.125.36:/var/www/amoria/

# 5. Extract, Replace Artifacts, and Reload Services (on VPS)
systemctl restart amoria.service && systemctl reload nginx
```

---

## 8. Local Setup & Execution Guide

### Prerequisites
- **Java Development Kit (JDK):** Version 17+
- **Node.js:** Version 18+ (Node 20 or 24 recommended)
- **Maven:** Bundled via `./mvnw.cmd`

### 8.1 Running the Backend Locally
```powershell
cd Dating-app-main\backend
.\mvnw.cmd spring-boot:run
```
- Server starts on port `8081`.
- Built-in persistent H2 database runs automatically at `./data/letsmeet_db`.
- Swagger API Docs accessible at: `http://localhost:8081/swagger-ui.html`.

### 8.2 Running the Frontend Locally
```powershell
cd Dating-app-main\amoria-frontend
npm install
npm run dev
```
- Frontend starts at: `http://localhost:5173`.
- Proxies API requests to `http://localhost:8081/api`.
