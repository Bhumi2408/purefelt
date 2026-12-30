"use client";

import { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";
import Img from "../img";

/** Banner film. The cover image shows first, and stays for visitors who prefer less motion. */
export default function HeroVideo({ src, poster }) {
  const ref = useRef(null);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const v = ref.current;
    if (!v || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    v.muted = true;
    v.play().catch(() => {});
  }, []);

  return (
    <>
      <Img image={poster} eager className="object-cover object-[78%_50%] sm:object-center" sizes="100vw" />
      {src && (
        <>
          <video
            ref={ref}
            src={src}
            muted
            loop
            playsInline
            preload="metadata"
            aria-hidden
            onPlaying={() => setPlaying(true)}
            onPause={() => setPlaying(false)}
            className={`hero-film absolute inset-0 size-full object-cover object-[72%_50%] transition-opacity duration-700 sm:object-center ${playing ? "opacity-100" : "opacity-0"}`}
          />
          <button
            type="button"
            onClick={() => (playing ? ref.current.pause() : ref.current.play())}
            aria-label={playing ? "Pause banner video" : "Play banner video"}
            className="absolute right-4 bottom-4 z-20 grid size-10 cursor-pointer place-items-center rounded-full bg-cream/75 text-cocoa backdrop-blur-sm transition-colors hover:bg-cream lg:right-8"
          >
            {playing ? <Pause size={16} strokeWidth={1.7} /> : <Play size={16} strokeWidth={1.7} />}
          </button>
        </>
      )}
    </>
  );
}
