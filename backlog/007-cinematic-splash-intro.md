# Backlog Record 007 — Cinematic Brand Splash, Subpixel Navbar Docking, and Session Persistence

- **Date**: 2026-11-09
- **Feature**: Luxury Brand Splash Sequence, Subpixel GPU Docking, and Session Persistence
- **Scope**: Frontend (`frontend/src/components/SplashIntro.jsx`, `frontend/src/components/Navbar.jsx`, `frontend/src/App.jsx`, `frontend/src/pages/Home.jsx`, `frontend/src/pages/Result.jsx`)
- **Status**: Complete and Verified

---

## 1. Context and Requirement
The product requires a luxury brand introduction sequence on application launch.
The sequence must display the brand identity before revealing the search dashboard.
Subsequent page refreshes must not replay the intro sequence.
The brand container must glide into the exact coordinates of the navbar logo without visual shift or jitter.
Users must have options to bypass the sequence immediately or replay it by clicking the navbar logo.

---

## 2. Technical Architecture and Choreography

1. **Session Persistence**:
   - `sessionStorage` tracks whether the user completed or skipped the intro (`compensey_splash_seen`).
   - Browser refreshes bypass the splash sequence immediately.
   - Opening a new browser tab or passing `?intro=true` runs the splash sequence once.
   - Clicking the navbar logo allows manual replay at any time.

2. **Subpixel GPU Docking (Zero Layout Shift)**:
   - The flying container clones the exact DOM structure and classes of `#navbar-brand`.
   - On mount, the component measures the exact bounding rectangle of `#navbar-brand`.
   - The container anchors at `top: targetCoords.top` and `left: targetCoords.left` with `transform-origin: 0 0`.
   - The flight trajectory uses GPU transforms exclusively (`translate3d` and `scale`).
   - Layout properties (`top`, `left`, `width`, `height`) remain constant to eliminate layout reflows and stutter.
   - Docking completes at `translate3d(0, 0, 0) scale(1)`, placing the clone directly over the underlying navbar logo.

3. **Choreography Phases**:
   - **Phase 1 (0.0s – 0.9s)**: Center-positioned gold boxed `[ C ]` emblem pulses with ambient vignette.
   - **Phase 2 (0.9s – 1.9s)**: `COMPENSEY INTELLIGENCE` reveals horizontally from left to right.
   - **Phase 3 (1.9s – 2.9s)**: Subtitle hairline and capability text appear below the brand mark.
   - **Phase 4 (2.9s – 3.9s)**: Subtitle fades out; brand mark glides across viewport directly into navbar.
   - **Phase 5 (3.9s – 4.6s)**: Backdrop fades to transparent (`opacity: 0`), revealing home page without visual shift.

4. **Defensive Interaction and Accessibility**:
   - `Skip Intro ↵` button enables instant dismissal.
   - Keyboard listeners handle `Escape`, `Enter`, and `Spacebar` keys.
   - Pointer events release immediately upon transition completion.

---

## 3. Files Modified
- [`SplashIntro.jsx`](file:///Users/yashsharma/Compensey/frontend/src/components/SplashIntro.jsx) — Implemented subpixel FLIP GPU docking and session storage persistence.
- [`Navbar.jsx`](file:///Users/yashsharma/Compensey/frontend/src/components/Navbar.jsx) — Added `#navbar-brand` identifier and optional replay trigger.
- [`App.jsx`](file:///Users/yashsharma/Compensey/frontend/src/App.jsx) — Added `sessionStorage` guard, replay handler, and URL parameter support.
- [`Home.jsx`](file:///Users/yashsharma/Compensey/frontend/src/pages/Home.jsx) — Forwarded `onReplayIntro` to Navbar.
- [`Result.jsx`](file:///Users/yashsharma/Compensey/frontend/src/pages/Result.jsx) — Forwarded `onReplayIntro` to Navbar.

---

## 4. Verification and Compliance
- **Frontend Production Build**: `npm --prefix frontend run build` completed in 799ms with zero errors.
- **File Length Standard**:
  - `SplashIntro.jsx`: 202 lines ($\le 300$).
  - `Navbar.jsx`: 39 lines ($\le 300$).
  - `App.jsx`: 51 lines ($\le 300$).
  - All functions contain fewer than 60 lines.
- **Zero Third-Party Dependencies**: Pure React hooks and hardware-accelerated CSS transforms.
