"use client";

/**
 * PRODUCT IMAGE STAGE — Saroni two-layer product composition
 * ----------------------------------------------------------
 * Layer 1: independently controlled DECORATIVE BACKGROUND
 *          (circle / blob / arch / soft-square, own color, gradient,
 *           opacity, size, position — never merged with the image)
 * Layer 2: the PRODUCT IMAGE itself (transparent PNG/WebP packshot today,
 *          square JPEG photo shots in the meantime) rendered object-contain
 *          with configurable scale, position, padding and shadow.
 *
 * The decorative background is NOT replaced by the product image: it stays a
 * separate DOM layer so either can be swapped independently from the Design
 * Studio. All geometry comes from the card config (CMS-published), never
 * hardcoded per component.
 *
 * Props (all optional, all overridable by the admin Product Card Designer):
 *   imageScale · imagePositionX · imagePositionY · imageMaxWidth ·
 *   imageMaxHeight · imageShadow · imagePadding · backgroundShape ·
 *   backgroundColor · backgroundGradient · backgroundOpacity ·
 *   backgroundSize · backgroundPosition
 */
import Image from "next/image";
import { useState } from "react";
import { Packshot } from "@/components/Packshot";
import { useCardConfig } from "@/components/design/DesignProvider";
import { goalForProduct } from "@/lib/catalog";
import type { StoreProduct } from "@/lib/catalog";
import type { CardStageConfig, CardPreset, CardShadow, HoverEffect } from "@/lib/design-defaults";

/* --------------- Layer 1: decorative background shapes --------------- */
const SHAPE_RADIUS: Record<Exclude<CardPreset, "transparent">, string> = {
  "organic-circle": "50%",
  "organic-blob": "62% 38% 54% 46% / 52% 56% 44% 48%",
  arch: "999px 999px 18px 18px",
  "soft-square": "34%",
};

function DecorativeBackground({ config, className = "" }: { config: CardStageConfig; className?: string }) {
  if (config.preset === "transparent") return null;
  const background = config.backgroundGradient
    ? `linear-gradient(150deg, ${config.backgroundColor} 0%, ${config.backgroundColor2} 100%)`
    : config.backgroundColor;
  return (
    <div
      aria-hidden
      data-stage-bg={config.preset}
      className={`absolute ${className}`}
      style={{
        borderRadius: SHAPE_RADIUS[config.preset],
        background,
        opacity: config.backgroundOpacity,
        width: `${config.backgroundSize}%`,
        height: `${config.preset === "organic-circle" ? config.backgroundSize : config.backgroundSize * 1.04}%`,
        left: `${config.backgroundPositionX}%`,
        top: `${config.backgroundPositionY}%`,
        transform: "translate(-50%, -50%)",
      }}
    />
  );
}

/* ------------------------- shadow / hover maps ------------------------ */
const SHADOWS: Record<CardShadow, string> = {
  none: "none",
  soft: "0 10px 28px -18px rgba(15,53,39,0.35)",
  lifted: "0 24px 44px -20px rgba(15,53,39,0.45)",
};

const HOVER: Record<HoverEffect, string> = {
  lift: "group-hover:-translate-y-1.5",
  zoom: "group-hover:scale-[1.02]",
  none: "",
};

export function ProductImageStage({
  product,
  className = "",
  sizes = "(min-width:1024px) 320px, 70vw",
  priority = false,
  /** radius override for small surfaces (compact cards, hero trio) */
  radiusOverride,
  shadowOverride,
  /** explicit config override (Product Card Designer previews) */
  configOverride,
  /** scale multiplier relative to the configured image scale (small surfaces) */
  fitHint = 1,
  imgClassName = "",
}: {
  product: StoreProduct;
  className?: string;
  sizes?: string;
  priority?: boolean;
  radiusOverride?: string;
  shadowOverride?: CardShadow;
  configOverride?: Partial<CardStageConfig>;
  fitHint?: number;
  imgClassName?: string;
}) {
  const published = useCardConfig(product.category?.slug ?? null);
  const config = { ...published, ...(configOverride ?? {}) };
  const [imgFailed, setImgFailed] = useState(false);
  const showImage = Boolean(product.imageUrl) && !imgFailed;

  const radius = radiusOverride ?? `${config.cardRadius}px`;
  const shadow = SHADOWS[shadowOverride ?? config.cardShadow];
  const scale = Math.min(1.6, Math.max(0.3, config.imageScale * fitHint));

  return (
    <div
      className={`group/stage relative aspect-[1/1.05] overflow-hidden transition duration-500 ease-out ${HOVER[config.hoverEffect]} ${className}`}
      style={{
        borderRadius: radius,
        background: config.cardBackground === "transparent" ? "transparent" : config.cardBackground,
        boxShadow: shadow,
      }}
    >
      {/* ── Layer 1: independent decorative background ── */}
      <DecorativeBackground config={config} />

      {/* ── Layer 2: the product image (transparent packshot layered above) ── */}
      <div
        className="absolute"
        style={{
          width: `${config.imageMaxWidth}%`,
          height: `${config.imageMaxHeight}%`,
          left: `${config.imagePositionX}%`,
          top: `${config.imagePositionY}%`,
          transform: "translate(-50%, -50%)",
          padding: `${config.imagePadding}%`,
        }}
      >
        {showImage ? (
          <div className={`relative h-full w-full ${imgClassName}`}>
            <Image
              src={product.imageUrl as string}
              alt={product.name}
              fill
              sizes={sizes}
              priority={priority}
              onError={() => setImgFailed(true)}
              className="object-contain"
              style={{
                transform: `scale(${scale})`,
                filter: config.imageShadow
                  ? "drop-shadow(0 18px 16px rgba(15,53,39,0.24))"
                  : undefined,
              }}
            />
          </div>
        ) : (
          <div
            className="h-full w-full"
            style={{
              transform: `scale(${scale})`,
              filter: config.imageShadow ? "drop-shadow(0 14px 12px rgba(15,53,39,0.2))" : undefined,
            }}
          >
            <Packshot product={product} sizes={sizes} priority={priority} className="h-full w-full" />
          </div>
        )}
      </div>
    </div>
  );
}

/* Back-compat alias — the rest of the codebase imports ProductStage. */
export function ProductStage(props: Parameters<typeof ProductImageStage>[0]) {
  return <ProductImageStage {...props} />;
}

/** Category tint helper reused by badges/eyebrows (kept from the goal system). */
export function goalAccent(product: StoreProduct) {
  return goalForProduct(product);
}
