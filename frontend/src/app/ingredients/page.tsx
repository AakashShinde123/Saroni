import type { Metadata } from "next";
import Link from "next/link";
import { Graphic } from "@/components/Graphic";
import { PageHero } from "@/components/PageHero";
import { BotanicalMask, OrganicBlob } from "@/components/organic";
import { INGREDIENTS } from "@/lib/catalog";

export const metadata: Metadata = { title: "Ingredients" };

export default function IngredientsPage() {
  return (
    <>
      <PageHero eyebrow="The botanical index" title={<>Our <em>ingredients</em></>} intro="Six botanicals from the Saroni catalogue — each with its Latin name, family and the part of the plant used." bg="#EFE7C8" art="ING-TURMERIC-01" art2="GLOBAL-SPRIG-B" />
      <div className="container-page space-y-10 pb-24 pt-4">
        {INGREDIENTS.map((i, n) => (
          <article id={i.slug} key={i.slug} className={`reveal relative scroll-mt-40 overflow-hidden rounded-[3rem] p-6 sm:p-12 ${n % 2 ? "lg:[&>div:first-child]:order-2" : ""}`} style={{ background: `${i.tint}99` }}>
            <OrganicBlob shape={n} color="#fff" opacity={0.35} className="-right-20 -top-24 w-[420px]" />
            <div className="relative grid items-center gap-10 lg:grid-cols-[320px_1fr]">
              <div><BotanicalMask tint={i.tint} className="mx-auto h-[360px] w-full max-w-[300px]"><Graphic id={i.assetId} ratio={false} className="absolute inset-x-[6%] bottom-[2%] top-[8%]" sizes="300px" /></BotanicalMask></div>
              <div>
                <p className="eyebrow" style={{ color: i.deep }}>{i.family} · {i.partUsed}</p>
                <h2 className="display mt-3 text-5xl text-forest sm:text-6xl">{i.name}</h2>
                <p className="serif-italic mt-2 text-2xl text-charcoal/60">{i.latin}</p>
                <p className="mt-5 max-w-xl text-lg leading-relaxed text-charcoal/75">{i.description}</p>
                <p className="mt-3 max-w-xl text-charcoal/65">{i.tradition}</p>
                <Link href={`/shop?ingredient=${i.slug}`} className="btn btn-forest mt-7">Shop {i.name} products</Link>
              </div>
            </div>
          </article>
        ))}
      </div>
    </>
  );
}
