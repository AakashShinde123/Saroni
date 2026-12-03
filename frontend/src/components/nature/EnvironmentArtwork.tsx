"use client";

import Image from "next/image";
import type { CSSProperties, ReactNode } from "react";
import { Graphic } from "@/components/Graphic";
import { useGraphicSrc } from "@/components/media/MediaProvider";
import { OrganicBlob } from "@/components/organic";
import { ENVIRONMENTS, type EnvironmentDef, type NatureEnvironment } from "@/lib/nature";

/* ------------------------------------------------------------------ *
 * EnvironmentArtwork — the shared core of every environment artwork.
 *
 * Renders a registry asset inside an organic mask with an offset
 * backdrop, exactly like OrganicImageFrame, but environment-aware:
 * - replaceable: assetId resolves DB/Cloudinary override → registry file
 * - fallback: `fallbackAssetId` renders if the primary slot is empty
 * - responsive: aspect + sizes + width drive the slot, never hard px
 * - background/position configurable, lazy by default, accessible via alt
 * ------------------------------------------------------------------ */
export type MaskShape = "arch" | "dome" | "blob-a" | "blob-b" | "pebble" | "leaf" | "cloud";

export function EnvironmentArtwork({
  assetId,
  fallbackAssetId,
  alt = "",
  shape = "arch",
  aspect = "4 / 5",
  backdrop,
  backdropShift = "5%, 4%",
  position = "center",
  sizes,
  priority,
  className = "",
  accentBlob,
}: {
  assetId: string;
  /** rendered instead when the primary asset has no file/override */
  fallbackAssetId?: string;
  alt?: string;
  shape?: MaskShape;
  aspect?: string;
  backdrop?: string;
  backdropShift?: string;
  /** object-position for the artwork inside the mask */
  position?: string;
  sizes?: string;
  priority?: boolean;
  className?: string;
  /** optional decorative blob behind the mask */
  accentBlob?: { shape: number; color: string; opacity?: number; className?: string };
}) {
  const primary = useGraphicSrc(assetId);
  const fallback = useGraphicSrc(fallbackAssetId ?? "");
  const src = primary || fallback || "";
  return (
    <div className={`relative ${className}`} style={{ aspectRatio: aspect }}>
      {accentBlob && (
        <OrganicBlob shape={accentBlob.shape} color={accentBlob.color} opacity={accentBlob.opacity ?? 0.5} className={`inset-[-6%] h-[112%] w-[112%] ${accentBlob.className ?? ""}`} />
      )}
      {backdrop && <div aria-hidden className={`om-${shape} absolute inset-0`} style={{ background: backdrop, transform: `translate(${backdropShift}) rotate(-3deg)` }} />}
      <div className={`om-${shape} relative h-full w-full overflow-hidden`} style={{ background: "rgba(255,255,255,0.0)" }}>
        {src ? (
          <Image
            src={src}
            alt={alt}
            fill
            priority={priority}
            loading={priority ? undefined : "lazy"}
            sizes={sizes ?? "(min-width:1024px) 380px, 90vw"}
            className="object-cover"
            style={{ objectPosition: position }}
          />
        ) : null}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ *
 * Environment presets — Forest · Ocean · Earth · Science artwork
 * Each is a thin, replaceable-asset wrapper with its own framing so
 * sections can compose them without bespoke artwork code.
 * ------------------------------------------------------------------ */
type PresetProps = {
  /** override the default registry asset */
  assetId?: string;
  alt?: string;
  aspect?: string;
  backdrop?: string | false;
  position?: string;
  sizes?: string;
  priority?: boolean;
  className?: string;
};

const baseBackdrop = (tint: string) => tint;

export function ForestBotanicalArtwork({ assetId = "ENV-FOREST-01", alt = "Layered forest composition with canopy, trunks, light rays and roots", aspect = "4 / 5", backdrop, position, sizes, priority, className }: PresetProps) {
  return (
    <EnvironmentArtwork
      assetId={assetId}
      alt={alt}
      shape="arch"
      aspect={aspect}
      backdrop={backdrop === false ? undefined : (backdrop ?? baseBackdrop("#DCE9DA"))}
      position={position}
      sizes={sizes}
      priority={priority}
      className={className}
    />
  );
}

export function OceanScienceArtwork({ assetId = "ENV-OCEAN-01", alt = "Ocean composition with surface waves, underwater light rays, kelp and sea minerals", aspect = "4 / 5", backdrop, position, sizes, priority, className }: PresetProps) {
  return (
    <EnvironmentArtwork
      assetId={assetId}
      alt={alt}
      shape="dome"
      aspect={aspect}
      backdrop={backdrop === false ? undefined : (backdrop ?? baseBackdrop("#DFF2EF"))}
      position={position}
      sizes={sizes}
      priority={priority}
      className={className}
    />
  );
}

export function MineralEarthArtwork({ assetId = "ENV-EARTH-01", alt = "Earth composition with mineral strata, crystal formations and a surface sprig", aspect = "4 / 5", backdrop, position, sizes, priority, className }: PresetProps) {
  return (
    <EnvironmentArtwork
      assetId={assetId}
      alt={alt}
      shape="blob-a"
      aspect={aspect}
      backdrop={backdrop === false ? undefined : (backdrop ?? baseBackdrop("#F2E7D5"))}
      position={position}
      sizes={sizes}
      priority={priority}
      className={className}
    />
  );
}

export function ScientificIngredientArtwork({ assetId = "ENV-SCIENCE-01", alt = "Formulation science composition with molecular rings, translucent spheres and laboratory glass", aspect = "4 / 5", backdrop, position, sizes, priority, className }: PresetProps) {
  return (
    <EnvironmentArtwork
      assetId={assetId}
      alt={alt}
      shape="blob-b"
      aspect={aspect}
      backdrop={backdrop === false ? undefined : (backdrop ?? baseBackdrop("#DFD8F4"))}
      position={position}
      sizes={sizes}
      priority={priority}
      className={className}
    />
  );
}

/* ------------------------------------------------------------------ *
 * NatureEnvironmentHero — premium environment page hero.
 * Full-bleed environment background + editorial text block + optional
 * CTAs. Content fully configurable; background is a replaceable asset.
 * ------------------------------------------------------------------ */
export function NatureEnvironmentHero({
  environment,
  eyebrow,
  title,
  description,
  primaryCta,
  secondaryCta,
  bgAssetId,
  overlay,
  align = "left",
  height = "md",
  children,
  className = "",
}: {
  environment?: NatureEnvironment;
  eyebrow?: string;
  title: ReactNode;
  description?: ReactNode;
  primaryCta?: { href: string; label: string };
  secondaryCta?: { href: string; label: string };
  /** override the environment hero background */
  bgAssetId?: string;
  overlay?: string;
  align?: "left" | "center";
  height?: "sm" | "md" | "lg";
  children?: ReactNode;
  className?: string;
}) {
  const env: EnvironmentDef | undefined = environment ? ENVIRONMENTS[environment] : undefined;
  const bg = bgAssetId ?? env?.heroAssetId ?? "SHOP-HERO-FOREST-01";
  const heights = { sm: "min-h-[300px]", md: "min-h-[420px]", lg: "min-h-[520px]" } as const;
  const padY = { sm: "py-12", md: "py-16 lg:py-20", lg: "py-24 lg:py-28" } as const;
  return (
    <section
      className={`relative overflow-hidden ${heights[height]} ${className}`}
      style={{ background: env ? `linear-gradient(120deg, ${env.tint} 0%, #FAF6EB 78%)` : "linear-gradient(120deg, #DFEDD9 0%, #FAF6EB 78%)" }}
    >
      <div aria-hidden className="absolute inset-0">
        <Graphic id={bg} ratio={false} className="absolute inset-0 h-full w-full" sizes="100vw" />
        <div className="absolute inset-0" style={{ background: overlay ?? "linear-gradient(100deg, rgba(250,246,235,0.92) 18%, rgba(250,246,235,0.45) 55%, rgba(250,246,235,0.05) 100%)" }} />
      </div>
      <div className={`container-page relative ${padY[height]}`}>
        <div className={`flex max-w-2xl flex-col ${align === "center" ? "mx-auto items-center text-center" : "items-start"}`}>
          {eyebrow && (
            <p className="eyebrow inline-flex items-center gap-3" style={{ color: env?.accent ?? "#2E7D5B" }}>
              <span className="h-px w-10" style={{ background: env?.accent ?? "#2E7D5B" }} />
              {eyebrow}
            </p>
          )}
          <h1 className="display mt-4 text-forest" style={{ fontSize: "clamp(2.2rem, 4.4vw, 3.6rem)" }}>{title}</h1>
          {description && <p className="mt-5 max-w-xl text-lg leading-relaxed text-charcoal/75">{description}</p>}
          {(primaryCta || secondaryCta) && (
            <div className="mt-8 flex flex-wrap gap-3">
              {primaryCta && <a href={primaryCta.href} className="btn btn-forest">{primaryCta.label}</a>}
              {secondaryCta && <a href={secondaryCta.href} className="btn btn-ghost text-forest">{secondaryCta.label}</a>}
            </div>
          )}
        </div>
        {children}
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ *
 * NatureOriginCard — one environment as a layered visual card
 * (used by the homepage four-dimensions editorial + ingredients page)
 * ------------------------------------------------------------------ */
export function NatureOriginCard({
  environment,
  href,
  compact = false,
  className = "",
  children,
}: {
  environment: NatureEnvironment;
  href?: string;
  compact?: boolean;
  className?: string;
  children?: ReactNode;
}) {
  const env = ENVIRONMENTS[environment];
  const art = (() => {
    switch (environment) {
      case "forest": return <ForestBotanicalArtwork aspect="4 / 4.6" backdrop={false} className="w-full" />;
      case "ocean": return <OceanScienceArtwork aspect="4 / 4.6" backdrop={false} className="w-full" />;
      case "earth": return <MineralEarthArtwork aspect="4 / 4.6" backdrop={false} className="w-full" />;
      case "science": return <ScientificIngredientArtwork aspect="4 / 4.6" backdrop={false} className="w-full" />;
    }
  })();
  const inner = (
    <>
      <div className="relative px-5 pt-5 sm:px-7">{art}</div>
      <div className="relative flex flex-1 flex-col px-5 pb-7 sm:px-7">
        <p className="eyebrow mt-5" style={{ color: env.accent }}>{env.tagline}</p>
        <h3 className="display mt-2 text-3xl text-forest sm:text-4xl">{env.label}</h3>
        {!compact && <p className="mt-3 text-sm leading-relaxed text-charcoal/70">{env.description}</p>}
        {children}
        {href && (
          <span className="mt-auto inline-flex items-center gap-2 pt-5 text-sm font-semibold" style={{ color: env.deep }}>
            Discover {env.label.toLowerCase()} <span aria-hidden>→</span>
          </span>
        )}
      </div>
    </>
  );
  const cls = `reveal reveal-scale group relative flex h-full flex-col overflow-hidden rounded-[2.5rem] shadow-[0_30px_44px_-30px_rgba(15,53,39,0.35)] ring-1 ring-forest/5 transition duration-500 hover:-translate-y-1.5 ${className}`;
  return href ? (
    <a href={href} className={cls} style={{ background: `linear-gradient(165deg, ${env.tint} 0%, #FFFFFF 130%)` }}>{inner}</a>
  ) : (
    <div className={cls} style={{ background: `linear-gradient(165deg, ${env.tint} 0%, #FFFFFF 130%)` }}>{inner}</div>
  );
}
