# Let's Meet Design System Specification
## Stitch MCP Visual Identity & Design Tokens

### 1. Aesthetic Direction
- **Theme:** Strict Light-First Theme. No dark-first defaults.
- **Palette:**
  - Canvas: `#FAFAF8` (Warm alabaster cream)
  - Surface: `#FFFFFF` (Pure white card surfaces)
  - Subtle Surface: `#F4F2EE` (Warm input & panel fills)
  - Primary Brand: `#B8324F` (Crimson Dahlia)
  - Primary Hover: `#9B253F`
  - Primary Soft: `#FDF1F3`
  - Accent Gold: `#D4AF37` (Champagne Gold for verified seals & VIP tiers)
  - Gold Soft: `#FAF5E8`
  - Forest Sage: `#2D7A4F` (Compatibility & trust indicator)
  - Sage Soft: `#EAF5EE`
  - Text Primary: `#1F242C` (Deep warm slate)
  - Text Secondary: `#5A6270` (Muted slate)
  - Text Tertiary: `#8C94A0` (Divider & placeholder slate)
  - Border: `#E8E5DF` (Soft neutral border)
  - Danger: `#C53030`
  - Warning: `#C27803`

### 2. Typography Rules
- **Brand & Headings:** `Poppins`, sans-serif (Weights: 600, 700, 800)
- **Body & Controls:** `Inter`, sans-serif (Weights: 400, 500, 600)

### 3. Corner Radii Standards
- `sm`: 6px
- `md`: 8px
- `lg`: 12px (Standard card & container radius)
- `xl`: 16px
- `2xl`: 20px
- `full`: 9999px (Capsule badges and circular avatars)

### 4. Elevation Tiers
- **Level 1 (Card Resting):** `box-shadow: 0 4px 16px -2px rgba(31, 36, 44, 0.05), 0 2px 6px -1px rgba(31, 36, 44, 0.02); border: 1px solid #E8E5DF;`
- **Level 2 (Interactive Hover):** `box-shadow: 0 10px 28px -4px rgba(184, 50, 79, 0.09), 0 4px 10px -2px rgba(31, 36, 44, 0.04); border: 1px solid #D6D2CA; transform: translateY(-2px);`
- **Level 3 (Modals & Sheets):** `box-shadow: 0 24px 48px -8px rgba(31, 36, 44, 0.16), 0 8px 24px -4px rgba(31, 36, 44, 0.08);`

### 5. The 30 Core Reusable Components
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
14. `ProfileCard`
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
