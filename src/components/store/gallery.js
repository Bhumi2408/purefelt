"use client";

import { useState } from "react";
import Img from "../img";

export default function Gallery({ images, name, badge }) {
  const [at, setAt] = useState(0);
  const current = images[at] || images[0];
  return (
    <div className="lg:sticky lg:top-28 lg:self-start">
      <div className="relative aspect-square overflow-hidden rounded-3xl bg-gradient-to-b from-blush to-[#fbf1ea]">
        {badge && <span className="absolute top-5 left-5 z-10 rounded-full bg-cocoa px-3.5 py-1 text-sm font-medium text-cream">{badge}</span>}
        {current ? (
          <Img key={current.src} image={current} alt={current.alt || name} eager sizes="(min-width:1024px) 52vw, 100vw" className={`[animation:fade-in_.35s] ${current.cover ? "object-cover" : "object-contain p-[7%]"}`} />
        ) : (
          <span className="grid size-full place-items-center text-muted">Photo coming soon</span>
        )}
      </div>
      {images.length > 1 && (
        <ul className="mt-4 flex gap-3 overflow-x-auto p-1">
          {images.map((img, i) => (
            <li key={img.src + i}>
              <button type="button" onClick={() => setAt(i)} aria-label={`View photo ${i + 1} of ${images.length}`} aria-current={i === at} className="relative block size-20 cursor-pointer overflow-hidden rounded-xl bg-blush ring-1 ring-line transition aria-[current=true]:ring-2 aria-[current=true]:ring-copper">
                <Img image={img} alt="" sizes="80px" className={img.cover ? "object-cover" : "object-contain p-1.5"} />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
