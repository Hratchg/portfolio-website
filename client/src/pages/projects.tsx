import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import { RevealFx } from "@/components/reveal-fx";
import { Loader2 } from "lucide-react";
import { useContent } from "@/lib/use-content";
import { EditableList } from "@/components/editable-list";
import { ProjectCard } from "@/components/project-card";
import { SectionHeading } from "@/components/section-heading";
import { useEditMode } from "@/lib/edit-context";
import type { Project } from "@/lib/types";

export default function ProjectsPage() {
  const { data: projectsData, isLoading } = useContent<Project[]>("/api/content/projects");
  const { changes, addChange } = useEditMode();

  if (isLoading) {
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

  const allProjects = projectsData ?? [];

  const isDeleted = (id: string) =>
    changes.some((c) => c.type === "delete" && c.table === "projects" && c.id === id);

  const handleAddProject = () => {
    addChange({
      type: "create",
      table: "projects",
      data: { title: "New Project", description: "Description", highlights: [], techStack: [], category: "SWE", featured: false, githubUrl: null, liveUrl: null, sortOrder: allProjects.length },
    });
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1 pt-28">
        <section className="py-10 md:py-16">
          <div className="max-w-6xl mx-auto px-6">
            <SectionHeading title="Personal projects" subtitle="explore my work" />
            <EditableList table="projects" onAdd={handleAddProject} addLabel="Add Project">
              <div className="card-wrapper grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {allProjects.map((project, i) => (
                  <RevealFx key={project.id} delay={(i % 3) * 0.1} translateY={24} className="h-full [&>article]:h-full">
                    <ProjectCard project={project} dimmed={isDeleted(project.id)} />
                  </RevealFx>
                ))}
              </div>
            </EditableList>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
