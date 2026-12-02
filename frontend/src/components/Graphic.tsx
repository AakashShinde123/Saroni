"use client";

import Image from "next/image";
import type { CSSProperties } from "react";
import { getAsset } from "@/lib/graphics";
import { useGraphicSrc } from "@/components/media/MediaProvider";

type Props = {
  /** Asset registry id, e.g. "HOME-HERO-02" (see src/lib/graphics.ts) */
  id: string;
  className?: string;
  style?: CSSProperties;
  sizes?: string;
  priority?: boolean;
  alt?: string;
  /** override the registry fit rule */
  fit?: "contain" | "cover";
  /** true (default): reserve the slot using the asset's target aspect ratio.
   *  false: fill the parent box instead (parent must be positioned + sized). */
  ratio?: boolean;
  imgClassName?: string;
};

/**
 * The single graphic-slot component. Slot geometry comes from the registry's
 * target dimensions, so swapping the file never changes layout.
 * Source resolution: database/Cloudinary override (Admin → Graphics) first,
 * then the local registry default.
 */
export function Graphic({ id, className = "", style, sizes, priority, alt = "", fit, ratio = true, imgClassName = "" }: Props) {
  const a = getAsset(id);
  const src = useGraphicSrc(id);
  const f = fit ?? a.fit;
  return (
    <div
      data-asset-id={id}
      className={`${/\b(absolute|fixed|sticky)\b/.test(className) ? "" : "relative"} ${className}`}
      style={ratio ? { aspectRatio: `${a.w} / ${a.h}`, ...style } : style}
      aria-hidden={alt ? undefined : true}
    >
      <Image
        src={src || a.path}
        alt={alt}
        fill
        priority={priority}
        sizes={sizes ?? "(min-width: 1024px) 40vw, 80vw"}
        className={`${f === "cover" ? "object-cover" : "object-contain"} ${imgClassName}`}
        draggable={false}
      />
    </div>
  );
}
