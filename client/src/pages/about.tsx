import { useEffect, useState } from "react";
import { ArrowRight, ArrowDown, Github, Mail, Loader2, GraduationCap } from "lucide-react";
import { SiLinkedin } from "react-icons/si";
import { Link } from "wouter";
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import { RevealFx } from "@/components/reveal-fx";
import { useContent } from "@/lib/use-content";
import { useEditMode } from "@/lib/edit-context";
import { Editable } from "@/components/editable";
import { FeaturedProject } from "@/components/project-card";
import { GithubContributions, githubUser } from "@/components/github-contributions";
import type { PersonalInfo, AboutInfo, Project } from "@/lib/types";

/** Types out each phrase, pauses, deletes it, then moves on. */
function useTypewriter(words: string[], { typeMs = 70, deleteMs = 35, holdMs = 1600 } = {}) {
  const [index, setIndex] = useState(0);
  const [text, setText] = useState("");
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (!words.length) return;
    const reduceMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (reduceMotion) {
      setText(words[0]);
      return;
    }
    const word = words[index % words.length];
    let t: ReturnType<typeof setTimeout>;
    if (!deleting && text === word) t = setTimeout(() => setDeleting(true), holdMs);
    else if (deleting && text === "") {
      setDeleting(false);
      setIndex((i) => i + 1);
    } else {
      t = setTimeout(
        () => setText(deleting ? word.slice(0, text.length - 1) : word.slice(0, text.length + 1)),
        deleting ? deleteMs : typeMs,
      );
    }
    return () => clearTimeout(t);
  }, [text, deleting, index, words, typeMs, deleteMs, holdMs]);

  return text;
}

function SectionHeading({ label, title, action }: { label: string; title: string; action?: React.ReactNode }) {
  return (
    <div className="mb-12 flex flex-wrap items-end justify-between gap-4 md:mb-16">
      <div>
        <p className="mb-3 font-mono text-sm text-primary">{label}</p>
        <h2 className="text-3xl font-bold md:text-4xl">{title}</h2>
      </div>
      {action}
    </div>
  );
}

export default function AboutPage() {
  const { data: personalInfo, isLoading: piLoading } = useContent<PersonalInfo>("/api/content/personal-info");
  const { data: aboutInfo, isLoading: aiLoading } = useContent<AboutInfo>("/api/content/about");
  const { data: projectsData } = useContent<Project[]>("/api/content/projects");
  const { isEditMode } = useEditMode();
  const featuredProjects = (projectsData ?? []).filter((p) => p.featured).slice(0, 4);
  const interests = aboutInfo?.interests ?? [];
  const typed = useTypewriter(interests);

  if (piLoading || aiLoading || !personalInfo || !aboutInfo) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  const firstName = personalInfo.name.split(" ")[0];
  const ghUser = githubUser(personalInfo.github);

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-1">
        {/* Hero */}
        <section className="relative flex min-h-[92vh] items-center pt-24 pb-16">
          <div className="mx-auto grid w-full max-w-6xl items-center gap-12 px-6 md:grid-cols-[1.4fr_1fr] md:gap-16">
            <div>
              <RevealFx delay={0} translateY={12} speed="fast">
                <span className="mb-8 inline-flex items-center gap-2 rounded-full border border-primary/25 bg-primary/[0.07] px-3 py-1 font-mono text-xs text-primary">
                  <span className="pulse-dot h-1.5 w-1.5 rounded-full bg-primary" />
                  open to new-grad SWE roles
                </span>
              </RevealFx>

              <RevealFx delay={0.08} translateY={16} speed="fast">
                {isEditMode ? (
                  <Editable
                    value={personalInfo.name}
                    table="personal_info"
                    id="main"
                    field="name"
                    as="h1"
                    className="text-5xl font-bold tracking-tight sm:text-6xl"
                    data-testid="text-hero-name"
                  />
                ) : (
                  <h1 className="text-5xl font-bold leading-[1.05] tracking-tight sm:text-6xl lg:text-7xl" data-testid="text-hero-name">
                    Hi, I'm <span className="text-primary">{firstName}</span>!
                  </h1>
                )}
              </RevealFx>

              <RevealFx delay={0.16} translateY={16} speed="fast">
                <Editable
                  value={personalInfo.tagline}
                  table="personal_info"
                  id="main"
                  field="tagline"
                  as="p"
                  className="mt-6 font-mono text-lg font-medium text-foreground sm:text-xl"
                  data-testid="text-hero-tagline"
                />
              </RevealFx>

              {interests.length > 0 && (
                <RevealFx delay={0.22} translateY={16} speed="fast">
                  <p className="mt-3 h-7 font-mono text-base text-muted-foreground sm:text-lg" aria-label={`Interests: ${interests.join(", ")}`}>
                    <span className="text-primary">&gt;</span> into{" "}
                    <span className="text-primary">{typed.toLowerCase()}</span>
                    <span className="cursor-blink ml-0.5 text-primary">▍</span>
                  </p>
                </RevealFx>
              )}

              <RevealFx delay={0.3} translateY={16} speed="fast">
                <Editable
                  value={personalInfo.intro}
                  table="personal_info"
                  id="main"
                  field="intro"
                  as="p"
                  className="mt-6 max-w-xl text-lg leading-relaxed text-muted-foreground"
                  data-testid="text-hero-intro"
                />
              </RevealFx>

              <RevealFx delay={0.38} translateY={16} speed="fast">
                <div className="mt-10 flex flex-wrap items-center gap-3">
                  <a
                    href="#projects"
                    className="group inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground transition-all hover:shadow-[0_0_32px_-4px_hsl(var(--primary)/0.6)]"
                    data-testid="button-view-projects"
                  >
                    See my work
                    <ArrowDown className="h-4 w-4 transition-transform group-hover:translate-y-0.5" />
                  </a>
                  <a
                    href={personalInfo.resumeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-full border border-border px-6 py-3 text-sm font-semibold transition-colors hover:border-primary/60 hover:text-primary"
                    data-testid="button-resume"
                  >
                    Resume
                  </a>
                  <div className="ml-1 flex items-center gap-1">
                    {[
                      { href: personalInfo.github, label: "GitHub", icon: <Github className="h-5 w-5" />, id: "github" },
                      { href: personalInfo.linkedin, label: "LinkedIn", icon: <SiLinkedin className="h-[18px] w-[18px]" />, id: "linkedin" },
                      { href: `mailto:${personalInfo.email}`, label: "Email", icon: <Mail className="h-5 w-5" />, id: "email" },
                    ].map((s) => (
                      <a
                        key={s.id}
                        href={s.href}
                        {...(s.id !== "email" ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                        aria-label={s.label}
                        className="flex h-10 w-10 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-secondary hover:text-primary"
                        data-testid={`button-${s.id}`}
                      >
                        {s.icon}
                      </a>
                    ))}
                  </div>
                </div>
              </RevealFx>
            </div>

            <RevealFx delay={0.2} translateY={24} className="order-first md:order-none">
              <div className="relative mx-auto w-48 sm:w-64 md:w-full md:max-w-[340px]">
                <div className="absolute inset-0 translate-x-3 translate-y-3 rounded-full border-2 border-primary/60" aria-hidden="true" />
                <div className="absolute -inset-8 rounded-full bg-primary/10 blur-3xl" aria-hidden="true" />
                <div className="relative aspect-square overflow-hidden rounded-full border border-border bg-card">
                  <img
                    src="/profile.jpg"
                    alt={personalInfo.name}
                    className="h-full w-full object-cover grayscale-[15%] transition-all duration-500 hover:scale-105 hover:grayscale-0"
                  />
                </div>
              </div>
            </RevealFx>
          </div>
        </section>

        {/* Featured projects */}
        {featuredProjects.length > 0 && (
          <section id="projects" className="scroll-mt-24 py-16 md:py-24">
            <div className="mx-auto max-w-6xl px-6">
              <RevealFx translateY={20}>
                <SectionHeading
                  label="// featured work"
                  title="Things I've built"
                  action={
                    <Link href="/projects" className="link-underline inline-flex items-center gap-1 font-mono text-sm text-muted-foreground">
                      all projects
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  }
                />
              </RevealFx>
              <div className="space-y-20 md:space-y-28">
                {featuredProjects.map((project, i) => (
                  <RevealFx key={project.id} translateY={32}>
                    <FeaturedProject project={project} index={i} />
                  </RevealFx>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* About */}
        <section id="about" className="py-16 md:py-24">
          <div className="mx-auto max-w-6xl px-6">
            <RevealFx translateY={20}>
              <SectionHeading label="// about" title="A bit about me" />
            </RevealFx>

            <div className="grid gap-10 md:grid-cols-[1.4fr_1fr] md:gap-16">
              <RevealFx translateY={20}>
                <div className="space-y-6">
                  <Editable
                    value={aboutInfo.bio}
                    table="about_info"
                    id="main"
                    field="bio"
                    as="p"
                    className="text-lg leading-relaxed text-foreground/90"
                    data-testid="text-about-bio"
                  />
                  <div className="border-l-2 border-primary pl-5">
                    <Editable
                      value={aboutInfo.currentFocus}
                      table="about_info"
                      id="main"
                      field="currentFocus"
                      as="p"
                      className="leading-relaxed text-muted-foreground"
                      data-testid="text-about-focus"
                    />
                  </div>
                </div>
              </RevealFx>

              <RevealFx delay={0.1} translateY={20}>
                <div className="space-y-8">
                  {aboutInfo.education?.school && (
                    <div className="flex gap-4">
                      <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                        <GraduationCap className="h-5 w-5" />
                      </div>
                      <div>
                        <p className="font-semibold">{aboutInfo.education.school}</p>
                        <p className="text-sm text-muted-foreground">{aboutInfo.education.degree}</p>
                        <p className="mt-1 font-mono text-xs text-primary">{aboutInfo.education.period}</p>
                      </div>
                    </div>
                  )}
                  <div>
                    <p className="mb-3 font-mono text-xs uppercase tracking-wider text-muted-foreground">Interests</p>
                    <div className="flex flex-wrap gap-2">
                      {interests.map((interest) => (
                        <span
                          key={interest}
                          className="rounded-full border border-border px-3 py-1 text-sm text-foreground/85 transition-colors hover:border-primary/50 hover:text-primary"
                          data-testid={`badge-interest-${interest.toLowerCase().replace(/\s+/g, "-")}`}
                        >
                          {interest}
                        </span>
                      ))}
                    </div>
                  </div>
                  <Link
                    href="/experience"
                    className="group inline-flex items-center gap-2 font-mono text-sm text-primary"
                    data-testid="button-view-experience"
                  >
                    see experience
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                  </Link>
                </div>
              </RevealFx>
            </div>

            {ghUser && (
              <RevealFx translateY={20}>
                <div className="mt-20">
                  <p className="mb-4 font-mono text-sm text-muted-foreground">
                    <span className="text-primary">$</span> git log --since="1 year ago"
                  </p>
                  <GithubContributions username={ghUser} />
                </div>
              </RevealFx>
            )}
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
