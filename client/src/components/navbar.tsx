import { useState, useEffect } from "react";
import { Sun, Moon, FileText } from "lucide-react";
import { Link, useLocation } from "wouter";
import { useTheme } from "@/lib/theme-provider";
import { useContent } from "@/lib/use-content";
import type { NavLink, PersonalInfo } from "@/lib/types";

/** Short labels for the compact (scrolled / mobile) nav. Falls back to the CMS label. */
function shortLabel(label: string) {
  const map: Record<string, string> = { "About Me": "About", "Personal Projects": "Projects" };
  return map[label] ?? label;
}

export function Logo({ name }: { name?: string }) {
  const first = (name ?? "home").split(" ")[0].toLowerCase();
  return (
    <Link
      href="/"
      className="group font-mono text-[15px] font-semibold tracking-tight text-foreground"
      aria-label="Home"
      data-testid="link-logo"
    >
      <span className="text-primary transition-colors group-hover:text-foreground">~/</span>
      {first}
      <span className="cursor-blink text-primary">_</span>
    </Link>
  );
}

export function Navbar() {
  const [location] = useLocation();
  const { theme, toggleTheme } = useTheme();
  const { data: navLinksData } = useContent<NavLink[]>("/api/content/nav-links");
  const { data: personalInfo } = useContent<PersonalInfo>("/api/content/personal-info");
  const links = navLinksData ?? [];
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 60);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const themeButton = (
    <button
      className="flex h-8 w-8 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-secondary hover:text-primary"
      onClick={toggleTheme}
      aria-label={`Switch to ${theme === "light" ? "dark" : "light"} mode`}
      data-testid="button-theme-toggle"
    >
      {theme === "light" ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
    </button>
  );

  return (
    <header className="fixed inset-x-0 top-0 z-50">
      <div
        className={`mx-auto flex items-center justify-between transition-all duration-500 ease-out ${
          scrolled
            ? "mt-3 max-w-[calc(100%-1.5rem)] rounded-full border border-border bg-background/75 px-3 py-1.5 shadow-lg backdrop-blur-xl sm:max-w-fit sm:gap-6 sm:pl-5"
            : "mt-0 max-w-6xl border border-transparent px-5 py-5 sm:px-6"
        }`}
      >
        <Logo name={personalInfo?.name} />

        <nav className="flex items-center gap-0.5 sm:gap-1" aria-label="Main">
          {links.map((link) => {
            const isActive = location === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`relative rounded-full px-2.5 py-1.5 text-[13px] font-semibold transition-colors sm:px-3.5 sm:text-sm ${
                  isActive ? "text-primary" : "text-foreground/80 hover:text-foreground"
                }`}
                aria-current={isActive ? "page" : undefined}
                data-testid={`link-nav-${link.label.toLowerCase().replace(/\s+/g, "-")}`}
              >
                <span className="sm:hidden">{shortLabel(link.label)}</span>
                <span className="hidden sm:inline">{scrolled ? shortLabel(link.label) : link.label}</span>
                {isActive && (
                  <span className="absolute inset-x-3 -bottom-0.5 h-px bg-primary" aria-hidden="true" />
                )}
              </Link>
            );
          })}
          {personalInfo?.resumeUrl && (
            <a
              href={personalInfo.resumeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="ml-1 hidden items-center gap-1.5 rounded-full border border-primary/40 px-3 py-1 text-sm font-semibold text-primary transition-colors hover:bg-primary hover:text-primary-foreground md:inline-flex"
              data-testid="link-nav-resume"
            >
              <FileText className="h-3.5 w-3.5" />
              Resume
            </a>
          )}
          <div className="mx-1 h-4 w-px bg-border" />
          {themeButton}
        </nav>
      </div>
    </header>
  );
}
