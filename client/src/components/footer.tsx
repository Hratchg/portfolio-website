import { ArrowUpRight } from "lucide-react";
import { useContent } from "@/lib/use-content";
import { Logo } from "@/components/navbar";
import type { PersonalInfo } from "@/lib/types";

export function Footer() {
  const { data: personalInfo } = useContent<PersonalInfo>("/api/content/personal-info");
  if (!personalInfo) return null;
  const currentYear = new Date().getFullYear();

  const links = [
    { label: "LinkedIn", href: personalInfo.linkedin, external: true },
    { label: "GitHub", href: personalInfo.github, external: true },
    { label: "Resume", href: personalInfo.resumeUrl, external: true },
    { label: "Email", href: `mailto:${personalInfo.email}`, external: false },
  ].filter((l) => l.href);

  return (
    <footer id="contact" className="mt-16 border-t border-border">
      <div className="mx-auto max-w-6xl px-6 py-16 md:py-20">
        <div className="grid gap-12 md:grid-cols-[1fr_auto] md:items-end">
          <div>
            <p className="mb-4 font-mono text-sm text-primary">// get in touch</p>
            <h2 className="text-3xl font-bold leading-tight sm:text-4xl md:text-5xl">
              Let's talk<span className="text-primary">.</span>
            </h2>
            <a
              href={`mailto:${personalInfo.email}`}
              className="link-underline mt-6 inline-block break-all font-mono text-lg text-muted-foreground sm:text-xl"
              data-testid="link-footer-email"
            >
              {personalInfo.email}
            </a>
          </div>

          <ul className="grid grid-cols-2 gap-x-10 gap-y-3 md:grid-cols-1 md:text-right">
            {links.map((l) => (
              <li key={l.label}>
                <a
                  href={l.href}
                  {...(l.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                  className="group inline-flex items-center gap-1.5 font-medium text-foreground/85 transition-colors hover:text-primary"
                  data-testid={`link-footer-${l.label.toLowerCase()}`}
                >
                  {l.label}
                  <ArrowUpRight className="h-4 w-4 text-primary transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                </a>
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-16 flex flex-col gap-3 border-t border-border pt-6 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <Logo name={personalInfo.name} />
          <p data-testid="text-copyright">
            © {currentYear} {personalInfo.name}
          </p>
        </div>
      </div>
    </footer>
  );
}
