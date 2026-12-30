"use client";

import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import type { Project } from "@/content";

// The project's walkthrough video in a pop-up that wears its cover's colours. It starts by itself; closing it stops it.
export function Walkthrough({ project, open, onOpenChange }: { project: Project; open: boolean; onOpenChange: (open: boolean) => void }) {
  const { title, kind, video, cover } = project;
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        style={{ background: cover.ground, color: cover.accent }}
        // As wide as the video can be with all of it on screen, header included.
        className="max-w-[min(calc(100%-1rem),calc((100svh-7rem)*16/9))] gap-0 overflow-hidden p-0 sm:max-w-[min(calc(100%-2rem),72rem,calc((100svh-7rem)*16/9))] [&>[data-slot=dialog-close]]:hover:bg-white/15 [&>[data-slot=dialog-close]]:hover:text-current"
      >
        <header className="flex min-h-17 flex-col justify-center gap-1.5 py-3 pr-16 pl-4 sm:pl-6">
          <DialogTitle className="text-lg font-semibold tracking-[-0.02em]">{title}</DialogTitle>
          <DialogDescription className="font-mono text-[11px] tracking-[0.15em] text-current uppercase">{kind}</DialogDescription>
        </header>
        {video?.startsWith("https://") ? (
          <iframe
            src={`${video}&autoplay=1&playsinline=1`}
            title={`${title} walkthrough`}
            allow="autoplay; encrypted-media; fullscreen; picture-in-picture"
            className="aspect-video w-full bg-black"
          />
        ) : (
          <video src={video} autoPlay controls playsInline className="aspect-video w-full bg-black object-contain">
            Your browser cannot play this video.
          </video>
        )}
      </DialogContent>
    </Dialog>
  );
}
