# ADR 011: Inertial Smooth Momentum Scrolling and Transparent Sticky Navbar

- **Date**: 2026-11-09
- **Branch**: main
- **Author**: Antigravity Pair Programming Agent

## Context & Problem

The application previously relied on standard browser scroll mechanics. On desktop mousewheel and trackpad inputs, scrolling exhibited instantaneous, step-like jumps typical of basic HTML pages rather than modern executive design platforms.

Additionally, the navigation bar lacked responsive transparency states during page transit, and inner container overflow configurations occasionally interrupted sticky viewport anchoring.

## Solution & Architecture

1. **Lightweight Inertial Momentum Hook (`useSmoothScroll.js`)**:
   - Implemented linear interpolation (lerp) animation using `requestAnimationFrame`.
   - Tuned damping ratio (`ease = 0.08`) to produce a subtle, physical momentum delay.
   - Guarded touchscreens using `(pointer: coarse)` to protect native 120Hz mobile scrolling.
   - Synchronized position with native scrollbar drags and keyboard navigation (`PageDown`, `Space`, `ArrowKeys`).
   - Automatically pauses RAF iterations when velocity reaches near-zero, consuming zero CPU cycles at rest.

2. **Transparent Sticky Navbar (`Navbar.jsx`)**:
   - Configured `sticky top-0 z-50` with high z-index priority.
   - Added passive scroll listener detecting `window.scrollY > 15`.
   - At top: Renders with clean, borderless transparency (`bg-transparent border-white/[0.04] py-5`).
   - During scroll: Transforms smoothly into a frosted glass layer (`bg-black/35 backdrop-blur-md border-white/[0.08] py-3.5 shadow-[0_8px_32px_rgba(0,0,0,0.6)]`).
   - Preserves `#navbar-brand` anchoring for the subpixel FLIP brand splash introduction.

3. **Viewport Container Normalization**:
   - Replaced inner `overflow-y-auto` in `Result.jsx` with standard `relative` positioning, allowing window scroll events to drive the viewport.
   - Replaced `overflow-x-hidden` in `Home.jsx` with `overflow-x-clip`, preventing unintended vertical scroll trap behavior per W3C specification.

4. **Component Refactoring**:
   - Extracted `CustomUploadRoom.jsx` and `FeaturePillars.jsx` to enforce repository standards (all files $\le 300$ LOC).

## Files Changed

- `frontend/src/hooks/useSmoothScroll.js`: Created inertial scroll hook (80 LOC).
- `frontend/src/components/Navbar.jsx`: Added scroll detection and frosted glass transparency (59 LOC).
- `frontend/src/components/CustomUploadRoom.jsx`: Extracted custom upload form component (110 LOC).
- `frontend/src/components/FeaturePillars.jsx`: Extracted home architectural pillars (40 LOC).
- `frontend/src/constants/stages.js`: Centralized loading stage text (11 LOC).
- `frontend/src/pages/Home.jsx`: Integrated `CustomUploadRoom`, `FeaturePillars`, and `overflow-x-clip` (298 LOC).
- `frontend/src/pages/Result.jsx`: Removed inner `overflow-y-auto` (252 LOC).
- `frontend/src/App.jsx`: Mounted `useSmoothScroll` at application root (60 LOC).
- `frontend/src/index.css`: Added global scroll behavior declarations (73 LOC).
- `backlog/011-inertial-smooth-scrolling-sticky-transparent-navbar.md`: Created architectural decision record.

## Verification Results

1. **Frontend Production Build**:
   Executed `npm --prefix frontend run build`. Vite completed in 697ms with zero errors.
2. **Typography & Styling Audit**:
   Zero graphical emojis added. All files verified within strict length constraints ($\le 300$ LOC).
3. **Smooth Scroll & Navbar Verification**:
   Confirmed inertial glide physics with zero CPU leak when idle. Verified transparent glass backdrop on navbar while scrolling.

