import type { Metadata } from "next";
import Link from "next/link";
import { Graphic } from "@/components/Graphic";
import { PageHero } from "@/components/PageHero";
import { OrganicBlob, OrganicImageFrame } from "@/components/organic";

export const metadata: Metadata = { title: "About Saroni" };

const VALUES = [["Botanical first", "Every formulation begins with a named plant and the part of it we use.", "ING-MORINGA-01", "#DCF0E1"], ["Science-minded", "We present ingredients with the clarity of a field guide — Latin names, plant parts, plain language.", "ING-BRAHMI-01", "#CBE6E1"], ["Built for rituals", "Wellness is made of small, repeatable moments. Our products are designed to fit into them.", "ING-TULSI-01", "#E7D6EE"]];

export default function AboutPage() {
  return (
    <>
      <PageHero eyebrow="About Saroni Wellness" title={<>Rooted in <em>botanicals</em>, refined by science</>} intro="Saroni Wellness is a premium botanical wellness brand. Our products are manufactured by EBNL." bg="#E3EDD6" art="HOME-HERO-02" art2="GLOBAL-SPRIG-B" tall />
      <section className="container-page grid items-center gap-14 py-16 lg:grid-cols-2">
        <div className="reveal relative mx-auto aspect-square w-full max-w-[520px]">
          <div className="absolute left-0 top-0 w-[72%]"><OrganicImageFrame assetId="BRAND-STORY-02" alt="Fresh botanical leaves" shape="blob-a" aspect="1 / 1.1" backdrop="#E0C37E" sizes="380px" /></div>
          <div className="absolute bottom-0 right-0 w-[52%]"><OrganicImageFrame assetId="HOME-CAMPAIGN-02" alt="Herbs on a teal surface" shape="pebble" aspect="1 / 1" backdrop="#6FB5AC" sizes="280px" /></div>
        </div>
        <div className="reveal">
          <p className="eyebrow text-botanical">Our story</p>
          <h2 className="display h-section mt-4 text-forest">Wellness, made <em className="text-botanical">understandable</em></h2>
          <p className="mt-6 text-lg leading-relaxed text-charcoal/75">We created Saroni for people who care about what goes into their daily rituals — and want to understand the plants behind them.</p>
          <p className="mt-4 leading-relaxed text-charcoal/70">Our products are manufactured by EBNL. We bring together traditional botanical ingredients and a modern, science-led way of presenting them, with clear labelling and honest information.</p>
          <Link href="/ingredients" className="btn btn-forest mt-8">Explore our ingredients</Link>
        </div>
      </section>
      <section className="relative overflow-hidden bg-forest py-20 text-ivory">
        <OrganicBlob shape={4} color="#1D5C42" opacity={0.8} className="-left-24 -top-24 w-[480px]" />
        <div className="container-page relative">
          <p className="eyebrow text-champagne">What guides us</p>
          <div className="mt-10 grid gap-8 md:grid-cols-3">
            {VALUES.map(([t, d, a, tint]) => (
              <div key={t} className="reveal rounded-[2.5rem] bg-ivory/5 p-8 ring-1 ring-ivory/15">
                <div className="om-pebble relative h-28 w-28 p-3" style={{ background: tint }}><Graphic id={a} ratio={false} className="h-full w-full" sizes="120px" /></div>
                <h3 className="display mt-6 text-3xl">{t}</h3><p className="mt-3 text-ivory/70">{d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
