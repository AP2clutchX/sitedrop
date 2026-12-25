"use client";

import { useEffect } from "react";

/** Adds scroll-reveal, animated counters, sticky-nav state and hero parallax. Content stays visible without JS. */
export function SiteMotion() {
  useEffect(() => {
    const root = document.querySelector<HTMLElement>(".lx");
    if (!root) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const items = Array.from(root.querySelectorAll<HTMLElement>("[data-reveal]"));
    const counters = Array.from(root.querySelectorAll<HTMLElement>("[data-count-to]"));

    let io: IntersectionObserver | null = null;
    if (!reduce && "IntersectionObserver" in window) {
      root.classList.add("lx-motion");
      io = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-in");
              io?.unobserve(entry.target);
            }
          }
        },
        { threshold: 0.06, rootMargin: "0px 0px -4% 0px" },
      );
      items.forEach((el) => io?.observe(el));
    }

    let counterIo: IntersectionObserver | null = null;
    if (!reduce && "IntersectionObserver" in window && counters.length > 0) {
      const animateCount = (el: HTMLElement) => {
        const target = Number(el.dataset.countTo);
        const decimals = Number(el.dataset.countDecimals || "0");
        const suffix = el.dataset.countSuffix || "";
        if (!Number.isFinite(target)) return;
        const duration = 950;
        const start = performance.now();
        const step = (now: number) => {
          const t = Math.min(1, (now - start) / duration);
          const eased = 1 - Math.pow(1 - t, 3);
          const value = target * eased;
          el.textContent =
            decimals > 0
              ? value.toFixed(decimals) + suffix
              : Math.round(value).toLocaleString("en-US") + suffix;
          if (t < 1) requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
      };

      counterIo = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (entry.isIntersecting) {
              animateCount(entry.target as HTMLElement);
              counterIo?.unobserve(entry.target);
            }
          }
        },
        { threshold: 0.25 },
      );
      counters.forEach((el) => counterIo?.observe(el));
    }

    const hero = root.querySelector<HTMLElement>(".lx-hero");
    let ticking = false;
    const update = () => {
      ticking = false;
      const y = window.scrollY;
      const heroBottom = hero ? hero.offsetTop + hero.offsetHeight : 400;
      root.classList.toggle("is-scrolled", y > 24);
      root.classList.toggle("is-past-hero", y > heroBottom - 140);
      if (!reduce && hero && y < heroBottom) {
        hero.style.setProperty("--hero-shift", `${Math.round(y * 0.16)}px`);
      }
    };
    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(update);
      }
    };
    const bar = root.querySelector<HTMLElement>(".lx-claimbar");
    const measure = () => {
      if (bar) root.style.setProperty("--claimbar-h", `${Math.round(bar.getBoundingClientRect().height)}px`);
    };
    measure();
    window.addEventListener("resize", measure);
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      io?.disconnect();
      counterIo?.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      window.removeEventListener("resize", measure);
    };
  }, []);
  return null;
}

/** Star row filled to the real rating, with a partial star for decimals. */
export function Stars({ rating, className }: { rating: number; className?: string }) {
  const pct = Math.max(0, Math.min(100, (rating / 5) * 100));
  const star = (key: string) => (
    <svg key={key} viewBox="0 0 24 24" width="24" height="24" fill="currentColor" aria-hidden="true">
      <path d="M12 2.6l2.86 5.98 6.54.86-4.8 4.55 1.2 6.5L12 17.35l-5.8 3.14 1.2-6.5-4.8-4.55 6.54-.86L12 2.6Z" />
    </svg>
  );
  return (
    <span className={`lx-stars ${className ?? ""}`} role="img" aria-label={`${rating.toFixed(1)} out of 5 stars`}>
      <span className="lx-stars-base">{[0, 1, 2, 3, 4].map((i) => star(`b${i}`))}</span>
      <span className="lx-stars-fill" style={{ width: `${pct}%` }}>{[0, 1, 2, 3, 4].map((i) => star(`f${i}`))}</span>
    </span>
  );
}
