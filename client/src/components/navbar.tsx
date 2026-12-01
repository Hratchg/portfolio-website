import { useState, useEffect, useRef } from "react";
import { Link, useLocation } from "wouter";
import { useContent } from "@/lib/use-content";
import type { NavLink, PersonalInfo } from "@/lib/types";

/** Short labels for the nav. Falls back to the CMS label. */
function shortLabel(label: string) {
  const map: Record<string, string> = { "About Me": "About", "Personal Projects": "Projects" };
  return map[label] ?? label;
}

/** Stacked first/last name with a green bracket. `compact` is the one-line pill version. */
export function Logo({ name, compact = false }: { name?: string; compact?: boolean }) {
  const [first = "", last = ""] = (name ?? "").toUpperCase().split(" ");
  if (compact) {
    return (
      <span className="flex items-center gap-1 px-2 font-mono text-sm font-bold tracking-tight">
        <span className="text-primary">[</span>
        {first.charAt(0)}
        {last.charAt(0)}
        <span className="text-primary">]</span>
      </span>
    );
  }
  return (
    <span className="flex items-stretch gap-2">
      <span className="w-1.5 rounded-sm bg-primary" aria-hidden="true" />
      <span className="flex flex-col font-sans text-[15px] font-extrabold leading-[1.05] tracking-tight">
        <span>{first}</span>
        <span>{last}</span>
      </span>
    </span>
  );
}

/**
 * Two navs, like the reference: a full-width bar at the top of the page, and
 * a floating pill that drops in once you scroll. The pill has a soft
 * highlight that slides under whichever link you hover.
 */
export function Navbar() {
  const [location] = useLocation();
  const { data: navLinksData } = useContent<NavLink[]>("/api/content/nav-links");
  const { data: personalInfo } = useContent<PersonalInfo>("/api/content/personal-info");
  const links = navLinksData ?? [];
  const [scrolled, setScrolled] = useState(false);
  const pillRef = useRef<HTMLElement>(null);
  const [hl, setHl] = useState<{ left: number; width: number } | null>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 80);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const moveHighlight = (e: React.MouseEvent<HTMLElement>) => {
    const nav = pillRef.current;
    if (!nav) return;
    const a = e.currentTarget.getBoundingClientRect();
    const n = nav.getBoundingClientRect();
    setHl({ left: a.left - n.left, width: a.width });
  };

  const isActive = (href: string) => location === href;

  return (
    <>
      {/* Top bar */}
      <div
        className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
          scrolled ? "pointer-events-none -translate-y-10 opacity-0" : "opacity-100"
        }`}
      >
        <div className="flex items-center justify-between px-5 py-4 backdrop-blur-sm md:px-16">
          <Link href="/" aria-label="Home" data-testid="link-logo">
            <Logo name={personalInfo?.name} />
          </Link>
          <nav className="flex gap-5 md:gap-10" aria-label="Main">
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={`text-sm font-semibold transition-colors duration-300 hover:text-primary ${
                  isActive(link.href) ? "text-primary" : ""
                }`}
                aria-current={isActive(link.href) ? "page" : undefined}
                data-testid={`link-nav-${link.label.toLowerCase().replace(/\s+/g, "-")}`}
              >
                {shortLabel(link.label)}
              </Link>
            ))}
          </nav>
        </div>
      </div>

      {/* Floating pill */}
      <div
        className={`fixed inset-x-0 top-3 z-50 flex justify-center transition-all duration-300 ${
          scrolled ? "opacity-100" : "pointer-events-none -translate-y-10 opacity-0"
        }`}
      >
        <div className="rounded-full backdrop-blur">
          <nav
            ref={pillRef}
            className="relative flex gap-1 rounded-full bg-white/15 p-1"
            aria-label="Main (compact)"
            onMouseLeave={() => setHl(null)}
          >
            <span
              className="pointer-events-none absolute inset-y-1 rounded-full bg-white/15 blur-[2px] transition-all duration-300 ease-out"
              style={{ left: hl?.left ?? 0, width: hl?.width ?? 0, opacity: hl ? 1 : 0 }}
              aria-hidden="true"
            />
            <Link href="/" className="relative flex items-center rounded-full px-2 py-1.5" onMouseEnter={moveHighlight} aria-label="Home">
              <Logo name={personalInfo?.name} compact />
            </Link>
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onMouseEnter={moveHighlight}
                className={`relative rounded-full px-3.5 py-1.5 text-sm font-semibold transition-colors sm:px-4 ${
                  isActive(link.href) ? "text-primary" : ""
                }`}
              >
                {shortLabel(link.label)}
              </Link>
            ))}
          </nav>
        </div>
      </div>
    </>
  );
}
