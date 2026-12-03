'use client';

import Link from "next/link";
import { Factory, Lock, Sprout, Tag } from "lucide-react";
import { Graphic } from "@/components/Graphic";
import { ProductStage } from "@/components/ProductStage";
import { Icon } from "@/components/ui/Icon";
import { OrganicBackground, OrganicBlob, OrganicImageFrame, OrganicWave } from "@/components/organic";
import { goalForSlug, type Goal, type StoreProduct } from "@/lib/catalog";
import { ENVIRONMENTS } from "@/lib/nature";

type CategoryLite = { id: string; name: string; slug: string; _count?: { products?: number } };

/* ------------------------------ 04 HERO ------------------------------ */
export function Hero({ products, categories }: { products: StoreProduct[]; categories: CategoryLite[] }) {
  const pick = (i: number) => products[i];
  const left = pick(0);
  const mid = pick(1);
  const right = pick(2);
  return (
    <section className="relative overflow-hidden" style={{ background: "linear-gradient(115deg,#F0EAF7 0%,#F7F3E9 48%,#DCD3EE 100%)" }}>
      <div aria-hidden className="absolute inset-0"><Graphic id="HOME-HERO-BG-01" ratio={false} className="absolute inset-0 h-full w-full opacity-80" sizes="100vw" /></div>
      <OrganicBackground preset="hero" className="lg:min-h-[740px]">
        <div className="container-page grid items-center gap-6 pb-24 pt-8 lg:min-h-[720px] lg:grid-cols-[42fr_58fr] lg:gap-4 lg:pb-20 lg:pt-4">
          {/* text */}
          <div className="relative z-30">
            <p className="eyebrow hero-rise inline-flex items-center gap-3 text-violet-dark"><span className="h-px w-10 bg-violet" />Botanical science · Daily rituals</p>
            <h1 className="display h-hero hero-rise mt-5 text-forest" style={{ ["--d" as string]: "140ms" }}>
              Wellness, rooted in nature. <em className="text-violet-dark">Refined by science.</em>
            </h1>
            <p className="hero-rise mt-6 max-w-md text-lg leading-relaxed text-charcoal/75" style={{ ["--d" as string]: "280ms" }}>
              Saroni presents Welnaceuticals — authentic Ayurvedic care from EBNL, formulated for everyday rituals and made to fit real life.
            </p>
            <div className="hero-rise mt-8 flex flex-wrap gap-3" style={{ ["--d" as string]: "420ms" }}>
              <Link href="/products" className="btn btn-forest">Shop all products <Icon name="arrow" size={18} /></Link>
              <Link href="/ingredients" className="btn btn-ghost text-forest">Explore ingredients</Link>
            </div>
            {categories.length > 0 && (
              <div className="hero-rise mt-9" style={{ ["--d" as string]: "560ms" }}>
                <p className="eyebrow mb-3 text-[0.68rem] text-charcoal/55">Shop by collection</p>
                <div className="flex flex-wrap gap-2">
                  {categories.slice(0, 6).map((c, i) => {
                    const g = goalForSlug(c.slug, i);
                    return (
                      <Link key={c.slug} href={`/categories/${c.slug}`} className="rounded-full px-4 py-2 text-[0.82rem] font-semibold transition hover:-translate-y-0.5 hover:shadow-md" style={{ background: g.bg, color: g.ink }}>{c.name}</Link>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* visual composition */}
          <div className="relative mx-auto w-full max-w-[660px] lg:max-w-none">
            <div className="relative mx-auto aspect-[640/640] w-full max-w-[640px] lg:mr-0">
              {/* artwork */}
              <div className="hero-unveil absolute right-[0%] top-[2%] z-10 w-[62%]" style={{ ["--d" as string]: "200ms" }}>
                <OrganicImageFrame assetId="HOME-HERO-01" alt="Illustrated botanical composition with warm light, leaves and natural ingredients" shape="arch" aspect="400 / 540" backdrop="#172B49" priority sizes="(min-width:1024px) 400px, 62vw" />
              </div>
              {/* floating ingredient chips */}
              <div className="hero-grow float absolute right-[-2%] top-[40%] z-30 w-[19%]" style={{ ["--d" as string]: "900ms" }}>
                <div className="om-pebble aspect-square p-[10%]" style={{ background: "#DFD8F4" }}><Graphic id="ING-ASHWAGANDHA-01" ratio={false} className="h-full w-full" sizes="120px" /></div>
              </div>
              <div className="hero-grow float absolute left-[46%] top-[-1%] z-30 w-[15%]" style={{ ["--d" as string]: "1100ms" }}>
                <div className="om-pebble aspect-square p-[10%]" style={{ background: "#F0EAF7" }}><Graphic id="ING-TURMERIC-01" ratio={false} className="h-full w-full" sizes="100px" /></div>
              </div>
              {/* multidimensional nature accents — subtle ocean water + earth mineral */}
              <div className="hero-grow float absolute left-[30%] top-[30%] z-30 hidden w-[13%] sm:block" style={{ ["--d" as string]: "1250ms" }}>
                <div className="om-pebble aspect-square p-[8%]" style={{ background: "#DFF2EF" }}><Graphic id="SCI-MINERAL-01" ratio={false} className="h-full w-full" sizes="90px" /></div>
              </div>
              <OrganicBlob shape={2} color="#172B49" opacity={0.9} className="-right-[6%] top-[6%] h-[64%] w-[52%]" delay={2} />
              {/* product trio — real featured products, placeholder packs until images are supplied */}
              {left && mid && right && (
                <div className="absolute bottom-[-2%] left-[4%] z-30 h-[56%] w-[92%]" data-parallax="-0.04">
                  <div className="hero-rise absolute bottom-0 left-0 w-[40%] -rotate-6" style={{ ["--d" as string]: "700ms" }}><ProductStage product={left} priority sizes="260px" radiusOverride="1.6rem" className="w-full drop-shadow-[0_28px_26px_rgba(15,53,39,0.3)]" /></div>
                  <div className="hero-rise absolute bottom-[-3%] left-[28%] z-10 w-[48%]" style={{ ["--d" as string]: "850ms" }}><ProductStage product={mid} priority sizes="300px" radiusOverride="1.8rem" className="w-full drop-shadow-[0_34px_30px_rgba(15,53,39,0.35)]" /></div>
                  <div className="hero-rise absolute bottom-0 right-0 w-[40%] rotate-6" style={{ ["--d" as string]: "1000ms" }}><ProductStage product={right} priority sizes="260px" radiusOverride="1.6rem" className="w-full drop-shadow-[0_28px_26px_rgba(15,53,39,0.3)]" /></div>
                </div>
              )}
            </div>
          </div>
        </div>
      </OrganicBackground>
      <div className="absolute inset-x-0 bottom-[-1px] z-20"><OrganicWave variant={1} fill="#F7F3E9" flip height={70} /></div>
    </section>
  );
}

/* --------------------------- 05 TRUST STRIP ---------------------------
   Same approved copy; icons now lean nature-and-science and each card
   carries one of the four environment tints (forest/ocean/earth/science). */
const TRUST = [
  { icon: <Factory size={22} strokeWidth={1.8} />, title: "Manufactured by EBNL", text: "Saroni products are made by EBNL (VedaCeuticals).", tint: "#DCF0E1", ink: "#1D5C42" },
  { icon: <Sprout size={22} strokeWidth={1.8} />, title: "Botanical-first formulas", text: "Every ingredient named, with the plant part used.", tint: "#E7DDF2", ink: "#4A3F7A" },
  { icon: <Tag size={22} strokeWidth={1.8} />, title: "Transparent pricing", text: "MRP and selling price shown on every product.", tint: "#DFF2EF", ink: "#14556B" },
  { icon: <Lock size={22} strokeWidth={1.8} />, title: "Secure account & checkout", text: "Your details stay private and protected.", tint: "#F2E7D5", ink: "#7A5530" },
];
export function TrustStrip() {
  return (
    <section className="relative z-30 -mt-14 pb-6 md:-mt-16">
      <div className="container-page">
        <div className="reveal grid gap-px overflow-hidden rounded-[2rem] bg-forest/10 shadow-[0_30px_60px_-30px_rgba(15,53,39,0.4)] sm:grid-cols-2 lg:grid-cols-4">
          {TRUST.map((t) => (
            <div key={t.title} className="flex items-start gap-4 bg-white px-6 py-6">
              <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full" style={{ background: t.tint, color: t.ink }}>{t.icon}</span>
              <div>
                <p className="font-serif text-lg leading-tight text-forest">{t.title}</p>
                <p className="mt-1 text-[0.82rem] leading-snug text-charcoal/65">{t.text}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* -------------------------- 06 WELLNESS GOALS -------------------------- */
const TILE_LAYOUT = [
  "lg:col-span-5 lg:h-[400px]", "lg:col-span-4 lg:h-[400px]", "lg:col-span-3 lg:h-[400px]",
  "lg:col-span-3 lg:h-[330px]", "lg:col-span-4 lg:h-[330px]", "lg:col-span-5 lg:h-[330px]",
  "lg:col-span-4 lg:h-[330px]", "lg:col-span-8 lg:h-[330px]",
];
const ART_W = ["w-[52%]", "w-[54%]", "w-[44%]", "w-[50%]", "w-[52%]", "w-[46%]", "w-[48%]", "w-[40%]"];
const TILE_TEXT = ["text-4xl lg:text-5xl", "text-4xl", "text-3xl lg:text-4xl", "text-3xl lg:text-4xl", "text-4xl", "text-4xl lg:text-5xl", "text-4xl", "text-4xl lg:text-5xl"];

export function WellnessGoals({ categories }: { categories: CategoryLite[] }) {
  if (categories.length === 0) return null;
  return (
    <section className="relative overflow-hidden bg-ivory pb-24 pt-14 md:pt-20">
      <OrganicBackground preset="goals">
        <div className="container-page">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div className="reveal max-w-2xl">
              <p className="eyebrow text-botanical">Shop by collection</p>
              <h2 className="display h-section mt-4 text-forest">Find the ritual that <em className="text-botanical">fits your day</em></h2>
            </div>
            <p className="reveal max-w-sm text-charcoal/70" style={{ ["--d" as string]: "120ms" }}>Every Saroni collection — each one a doorway into a different part of your everyday routine.</p>
          </div>
          <div className="mt-12 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-12 lg:gap-6">
            {categories.slice(0, 8).map((c, i) => {
              const g: Goal = goalForSlug(c.slug, i);
              const count = c._count?.products ?? 0;
              return (
                <div key={c.slug} className={`reveal reveal-scale h-[250px] drop-shadow-[0_26px_26px_rgba(15,53,39,0.16)] sm:h-[290px] ${TILE_LAYOUT[i % TILE_LAYOUT.length]}`} style={{ ["--d" as string]: `${i * 90}ms` }}>
                  <Link
                    href={`/categories/${c.slug}`}
                    aria-label={`Shop ${c.name}`}
                    className={`om-tile-${g.shape} group relative block h-full w-full overflow-hidden p-7 lg:p-9`}
                    style={{ background: `linear-gradient(145deg, ${g.bg} 15%, ${g.bg2} 135%)`, color: g.ink }}
                  >
                    <OrganicBlob shape={i + 1} color="#fff" opacity={0.28} className="-bottom-[25%] -right-[10%] h-[85%] w-[70%]" delay={i} />
                    <div className="relative z-10 flex h-full max-w-[60%] flex-col">
                      <p className="eyebrow text-[0.66rem] opacity-75">{g.short} · {ENVIRONMENTS[g.environment].label}</p>
                      <h3 className={`display mt-3 ${TILE_TEXT[i % TILE_TEXT.length]}`}>{c.name}</h3>
                      <p className="mt-3 hidden text-sm leading-snug opacity-80 lg:block">{g.blurb}</p>
                      <span className="mt-auto inline-flex items-center gap-3 text-sm font-semibold">
                        <span className="grid h-10 w-10 place-items-center rounded-full bg-white/70 transition group-hover:translate-x-1" style={{ color: g.deep }}><Icon name="arrow" size={18} /></span>
                        {count} {count === 1 ? "product" : "products"}
                      </span>
                    </div>
                    <Graphic id={g.assetId} className={`absolute -bottom-[4%] -right-[3%] z-10 ${ART_W[i % ART_W.length]} transition duration-700 ease-out group-hover:-rotate-3 group-hover:scale-[1.07]`} sizes="(min-width:1024px) 300px, 50vw" />
                  </Link>
                </div>
              );
            })}
          </div>
        </div>
      </OrganicBackground>
    </section>
  );
}
