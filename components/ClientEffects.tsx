"use client";

import { useEffect } from "react";

/**
 * Client-side effects that also run in the WP export (mirrored in
 * scripts/wp-export.mjs as a vanilla JS IIFE).
 *
 * - Reveals elements with [data-reveal] / [data-squiggle] as they scroll in
 * - Wires [data-video-player] click-to-play for hero/testimonial cards
 *
 * The scope class is read from landing.config.mjs at build time via
 * the wp-export script. For the React version, we read the project name
 * from the <html> data attribute or fall back to the CSS class convention.
 */
export function ClientEffects() {
  useEffect(() => {
    // Read scope class from data attribute, or derive from project name
    const scopeClass =
      document.documentElement.dataset.scopeClass || "my-landing-js";

    // Progressive enhancement — only now do we hide reveal targets
    document.documentElement.classList.add(scopeClass);

    // Safety net: reveal everything after 4s regardless
    const safety = window.setTimeout(() => {
      document
        .querySelectorAll("[data-reveal], [data-squiggle]")
        .forEach((el) => el.classList.add("is-revealed"));
    }, 4000);

    // Reveal observer
    const revealTargets = document.querySelectorAll<HTMLElement>(
      "[data-reveal], [data-squiggle]"
    );
    if ("IntersectionObserver" in window) {
      const io = new IntersectionObserver(
        (entries) => {
          entries.forEach((e) => {
            if (e.isIntersecting) {
              e.target.classList.add("is-revealed");
              io.unobserve(e.target);
            }
          });
        },
        { threshold: 0.15, rootMargin: "0px 0px -60px 0px" }
      );
      revealTargets.forEach((el) => io.observe(el));
    } else {
      revealTargets.forEach((el) => el.classList.add("is-revealed"));
    }

    // Video play click
    const players =
      document.querySelectorAll<HTMLElement>("[data-video-player]");
    const cleanups: Array<() => void> = [];
    players.forEach((container) => {
      const btn = container.querySelector<HTMLButtonElement>("[data-play-btn]");
      if (!btn) return;
      const onClick = () => {
        const video = container.querySelector<HTMLVideoElement>("video");
        if (!video) return;
        video.controls = true;
        video.classList.remove("hidden");
        video.style.display = "";
        video.play();
        container
          .querySelectorAll<HTMLElement>("[data-poster]")
          .forEach((el) => (el.style.display = "none"));
        btn.style.display = "none";
      };
      btn.addEventListener("click", onClick);
      cleanups.push(() => btn.removeEventListener("click", onClick));
    });

    return () => {
      window.clearTimeout(safety);
      cleanups.forEach((fn) => fn());
    };
  }, []);

  return null;
}
