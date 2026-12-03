import type { Metadata } from "next";
import Link from "next/link";
import { Graphic } from "@/components/Graphic";
import { PageHero } from "@/components/PageHero";
import { BotanicalMask, OrganicBlob } from "@/components/organic";
import { INGREDIENTS, DISCLAIMER } from "@/lib/catalog";
import {
  BOTANICAL_PRODUCTS,
  ENVIRONMENTS,
  MARINE_NOTE,
  NATURE_INGREDIENTS,
  ORIGIN_GROUPS,
  type IngredientOriginEntry,
} from "@/lib/nature";

export const metadata: Metadata = { title: "Ingredients" };

const MAX_PRODUCTS = 4;

function OriginChip({ entry }: { entry: IngredientOriginEntry }) {
  const env = ENVIRONMENTS[entry.origin];
  return (
    <span
      className="inline-block rounded-full px-3 py-1 text-[0.64rem] font-semibold uppercase tracking-[0.14em]"
      style={{ background: `${env.accent}22`, color: env.deep }}
    >
      {entry.originGroup === "active" ? "Formulated active" : entry.originGroup === "mineral" ? "Mineral" : "Botanical"} · {env.label}
    </span>
  );
}

function ProductChips({ products }: { products: string[] }) {
  if (products.length === 0) return null;
  return (
    <div className="mt-5">
      <p className="text-[0.66rem] font-semibold uppercase tracking-[0.14em] text-charcoal/45">Found in</p>
      <div className="mt-2 flex flex-wrap gap-1.5">
        {products.slice(0, MAX_PRODUCTS).map((name) => (
          <Link key={name} href="/products" className="rounded-full bg-white/80 px-3 py-1 text-[0.72rem] font-medium text-forest ring-1 ring-forest/10 transition hover:bg-mint">
            {name}
          </Link>
        ))}
        {products.length > MAX_PRODUCTS && (
          <span className="rounded-full px-2 py-1 text-[0.7rem] text-charcoal/50">+{products.length - MAX_PRODUCTS} more</span>
        )}
      </div>
    </div>
  );
}

function MineralArticle({ entry, flip = false }: { entry: IngredientOriginEntry; flip?: boolean }) {
  return (
    <article
      id={entry.slug}
      className={`reveal relative scroll-mt-40 overflow-hidden rounded-[3rem] p-6 sm:p-12 ${flip ? "lg:[&>div:first-child]:order-2" : ""}`}
      style={{ background: `${entry.tint}99` }}
    >
      <OrganicBlob shape={2} color="#fff" opacity={0.35} className="-right-20 -top-24 w-[420px]" />
      <div className="relative grid items-center gap-10 lg:grid-cols-[320px_1fr]">
        <div>
          <div className="overflow-hidden rounded-[2rem] ring-1 ring-forest/10">
            <Graphic id={entry.assetId} ratio={false} className="aspect-[4/3] w-full" sizes="300px" imgClassName="object-cover" />
          </div>
        </div>
        <div>
          <OriginChip entry={entry} />
          <h2 className="display mt-3 text-4xl text-forest sm:text-5xl">{entry.name}</h2>
          <p className="serif-italic mt-2 text-xl text-charcoal/60">{entry.latin}</p>
          <p className="eyebrow mt-2" style={{ color: entry.deep }}>{entry.partUsed}</p>
          <p className="mt-5 max-w-xl text-lg leading-relaxed text-charcoal/75">{entry.description}</p>
          <ProductChips products={entry.products} />
          <Link href="/products" className="btn btn-forest mt-7">Browse the range</Link>
        </div>
      </div>
    </article>
  );
}

export default function IngredientsPage() {
  const botanical: IngredientOriginEntry[] = INGREDIENTS.map((i) => ({
    slug: i.slug,
    name: i.name,
    latin: i.latin,
    origin: "forest",
    originGroup: "botanical",
    partUsed: `${i.family} · ${i.partUsed}`,
    description: i.description,
    tradition: i.tradition,
    assetId: i.assetId,
    tint: i.tint,
    deep: i.deep,
    products: BOTANICAL_PRODUCTS[i.slug] ?? [],
  }));
  const minerals = NATURE_INGREDIENTS.filter((n) => n.originGroup === "mineral");
  const actives = NATURE_INGREDIENTS.filter((n) => n.originGroup === "active");

  return (
    <>
      <PageHero
        eyebrow="The nature index"
        title={<>Our <em>ingredients</em>, by origin</>}
        intro="Botanicals, minerals and formulated actives — every ingredient grouped by where it comes from, with the plant part or preparation named."
        bg="#EFE7C8"
        art="ING-TURMERIC-01"
        art2="GLOBAL-SPRIG-B"
      />

      {/* origin quick-nav — the four natural worlds */}
      <div className="container-page pt-6">
        <div className="reveal grid grid-cols-2 gap-3 sm:grid-cols-4">
          {ORIGIN_GROUPS.map((g) => {
            const env = ENVIRONMENTS[g.environment];
            return (
              <a key={g.id} href={`#origin-${g.id}`} className="group flex items-center gap-3 rounded-[1.4rem] bg-white p-4 shadow-[0_16px_30px_-22px_rgba(15,53,39,0.4)] ring-1 ring-forest/5 transition hover:-translate-y-0.5">
                <Graphic id={env.assetId} ratio={false} className="h-12 w-12 shrink-0 overflow-hidden rounded-full ring-1 ring-forest/10" sizes="48px" imgClassName="object-cover" />
                <span>
                  <span className="block font-serif text-lg leading-tight text-forest">{g.label}</span>
                  <span className="block text-[0.66rem] uppercase tracking-[0.12em]" style={{ color: env.accent }}>{env.tagline}</span>
                </span>
              </a>
            );
          })}
        </div>
      </div>

      {/* BOTANICAL (forest) */}
      <section id="origin-botanical" className="scroll-mt-32 pb-4 pt-14">
        <div className="container-page">
          <div className="reveal flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="eyebrow" style={{ color: ENVIRONMENTS.forest.accent }}>Forest · Botanical science</p>
              <h2 className="display mt-3 text-4xl text-forest sm:text-5xl">Botanical <em className="text-botanical">ingredients</em></h2>
            </div>
            <Graphic id="ENV-FOREST-01" className="h-24 w-20 overflow-hidden rounded-[1.2rem] shadow-md" sizes="80px" imgClassName="object-cover" />
          </div>
          <p className="reveal mt-3 max-w-2xl text-charcoal/70">{ORIGIN_GROUPS.find((g) => g.id === "botanical")?.intro}</p>
        </div>
        <div className="container-page space-y-10 pb-6 pt-8">
          {botanical.map((i, n) => (
            <article id={i.slug} key={i.slug} className={`reveal relative scroll-mt-40 overflow-hidden rounded-[3rem] p-6 sm:p-12 ${n % 2 ? "lg:[&>div:first-child]:order-2" : ""}`} style={{ background: `${i.tint}99` }}>
              <OrganicBlob shape={n} color="#fff" opacity={0.35} className="-right-20 -top-24 w-[420px]" />
              <div className="relative grid items-center gap-10 lg:grid-cols-[320px_1fr]">
                <div><BotanicalMask tint={i.tint} className="mx-auto h-[360px] w-full max-w-[300px]"><Graphic id={i.assetId} ratio={false} className="absolute inset-x-[6%] bottom-[2%] top-[8%]" sizes="300px" /></BotanicalMask></div>
                <div>
                  <OriginChip entry={i} />
                  <p className="eyebrow mt-3" style={{ color: i.deep }}>{i.partUsed}</p>
                  <h3 className="display mt-2 text-4xl text-forest sm:text-5xl">{i.name}</h3>
                  <p className="serif-italic mt-2 text-xl text-charcoal/60">{i.latin}</p>
                  <p className="mt-5 max-w-xl text-lg leading-relaxed text-charcoal/75">{i.description}</p>
                  {i.tradition && <p className="mt-3 max-w-xl text-charcoal/65">{i.tradition}</p>}
                  <ProductChips products={i.products} />
                  <Link href="/products" className="btn btn-forest mt-7">Shop the range</Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* MINERAL (earth) */}
      <section id="origin-mineral" className="scroll-mt-32 pb-4 pt-10">
        <div className="container-page">
          <div className="reveal flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="eyebrow" style={{ color: ENVIRONMENTS.earth.accent }}>Earth · Natural minerals</p>
              <h2 className="display mt-3 text-4xl text-forest sm:text-5xl">Mineral <em style={{ color: "#7A5530" }}>ingredients</em></h2>
            </div>
            <Graphic id="ENV-EARTH-01" className="h-24 w-20 overflow-hidden rounded-[1.2rem] shadow-md" sizes="80px" imgClassName="object-cover" />
          </div>
          <p className="reveal mt-3 max-w-2xl text-charcoal/70">{ORIGIN_GROUPS.find((g) => g.id === "mineral")?.intro}</p>
        </div>
        <div className="container-page space-y-10 pb-6 pt-8">
          {minerals.map((entry, n) => <MineralArticle key={entry.slug} entry={entry} flip={n % 2 === 1} />)}
        </div>
      </section>

      {/* FORMULATED ACTIVES (science) */}
      <section id="origin-active" className="scroll-mt-32 pb-4 pt-10">
        <div className="container-page">
          <div className="reveal flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="eyebrow" style={{ color: ENVIRONMENTS.science.accent }}>Science · Formulation intelligence</p>
              <h2 className="display mt-3 text-4xl text-forest sm:text-5xl">Formulated <em style={{ color: "#6A58C4" }}>actives</em></h2>
            </div>
            <Graphic id="ENV-SCIENCE-01" className="h-24 w-20 overflow-hidden rounded-[1.2rem] shadow-md" sizes="80px" imgClassName="object-cover" />
          </div>
          <p className="reveal mt-3 max-w-2xl text-charcoal/70">{ORIGIN_GROUPS.find((g) => g.id === "active")?.intro}</p>
        </div>
        <div className="container-page space-y-10 pb-6 pt-8">
          {actives.map((entry, n) => <MineralArticle key={entry.slug} entry={entry} flip={n % 2 === 1} />)}
        </div>
      </section>

      {/* MARINE (ocean) — honest empty state */}
      <section id="origin-marine" className="scroll-mt-32 pb-6 pt-10">
        <div className="container-page">
          <div className="reveal flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="eyebrow" style={{ color: ENVIRONMENTS.ocean.accent }}>Ocean · Marine science</p>
              <h2 className="display mt-3 text-4xl text-forest sm:text-5xl">Marine <em style={{ color: "#267F9B" }}>ingredients</em></h2>
            </div>
            <Graphic id="ENV-OCEAN-01" className="h-24 w-20 overflow-hidden rounded-[1.2rem] shadow-md" sizes="80px" imgClassName="object-cover" />
          </div>
          <div className="reveal relative mt-8 overflow-hidden rounded-[3rem] bg-seafoam p-8 ring-1 ring-ocean/15 sm:p-12">
            <OrganicBlob shape={1} color="#8DD6D0" opacity={0.5} className="-right-16 -top-20 w-[320px]" />
            <div className="relative grid items-center gap-8 lg:grid-cols-[260px_1fr]">
              <Graphic id="ENV-OCEAN-01" ratio={false} className="mx-auto aspect-[4/5] w-full max-w-[260px] overflow-hidden rounded-[2rem] shadow-lg" sizes="260px" imgClassName="object-cover" />
              <div>
                <h3 className="display text-3xl text-forest sm:text-4xl">Reserved for the real thing</h3>
                <p className="mt-4 max-w-xl text-lg leading-relaxed text-charcoal/75">{MARINE_NOTE}</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <p className="container-page pb-20 pt-2 text-xs leading-relaxed text-charcoal/50">{DISCLAIMER}</p>
    </>
  );
}
