import { ArrowDown, ArrowRight, Loader2 } from "lucide-react";
import { Link } from "wouter";
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import { RevealFx } from "@/components/reveal-fx";
import { useContent } from "@/lib/use-content";
import { useEditMode } from "@/lib/edit-context";
import { Editable } from "@/components/editable";
import { Highlight } from "@/components/highlight";
import { ProjectCard } from "@/components/project-card";
import { SectionHeading } from "@/components/section-heading";
import { ExperienceTimeline } from "@/components/experience-timeline";
import { GithubContributions, githubUser } from "@/components/github-contributions";
import { CodeCard, ContactRows, Marquee, ScrollFillText, Section, TypedGreeting } from "@/components/home-fx";
import type { PersonalInfo, AboutInfo, Project, Experience, Skill } from "@/lib/types";

/**
 * CMS text block: accent highlights normally, plain inline editor in edit mode.
 */
function RichEditable({
  value,
  table,
  field,
  as = "p",
  className,
  testId,
}: {
  value: string;
  table: string;
  field: string;
  as?: "p" | "h2";
  className: string;
  testId?: string;
}) {
  const { isEditMode } = useEditMode();
  if (isEditMode) {
    return <Editable value={value} table={table} id="main" field={field} as={as} className={className} data-testid={testId} />;
  }
  const Tag = as;
  return (
    <Tag className={className} data-testid={testId}>
      <Highlight text={value} />
    </Tag>
  );
}

export default function AboutPage() {
  const { data: personalInfo, isLoading: piLoading } = useContent<PersonalInfo>("/api/content/personal-info");
  const { data: aboutInfo, isLoading: aiLoading } = useContent<AboutInfo>("/api/content/about");
  const { data: projectsData } = useContent<Project[]>("/api/content/projects");
  const { data: experiencesData } = useContent<Experience[]>("/api/content/experiences");
  const { data: skillsData } = useContent<Skill[]>("/api/content/skills");
  const { isEditMode } = useEditMode();

  if (piLoading || aiLoading || !personalInfo || !aboutInfo) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  const featuredProjects = (projectsData ?? []).filter((p) => p.featured).slice(0, 4);
  const recentExperience = (experiencesData ?? []).slice(0, 3);
  const skills = skillsData ?? [];
  const codeSkills = skills.filter((s) => s.category !== "Cloud/Dev Tools").map((s) => `<${s.name}>`);
  const toolSkills = [...aboutInfo.interests, ...skills.filter((s) => s.category === "Cloud/Dev Tools").map((s) => s.name)].map((s) => `[${s}]`);
  const firstName = personalInfo.name.split(" ")[0];
  const ghUser = githubUser(personalInfo.github);

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-1">
        {/* Hero: typed greeting + portrait, JSON card, contributions */}
        <section className="relative flex min-h-[100dvh] flex-col items-center px-6 pt-28 md:pt-32">
          <div className="hero-grid pointer-events-none absolute inset-0" aria-hidden="true" />
          <div className="relative z-10 flex w-full flex-col items-center">
            <div className="grid w-full max-w-5xl items-center gap-x-14 md:grid-cols-[1fr_auto]">
              <div>
                <div className="flex items-center justify-between gap-6">
                  <div className="py-6">
                    <RevealFx translateY={10} scale={1.1}>
                      <h1 className="text-4xl font-semibold text-primary sm:text-5xl md:text-7xl" data-testid="text-hero-greeting">
                        <TypedGreeting text="Hello there!" />
                      </h1>
                    </RevealFx>
                    <RevealFx delay={1.9} translateY={6} speed="fast">
                      <p className="mt-3 font-mono text-sm text-muted-foreground md:text-base">- Obi Wan</p>
                    </RevealFx>
                  </div>
                  <RevealFx delay={0.15} translateY={10} scale={1.05} className="md:hidden">
                    <div className="h-24 w-24 overflow-hidden rounded-full border-2 border-primary sm:h-28 sm:w-28">
                      <img src="/profile.jpg" alt={personalInfo.name} className="h-full w-full object-cover" />
                    </div>
                  </RevealFx>
                </div>
                <RevealFx delay={0.2} translateY={10} scale={1.05}>
                  <CodeCard
                    entries={[
                      ["name", personalInfo.name],
                      ["headline", personalInfo.tagline],
                      ["interests", aboutInfo.interests],
                    ]}
                  />
                </RevealFx>
              </div>
              <RevealFx delay={0.15} translateY={16} scale={1.05} className="hidden md:block">
                <div className="aspect-square w-72 overflow-hidden rounded-full border-[3px] border-primary lg:w-80">
                  <img src="/profile.jpg" alt={personalInfo.name} className="h-full w-full object-cover" />
                </div>
              </RevealFx>
            </div>
            {ghUser && (
              <RevealFx delay={0.35} translateY={12} className="mt-14 w-full max-w-5xl">
                <section id="contributions" aria-labelledby="contrib-heading">
                  <h2 id="contrib-heading" className="mb-5 text-center text-xl font-semibold sm:text-2xl">
                    My GitHub contributions
                  </h2>
                  <GithubContributions username={ghUser} />
                </section>
              </RevealFx>
            )}
          </div>
          <a href="#about" className="bounce-slow relative z-10 mt-auto mb-10 pt-12 text-primary" aria-label="Scroll to about">
            <ArrowDown className="h-7 w-7" />
          </a>
        </section>

        {/* About */}
        <Section id="about" className="scroll-mt-16">
          <SectionHeading title="About me" subtitle="build.ship.iterate" />
          <div className="mx-auto max-w-3xl">
            <div className="font-mono">
              <RevealFx translateY={10} scale={1.1}>
                {isEditMode ? (
                  <Editable value={personalInfo.name} table="personal_info" id="main" field="name" as="h1" className="mb-10 text-4xl font-bold sm:text-5xl" data-testid="text-hero-name" />
                ) : (
                  <h2 className="mb-10 font-mono text-4xl font-bold sm:text-5xl" data-testid="text-hero-name">
                    Hi, I'm {firstName}!
                  </h2>
                )}
              </RevealFx>
              <RevealFx delay={0.1} translateY={10}>
                <RichEditable
                  value={personalInfo.tagline}
                  table="personal_info"
                  field="tagline"
                  as="h2"
                  className="mb-5 font-mono text-xl font-medium leading-snug sm:text-2xl"
                  testId="text-hero-tagline"
                />
              </RevealFx>
              <RevealFx delay={0.2} translateY={10}>
                <div className="space-y-5 text-[15px] leading-7 text-foreground/85">
                  <RichEditable value={aboutInfo.bio} table="about_info" field="bio" className="" testId="text-about-bio" />
                  <RichEditable value={aboutInfo.currentFocus} table="about_info" field="currentFocus" className="" testId="text-about-focus" />
                </div>
              </RevealFx>
            </div>
          </div>
        </Section>

        {/* Experience timeline */}
        {recentExperience.length > 0 && (
          <Section>
            <SectionHeading title="Experience" subtitle="where I've been building" />
            <ExperienceTimeline experiences={recentExperience} maxBullets={2} />
            <RevealFx translateY={10} className="mt-16 text-center">
              <Link href="/experience" className="group inline-flex items-center gap-2 font-mono text-sm uppercase tracking-wide text-primary">
                full experience
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </Link>
            </RevealFx>
          </Section>
        )}

        {/* Statement that fills in on scroll */}
        <section className="flex min-h-[100dvh] items-center bg-[hsl(60_2%_10%)] px-6">
          <div className="mx-auto max-w-5xl">
            <ScrollFillText text={personalInfo.intro} />
          </div>
        </section>

        {/* Skills marquee */}
        {codeSkills.length > 0 && (
          <section className="space-y-3 py-20 md:py-28" aria-label="Skills">
            <Marquee items={codeSkills} duration={60} />
            <Marquee items={toolSkills} reverse duration={70} />
          </section>
        )}

        {/* Featured projects */}
        {featuredProjects.length > 0 && (
          <Section id="projects" className="scroll-mt-16">
            <SectionHeading title="Featured projects" subtitle="explore my work" />
            <div className="card-wrapper -mx-6 flex snap-x snap-mandatory gap-4 overflow-x-auto px-6 pb-2 sm:mx-0 sm:grid sm:grid-cols-2 sm:gap-5 sm:overflow-visible sm:px-0 sm:pb-0 lg:grid-cols-4">
              {featuredProjects.map((project, i) => (
                <RevealFx key={project.id} delay={i * 0.1} translateY={24} className="h-full w-[82%] shrink-0 snap-start sm:w-auto [&>article]:h-full">
                  <ProjectCard project={project} />
                </RevealFx>
              ))}
            </div>
            <RevealFx translateY={10} className="mt-12 text-center">
              <Link href="/projects" className="group inline-flex items-center gap-2 font-mono text-sm uppercase tracking-wide text-primary">
                all projects
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </Link>
            </RevealFx>
          </Section>
        )}

        {/* Contact */}
        <Section id="contact" className="scroll-mt-16">
          <SectionHeading title="Get in touch" subtitle="send me" rotating={["an interview invite", "a LinkedIn message", "a coffee chat"]} />
          <ContactRows
            rows={[
              { label: "LinkedIn", sub: "Let's connect", href: personalInfo.linkedin, external: true },
              { label: "GitHub", sub: "See the code behind the projects", href: personalInfo.github, external: true },
              { label: "Email", sub: personalInfo.email, href: `mailto:${personalInfo.email}` },
              { label: "Resume", sub: "One page, PDF", href: personalInfo.resumeUrl, external: true },
            ]}
          />
        </Section>
      </main>
      <Footer />
    </div>
  );
}
