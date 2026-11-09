import { useEffect } from 'react';

/**
 * useSmoothScroll
 * Provides luxury inertial momentum scrolling with smooth linear interpolation (lerp).
 * Active only on desktop viewports with fine pointers to respect native mobile momentum.
 */
export function useSmoothScroll() {
  useEffect(() => {
    if (typeof window === 'undefined') return;

    // Preserve native hardware scrolling on mobile/touch screens
    const isTouch = window.matchMedia('(pointer: coarse)').matches;
    if (isTouch) return;

    let targetY = window.scrollY;
    let currentY = window.scrollY;
    let isRunning = false;
    let rafId = null;

    // Snappy easing: 0.22 gives immediate response with a quick, smooth fluid micro-delay
    const ease = 0.22;
    const maxLead = 240; // Prevents queue backlog so scroll stops quickly

    const onWheel = (e) => {
      // Allow native scrolling inside nested scrollable containers
      let target = e.target;
      while (target && target !== document.body && target !== document.documentElement) {
        const style = window.getComputedStyle(target);
        const overflow = style.overflowY;
        if ((overflow === 'auto' || overflow === 'scroll') && target.scrollHeight > target.clientHeight) {
          const up = e.deltaY < 0 && target.scrollTop > 0;
          const down = e.deltaY > 0 && target.scrollTop < target.scrollHeight - target.clientHeight;
          if (up || down) return;
        }
        target = target.parentElement;
      }

      e.preventDefault();

      const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
      const proposed = Math.max(0, Math.min(targetY + e.deltaY, maxScroll));
      targetY = Math.max(currentY - maxLead, Math.min(currentY + maxLead, proposed));

      if (!isRunning) {
        isRunning = true;
        currentY = window.scrollY;
        rafId = requestAnimationFrame(updateScroll);
      }
    };

    const updateScroll = () => {
      currentY += (targetY - currentY) * ease;
      window.scrollTo(0, Math.round(currentY));

      if (Math.abs(targetY - currentY) > 0.8) {
        rafId = requestAnimationFrame(updateScroll);
      } else {
        window.scrollTo(0, targetY);
        currentY = targetY;
        isRunning = false;
      }
    };

    const onScroll = () => {
      if (!isRunning) {
        targetY = window.scrollY;
        currentY = window.scrollY;
      }
    };

    window.addEventListener('wheel', onWheel, { passive: false });
    window.addEventListener('scroll', onScroll, { passive: true });

    return () => {
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('scroll', onScroll);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, []);
}

