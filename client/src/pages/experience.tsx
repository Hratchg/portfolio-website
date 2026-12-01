import { Briefcase, GraduationCap, Calendar, Code, MapPin, Mail } from "lucide-react";
import { SiLinkedin } from "react-icons/si";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import { RevealFx } from "@/components/reveal-fx";
import { Button } from "@/components/ui/button";
import { ExternalLink, Github, Star } from "lucide-react";
import { useContent } from "@/lib/use-content";
import { Editable } from "@/components/editable";
import { EditableList, DeleteButton } from "@/components/editable-list";
import { EditableBullets } from "@/components/editable-bullets";
import { EditableSelect, EditableToggle } from "@/components/editable-select";
import { useEditMode } from "@/lib/edit-context";
import type { Experience, AboutInfo, Project, Skill, PersonalInfo } from "@/lib/types";
import { Loader2 } from "lucide-react";
import {
  SiPython,
  SiDjango,
  SiJavascript,
  SiSpringboot,
  SiNodedotjs,
  SiReact,
  SiExpress,
  SiCplusplus,
  SiPhp,
  SiPostgresql,
  SiMongodb,
  SiSupabase,
  SiMariadb,
  SiAmazonrds,
  SiGithub,
  SiDocker,
  SiJira,
  SiAmazonwebservices,
  SiPostman,
  SiKubernetes,
  SiJenkins,
  SiIntellijidea,
} from "react-icons/si";
import { FaJava } from "react-icons/fa";
import type { IconType } from "react-icons";

const skillIcons: Record<string, IconType> = {
  "Python": SiPython,
  "Django": SiDjango,
  "JavaScript": SiJavascript,
  "Java": FaJava,
  "Spring Boot": SiSpringboot,
  "Node.js": SiNodedotjs,
  "React.js": SiReact,
  "Express.js": SiExpress,
  "C++": SiCplusplus,
  "PHP": SiPhp,
  "PostgreSQL": SiPostgresql,
  "MongoDB Atlas": SiMongodb,
  "Supabase": SiSupabase,
  "MariaDB/MySQL": SiMariadb,
  "AWS RDS": SiAmazonrds,
  "Git/GitHub": SiGithub,
  "Docker": SiDocker,
  "Jira": SiJira,
  "AWS": SiAmazonwebservices,
  "Postman": SiPostman,
  "Kubernetes": SiKubernetes,
  "Jenkins": SiJenkins,
  "VSCode": Code as IconType,
  "IntelliJ IDEA": SiIntellijidea,
};

function SkillCategory({
  category,
  categorySkills,
  isEditMode,
  onAddSkill,
  onDeleteSkill,
}: {
  category: Skill["category"];
  categorySkills: Skill[];
  isEditMode: boolean;
  onAddSkill: (category: Skill["category"]) => void;
  onDeleteSkill: (id: string) => void;
}) {
  return (
    <div className="space-y-4">
      <h3
        className="font-mono text-sm font-medium uppercase tracking-wider text-muted-foreground"
        data-testid={`text-skill-category-${category.toLowerCase().replace(/\//g, "-")}`}
      >
        {category}
      </h3>
      <div className="flex flex-wrap gap-2">
        {categorySkills.map((skill) => {
          const Icon = skillIcons[skill.name];
          return (
            <Badge
              key={skill.id}
              variant="outline"
              className="relative group gap-2 rounded-full border-border bg-card/50 px-3.5 py-1.5 text-sm font-medium text-foreground/90 transition-colors hover:border-primary/50 hover:text-primary [&>svg]:text-primary"
              data-testid={`badge-skill-${skill.name.toLowerCase().replace(/\s+/g, "-")}`}
            >
              {Icon && <Icon className="h-3.5 w-3.5" />}
              {skill.name}
              {isEditMode && (
                <button
                  className="ml-1 text-muted-foreground hover:text-destructive opacity-0 group-hover:opacity-100 transition-opacity"
                  onClick={() => onDeleteSkill(skill.id)}
                  aria-label={`Delete ${skill.name}`}
                >
                  <span className="text-xs leading-none">×</span>
                </button>
              )}
            </Badge>
          );
        })}
        {isEditMode && (
          <Button
            variant="outline"
            size="sm"
            className="border-dashed border border-muted-foreground/30 hover:border-primary/50 text-muted-foreground hover:text-primary h-6 text-xs"
            onClick={() => onAddSkill(category)}
          >
            + Add Skill
          </Button>
        )}
      </div>
    </div>
  );
}

export default function ExperiencePage() {
  const { data: experiencesData, isLoading: expLoading } = useContent<Experience[]>("/api/content/experiences");
  const { data: aboutInfoData, isLoading: aboutLoading } = useContent<AboutInfo>("/api/content/about");
  const { data: skillsData, isLoading: skillsLoading } = useContent<Skill[]>("/api/content/skills");
  const { data: personalInfo, isLoading: piLoading } = useContent<PersonalInfo>("/api/content/personal-info");
  const { changes, addChange, isEditMode } = useEditMode();

  if (expLoading || aboutLoading || skillsLoading || piLoading) {
    return (
      <div className="min-h-screen flex flex-col">
        <Navbar />
        <main className="flex-1 pt-20 flex items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </main>
        <Footer />
      </div>
    );
  }

  const experiences = experiencesData ?? [];
  const aboutInfo = aboutInfoData;
  const skills = skillsData ?? [];

  const isDeleted = (table: string, id: string) =>
    changes.some((c) => c.type === "delete" && c.table === table && c.id === id);

  const groupedSkills = skills.reduce(
    (acc, skill) => {
      if (!acc[skill.category]) {
        acc[skill.category] = [];
      }
      acc[skill.category].push(skill);
      return acc;
    },
    {} as Record<Skill["category"], Skill[]>
  );

  const categoryOrder: Skill["category"][] = [
    "Languages/Frameworks",
    "Database Technologies",
    "Cloud/Dev Tools",
  ];

  const handleAddExperience = () => {
    addChange({
      type: "create",
      table: "experiences",
      data: { role: "New Role", organization: "Organization", location: "Location", startDate: "Start", endDate: "Present", bullets: ["Description"], sortOrder: (experiencesData?.length ?? 0) },
    });
  };

  const handleAddSkill = (category: Skill["category"]) => {
    addChange({
      type: "create",
      table: "skills",
      data: { name: "New Skill", category, sortOrder: (skills.filter((s) => s.category === category).length) },
    });
  };

  const handleDeleteSkill = (id: string) => {
    if (confirm("Delete this skill?")) {
      addChange({ type: "delete", table: "skills", id });
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1 pt-24">
        {personalInfo && (
          <section className="py-12 md:py-20">
            <div className="max-w-6xl mx-auto px-6">
              <div className="flex flex-col-reverse md:flex-row md:items-center gap-10 md:gap-16">
                <div className="flex-1">
                  <RevealFx delay={0} translateY={16}>
                    <p className="mb-3 font-mono text-sm text-primary">// experience</p>
                    <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight leading-[1.05]">
                      {personalInfo.name}
                    </h1>
                  </RevealFx>
                  <RevealFx delay={0.1} translateY={16}>
                    <p className="mt-4 font-mono text-lg md:text-xl text-foreground/90">
                      Data Scientist <span className="text-primary">·</span> Software Engineer
                    </p>
                  </RevealFx>

                  <RevealFx delay={0.2} translateY={16}>
                    <p className="text-base md:text-lg text-muted-foreground leading-relaxed mt-6 max-w-2xl">
                      I recently graduated from UCSB with a degree in Data Science and Statistics. I work with full-stack development, machine learning with an emphasis on natural language processing, data collection and cleaning. This site includes my work experience and information on projects I've worked on. Please feel free to reach out always looking forward to connecting.
                    </p>
                  </RevealFx>

                  <RevealFx delay={0.3} translateY={16}>
                    <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3 text-sm">
                      <span className="inline-flex items-center gap-1.5 text-muted-foreground">
                        <MapPin className="h-4 w-4 text-primary" />
                        California, USA
                      </span>
                      <span className="font-mono text-xs text-muted-foreground">
                        English <span className="text-primary">/</span> Armenian <span className="text-primary">/</span> Arabic
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-2 mt-6">
                      {[
                        { href: personalInfo.linkedin, label: "LinkedIn", icon: <SiLinkedin className="h-4 w-4" />, ext: true },
                        { href: `mailto:${personalInfo.email}`, label: "Email", icon: <Mail className="h-4 w-4" />, ext: false },
                        { href: personalInfo.github, label: "GitHub", icon: <Github className="h-4 w-4" />, ext: true },
                      ].map((l) => (
                        <a
                          key={l.label}
                          href={l.href}
                          {...(l.ext ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                          className="inline-flex items-center gap-2 rounded-full border border-border px-4 py-2 text-sm font-semibold transition-colors hover:border-primary/60 hover:text-primary"
                        >
                          {l.icon}
                          {l.label}
                        </a>
                      ))}
                    </div>
                  </RevealFx>
                </div>

                <RevealFx delay={0.1} translateY={16} className="flex-shrink-0">
                  <div className="relative mx-auto w-36 md:w-56">
                    <div className="absolute inset-0 translate-x-2 translate-y-2 rounded-full border-2 border-primary/60" aria-hidden="true" />
                    <div className="relative aspect-square overflow-hidden rounded-full border border-border">
                      <img src="/profile.jpg" alt={personalInfo.name} className="w-full h-full object-cover" />
                    </div>
                  </div>
                </RevealFx>
              </div>
            </div>
          </section>
        )}

        <section className="py-12 md:py-20">
          <div className="max-w-6xl mx-auto px-6">
            <RevealFx translateY={20}>
              <p className="mb-3 font-mono text-sm text-primary">// where I've worked</p>
              <h2
                className="text-3xl md:text-4xl font-bold mb-12 md:mb-16"
                data-testid="text-experience-page-heading"
              >Work Experience</h2>
            </RevealFx>

            <EditableList table="experiences" onAdd={handleAddExperience} addLabel="Add Experience">
              <ol className="relative border-l border-border ml-1.5 md:ml-0 space-y-14">
                {experiences.map((exp) => (
                  <li key={exp.id} className="relative pl-8 md:pl-12">
                    <span
                      className="absolute -left-[7px] top-2 h-3.5 w-3.5 rounded-full border-2 border-primary bg-background"
                      aria-hidden="true"
                    />
                    <RevealFx translateY={20}>
                      <div
                        data-testid={`card-experience-${exp.id}`}
                        className={`relative group ${isDeleted("experiences", exp.id) ? "opacity-50 pointer-events-none" : ""}`}
                      >
                        <DeleteButton table="experiences" id={exp.id} label="experience" />
                        <p className="font-mono text-xs uppercase tracking-wider text-primary mb-2">
                          <Editable value={exp.startDate} table="experiences" id={exp.id} field="startDate" as="span" /> — <Editable value={exp.endDate} table="experiences" id={exp.id} field="endDate" as="span" />
                        </p>
                        <div className="flex flex-col md:flex-row md:justify-between md:items-baseline gap-1 mb-4">
                          <div>
                            <Editable
                              value={exp.role}
                              table="experiences"
                              id={exp.id}
                              field="role"
                              as="h3"
                              className="font-bold text-xl md:text-2xl"
                              data-testid={`text-experience-role-${exp.id}`}
                            />
                            <Editable
                              value={exp.organization}
                              table="experiences"
                              id={exp.id}
                              field="organization"
                              as="p"
                              className="text-primary font-semibold mt-0.5"
                              data-testid={`text-experience-org-${exp.id}`}
                            />
                          </div>
                          <p className="text-muted-foreground text-sm md:text-right inline-flex items-center gap-1.5">
                            <MapPin className="h-3.5 w-3.5" />
                            <Editable value={exp.location} table="experiences" id={exp.id} field="location" as="span" />
                          </p>
                        </div>

                        <EditableBullets bullets={exp.bullets as string[]} table="experiences" id={exp.id} field="bullets" className="max-w-3xl leading-relaxed" />
                      </div>
                    </RevealFx>
                  </li>
                ))}
              </ol>
            </EditableList>
          </div>
        </section>

        <section className="py-12 md:py-20">
          <div className="max-w-6xl mx-auto px-6">
            <RevealFx translateY={20}>
              <p className="mb-3 font-mono text-sm text-primary">// education</p>
              <h2
                className="text-3xl md:text-4xl font-bold mb-12"
                data-testid="text-education-heading"
              >
                Education
              </h2>
            </RevealFx>

            {aboutInfo && (
              <RevealFx translateY={20}>
                <div className="max-w-3xl rounded-2xl border border-border bg-card/50 p-6 md:p-8">
                  <div className="flex flex-col sm:flex-row items-start gap-5">
                    <div className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                      <GraduationCap className="h-6 w-6" />
                    </div>
                    <div className="space-y-3">
                      <h3 className="font-bold text-xl" data-testid="text-edu-school">
                        {aboutInfo.education.school}
                      </h3>
                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                        <span className="text-primary font-semibold" data-testid="text-edu-degree">
                          {aboutInfo.education.degree}
                        </span>
                        <span className="font-mono text-sm text-muted-foreground">{aboutInfo.education.period}</span>
                        <span className="font-mono text-sm text-muted-foreground" data-testid="text-edu-gpa">
                          GPA {aboutInfo.education.gpa}
                        </span>
                      </div>
                      <div data-testid="text-edu-coursework">
                        <p className="font-mono text-xs uppercase tracking-wider text-muted-foreground mb-2">Relevant coursework</p>
                        <div className="flex flex-wrap gap-1.5">
                          {aboutInfo.education.coursework.map((c) => (
                            <span key={c} className="rounded-full bg-secondary px-2.5 py-0.5 text-xs text-foreground/85">{c}</span>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </RevealFx>
            )}
          </div>
        </section>

        <section id="skills" className="py-12 md:py-20">
          <div className="max-w-6xl mx-auto px-6">
            <RevealFx translateY={20}>
              <p className="mb-3 font-mono text-sm text-primary">// toolbox</p>
              <h2
                className="text-3xl md:text-4xl font-bold mb-12"
                data-testid="text-skills-heading"
              >
                Technical Skills
              </h2>
            </RevealFx>

            <div className="space-y-10">
              {categoryOrder.map((category, j) => (
                <RevealFx key={category} delay={j * 0.08} translateY={20}>
                  <SkillCategory
                    category={category}
                    categorySkills={(groupedSkills[category] || []).filter((s) => !isDeleted("skills", s.id))}
                    isEditMode={isEditMode}
                    onAddSkill={handleAddSkill}
                    onDeleteSkill={handleDeleteSkill}
                  />
                </RevealFx>
              ))}
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
