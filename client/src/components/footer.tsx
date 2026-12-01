import { ArrowUpRight } from "lucide-react";
import { useContent } from "@/lib/use-content";
import { Logo } from "@/components/navbar";
import type { PersonalInfo } from "@/lib/types";

export function Footer() {
  const { data: personalInfo } = useContent<PersonalInfo>("/api/content/personal-info");
  if (!personalInfo) return null;

  const links = [
    { label: "LinkedIn", href: personalInfo.linkedin, external: true },
    { label: "GitHub", href: personalInfo.github, external: true },
    { label: "Resume", href: personalInfo.resumeUrl, external: true },
    { label: "Email", href: `mailto:${personalInfo.email}`, external: false },
  ].filter((l) => l.href);

  return (
    <footer className="mt-10">
      <div className="mx-4 border-t border-foreground/40" />
      <div className="flex items-center justify-center gap-3 py-10" aria-hidden="true">
        <Logo name={personalInfo.name} />
        <span className="text-lg text-muted-foreground">/</span>
        <span className="font-mono text-lg font-bold">
          <Logo name={personalInfo.name} compact />
        </span>
      </div>
      <div className="mx-auto flex max-w-6xl flex-col gap-8 px-6 pb-12 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="font-semibold" data-testid="text-copyright">
            {personalInfo.name}
          </p>
          <p className="text-foreground/80">{personalInfo.tagline}</p>
          <p className="mt-2 text-xs text-muted-foreground">© {new Date().getFullYear()}</p>
        </div>
        <ul className="flex flex-col gap-2.5 sm:items-end">
          {links.map((l) => (
            <li key={l.label}>
              <a
                href={l.href}
                {...(l.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                className="group inline-flex items-center gap-3 transition-colors hover:text-primary"
                data-testid={`link-footer-${l.label.toLowerCase()}`}
              >
                {l.label}
                <ArrowUpRight className="h-4 w-4 text-primary transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </a>
            </li>
          ))}
        </ul>
      </div>
    </footer>
  );
}
