'use client';

import Link from "next/link";
import { Graphic } from "@/components/Graphic";
import { SectionHeading } from "@/components/PageHero";
import { Icon, Stars } from "@/components/ui/Icon";
import { BotanicalMask, OrganicBlob, OrganicImageFrame } from "@/components/organic";
import { ReviewForm } from "@/components/forms/ReviewForm";
import { NewsletterForm } from "@/components/forms/NewsletterForm";
import { INGREDIENTS } from "@/lib/catalog";
import { ARTICLES } from "@/lib/journal";

/* ------------------------ 09 BOTANICAL INGREDIENT INDEX ------------------------ */
export function IngredientIndex() {
  return (
    <section className="relative overflow-hidden bg-ivory pb-24 pt-10 md:pt-16">
      <OrganicBlob shape={4} color="#DFD8F4" opacity={0.5} className="-right-32 top-0 w-[520px]" />
      <OrganicBlob shape={1} color="#F4D98C" opacity={0.4} className="-left-32 bottom-0 w-[460px]" delay={3} />
      <div className="container-page relative">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <SectionHeading eyebrow="The botanical index" title={<>Know your <em className="text-botanical">ingredients</em></>} intro="Six botanicals from the Ayurvedic tradition — drawn like a field guide, described plainly." />
          <Link href="/ingredients" className="reveal btn btn-ghost self-start text-forest md:self-auto">Full ingredient guide <Icon name="arrow" size={18} /></Link>
        </div>
        <ul className="mt-14 grid grid-cols-2 gap-x-5 gap-y-12 md:grid-cols-3 lg:grid-cols-6 lg:gap-x-6">
          {INGREDIENTS.map((ing, i) => (
            <li key={ing.slug} className={`reveal group ${i % 2 ? "lg:mt-14" : ""}`} style={{ ["--d" as string]: `${i * 80}ms` }}>
              <Link href={`/ingredients#${ing.slug}`} className="block">
                <BotanicalMask shape="arch" tint={ing.tint} className="h-[200px] transition duration-500 group-hover:-translate-y-2 sm:h-[240px] lg:h-[280px]">
                  <Graphic id={ing.assetId} ratio={false} className="absolute inset-x-[6%] bottom-[2%] top-[8%] transition duration-700 group-hover:scale-105" sizes="260px" />
                </BotanicalMask>
                <p className="eyebrow mt-5 text-[0.62rem]" style={{ color: ing.deep }}>{ing.partUsed}</p>
                <h3 className="mt-1 font-serif text-2xl text-forest">{ing.name}</h3>
                <p className="serif-italic text-sm text-charcoal/55">{ing.latin}</p>
                <p className="mt-2 text-[0.85rem] leading-snug text-charcoal/70">{ing.description}</p>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* ------------------------------ 10 SARONI SCIENCE ------------------------------ */
const PRINCIPLES = [
  ["Named botanicals", "Each ingredient is listed with its Latin name and the plant part used."],
  ["Plant anatomy, explained", "See where an ingredient comes from — leaf, fruit, rhizome or root."],
  ["Directions on pack", "Usage guidance always follows the directions printed on the product pack."],
];
export function SaroniScience() {
  return (
    <section className="relative overflow-hidden pb-24 pt-14" style={{ background: "linear-gradient(180deg,#FAF6EB 0%,#DCE9DA 40%,#DCE9DA 100%)" }}>
      <div className="container-page relative">
        {/* panel A */}
        <div className="reveal drop-shadow-[0_40px_50px_rgba(15,53,39,0.3)]">
          <div className="om-panel-a relative overflow-hidden bg-forest px-7 pb-36 pt-16 text-ivory sm:px-12 lg:px-20 lg:pb-40 lg:pt-20">
            <OrganicBlob shape={4} color="#1D5C42" opacity={0.85} className="-left-24 -top-24 w-[480px]" />
            <OrganicBlob shape={1} color="#E0C37E" opacity={0.12} className="-bottom-40 right-[30%] w-[420px]" delay={2} />
            <div className="relative grid items-center gap-12 lg:grid-cols-[1.05fr_0.95fr]">
              <div>
                <p className="eyebrow text-champagne">Saroni science</p>
                <h2 className="display h-section mt-4">Botanicals, <em className="text-champagne">understood</em></h2>
                <p className="mt-6 max-w-lg text-lg leading-relaxed text-ivory/75">We pair traditional botanical ingredients with a modern, science-minded way of presenting them — so you always know what is in your ritual and where it comes from.</p>
                <ul className="mt-9 space-y-5">
                  {PRINCIPLES.map(([t, d], i) => (
                    <li key={t} className="flex gap-5">
                      <span className="font-serif text-3xl italic text-champagne">0{i + 1}</span>
                      <span><span className="block font-serif text-xl">{t}</span><span className="mt-1 block text-sm text-ivory/65">{d}</span></span>
                    </li>
                  ))}
                </ul>
                <Link href="/science" className="btn btn-gold mt-10">Explore our science <Icon name="arrow" size={18} /></Link>
              </div>
              <div className="relative mx-auto aspect-square w-full max-w-[520px]">
                <div aria-hidden className="spin-slow absolute inset-[-3%] rounded-full border border-dashed border-champagne/40" />
                <Graphic id="SCI-PLATE-01" className="relative w-full" sizes="520px" />
              </div>
            </div>
          </div>
        </div>
        {/* panels B + C overlapping A */}
        <div className="relative z-10 -mt-24 grid gap-6 lg:-mt-28 lg:grid-cols-2 lg:gap-8 lg:px-6">
          <div className="reveal reveal-left drop-shadow-[0_30px_36px_rgba(15,53,39,0.22)]">
            <div className="om-panel-b relative overflow-hidden px-6 pb-12 pt-10 sm:px-12" style={{ background: "linear-gradient(160deg,#EAF3E3,#CFE5D0)" }}>
              <p className="eyebrow text-botanical">Plant anatomy</p>
              <h3 className="display mt-2 text-3xl text-forest sm:text-4xl">Which part of the <em>plant</em>?</h3>
              <Graphic id="SCI-ANATOMY-01" className="mt-5 w-full" sizes="(min-width:1024px) 560px, 90vw" />
              <p className="mt-2 text-sm text-charcoal/65">Figure: ashwagandha — the root is the part traditionally used.</p>
            </div>
          </div>
          <div className="reveal reveal-right drop-shadow-[0_30px_36px_rgba(15,53,39,0.3)]" style={{ ["--d" as string]: "120ms" }}>
            <div className="om-panel-c relative overflow-hidden bg-botanical px-6 pb-12 pt-10 text-ivory sm:px-12">
              <OrganicBlob shape={2} color="#0F3527" opacity={0.6} className="-right-20 -top-24 w-[340px]" />
              <p className="eyebrow relative text-champagne">From botanical to ritual</p>
              <h3 className="display relative mt-2 text-3xl sm:text-4xl">An illustrated <em className="text-champagne">overview</em></h3>
              <Graphic id="SCI-PROCESS-01" className="relative mt-5 w-full" sizes="(min-width:1024px) 600px, 90vw" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------- 12 JOURNAL ------------------------------- */
export function JournalSection() {
  const [big, ...small] = ARTICLES;
  return (
    <section className="relative overflow-hidden bg-[#DFD8F4] pb-24 pt-10 md:pt-16">
      <OrganicBlob shape={0} color="#DFD8F4" opacity={0.8} className="-left-28 top-10 w-[460px]" />
      <OrganicBlob shape={6} color="#ECC9C4" opacity={0.45} className="-right-24 bottom-0 w-[420px]" delay={2} />
      <div className="container-page relative">
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <SectionHeading eyebrow="The wellness journal" title={<>Stories from <em className="text-botanical">the garden</em></>} />
          <Link href="/journal" className="reveal btn btn-ghost self-start text-forest sm:self-auto">Read the journal <Icon name="arrow" size={18} /></Link>
        </div>
        <div className="mt-12 grid gap-8 lg:grid-cols-[1.35fr_1fr]">
          <Link href={`/journal/${big.slug}`} className="reveal group block">
            <div className="om-wave relative aspect-[4/3] overflow-hidden sm:aspect-[16/10]">
              <Graphic id={big.assetId} ratio={false} className="absolute inset-0 transition duration-1000 group-hover:scale-105" sizes="(min-width:1024px) 760px, 90vw" />
            </div>
            <p className="eyebrow mt-6 text-[0.68rem]" style={{ color: big.accent }}>{big.category} · {big.readTime}</p>
            <h3 className="display mt-3 text-3xl text-forest sm:text-4xl">{big.title}</h3>
            <p className="mt-3 max-w-xl text-charcoal/70">{big.excerpt}</p>
            <span className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-forest">Read article <Icon name="arrow" size={16} className="transition group-hover:translate-x-1" /></span>
          </Link>
          <div className="flex flex-col gap-8">
            {small.map((a, i) => (
              <Link key={a.slug} href={`/journal/${a.slug}`} className="reveal group grid grid-cols-[130px_1fr] items-center gap-5 sm:grid-cols-[200px_1fr]" style={{ ["--d" as string]: `${(i + 1) * 120}ms` }}>
                <div className="om-blob-a relative aspect-[4/3] overflow-hidden sm:aspect-[1/1]">
                  <Graphic id={a.assetId} ratio={false} className="absolute inset-0 transition duration-700 group-hover:scale-110" sizes="200px" />
                </div>
                <div>
                  <p className="eyebrow text-[0.62rem]" style={{ color: a.accent }}>{a.category} · {a.readTime}</p>
                  <h3 className="mt-2 font-serif text-xl leading-snug text-forest sm:text-2xl">{a.title}</h3>
                  <p className="mt-2 hidden text-sm text-charcoal/65 sm:block">{a.excerpt}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

/* ----------------------------- 13 BRAND STORY ----------------------------- */
export function BrandStory() {
  return (
    <section className="relative overflow-hidden bg-forest text-ivory">
      <div aria-hidden className="absolute inset-0">
        <div className="absolute inset-[-8%]" data-parallax="0.08"><Graphic id="BRAND-STORY-02" ratio={false} className="absolute inset-0" sizes="100vw" /></div>
        <div className="absolute inset-0" style={{ background: "linear-gradient(100deg, rgba(15,53,39,0.97) 25%, rgba(15,53,39,0.78) 60%, rgba(15,53,39,0.55) 100%)" }} />
      </div>
      <Graphic id="BRAND-STORY-01" ratio={false} className="pointer-events-none absolute inset-0 opacity-50 sm:opacity-70" sizes="100vw" />
      <div className="container-page relative grid items-center gap-14 py-24 lg:grid-cols-[1.05fr_0.95fr] lg:py-32">
        <div>
          <p className="eyebrow reveal text-champagne">Our story</p>
          <h2 className="display reveal mt-5 text-[clamp(2.8rem,5.8vw,5.4rem)]" style={{ ["--d" as string]: "100ms" }}>Rooted in botanicals, <em className="text-champagne">refined by science</em></h2>
          <p className="reveal mt-7 max-w-xl text-lg leading-relaxed text-ivory/80" style={{ ["--d" as string]: "200ms" }}>Saroni presents Welnaceuticals — authentic Ayurvedic healthcare for everyday life. Our products are manufactured by EBNL.</p>
          <p className="reveal mt-4 max-w-xl leading-relaxed text-ivory/65" style={{ ["--d" as string]: "280ms" }}>We believe wellness is built from small, repeatable moments — and that those moments are richer when you understand the plants behind them.</p>
          <Link href="/about" className="btn btn-gold reveal mt-9" style={{ ["--d" as string]: "360ms" }}>About Saroni <Icon name="arrow" size={18} /></Link>
        </div>
        <div className="reveal reveal-scale relative mx-auto aspect-[1/1.02] w-full max-w-[520px]">
          <div className="absolute left-0 top-0 w-[68%]"><OrganicImageFrame assetId="BRAND-STORY-02" alt="Illustrated fresh botanical leaves" shape="blob-a" aspect="1 / 1.1" backdrop="#E0C37E" sizes="360px" /></div>
          <div className="absolute bottom-0 right-0 w-[56%]" data-parallax="-0.05"><OrganicImageFrame assetId="HOME-CAMPAIGN-02" alt="Illustrated herbs on a teal surface" shape="pebble" aspect="1 / 1" backdrop="#6FB5AC" backdropShift="-6%, 5%" sizes="300px" /></div>
          <Graphic id="GLOBAL-SPRIG-B" className="float absolute -right-6 top-[6%] w-[34%] opacity-80" sizes="180px" />
        </div>
      </div>
    </section>
  );
}

/* ----------------------------- 14 CUSTOMER REVIEWS ----------------------------- */
export type HomeReview = { id: string; rating: number; title?: string; comment?: string; name?: string; user?: { firstName?: string; lastName?: string } };

export function Reviews({ reviews, products }: { reviews: HomeReview[]; products: { id: string; name: string }[] }) {
  const avg = reviews.length ? reviews.reduce((s, r) => s + r.rating, 0) / reviews.length : 0;
  return (
    <section className="relative overflow-hidden bg-ivory pb-20 pt-20 md:pt-24">
      <OrganicBlob shape={3} color="#ECC9C4" opacity={0.45} className="-right-24 top-10 w-[440px]" />
      <div className="container-page relative">
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <SectionHeading eyebrow="Customer reviews" title={<>In our customers&apos; <em className="text-botanical">words</em></>} />
          {reviews.length > 0 && (
            <div className="reveal flex items-center gap-4 rounded-full bg-white px-6 py-3 shadow-md">
              <span className="font-serif text-4xl text-forest">{avg.toFixed(1)}</span>
              <div><Stars rating={Math.round(avg)} /><p className="text-xs text-charcoal/60">{reviews.length} review{reviews.length > 1 ? "s" : ""}</p></div>
            </div>
          )}
        </div>
        <div className="mt-12 grid gap-8 lg:grid-cols-[1.25fr_1fr]">
          {reviews.length > 0 ? (
            <div className="grid gap-5 sm:grid-cols-2">
              {reviews.slice(0, 4).map((r, i) => (
                <figure key={r.id} className="reveal rounded-[2rem] bg-white p-7 shadow-[0_24px_40px_-28px_rgba(15,53,39,0.5)] ring-1 ring-forest/5" style={{ ["--d" as string]: `${i * 80}ms` }}>
                  <Stars rating={r.rating} />
                  <h3 className="mt-4 font-serif text-xl text-forest">{r.title}</h3>
                  <blockquote className="mt-2 text-sm leading-relaxed text-charcoal/70">{r.comment}</blockquote>
                  <figcaption className="mt-5 text-xs font-semibold uppercase tracking-[0.16em] text-botanical">{r.name || [r.user?.firstName, r.user?.lastName].filter(Boolean).join(" ") || "Saroni customer"}</figcaption>
                </figure>
              ))}
            </div>
          ) : (
            <div className="reveal relative overflow-hidden rounded-[2.5rem] bg-mint p-10 sm:p-14">
              <OrganicBlob shape={2} color="#B7CBA9" opacity={0.7} className="-right-16 -top-16 w-72" />
              <Graphic id="ING-TULSI-01" className="absolute -bottom-6 right-4 w-[34%] opacity-90" sizes="200px" />
              <p className="eyebrow relative text-botanical">No reviews yet</p>
              <h3 className="display relative mt-4 max-w-sm text-3xl text-forest sm:text-4xl">We only publish <em>real</em> words from real customers.</h3>
              <p className="relative mt-4 max-w-sm text-charcoal/70">Tried a Saroni product? Be the first to tell others how it fits into your day.</p>
            </div>
          )}
          <div className="reveal rounded-[2.5rem] bg-rose/40 p-7 sm:p-10" style={{ ["--d" as string]: "150ms" }}>
            <h3 className="font-serif text-2xl text-forest">Write a review</h3>
            <p className="mb-5 mt-1 text-sm text-charcoal/65">Your review is published exactly as you write it.</p>
            <ReviewForm products={products} />
          </div>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------ 15 NEWSLETTER ------------------------------ */
export function Newsletter() {
  return (
    <section className="relative overflow-hidden bg-ivory pb-28 pt-6">
      <div className="container-page">
        <div className="reveal drop-shadow-[0_36px_44px_rgba(15,53,39,0.22)]">
          <div className="om-panel-a relative overflow-hidden px-6 py-20 text-center sm:px-16 lg:py-24" style={{ background: "linear-gradient(120deg,#F2E2AE 0%,#ECC9C4 100%)" }}>
            <OrganicBlob shape={0} color="#E0C37E" opacity={0.5} className="-right-20 -top-32 w-[480px]" />
            <OrganicBlob shape={5} color="#FAF6EB" opacity={0.5} className="-bottom-48 -left-16 w-[420px]" delay={3} />
            <Graphic id="GLOBAL-SPRIG-A" className="sway absolute -left-6 bottom-[-6%] w-[190px] opacity-80 sm:w-[250px]" sizes="250px" />
            <Graphic id="GLOBAL-SPRIG-B" className="float absolute -right-4 top-[2%] w-[170px] opacity-80 sm:w-[240px]" sizes="240px" />
            <div className="relative mx-auto max-w-xl">
              <p className="eyebrow text-forest/70">The Saroni letter</p>
              <h2 className="display mt-4 text-5xl text-forest sm:text-6xl">Letters from <em>the garden</em></h2>
              <p className="mt-5 text-forest/75">New botanicals, journal stories and launches — delivered occasionally, never noisily.</p>
              <div className="mx-auto mt-8 max-w-md text-left"><NewsletterForm /></div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
