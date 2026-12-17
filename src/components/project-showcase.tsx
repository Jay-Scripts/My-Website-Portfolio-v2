"use client";

import dynamic from "next/dynamic";
import { useState } from "react";
import { coverLabel, ProjectCover } from "@/components/project-cover";
import type { Project } from "@/content";

// The pop-up (and its dialog library) loads on first open, so the page hydrates without it.
const ProjectGallery = dynamic(() => import("@/components/project-gallery").then((m) => m.ProjectGallery));

// Cover + its gallery pop-up. Sits above the row's stretched GitHub link (z-10).
export function ProjectShowcase({ project, index }: { project: Project; index: number }) {
  const [open, setOpen] = useState(false);
  // Where the cover was when clicked; a new one per open also remounts the gallery so its intro replays.
  const [[from, opens], setFrom] = useState<[DOMRect | null, number]>([null, 0]);
  return (
    <div className="relative z-10">
      <ProjectCover
        cover={project.cover}
        gallery={project.gallery}
        index={String(index + 1).padStart(2, "0")}
        label={coverLabel(project)}
        title={project.title}
        onOpen={project.gallery ? (r) => (setFrom([r, opens + 1]), setOpen(true)) : undefined}
      />
      {project.gallery && from && (
        <ProjectGallery key={opens} project={project} from={from} open={open} onOpenChange={setOpen} />
      )}
    </div>
  );
}
