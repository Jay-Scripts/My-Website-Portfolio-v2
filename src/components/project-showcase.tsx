"use client";

import dynamic from "next/dynamic";
import { useCallback, useState } from "react";
import { useStill } from "@/lib/use-still";
import { GalleryLaunch } from "@/components/gallery-launch";
import { coverLabel, ProjectCover } from "@/components/project-cover";
import type { Project } from "@/content";

// The pop-up (and its dialog library) loads on first open, so the page hydrates without it.
const ProjectGallery = dynamic(() => import("@/components/project-gallery").then((m) => m.ProjectGallery));

// Cover + its gallery pop-up. Sits above the row's stretched GitHub link (z-10).
export function ProjectShowcase({ project }: { project: Project }) {
  const [open, setOpen] = useState(false);
  // The clicked cover (the screens leave from it and come home to it); each open remounts the gallery so its intro replays.
  const [[card, opens], setCard] = useState<[HTMLElement | null, number]>([null, 0]);
  // The screens' flight out of the cover; the gallery opens when they land. Skipped under reduced motion.
  const [launching, setLaunching] = useState<false | "open" | "close">(false);
  // The cover is empty while its screens are out: from the click until the last one has flown home.
  const [away, setAway] = useState(false);
  const still = useStill();
  const landed = useCallback(() => setOpen(true), []);
  const home = useCallback(() => setAway(false), []);
  const done = useCallback(() => setLaunching(false), []);
  // Closing sends the screens back home into the cover.
  const change = useCallback((o: boolean) => (setOpen(o), !o && (still ? setAway(false) : setLaunching("close"))), [still]);
  return (
    <div className="relative z-10">
      <ProjectCover
        cover={project.cover}
        gallery={project.gallery}
        label={coverLabel(project)}
        title={project.title}
        away={away}
        onOpen={project.gallery ? (el) => (setCard([el, opens + 1]), still ? setOpen(true) : (setAway(true), setLaunching("open"))) : undefined}
      />
      {project.gallery && card && (
        // Mounted (closed) at the click, so its code loads while the screens are in flight.
        <ProjectGallery key={opens} project={project} pop={!still} open={open} onOpenChange={change} />
      )}
      {project.gallery && card && launching && (
        <GalleryLaunch
          key={launching}
          closing={launching === "close"}
          card={card}
          modules={project.gallery}
          phone={project.cover.device === "phone"}
          onLanded={launching === "close" ? home : landed}
          onDone={done}
        />
      )}
    </div>
  );
}
