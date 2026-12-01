import { useEffect, useRef } from "react";
import { ArrowUpRight, Github } from "lucide-react";
import { Editable } from "@/components/editable";
import { DeleteButton } from "@/components/editable-list";
import { EditableToggle } from "@/components/editable-select";
import { useEditMode } from "@/lib/edit-context";
import type { Project } from "@/lib/types";

/**
 * Demo previews keyed by project id. Files live in client/public/demos/.
 * A project without an entry gets a generated code-style backdrop.
 */
const projectMedia: Record<string, { video: string; poster: string }> = {
  "gaucho-course-optimizer": { video: "/demos/coursepick.mp4", poster: "/demos/coursepick.jpg" },
  "road-quality-mvp": { video: "/demos/road-quality.mp4", poster: "/demos/road-quality.jpg" },
};

const categoryNames: Record<string, string> = {
  SWE: "Full-stack",
  Data: "Data",
  ML: "Machine learning",
  Python: "Automation",
  Scripts: "Automation",
};

/** First category, spelled out for the card label. */
function categoryLabel(category: string) {
  const first = (category || "").split(",")[0].trim();
  return categoryNames[first] ?? first;
}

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
      className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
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

/** Backdrop for projects without a recorded demo: a faint wall of their code-ish details. */
function CodeBackdrop({ project }: { project: Project }) {
  const lines = [
    `$ git clone ${repoName(project)}`,
    ...project.techStack.map((t) => `import ${t.toLowerCase().replace(/[^a-z0-9.]+/g, "_")}`),
    ...(project.highlights ?? []).map((h) => `// ${h}`),
  ];
  return (
    <div className="absolute inset-0 bg-[hsl(60_2%_13%)]">
      <div className="hero-grid absolute inset-0 opacity-60" />
      <pre className="absolute inset-x-5 top-[28%] bottom-[46%] overflow-hidden whitespace-pre-wrap [mask-image:linear-gradient(to_bottom,black_60%,transparent)] font-mono text-[11px] leading-6 text-primary/45 transition-transform duration-700 ease-out group-hover:-translate-y-2">
        {lines.join("\n")}
      </pre>
    </div>
  );
}

/**
 * Tall project card: category + title on top, media behind, and the summary
 * with links at the bottom. Place inside a `.card-wrapper` so hovering one
 * card blurs the others.
 */
export function ProjectCard({ project, dimmed = false }: { project: Project; dimmed?: boolean }) {
  const media = projectMedia[project.id];
  const { isEditMode } = useEditMode();
  const primaryHref = project.liveUrl || project.githubUrl || undefined;

  return (
    <article
      className={`card-container group relative flex min-h-[480px] flex-col overflow-hidden rounded-2xl transition-all duration-500 ${dimmed ? "pointer-events-none opacity-50" : ""}`}
      data-testid={`card-project-${project.id}`}
    >
      {media ? <DemoVideo src={media.video} poster={media.poster} title={project.title} /> : <CodeBackdrop project={project} />}
      <div className="absolute inset-0 bg-gradient-to-b from-black/75 via-black/10 to-black/90" aria-hidden="true" />

      {/* Whole-card link (disabled while editing so text stays clickable) */}
      {primaryHref && !isEditMode && (
        <a href={primaryHref} target="_blank" rel="noopener noreferrer" className="absolute inset-0 z-10" aria-label={`Open ${project.title}`} />
      )}

      <DeleteButton table="projects" id={project.id} label="project" />

      <div className="relative z-[5] p-6">
        <p className="mb-2 font-mono text-xs uppercase tracking-wider text-white/75">{categoryLabel(project.category)}</p>
        <Editable value={project.title} table="projects" id={project.id} field="title" as="h3" className="text-2xl font-semibold leading-tight text-white" />
      </div>

      <div className="relative z-[5] mt-auto p-6 pt-0">
        <Editable
          value={project.description}
          table="projects"
          id={project.id}
          field="description"
          as="p"
          className={`mb-4 text-sm leading-relaxed text-white/80 ${isEditMode ? "" : "line-clamp-3"}`}
        />
        <p className="mb-4 font-mono text-[11px] text-white/60">{project.techStack.slice(0, 4).join(" · ")}</p>
        <EditableToggle value={project.featured} table="projects" id={project.id} field="featured" label="Featured" />
        <div className="relative z-20 flex gap-2">
          {project.liveUrl && (
            <a
              href={project.liveUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 rounded-full bg-primary px-3.5 py-1.5 text-xs font-semibold text-primary-foreground transition-opacity hover:opacity-90"
            >
              Live demo <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
          )}
          {project.githubUrl && (
            <a
              href={project.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3.5 py-1.5 text-xs font-semibold text-white backdrop-blur transition-colors hover:bg-white/25"
            >
              <Github className="h-3.5 w-3.5" /> Code
            </a>
          )}
        </div>
      </div>
    </article>
  );
}
