"use client";

import Link from "next/link";
import { Graphic } from "@/components/Graphic";
import { OrganicBlob } from "@/components/organic";
import { ENVIRONMENTS, type NatureEnvironment } from "@/lib/nature";

/* ------------------------------------------------------------------ *
 * NatureEditorialBanner — the four-environment storytelling strip.
 * Full-bleed ENV-BANNER-01 artwork (forest → ocean → earth → science)
 * with an editorial overlay and four labelled destinations.
 * Background is a single replaceable registry asset.
 * variant: "full-bleed" (own dark section) | "strip" (rounded card to
 * embed inside a light section, as on the homepage NatureDimensions).
 * ------------------------------------------------------------------ */
export function NatureEditorialBanner({
  eyebrow = "One Saroni, four natural worlds",
  title,
  intro,
  cta = { href: "/science", label: "Explore our science" },
  bgAssetId = "ENV-BANNER-01",
  variant = "full-bleed",
  className = "",
}: {
  eyebrow?: string;
  title?: React.ReactNode;
  intro?: string;
  cta?: { href: string; label: string } | null;
  bgAssetId?: string;
  variant?: "full-bleed" | "strip";
  className?: string;
}) {
  const strip = variant === "strip";
  const body = (
    <>
      <div aria-hidden className="absolute inset-0">
        <Graphic id={bgAssetId} ratio={false} className="absolute inset-0 h-full w-full opacity-90" sizes="100vw" />
        <div
          className="absolute inset-0"
          style={{
            background: strip
              ? "linear-gradient(180deg, rgba(15,53,39,0.42) 0%, rgba(15,53,39,0.02) 45%, rgba(15,53,39,0.45) 100%)"
              : "linear-gradient(180deg, rgba(15,53,39,0.82) 0%, rgba(15,53,39,0.28) 45%, rgba(15,53,39,0.88) 100%)",
          }}
        />
      </div>
      <div className={`relative ${strip ? "flex h-full items-center justify-center px-6" : "container-page py-16 lg:py-24"}`}>
        <div className={strip ? "max-w-xl text-center" : "mx-auto max-w-2xl text-center"}>
          {!strip && <p className="eyebrow text-aqua">{eyebrow}</p>}
          <h2
            className={`display mt-4 text-4xl sm:text-5xl ${strip ? "mt-0 font-serif text-2xl leading-snug text-ivory [text-shadow:0_2px_18px_rgba(15,53,39,0.65)] sm:text-3xl" : ""}`}
            style={strip ? undefined : { fontSize: "clamp(2.2rem, 4.6vw, 3.4rem)" }}
          >
            {title ?? (strip
              ? <>The science of nature — <em className="text-aqua">wherever nature keeps it</em></>
              : <>Forest, ocean, earth — <em className="text-aqua">and the science between</em></>)}
          </h2>
          {intro && <p className="mt-5 text-lg leading-relaxed text-ivory/80">{intro}</p>}
          {cta && !strip && <Link href={cta.href} className="btn btn-gold mt-8">{cta.label}</Link>}
        </div>
      </div>
      {!strip && (
        <div className="container-page relative pb-16">
          <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
            {(Object.keys(ENVIRONMENTS) as NatureEnvironment[]).map((key) => {
              const env = ENVIRONMENTS[key];
              return (
                <Link
                  key={key}
                  href={key === "science" ? "/science" : `/ingredients?origin=${key}`}
                  className="group rounded-[1.6rem] bg-white/10 px-4 py-5 text-center ring-1 ring-white/20 backdrop-blur-[2px] transition duration-300 hover:bg-white/20"
                >
                  <span className="mx-auto block h-2.5 w-2.5 rounded-full transition group-hover:scale-125" style={{ background: env.accent }} />
                  <span className="mt-3 block font-serif text-xl">{env.label}</span>
                  <span className="mt-1 block text-[0.72rem] uppercase tracking-[0.14em] text-ivory/70">{env.tagline}</span>
                </Link>
              );
            })}
          </div>
        </div>
      )}
    </>
  );
  return strip ? (
    <div className={`reveal reveal-scale relative overflow-hidden rounded-[2.5rem] shadow-[0_36px_54px_-34px_rgba(15,53,39,0.45)] ring-1 ring-forest/10 ${className}`}>
      <div aria-hidden className="relative h-[240px] sm:h-[300px] lg:h-[340px]">{body}</div>
    </div>
  ) : (
    <section className={`relative overflow-hidden bg-forest text-ivory ${className}`}>{body}</section>
  );
}

/* ------------------------------------------------------------------ *
 * ScienceVisualization — diagram presentation card (molecular, marine,
 * mineral, botanical-lab diagrams). Light or dark tone panels.
 * ------------------------------------------------------------------ */
export function ScienceVisualization({
  assetId,
  eyebrow,
  title,
  caption,
  tone = "light",
  background,
  href,
  linkLabel = "Learn more",
  accentBlob,
  className = "",
}: {
  assetId: string;
  eyebrow: string;
  title: React.ReactNode;
  caption?: string;
  tone?: "light" | "dark";
  background?: string;
  href?: string;
  linkLabel?: string;
  accentBlob?: { shape: number; color: string; opacity?: number };
  className?: string;
}) {
  const dark = tone === "dark";
  return (
    <div
      className={`reveal relative flex h-full flex-col overflow-hidden rounded-[2rem] px-6 pb-8 pt-9 sm:px-8 ${dark ? "text-ivory" : "text-charcoal"} ${className}`}
      style={{
        background: background ?? (dark ? "linear-gradient(165deg,#14556B,#0E3E50)" : "linear-gradient(165deg,#FFFFFF,#F6F1E7)"),
        boxShadow: "0 26px 40px -30px rgba(15,53,39,0.4)",
        ["--tw-ring-color" as string]: "rgba(15,53,39,0.06)",
      }}
    >
      {accentBlob && <OrganicBlob shape={accentBlob.shape} color={accentBlob.color} opacity={accentBlob.opacity ?? 0.35} className="-right-12 -top-16 w-56" />}
      <p className="eyebrow relative" style={{ color: dark ? "#8DD6D0" : "#1D5C42" }}>{eyebrow}</p>
      <h3 className={`display relative mt-2 text-2xl sm:text-3xl ${dark ? "text-ivory" : "text-forest"}`}>{title}</h3>
      <div className="relative mt-5">
        <Graphic id={assetId} className="w-full" sizes="(min-width:1024px) 420px, 90vw" />
      </div>
      {caption && <p className={`relative mt-4 text-sm leading-snug ${dark ? "text-ivory/70" : "text-charcoal/60"}`}>{caption}</p>}
      {href && (
        <Link href={href} className={`relative mt-auto inline-flex items-center gap-2 pt-5 text-sm font-semibold ${dark ? "text-aqua" : "text-botanical"}`}>
          {linkLabel} <span aria-hidden>→</span>
        </Link>
      )}
    </div>
  );
}
