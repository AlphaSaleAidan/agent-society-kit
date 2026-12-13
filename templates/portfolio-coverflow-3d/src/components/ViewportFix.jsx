"use client";

import { useEffect } from "react";

/**
 * In-app browsers (Instagram, Facebook, TikTok) and iOS Safari often report CSS
 * viewport units (vh / dvh) that don't match the actually-visible area — their
 * toolbars overlap the page, so a `100dvh` hero spills below the fold and the
 * deck/controls hide behind the in-app chrome. `visualViewport.height` (or
 * innerHeight) reports the real visible height, so we mirror it into a CSS var
 * the layout reads, and keep it in sync as the chrome shows/hides.
 */
export default function ViewportFix() {
  useEffect(() => {
    const root = document.documentElement;
    const set = () => {
      const h = window.visualViewport?.height || window.innerHeight;
      root.style.setProperty("--app-height", `${Math.round(h)}px`);
    };
    set();
    window.addEventListener("resize", set);
    window.addEventListener("orientationchange", set);
    window.visualViewport?.addEventListener("resize", set);
    window.visualViewport?.addEventListener("scroll", set);
    return () => {
      window.removeEventListener("resize", set);
      window.removeEventListener("orientationchange", set);
      window.visualViewport?.removeEventListener("resize", set);
      window.visualViewport?.removeEventListener("scroll", set);
    };
  }, []);

  return null;
}
