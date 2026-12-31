"use client";

import Image from "next/image";
import { Images, Maximize2 } from "lucide-react";
import { useState } from "react";
import { PhotoViewer } from "../ui/Photos";
import { VerifiedMark } from "../VerifiedMark";

/** The photos at the top of a property page. Any of them opens the viewer. */
export function Gallery({ photos, title, verified }: { photos: string[]; title: string; verified: boolean }) {
  const [open, setOpen] = useState<{ at: number; grid?: boolean } | null>(null);
  const n = photos.length;

  return (
    <div className="relative">
      <div className="hero-rise grid h-[270px] grid-cols-1 gap-[8px] overflow-hidden rounded-[16px] sm:h-[340px] sm:grid-cols-[1.62fr_1fr] sm:grid-rows-2 lg:h-[400px] lg:grid-cols-[1.62fr_1fr_1fr] lg:gap-[10px] lg:rounded-[18px]">
        {photos.slice(0, 5).map((src, i) => (
          <button
            key={src}
            onClick={() => setOpen({ at: i })}
            className={`gallery-tile img-zoom relative overflow-hidden ${i === 0 ? "sm:row-span-2" : i > 2 ? "hidden lg:block" : "hidden sm:block"} ${n === 4 && i === 3 ? "lg:col-span-2" : n === 3 && i > 0 ? "lg:col-span-2" : n === 2 && i === 1 ? "sm:row-span-2 lg:col-span-2" : ""}`}
            aria-label={`Open photo ${i + 1} of ${n}`}
          >
            <Image src={src} alt={i === 0 ? title : ""} fill sizes={i === 0 ? "640px" : "300px"} className="object-cover" priority={i === 0} />
            {i === 0 && <span className="absolute inset-x-0 bottom-0 h-[110px] bg-gradient-to-t from-black/35 to-transparent" />}
          </button>
        ))}
      </div>
      <div className="hero-rise pointer-events-none absolute inset-0">
        <VerifiedMark verified={verified} className="absolute top-[14px] left-[14px] !h-[31px] !text-[13px]" />
        <div className="pointer-events-auto absolute bottom-[12px] left-[12px] flex gap-[8px] lg:bottom-[16px] lg:left-[16px] lg:gap-[10px]">
          <button onClick={() => setOpen({ at: 0, grid: true })} className="gallery-pill">
            <Images className="size-[16px]" /> View all {n} photos
          </button>
          <button onClick={() => setOpen({ at: 0 })} className="gallery-pill" aria-label="Enlarge the photos">
            <Maximize2 className="size-[15px]" /> <span className="max-sm:hidden">Enlarge</span>
          </button>
        </div>
      </div>

      {open && <PhotoViewer photos={photos} title={title} start={open.at} grid={open.grid} onClose={() => setOpen(null)} />}
    </div>
  );
}
