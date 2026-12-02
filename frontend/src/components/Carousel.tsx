"use client";

import { useRef, type ReactNode } from "react";
import { Icon } from "@/components/ui/Icon";

/** Smooth scroll-snap carousel with arrow controls (no animation library). */
export function Carousel({ children, className = "", arrowTone = "forest" }: { children: ReactNode; className?: string; arrowTone?: "forest" | "ivory" }) {
  const ref = useRef<HTMLDivElement>(null);
  const go = (dir: 1 | -1) => {
    const el = ref.current;
    if (!el) return;
    el.scrollBy({ left: dir * Math.max(320, el.clientWidth * 0.8), behavior: "smooth" });
  };
  const tone = arrowTone === "forest" ? "border-forest/30 text-forest hover:bg-forest hover:text-ivory" : "border-ivory/40 text-ivory hover:bg-ivory hover:text-forest";
  return (
    <div className={className}>
      <div className="mb-6 hidden justify-end gap-3 md:flex">
        <button type="button" aria-label="Previous" onClick={() => go(-1)} className={`grid h-12 w-12 place-items-center rounded-full border transition ${tone}`}>
          <Icon name="arrowLeft" size={20} />
        </button>
        <button type="button" aria-label="Next" onClick={() => go(1)} className={`grid h-12 w-12 place-items-center rounded-full border transition ${tone}`}>
          <Icon name="arrow" size={20} />
        </button>
      </div>
      <div ref={ref} className="no-scrollbar -mx-5 flex snap-x snap-mandatory gap-5 overflow-x-auto scroll-smooth px-5 pb-6 md:-mx-8 md:gap-7 md:px-8">
        {children}
      </div>
    </div>
  );
}
