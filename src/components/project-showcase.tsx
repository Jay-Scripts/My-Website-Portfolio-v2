"use client";

import dynamic from "next/dynamic";
import { useCallback, useState } from "react";
import { useReducedMotion } from "motion/react";
import { GalleryLaunch } from "@/components/gallery-launch";
import { coverLabel, ProjectCover } from "@/components/project-cover";
import type { Project } from "@/content";

// The pop-up (and its dialog library) loads on first open, so the page hydrates without it.
const ProjectGallery = dynamic(() => import("@/components/project-gallery").then((m) => m.ProjectGallery));

// Cover + its gallery pop-up. Sits above the row's stretched GitHub link (z-10).
export function ProjectShowcase({ project, index }: { project: Project; index: number }) {
  const [open, setOpen] = useState(false);
  // Where the cover was when clicked (the screens launch from there); each open remounts the gallery so its intro replays.
  const [[from, opens], setFrom] = useState<[DOMRect | null, number]>([null, 0]);
  // The screens' flight out of the cover; the gallery opens when they land. Skipped under reduced motion.
  const [launching, setLaunching] = useState<false | "open" | "close">(false);
  const still = useReducedMotion() ?? false;
  const landed = useCallback(() => setOpen(true), []);
  const done = useCallback(() => setLaunching(false), []);
  // Closing sends the screens back home into the cover.
  const change = useCallback((o: boolean) => (setOpen(o), !o && !still && setLaunching("close")), [still]);
  return (
    <div className="relative z-10">
      <ProjectCover
        cover={project.cover}
        gallery={project.gallery}
        index={String(index + 1).padStart(2, "0")}
        label={coverLabel(project)}
        title={project.title}
        onOpen={project.gallery ? (r) => (setFrom([r, opens + 1]), still ? setOpen(true) : setLaunching("open")) : undefined}
      />
      {project.gallery && from && (
        // Mounted (closed) at the click, so its code loads while the screens are in flight.
        <ProjectGallery key={opens} project={project} pop={!still} open={open} onOpenChange={change} />
      )}
      {project.gallery && from && launching && (
        <GalleryLaunch
          key={launching}
          closing={launching === "close"}
          from={from}
          modules={project.gallery}
          phone={project.cover.device === "phone"}
          onLanded={landed}
          onDone={done}
        />
      )}
    </div>
  );
}
