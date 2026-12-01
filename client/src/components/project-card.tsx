import { useEffect, useRef } from "react";
import { ArrowUpRight, Github, Play } from "lucide-react";
import { Editable } from "@/components/editable";
import { DeleteButton } from "@/components/editable-list";
import { EditableToggle } from "@/components/editable-select";
import type { Project } from "@/lib/types";

/**
 * Demo previews keyed by project id. Files live in client/public/demos/.
 * A project without an entry gets a generated terminal-style preview.
 */
const projectMedia: Record<string, { video: string; poster: string }> = {
  "gaucho-course-optimizer": { video: "/demos/coursepick.mp4", poster: "/demos/coursepick.jpg" },
  "road-quality-mvp": { video: "/demos/road-quality.mp4", poster: "/demos/road-quality.jpg" },
};

/** Repo name shown in the terminal preview, taken from the GitHub URL when present. */
function repoName(project: Project) {
  const fromUrl = project.githubUrl?.split("/").filter(Boolean).pop();
  return (fromUrl ?? project.id).toLowerCase();
}

/** Muted, looping preview that only plays while on screen. */
function DemoVideo({ src, poster, title }: { src: string; poster: string; title: string }) {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    const reduceMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (reduceMotion || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) video.play().catch(() => {});
        else video.pause();
      },
      { threshold: 0.25 },
    );
    observer.observe(video);
    return () => observer.disconnect();
  }, []);

  return (
    <video
      ref={ref}
      className="absolute inset-0 h-full w-full object-cover object-top transition-transform duration-700 ease-out group-hover:scale-[1.02]"
      src={src}
      poster={poster}
      muted
      loop
      playsInline
      preload="metadata"
      aria-label={`${title} demo`}
    />
  );
}

/** Terminal-window placeholder for projects without a recorded demo. */
function TerminalPreview({ project }: { project: Project }) {
  const repo = repoName(project);
  const highlights = (project.highlights ?? []).slice(0, 2);
  return (
    <div className="absolute inset-0 flex flex-col bg-[hsl(100_5%_11%)] font-mono text-[11px] leading-relaxed text-[hsl(48_20%_78%)] sm:text-xs">
      <div className="flex items-center gap-1.5 border-b border-white/5 px-4 py-2.5">
        <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
        <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
        <span className="h-2.5 w-2.5 rounded-full bg-[hsl(142_58%_54%)]" />
        <span className="ml-3 truncate text-white/35">~/{repo}</span>
      </div>
      <div className="flex flex-1 flex-col justify-start space-y-1.5 overflow-hidden px-5 py-4 [justify-content:safe_center] sm:px-8 md:text-[13px] [&>p]:shrink-0">
        <p>
          <span className="text-[hsl(142_58%_54%)]">$</span> cat README.md | head
        </p>
        <p className="font-semibold text-white/90"># {project.title}</p>
        {highlights.map((h) => (
          <p key={h} className="truncate text-white/55">
            <span className="text-[hsl(142_58%_54%)]">-</span> {h}
          </p>
        ))}
        <p className="truncate pt-1">
          <span className="text-[hsl(142_58%_54%)]">$</span> stack{" "}
          <span className="text-white/55">{project.techStack.slice(0, 4).join(" · ")}</span>
        </p>
        <p>
          <span className="text-[hsl(142_58%_54%)]">$</span> <span className="cursor-blink">▍</span>
        </p>
      </div>
    </div>
  );
}

function ProjectMedia({ project }: { project: Project }) {
  const media = projectMedia[project.id];
  return (
    <div className="relative aspect-video overflow-hidden rounded-xl border border-border bg-card">
      {media ? <DemoVideo src={media.video} poster={media.poster} title={project.title} /> : <TerminalPreview project={project} />}
      {media && (
        <span className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-full bg-black/60 px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider text-white backdrop-blur">
          <Play className="h-3 w-3 fill-current text-[hsl(142_58%_54%)]" />
          Demo
        </span>
      )}
    </div>
  );
}

function TechChips({ techStack, max = 6 }: { techStack: string[]; max?: number }) {
  return (
    <ul className="flex flex-wrap gap-x-3 gap-y-1.5 font-mono text-xs text-muted-foreground">
      {techStack.slice(0, max).map((tech) => (
        <li key={tech} className="before:mr-1 before:text-primary before:content-['#']">
          {tech}
        </li>
      ))}
    </ul>
  );
}

function ProjectLinks({ project, size = "md" }: { project: Project; size?: "sm" | "md" }) {
  const pad = size === "sm" ? "px-3 py-1.5 text-xs" : "px-4 py-2 text-sm";
  return (
    <div className="flex flex-wrap gap-2">
      {project.liveUrl && (
        <a
          href={project.liveUrl}
          target="_blank"
          rel="noopener noreferrer"
          className={`group/link inline-flex items-center gap-1.5 rounded-full bg-primary font-semibold text-primary-foreground transition-opacity hover:opacity-90 ${pad}`}
        >
          Live demo
          <ArrowUpRight className="h-4 w-4 transition-transform group-hover/link:-translate-y-0.5 group-hover/link:translate-x-0.5" />
        </a>
      )}
      {project.githubUrl && (
        <a
          href={project.githubUrl}
          target="_blank"
          rel="noopener noreferrer"
          className={`inline-flex items-center gap-1.5 rounded-full border border-border font-semibold text-foreground/90 transition-colors hover:border-primary/60 hover:text-primary ${pad}`}
        >
          <Github className="h-4 w-4" />
          Code
        </a>
      )}
    </div>
  );
}

/** Large alternating row used for featured projects on the home page. */
export function FeaturedProject({ project, index }: { project: Project; index: number }) {
  const flip = index % 2 === 1;
  const num = String(index + 1).padStart(2, "0");
  return (
    <article
      className="group relative grid items-center gap-8 md:grid-cols-12 md:gap-12"
      data-testid={`card-project-${project.id}`}
    >
      <div className={`md:col-span-7 ${flip ? "md:order-2" : ""}`}>
        <ProjectMedia project={project} />
      </div>
      <div className={`md:col-span-5 ${flip ? "md:order-1" : ""}`}>
        <p className="mb-3 font-mono text-sm text-primary">
          {num} <span className="text-muted-foreground">/ featured</span>
        </p>
        <Editable
          value={project.title}
          table="projects"
          id={project.id}
          field="title"
          as="h3"
          className="mb-4 text-2xl font-bold md:text-3xl"
        />
        <Editable
          value={project.description}
          table="projects"
          id={project.id}
          field="description"
          as="p"
          className="mb-5 leading-relaxed text-muted-foreground"
        />
        {project.highlights?.length > 0 && (
          <ul className="mb-6 space-y-2 text-sm text-foreground/85">
            {project.highlights.slice(0, 3).map((h) => (
              <li key={h} className="flex gap-2.5">
                <span className="mt-[1px] font-mono text-primary">▹</span>
                <span>{h}</span>
              </li>
            ))}
          </ul>
        )}
        <div className="mb-6">
          <TechChips techStack={project.techStack} />
        </div>
        <ProjectLinks project={project} />
      </div>
    </article>
  );
}

/** Compact card used on the Projects page grid. */
export function ProjectCard({ project, dimmed = false }: { project: Project; dimmed?: boolean }) {
  return (
    <article
      className={`group relative flex h-full flex-col rounded-2xl border border-border bg-card/60 p-3 transition-all duration-300 hover:-translate-y-1 hover:border-primary/40 hover:shadow-[0_12px_40px_-12px_hsl(var(--primary)/0.25)] ${dimmed ? "pointer-events-none opacity-50" : ""}`}
      data-testid={`card-project-${project.id}`}
    >
      <DeleteButton table="projects" id={project.id} label="project" />
      <ProjectMedia project={project} />
      <div className="flex flex-1 flex-col px-2 pb-2 pt-5">
        <div className="mb-2 flex items-start justify-between gap-2">
          <Editable value={project.title} table="projects" id={project.id} field="title" as="h3" className="text-lg font-bold" />
          {project.featured && (
            <span className="mt-1 flex-shrink-0 rounded-full border border-primary/30 px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-primary">
              Featured
            </span>
          )}
        </div>
        <Editable
          value={project.description}
          table="projects"
          id={project.id}
          field="description"
          as="p"
          className="mb-4 text-sm leading-relaxed text-muted-foreground"
        />
        <div className="mb-4">
          <TechChips techStack={project.techStack} max={5} />
        </div>
        <EditableToggle value={project.featured} table="projects" id={project.id} field="featured" label="Featured" />
        <div className="mt-auto pt-2">
          <ProjectLinks project={project} size="sm" />
        </div>
      </div>
    </article>
  );
}
