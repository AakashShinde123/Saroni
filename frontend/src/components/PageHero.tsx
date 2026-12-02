import type { ReactNode } from "react";
import { Graphic } from "@/components/Graphic";
import { OrganicBackground, OrganicWave } from "@/components/organic";

type Props = {
  eyebrow: string;
  title: ReactNode;
  intro?: ReactNode;
  /** background colour of the hero */
  bg?: string;
  /** text colour class */
  text?: string;
  /** primary decorative asset id (registry) */
  art?: string;
  art2?: string;
  /** colour used by the wave into the next section */
  next?: string;
  preset?: string;
  children?: ReactNode;
  tall?: boolean;
};

/**
 * Shared page header: art-directed per page via bg + decorative graphic slots.
 * Each page passes its own artwork ids so compositions differ.
 */
export function PageHero({ eyebrow, title, intro, bg = "#DCE9D2", text = "text-forest", art = "GLOBAL-SPRIG-A", art2 = "GLOBAL-SPRIG-B", next = "#FAF6EB", preset = "page", children, tall }: Props) {
  return (
    <section className="relative overflow-hidden" style={{ background: bg }}>
      <OrganicBackground preset={preset} className={`${tall ? "pt-20 pb-28 md:pt-28 md:pb-36" : "pt-14 pb-24 md:pt-20 md:pb-28"}`}>
        <div className="container-page relative">
          <div className="max-w-3xl">
            <p className={`eyebrow hero-rise ${text} opacity-80`}>{eyebrow}</p>
            <h1 className={`display h-section hero-rise mt-4 ${text}`} style={{ ["--d" as string]: "120ms" }}>{title}</h1>
            {intro && <p className={`hero-rise mt-6 max-w-xl text-lg leading-relaxed ${text} opacity-80`} style={{ ["--d" as string]: "240ms" }}>{intro}</p>}
            {children && <div className="hero-rise mt-8" style={{ ["--d" as string]: "360ms" }}>{children}</div>}
          </div>
          <Graphic id={art} className="sway pointer-events-none absolute -right-6 top-[-10%] hidden w-[250px] opacity-90 sm:block md:right-8 md:w-[300px] lg:w-[340px]" sizes="340px" />
          <Graphic id={art2} className="float pointer-events-none absolute bottom-[-18%] right-[22%] hidden w-[200px] opacity-70 lg:block" sizes="200px" />
        </div>
      </OrganicBackground>
      <div className="absolute inset-x-0 bottom-[-1px]"><OrganicWave variant={3} fill={next} height={64} flip /></div>
    </section>
  );
}

export function SectionHeading({ eyebrow, title, intro, tone = "light", align = "left", className = "" }: { eyebrow: string; title: ReactNode; intro?: ReactNode; tone?: "light" | "dark"; align?: "left" | "center"; className?: string }) {
  return (
    <div className={`reveal ${align === "center" ? "mx-auto text-center" : ""} max-w-3xl ${className}`}>
      <p className={`eyebrow ${tone === "dark" ? "text-champagne" : "text-botanical"}`}>{eyebrow}</p>
      <h2 className={`display h-section mt-4 ${tone === "dark" ? "text-ivory" : "text-forest"}`}>{title}</h2>
      {intro && <p className={`mt-5 text-lg leading-relaxed ${tone === "dark" ? "text-ivory/75" : "text-charcoal/70"}`}>{intro}</p>}
    </div>
  );
}
