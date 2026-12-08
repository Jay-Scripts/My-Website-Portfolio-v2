"use client";

import { useState } from "react";
import { ProjectCover } from "@/components/project-cover";
import { ProjectGallery } from "@/components/project-gallery";
import type { Project } from "@/content";

// Cover + its gallery pop-up. Sits above the row's stretched GitHub link (z-10).
export function ProjectShowcase({ project, index }: { project: Project; index: number }) {
  const [open, setOpen] = useState(false);
  const label = project.gallery
    ? `${project.cover.device === "phone" ? "Mobile app" : "Web app"} · ${project.year}`
    : `Website · ${project.year}`;

  return (
    <div className="relative z-10">
      <ProjectCover
        cover={project.cover}
        gallery={project.gallery}
        index={String(index + 1).padStart(2, "0")}
        label={label}
        title={project.title}
        onOpen={project.gallery ? () => setOpen(true) : undefined}
      />
      {project.gallery && <ProjectGallery project={project} open={open} onOpenChange={setOpen} />}
    </div>
  );
}
