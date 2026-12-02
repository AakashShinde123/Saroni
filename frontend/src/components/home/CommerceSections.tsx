'use client';

import Link from "next/link";
import { Graphic } from "@/components/Graphic";
import { ProductStage } from "@/components/ProductStage";
import { Carousel } from "@/components/Carousel";
import { ProductCard, AddToBagButton, PriceBlock, WishlistButton } from "@/components/ProductCard";
import { CompactCard } from "@/components/CompactCard";
import { Icon } from "@/components/ui/Icon";
import { SectionHeading } from "@/components/PageHero";
import { OrganicBackground, OrganicBlob, OrganicImageFrame } from "@/components/organic";
import { goalForProduct, type StoreProduct } from "@/lib/catalog";

/* ---------------------------- 07 BESTSELLERS ---------------------------- */
export function Bestsellers({ products }: { products: StoreProduct[] }) {
  if (products.length === 0) return null;
  return (
    <section className="relative overflow-hidden bg-mint pb-24 pt-8 md:pt-12">
      <OrganicBlob shape={2} color="#B7CBA9" opacity={0.6} className="-left-24 top-10 w-[420px]" />
      <OrganicBlob shape={5} color="#FAF6EB" opacity={0.7} className="-bottom-0 -right-20 w-[460px]" delay={2} />
      <div className="container-page relative">
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <SectionHeading eyebrow="Most loved" title={<>Our <em className="text-botanical">bestsellers</em></>} />
          <Link href="/products" className="reveal btn btn-ghost self-start text-forest sm:self-auto">View all products <Icon name="arrow" size={18} /></Link>
        </div>
        <Carousel className="mt-10">
          {products.map((p, i) => (
            <div key={p.id} className="reveal w-[272px] shrink-0 snap-start sm:w-[310px] lg:w-[330px]" style={{ ["--d" as string]: `${i * 70}ms` }}>
              <ProductCard product={p} />
            </div>
          ))}
        </Carousel>
      </div>
    </section>
  );
}

/* ------------------------- 08 FEATURED CAMPAIGN ------------------------- */
export function FeaturedCampaign({ products }: { products: StoreProduct[] }) {
  const hero = products[0];
  const l = products[1] ?? hero;
  const r = products[2] ?? hero;
  if (!hero) return null;
  const g = goalForProduct(hero);
  return (
    <section className="relative overflow-hidden bg-forest text-ivory">
      <Graphic id="HOME-CAMPAIGN-01" ratio={false} className="absolute inset-0 h-full w-full" sizes="100vw" />
      <OrganicBackground preset="campaign" className="py-20 lg:py-28">
        <div className="container-page grid items-center gap-14 lg:grid-cols-[1fr_1.05fr]">
          <div className="relative z-10">
            <p className="eyebrow reveal text-champagne">Featured · {g?.name ?? "Saroni"}</p>
            <h2 className="display reveal mt-5 text-[clamp(3rem,6.2vw,5.8rem)]" style={{ ["--d" as string]: "100ms" }}>The botanical <em className="text-champagne">daily ritual</em></h2>
            <p className="reveal mt-6 max-w-lg text-lg leading-relaxed text-ivory/75" style={{ ["--d" as string]: "200ms" }}>
              {hero.tagline || hero.shortDescription || "A closer look at one of the formulations our customers reach for every day."}
            </p>
            <div className="reveal mt-8 flex flex-wrap items-center gap-x-8 gap-y-4" style={{ ["--d" as string]: "300ms" }}>
              <div>
                <p className="eyebrow text-[0.66rem] text-champagne">{g?.name}{hero.form && hero.form !== g?.name ? ` · ${hero.form}` : ""}</p>
                <p className="mt-1 font-serif text-2xl">{hero.name}</p>
              </div>
              <div className="rounded-3xl bg-ivory/10 px-5 py-3 ring-1 ring-ivory/20 [&_*]:!text-ivory [&_.line-through]:!text-ivory/50"><PriceBlock price={hero.price} mrp={hero.mrp ?? hero.compareAtPrice} /></div>
            </div>
            <div className="reveal mt-8 flex flex-wrap gap-3" style={{ ["--d" as string]: "400ms" }}>
              <AddToBagButton product={hero} className="!bg-champagne !text-forest hover:!bg-[#e6cb90]" />
              <Link href={`/products/${hero.slug}`} className="btn btn-ghost text-ivory">Discover the formula</Link>
            </div>
          </div>

          {/* 3D product stage */}
          <div className="reveal reveal-scale stage-3d relative mx-auto aspect-square w-full max-w-[620px]">
            <div aria-hidden className="spin-slow absolute inset-[4%] rounded-full border border-dashed border-champagne/50" />
            <div aria-hidden className="spin-slow absolute inset-[14%] rounded-full border border-ivory/20 [animation-direction:reverse]" />
            <div className="absolute right-[-2%] top-[2%] w-[58%] opacity-90" data-parallax="0.05">
              <OrganicImageFrame assetId="HOME-CAMPAIGN-02" alt="" shape="blob-b" aspect="4 / 3.4" sizes="360px" backdrop="rgba(216,185,120,0.35)" />
            </div>
            <Graphic id="ING-TURMERIC-01" className="float absolute -left-[2%] top-[4%] w-[40%] drop-shadow-[0_20px_30px_rgba(0,0,0,0.35)]" sizes="260px" />
            <div className="tilt tilt-l absolute bottom-[8%] left-[2%] z-10 w-[36%] -rotate-6"><ProductStage product={l} sizes="230px" radiusOverride="1.4rem" className="w-full drop-shadow-[0_34px_30px_rgba(0,0,0,0.5)]" /></div>
            <div className="tilt tilt-r absolute bottom-[8%] right-[2%] z-10 w-[36%] rotate-6"><ProductStage product={r} sizes="230px" radiusOverride="1.4rem" className="w-full drop-shadow-[0_34px_30px_rgba(0,0,0,0.5)]" /></div>
            <div className="tilt tilt-c float absolute bottom-[2%] left-[27%] z-20 w-[48%]"><ProductStage product={hero} sizes="300px" radiusOverride="1.6rem" className="w-full drop-shadow-[0_44px_38px_rgba(0,0,0,0.55)]" /></div>
            <div className="absolute bottom-[-2%] left-[10%] right-[10%] h-[8%] rounded-[50%] bg-black/40 blur-2xl" aria-hidden />
          </div>
        </div>
      </OrganicBackground>
    </section>
  );
}

/* ---------------------------- 11 NEW ARRIVALS --------------------------- */
export function NewArrivals({ products }: { products: StoreProduct[] }) {
  const [feature, ...rest] = products;
  if (!feature) return null;
  const g = goalForProduct(feature);
  return (
    <section className="relative overflow-hidden bg-ivory pb-24 pt-10 md:pt-16">
      <OrganicBackground preset="newArrivals">
        <div className="container-page">
          <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
            <SectionHeading eyebrow="Fresh in the range" title={<>New <em className="text-botanical">additions</em></>} />
            <Link href="/products" className="reveal btn btn-ghost self-start text-forest sm:self-auto">Shop everything <Icon name="arrow" size={18} /></Link>
          </div>
          <div className="mt-12 grid gap-8 lg:grid-cols-[0.95fr_1.05fr] lg:gap-10">
            {/* feature */}
            <div className="reveal relative">
              <div className="om-dome relative overflow-hidden px-8 pb-10 pt-12 sm:px-12" style={{ background: `linear-gradient(170deg, ${g?.bg} 0%, #F2CFD1 120%)` }}>
                <OrganicBlob shape={3} color="#fff" opacity={0.4} className="-left-10 top-4 w-[70%]" />
                <div className="relative mx-auto w-[78%] max-w-[360px]">
                  <ProductStage product={feature} sizes="360px" className="float w-full drop-shadow-[0_40px_34px_rgba(15,53,39,0.35)]" />
                </div>
                <div className="absolute left-6 top-6 grid h-24 w-24 -rotate-12 place-items-center rounded-full bg-forest text-center text-[0.68rem] font-bold uppercase leading-tight tracking-[0.16em] text-champagne shadow-xl sm:left-10 sm:top-10 sm:h-28 sm:w-28"><span>Just<br />added</span></div>
                <WishlistButton product={feature} className="absolute right-6 top-6 sm:right-10 sm:top-10" />
                <div className="relative mt-6 text-center" style={{ color: g?.ink }}>
                  <p className="eyebrow text-[0.68rem] opacity-80">{g?.name}{feature.form && feature.form !== g?.name ? ` · ${feature.form}` : ""}</p>
                  <h3 className="display mt-2 text-3xl sm:text-4xl"><Link href={`/products/${feature.slug}`}>{feature.name}</Link></h3>
                  <p className="mx-auto mt-3 line-clamp-3 max-w-sm text-sm opacity-80">{feature.tagline || feature.shortDescription}</p>
                  <div className="mt-4 flex justify-center"><PriceBlock price={feature.price} mrp={feature.mrp ?? feature.compareAtPrice} /></div>
                  <AddToBagButton product={feature} className="mt-5" />
                </div>
              </div>
            </div>
            {/* grid */}
            <div className="grid content-start gap-4 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
              {rest.slice(0, 4).map((p, i) => (
                <div key={p.id} className="reveal" style={{ ["--d" as string]: `${i * 90}ms` }}><CompactCard product={p} className="h-full" /></div>
              ))}
              <Link href="/products" className="reveal group relative flex min-h-[120px] items-center justify-between overflow-hidden rounded-[2rem] bg-forest p-6 text-ivory sm:col-span-2 lg:col-span-1 xl:col-span-2">
                <Graphic id="GLOBAL-SPRIG-A" className="absolute -right-4 -top-6 w-36 opacity-50 transition group-hover:rotate-6" sizes="150px" />
                <span className="relative font-serif text-2xl">See everything new at Saroni</span>
                <span className="relative grid h-12 w-12 place-items-center rounded-full bg-champagne text-forest transition group-hover:translate-x-1"><Icon name="arrow" /></span>
              </Link>
            </div>
          </div>
        </div>
      </OrganicBackground>
    </section>
  );
}
