"use client";

import Image from "next/image";
import type { CSSProperties, ReactNode } from "react";
import { Graphic } from "@/components/Graphic";
import { useGraphicSrc } from "@/components/media/MediaProvider";

/* ------------------------------------------------------------------ *
 * OrganicDefs — SVG clipPaths (objectBoundingBox) used by .om-* classes.
 * Render once in the root layout.
 * ------------------------------------------------------------------ */
const CLIPS: Record<string, string> = {
  "om-arch": "M0,1 V0.46 C0,0.2 0.22,0 0.5,0 C0.78,0 1,0.2 1,0.46 V1 Z",
  "om-dome": "M0,1 V0.5 C0,0.22 0.2,0.02 0.5,0.02 C0.8,0.02 1,0.22 1,0.5 V0.9 C1,0.97 0.9,1 0.8,0.98 C0.6,0.94 0.4,1.02 0.2,0.98 C0.08,0.96 0,0.96 0,1Z",
  "om-blob-a": "M0.52,0.01 C0.8,-0.02 0.99,0.18 0.98,0.46 C0.97,0.74 0.88,0.98 0.58,0.99 C0.3,1 0.02,0.86 0.01,0.56 C0,0.26 0.25,0.04 0.52,0.01Z",
  "om-blob-b": "M0.3,0.04 C0.5,-0.04 0.78,0.06 0.92,0.24 C1.04,0.42 0.94,0.66 0.84,0.82 C0.72,1.02 0.46,1.02 0.28,0.92 C0.08,0.82 -0.04,0.62 0.02,0.4 C0.06,0.22 0.14,0.12 0.3,0.04Z",
  "om-pebble": "M0.5,0 C0.78,0 1,0.16 1,0.5 C1,0.84 0.8,1 0.5,1 C0.2,1 0,0.84 0,0.5 C0,0.16 0.22,0 0.5,0Z",
  "om-leaf": "M0,1 C0,0.5 0.3,0.05 1,0 C1,0.5 0.72,0.95 0,1Z",
  "om-cloud": "M0.18,0.98 C0.04,0.98 -0.02,0.76 0.1,0.64 C0.04,0.46 0.2,0.34 0.32,0.4 C0.34,0.18 0.58,0.08 0.7,0.26 C0.84,0.1 1.04,0.28 0.94,0.5 C1.04,0.62 1,0.96 0.82,0.98 C0.6,1.02 0.4,0.98 0.18,0.98Z",
  "om-wave": "M0,0 H1 V0.86 C0.86,1.02 0.7,0.78 0.52,0.9 C0.34,1.02 0.16,0.8 0,0.92Z",
  "om-tile-0": "M0.07,0.1 C0.2,-0.02 0.45,0.05 0.62,0.02 C0.82,-0.01 0.97,0.06 0.98,0.26 C1,0.46 0.95,0.6 0.98,0.78 C1,0.96 0.84,1.01 0.6,0.98 C0.4,0.96 0.22,1.02 0.08,0.95 C-0.02,0.9 0.02,0.72 0,0.5 C-0.02,0.3 -0.01,0.2 0.07,0.1Z",
  "om-tile-1": "M0.04,0.06 C0.25,-0.02 0.5,0.1 0.74,0.03 C0.92,-0.02 1,0.12 0.99,0.32 C0.98,0.52 1.01,0.72 0.95,0.88 C0.9,1.02 0.7,0.96 0.5,0.97 C0.3,0.98 0.12,1.02 0.04,0.9 C-0.02,0.78 0.03,0.58 0,0.38 C-0.01,0.2 -0.01,0.1 0.04,0.06Z",
  "om-tile-2": "M0.12,0 H0.88 C0.96,0 1,0.08 1,0.18 V0.62 C1,0.84 0.9,0.94 0.72,0.97 C0.52,1.01 0.32,0.9 0.16,0.97 C0.05,1.01 0,0.9 0,0.74 V0.16 C0,0.06 0.05,0 0.12,0Z",
  "om-tile-3": "M0.1,0.05 C0.3,-0.03 0.55,0.04 0.8,0.02 C0.94,0.01 1,0.1 1,0.26 C1,0.5 0.96,0.72 0.97,0.88 C0.98,1.02 0.8,1 0.58,0.97 C0.36,0.94 0.18,1.02 0.06,0.94 C-0.03,0.86 0.04,0.66 0,0.46 C-0.02,0.28 0,0.12 0.1,0.05Z",
  "om-tile-4": "M0.06,0.12 C0.12,0 0.34,0.06 0.55,0.04 C0.76,0.02 0.98,-0.03 1,0.2 C1.02,0.44 0.96,0.62 0.98,0.82 C1,1.02 0.76,0.99 0.54,0.97 C0.34,0.95 0.12,1.04 0.03,0.9 C-0.03,0.78 0.03,0.6 0,0.42 C-0.01,0.3 0.02,0.2 0.06,0.12Z",
  "om-tile-5": "M0.02,0.18 C0,0.04 0.14,0 0.3,0.04 C0.5,0.09 0.7,-0.03 0.86,0.03 C1.02,0.1 0.99,0.3 1,0.5 C1.01,0.7 0.98,0.88 0.9,0.96 C0.76,1.04 0.52,0.94 0.32,0.98 C0.12,1.02 0,0.96 0.01,0.78 C0.02,0.56 0.04,0.34 0.02,0.18Z",
  "om-panel-a": "M0.03,0.06 C0.18,-0.02 0.34,0.06 0.52,0.03 C0.72,0 0.9,-0.03 0.98,0.1 C1.02,0.2 0.98,0.4 0.99,0.58 C1,0.78 1.01,0.9 0.94,0.96 C0.82,1.04 0.64,0.94 0.46,0.97 C0.28,1 0.12,1.04 0.04,0.94 C-0.03,0.84 0.02,0.66 0,0.48 C-0.02,0.3 -0.02,0.14 0.03,0.06Z",
  "om-panel-b": "M0.05,0.1 C0.1,0 0.3,0.05 0.5,0.03 C0.7,0.01 0.9,-0.02 0.97,0.08 C1.03,0.18 0.98,0.5 1,0.7 C1.02,0.9 0.9,1.01 0.7,0.98 C0.5,0.95 0.3,1.03 0.12,0.97 C-0.02,0.92 0.02,0.7 0,0.5 C-0.01,0.3 0.01,0.2 0.05,0.1Z",
  "om-panel-c": "M0,0.12 C0,0.02 0.1,0 0.2,0.03 C0.4,0.09 0.6,-0.03 0.8,0.02 C0.94,0.05 1,0.1 1,0.24 V0.8 C1,0.94 0.9,1 0.78,0.97 C0.58,0.92 0.4,1.04 0.2,0.98 C0.08,0.95 0,0.92 0,0.8Z",
};

export function OrganicDefs() {
  return (
    <svg width="0" height="0" aria-hidden="true" focusable="false" style={{ position: "absolute" }}>
      <defs>
        {Object.entries(CLIPS).map(([id, d]) => (
          <clipPath key={id} id={id} clipPathUnits="objectBoundingBox">
            <path d={d} />
          </clipPath>
        ))}
      </defs>
    </svg>
  );
}

export type MaskShape = "arch" | "dome" | "blob-a" | "blob-b" | "pebble" | "leaf" | "cloud" | "wave";

/* ------------------------------------------------------------------ *
 * OrganicBlob — a single soft liquid silhouette (200×200 viewBox)
 * ------------------------------------------------------------------ */
const BLOBS = [
  "M44.7,-51.3C57.5,-41.7,67.3,-27.1,70.2,-10.9C73.1,5.3,69.1,23.1,59.1,36.1C49.1,49.1,33.1,57.3,15.6,62.4C-1.9,67.5,-20.9,69.5,-36.5,62.3C-52.1,55.1,-64.3,38.7,-68.9,20.5C-73.5,2.3,-70.5,-17.7,-60.7,-33.2C-50.9,-48.7,-34.3,-59.7,-17.4,-64.2C-0.5,-68.7,31.9,-60.9,44.7,-51.3Z",
  "M39.6,-47.2C50.9,-36.9,59.2,-24.1,63.4,-9C67.7,6.1,67.9,23.5,59.9,36.4C51.9,49.3,35.7,57.7,18.5,62.5C1.3,67.3,-16.9,68.5,-31.7,61.4C-46.5,54.3,-58,38.9,-64.2,21.4C-70.4,3.9,-71.3,-15.7,-63.2,-30.6C-55.1,-45.5,-38,-55.7,-21.7,-63.6C-5.4,-71.5,10.2,-77.1,23.4,-72.4C36.6,-67.7,28.3,-57.5,39.6,-47.2Z",
  "M47.3,-58.4C59.6,-47.6,66.4,-30.6,68.7,-13.2C71,4.2,68.8,22,59.9,35.6C51,49.2,35.4,58.6,18.1,64.4C0.8,70.2,-18.2,72.4,-33.6,65.5C-49,58.6,-60.8,42.6,-66.4,24.9C-72,7.2,-71.4,-12.2,-63.1,-27.4C-54.8,-42.6,-38.8,-53.6,-23,-62.5C-7.2,-71.4,8,-78.2,22.8,-74.6C37.6,-71,35,-69.2,47.3,-58.4Z",
  "M36.8,-44.5C47.2,-35.4,55.1,-23.2,59.3,-9.2C63.5,4.8,64,20.6,56.4,31.8C48.8,43,33.1,49.6,17.1,55.3C1.1,61,-15.2,65.8,-29.5,60.9C-43.8,56,-56.1,41.4,-62.1,24.8C-68.1,8.2,-67.8,-10.4,-60.3,-24.4C-52.8,-38.4,-38.1,-47.8,-23.4,-55.5C-8.7,-63.2,5.9,-69.2,18.6,-65.3C31.3,-61.4,26.4,-53.6,36.8,-44.5Z",
  "M52.4,-61.5C65.2,-50.5,71.1,-30.8,72.2,-12.3C73.3,6.2,69.6,23.5,59.9,35.9C50.2,48.3,34.5,55.8,17.6,62.6C0.7,69.4,-17.4,75.5,-32.6,70C-47.8,64.5,-60.1,47.4,-66.1,29.3C-72.1,11.2,-71.8,-8,-64.8,-23.6C-57.8,-39.2,-44.1,-51.2,-29.5,-61.6C-14.9,-72,0.6,-80.8,15.8,-78.6C31,-76.4,39.6,-72.5,52.4,-61.5Z",
  "M33.3,-40.5C43.9,-31.2,54,-21.8,59.7,-9.3C65.4,3.2,66.7,18.8,59.7,30.2C52.7,41.6,37.4,48.8,21.8,54.4C6.2,60,-9.7,64,-24.3,59.9C-38.9,55.8,-52.2,43.6,-59.4,28.5C-66.6,13.4,-67.7,-4.6,-61.8,-19.2C-55.9,-33.8,-43,-45,-29.5,-53.6C-16,-62.2,-1.9,-68.2,8.5,-65.7C18.9,-63.2,22.7,-49.8,33.3,-40.5Z",
  "M43.1,-52.9C54.2,-42.3,60.2,-27.1,63.2,-11.2C66.2,4.7,66.2,21.3,58.1,33.2C50,45.1,33.8,52.3,17.2,58.4C0.6,64.5,-16.5,69.5,-31.4,64.3C-46.3,59.1,-59,43.7,-65.1,26.3C-71.2,8.9,-70.7,-10.5,-62.8,-25.6C-54.9,-40.7,-39.6,-51.5,-24.6,-60C-9.6,-68.5,5.1,-74.7,18.7,-71.4C32.3,-68.1,32,-63.5,43.1,-52.9Z",
  "M38.5,-47.6C49.5,-37.5,57.9,-25.1,62.2,-10.6C66.5,3.9,66.7,20.6,58.9,32.4C51.1,44.2,35.3,51.1,19.1,57.3C2.9,63.5,-13.7,69,-28.3,64.4C-42.9,59.8,-55.5,45.1,-62.4,28.3C-69.3,11.5,-70.5,-7.4,-63.9,-22.1C-57.3,-36.8,-42.9,-47.3,-28.5,-56.9C-14.1,-66.5,0.3,-75.2,13.3,-72.5C26.3,-69.8,27.5,-57.7,38.5,-47.6Z",
];

export function OrganicBlob({
  shape = 0, color = "#E0C37E", opacity = 1, rotate = 0, className = "", style, animate = true, delay = 0, flip = false,
}: {
  shape?: number; color?: string; opacity?: number; rotate?: number; className?: string; style?: CSSProperties; animate?: boolean; delay?: number; flip?: boolean;
}) {
  return (
    <svg
      viewBox="-100 -100 200 200"
      aria-hidden="true"
      className={`pointer-events-none absolute ${animate ? "drift-organic" : ""} ${className}`}
      style={{ ["--d" as string]: `${delay}s`, ...style }}
    >
      <g transform={`rotate(${rotate}) scale(${flip ? -1 : 1} 1)`}>
        <path d={BLOBS[shape % BLOBS.length]} fill={color} fillOpacity={opacity} />
      </g>
    </svg>
  );
}

/* ------------------------------------------------------------------ *
 * OrganicWave — SVG wave edge (fills the TOP region; flip fills bottom)
 * ------------------------------------------------------------------ */
const WAVES = [
  "M0,0 H1440 V50 C1200,120 1000,0 720,50 C440,100 240,10 0,70 Z",
  "M0,0 H1440 V80 C1260,20 1080,110 880,70 C660,25 480,110 260,70 C150,48 60,40 0,60Z",
  "M0,0 H1440 V30 C1300,100 1100,120 900,80 C700,40 560,20 360,60 C200,92 90,100 0,60Z",
  "M0,0 H1440 V60 Q1260,120 1080,70 T720,70 T360,70 T0,70Z",
];
export function OrganicWave({ variant = 0, fill = "#FAF6EB", flip = false, className = "", height = 90 }: { variant?: number; fill?: string; flip?: boolean; className?: string; height?: number }) {
  return (
    <svg viewBox="0 0 1440 120" preserveAspectRatio="none" aria-hidden="true" className={`block w-full ${className}`} style={{ height, transform: flip ? "rotate(180deg)" : undefined }}>
      <path d={WAVES[variant % WAVES.length]} fill={fill} />
    </svg>
  );
}

/* ------------------------------------------------------------------ *
 * CurvedSectionDivider — sits BETWEEN two sections.
 * from = colour of section above, to = colour of section below.
 * ------------------------------------------------------------------ */
export function CurvedSectionDivider({ from, to, variant = 0, height = 90, className = "" }: { from: string; to: string; variant?: number; height?: number; className?: string }) {
  return (
    <div aria-hidden="true" className={`relative z-10 -my-px w-full overflow-hidden leading-[0] ${className}`} style={{ background: to }}>
      <OrganicWave variant={variant} fill={from} height={height} />
    </div>
  );
}

/* ------------------------------------------------------------------ *
 * OrganicImageFrame — photograph in an organic mask with offset backdrop
 * ------------------------------------------------------------------ */
export function OrganicImageFrame({
  src, assetId, alt = "", shape = "blob-a", aspect = "4 / 5", backdrop, backdropShift = "5%, 4%", sizes, priority, className = "", imgClassName = "", children,
}: {
  src?: string; /** registry asset id — resolves DB/Cloudinary override, falls back to the shipped file */
  assetId?: string; alt?: string; shape?: MaskShape; aspect?: string; backdrop?: string; backdropShift?: string; sizes?: string; priority?: boolean; className?: string; imgClassName?: string; children?: ReactNode;
}) {
  const resolved = useGraphicSrc(assetId ?? "") || src || "";
  return (
    <div className={`relative ${className}`} style={{ aspectRatio: aspect }}>
      {backdrop && <div aria-hidden className={`om-${shape} absolute inset-0`} style={{ background: backdrop, transform: `translate(${backdropShift}) rotate(-3deg)` }} />}
      <div className={`om-${shape} relative h-full w-full overflow-hidden`}>
        {resolved ? (
          <Image src={resolved} alt={alt} fill priority={priority} sizes={sizes ?? "(min-width:1024px) 40vw, 90vw"} className={`object-cover ${imgClassName}`} />
        ) : null}
        {children}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ *
 * BotanicalMask — tinted arch / dome / pebble that hosts an illustration
 * ------------------------------------------------------------------ */
export function BotanicalMask({ shape = "arch", tint = "#DCF0E1", className = "", children, ring = true }: { shape?: "arch" | "dome" | "pebble" | "blob-a" | "cloud"; tint?: string; className?: string; children?: ReactNode; ring?: boolean }) {
  return (
    <div className={`relative ${className}`}>
      <div className={`om-${shape} absolute inset-0`} style={{ background: `radial-gradient(120% 90% at 50% 100%, ${tint} 40%, color-mix(in srgb, ${tint} 70%, white) 100%)` }} />
      {ring && <div aria-hidden className={`om-${shape} absolute inset-[7%] opacity-60`} style={{ background: "rgba(255,255,255,0.35)" }} />}
      <div className="relative h-full w-full">{children}</div>
    </div>
  );
}

/* ------------------------------------------------------------------ *
 * LayeredIllustrationFrame — blob + illustration + sparkles, stacked
 * ------------------------------------------------------------------ */
export function LayeredIllustrationFrame({
  assetId, blobShape = 0, blobColor = "#E0C37E", blobOpacity = 0.7, className = "", sizes, priority, rotate = 0, overlayAssetId, overlayClassName = "",
}: {
  assetId: string; blobShape?: number; blobColor?: string; blobOpacity?: number; className?: string; sizes?: string; priority?: boolean; rotate?: number; overlayAssetId?: string; overlayClassName?: string;
}) {
  return (
    <div className={`relative ${className}`}>
      <OrganicBlob shape={blobShape} color={blobColor} opacity={blobOpacity} rotate={rotate} className="inset-[-8%] h-[116%] w-[116%]" />
      <Graphic id={assetId} className="relative z-10 w-full" sizes={sizes} priority={priority} />
      {overlayAssetId && <Graphic id={overlayAssetId} className={`absolute z-20 ${overlayClassName}`} sizes={sizes} />}
    </div>
  );
}

/* ------------------------------------------------------------------ *
 * OrganicBackground — art-directed blob presets per section
 * ------------------------------------------------------------------ */
type BlobSpec = { shape: number; color: string; opacity: number; className: string; rotate?: number; delay?: number };
const PRESETS: Record<string, BlobSpec[]> = {
  hero: [
    { shape: 1, color: "#E0C37E", opacity: 0.55, className: "right-[-10%] top-[-18%] w-[62%]", rotate: 20 },
    { shape: 3, color: "#DFD8F4", opacity: 0.9, className: "right-[16%] bottom-[-26%] w-[36%]", delay: 2 },
    { shape: 5, color: "#ECC9C4", opacity: 0.8, className: "left-[-8%] bottom-[-20%] w-[32%]", delay: 4 },
    { shape: 0, color: "#B7CBA9", opacity: 0.7, className: "left-[28%] top-[-24%] w-[26%]", rotate: 60, delay: 1 },
  ],
  goals: [
    { shape: 2, color: "#DCF0E1", opacity: 0.8, className: "left-[-10%] top-[10%] w-[34%]" },
    { shape: 6, color: "#ECC9C4", opacity: 0.5, className: "right-[-8%] bottom-[-8%] w-[30%]", delay: 3 },
  ],
  campaign: [
    { shape: 4, color: "#1D5C42", opacity: 0.9, className: "left-[-14%] top-[-30%] w-[52%]" },
    { shape: 7, color: "#D9A441", opacity: 0.22, className: "right-[-8%] bottom-[-34%] w-[56%]", rotate: 30, delay: 2 },
    { shape: 0, color: "#6FB5AC", opacity: 0.16, className: "left-[34%] bottom-[-30%] w-[28%]", delay: 4 },
  ],
  newArrivals: [
    { shape: 3, color: "#ECC9C4", opacity: 0.6, className: "right-[-10%] top-[-12%] w-[40%]" },
    { shape: 1, color: "#DFD8F4", opacity: 0.7, className: "left-[-12%] bottom-[-18%] w-[34%]", delay: 2 },
  ],
  newsletter: [
    { shape: 0, color: "#E0C37E", opacity: 0.55, className: "right-[-8%] top-[-30%] w-[48%]" },
    { shape: 5, color: "#FAF6EB", opacity: 0.5, className: "left-[-6%] bottom-[-40%] w-[40%]", delay: 3 },
  ],
  page: [
    { shape: 1, color: "#E0C37E", opacity: 0.35, className: "right-[-8%] top-[-30%] w-[40%]" },
    { shape: 5, color: "#B7CBA9", opacity: 0.5, className: "left-[-8%] bottom-[-40%] w-[30%]", delay: 2 },
  ],
};
export function OrganicBackground({ preset = "page", className = "", children, blobs }: { preset?: keyof typeof PRESETS | string; className?: string; children?: ReactNode; blobs?: BlobSpec[] }) {
  const list = blobs ?? PRESETS[preset] ?? PRESETS.page;
  return (
    <div className={`relative isolate ${className}`}>
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
        {list.map((b, i) => (
          <OrganicBlob key={i} shape={b.shape} color={b.color} opacity={b.opacity} rotate={b.rotate} delay={b.delay} className={b.className} />
        ))}
      </div>
      {children}
    </div>
  );
}
