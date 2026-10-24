# Let's Meet — Intentional Dating & Committed Relationships
> **A premium, dignified, modern web platform engineered for serious relationships, multi-dimensional compatibility, and verified trust.**

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Node](https://img.shields.io/badge/Node-v24.11-green.svg)](https://nodejs.org)
[![React](https://img.shields.io/badge/React-19-blue.svg)](https://react.dev)
[![Vite](https://img.shields.io/badge/Vite-8-purple.svg)](https://vitejs.dev)
[![Design System](https://img.shields.io/badge/Design_System-Stitch_MCP-crimson.svg)](#design-system--tokens)

---

## 🌟 Vision & Product Identity

**Let's Meet** is **not** a swipe-based clone of Tinder, Bumble, or Rebounce. It is an intentional, editorial-style relationship web application designed for emotionally intelligent individuals seeking enduring partnerships, life partners, and marriage.

### Key Value Pillars
* **Curated Compatibility Dossiers:** Rather than frivolous swiping, profiles are rich, dignified dossiers highlighting values, communication styles, life rhythms, and partner preferences.
* **The 5 Compatibility Pillars:** Weighted algorithmic matchmaking across:
  1. *Relationship Intentions (30%)*
  2. *Core Values & Ethics (25%)*
  3. *Lifestyle & Habits (20%)*
  4. *Shared Passions (15%)*
  5. *Proximity & Roots (10%)*
* **Manual Identity Verification:** Identity details are reviewed manually by Let's Meet's Trust & Safety team to protect member authenticity.
* **Photo Shield Privacy:** Members control high-resolution photo visibility; photos remain discreetly blurred until a mutual connection is established.
* **Conversational Messaging:** High-signal chat enriched with curated icebreaker prompts, architectural/lifestyle photo sharing, read receipts, and safety action triggers.

---

## 🎨 Design System & Tokens (Stitch MCP)

Built strictly with a **Light-First Editorial Theme** (no dark-mode defaults):

| Token | Value | Role |
| :--- | :--- | :--- |
| `--color-canvas` | `#FAFAF8` | Warm alabaster cream background |
| `--color-surface` | `#FFFFFF` | Crisp studio white container cards |
| `--color-surface-subtle` | `#F4F2EE` | Soft input fills & secondary wells |
| `--color-primary` | `#B8324F` | Crimson Dahlia (primary brand & CTAs) |
| `--color-primary-hover` | `#9B253F` | Darkened crimson for hover/focus |
| `--color-primary-soft` | `#FDF1F3` | Crimson tint for pills & badges |
| `--color-accent-gold` | `#D4AF37` | Champagne Gold for verified seals & VIP |
| `--color-success` | `#2D7A4F` | Forest Sage for compatibility & trust |
| `--color-text-primary` | `#1F242C` | Deep warm slate typography |

### Typography
* **Brand, Display & Headings:** `Poppins`, sans-serif (600 SemiBold, 700 Bold, 800 ExtraBold)
* **Body, Forms & Metadata:** `Inter`, sans-serif (400 Regular, 500 Medium, 600 SemiBold)

---

## 📱 The 30 Core Reusable Components

All 30 components are located in [`Let's Meet-frontend/src/components/ui/`](file:///C:/Users/lenovo/.gemini/antigravity-ide/scratch/Let's Meet-frontend/src/components/ui) supporting default, hover, active, focus, disabled, loading, and error states:

1. `PrimaryButton`
2. `SecondaryButton`
3. `GhostButton`
4. `IconButton`
5. `Input`
6. `Select`
7. `SearchInput`
8. `Checkbox`
9. `Radio`
10. `Toggle`
11. `Badge`
12. `VerificationBadge`
13. `CompatibilityBadge`
14. `ProfileCard` (Flagship Editorial Dossier Card)
15. `MatchCard`
16. `PhotoGallery`
17. `Modal`
18. `BottomSheet`
19. `Toast`
20. `Tooltip`
21. `Dropdown`
22. `Tabs`
23. `DesktopNav`
24. `MobileBottomNav`
25. `Sidebar`
26. `Pagination`
27. `SkeletonLoader`
28. `EmptyState`
29. `ErrorState`
30. `Avatar`

---

## 🚀 Getting Started

### Prerequisites
* **Node.js:** v18.0+ (Tested on v24.11)
* **npm:** v9.0+

### Installation & Run Locally

```bash
# Clone the repository
git clone https://github.com/sagotpagarprem-spec/Dating-app.git
cd Dating-app/Let's Meet-frontend

# Install dependencies
npm install

# Start Vite dev server
npm run dev
```

Open [http://localhost:5173/](http://localhost:5173/) to explore the application, responsive viewport switchers (Mobile, Tablet, Desktop), interactive dossier cards, messaging, and admin console.

### Production Build

```bash
cd Let's Meet-frontend
npm run build
```

---

## 📂 Repository Structure

```
Dating-app/
├── README.md                          # Project documentation & overview
├── .gitignore                         # Master git ignore
├── docs/
│   ├── PRODUCT_BLUEPRINT.md           # Product positioning & requirements
│   ├── DESIGN_SYSTEM.md               # Stitch design tokens & specs
│   └── DATABASE_SCHEMA.sql            # Normalized MySQL 8.0 schema (20+ entities)
└── Let's Meet-frontend/                   # React + Vite frontend application
    ├── index.html                     # Entry HTML with Poppins & Inter fonts
    ├── package.json                   # Dependencies (React 19, Lucide React)
    ├── vite.config.js                 # Vite build configuration
    └── src/
        ├── App.jsx                    # Master interactive screen showcase
        ├── main.jsx                   # React DOM entry point
        ├── styles/
        │   └── tokens.css             # Single source of truth CSS tokens
        └── components/
            └── ui/                    # 30 Core Reusable Components
                ├── Buttons.jsx
                ├── FormControls.jsx
                ├── Badges.jsx
                ├── Cards.jsx
                ├── Overlays.jsx
                ├── Navigation.jsx
                └── Feedback.jsx
```

---

## 🛡️ Trust, Safety & Security

* **Manual Identity Verification:** Verification is currently reviewed manually by our Trust & Safety team.
* **Photo Shield Policy:** Granular photo privacy to protect against workplace or public exposure.
* **IDOR Prevention:** Backend authorization enforces ownership validation on every dossier, message, and media endpoint.
* **Audit Logging:** Administrative actions, suspensions, and manual reviews are tracked in an immutable audit ledger.

---

## 📄 License
This project is licensed under the [MIT License](LICENSE).

