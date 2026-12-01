import { useState, useEffect, useRef, type ReactNode } from "react";

interface RevealFxProps {
  children: ReactNode;
  speed?: "fast" | "medium" | "slow" | number;
  /** Seconds to wait after the element scrolls into view. */
  delay?: number;
  translateY?: number;
  /** Horizontal offset to slide in from (px, negative = from the left). */
  translateX?: number;
  /** Starting scale, e.g. 1.1 to settle down into place. */
  scale?: number;
  className?: string;
}

const speedMap = { fast: 0.7, medium: 1, slow: 1.4 };

/**
 * Blur + slide-up reveal that starts when the element first scrolls into view
 * (not on page load), so sections further down still animate when reached.
 */
export function RevealFx({
  children,
  speed = "medium",
  delay = 0,
  translateY = 16,
  translateX = 0,
  scale = 1,
  className = "",
}: RevealFxProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(false);
  const [isRevealed, setRevealed] = useState(false);
  const [done, setDone] = useState(false);

  const duration = typeof speed === "number" ? speed : speedMap[speed];

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const reduceMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (reduceMotion || typeof IntersectionObserver === "undefined") {
      setInView(true);
      setRevealed(true);
      setDone(true);
      return;
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true);
          observer.disconnect();
        }
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!inView || isRevealed) return;
    const t1 = setTimeout(() => setRevealed(true), delay * 1000);
    return () => clearTimeout(t1);
  }, [inView, isRevealed, delay]);

  useEffect(() => {
    if (!isRevealed || done) return;
    const t2 = setTimeout(() => setDone(true), duration * 1000 + 50);
    return () => clearTimeout(t2);
  }, [isRevealed, done, duration]);

  if (done) {
    return (
      <div ref={ref} className={className}>
        {children}
      </div>
    );
  }

  return (
    <div
      ref={ref}
      className={className}
      style={{
        transitionProperty: "opacity, transform, filter",
        transitionDuration: `${duration}s`,
        transitionTimingFunction: "cubic-bezier(0.22, 1, 0.36, 1)",
        transform: isRevealed ? "none" : `translate(${translateX}px, ${translateY}px) scale(${scale})`,
        filter: isRevealed ? "blur(0)" : "blur(8px)",
        opacity: isRevealed ? 1 : 0,
      }}
    >
      {children}
    </div>
  );
}
