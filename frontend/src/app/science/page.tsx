import type { Metadata } from "next";
import Link from "next/link";
import { Graphic } from "@/components/Graphic";
import { PageHero } from "@/components/PageHero";
import { OrganicBlob } from "@/components/organic";
import { ScienceVisualization } from "@/components/nature/NatureEditorial";

export const metadata: Metadata = { title: "Our science" };

export default function SciencePage() {
  return (
    <>
      <PageHero eyebrow="Saroni science" title={<>Botanicals, <em>understood</em></>} intro="How we present ingredients — botanical, mineral or pharmacopoeial: named, drawn, and explained in plain language." bg="#0F3527" text="text-ivory" art="SCI-PLATE-01" art2="GLOBAL-SPRIG-A" next="#FAF6EB" tall preset="campaign" />
      <section className="container-page grid items-center gap-12 py-14 lg:grid-cols-2">
        <div className="reveal">
          <p className="eyebrow text-botanical">Plant anatomy</p>
          <h2 className="display h-section mt-4 text-forest">Which part of the <em className="text-botanical">plant</em>?</h2>
          <p className="mt-6 text-lg leading-relaxed text-charcoal/75">Leaf, fruit, rhizome or root — the part of the plant matters. That is why every Saroni ingredient is listed with its Latin name and the plant part used.</p>
          <ul className="mt-6 space-y-3 text-charcoal/75"><li className="flex items-center gap-3"><i className="h-2 w-2 rounded-full bg-champagne" /><span><strong className="text-forest">Leaf</strong> — moringa, tulsi</span></li><li className="flex items-center gap-3"><i className="h-2 w-2 rounded-full bg-champagne" /><span><strong className="text-forest">Fruit</strong> — amla</span></li><li className="flex items-center gap-3"><i className="h-2 w-2 rounded-full bg-champagne" /><span><strong className="text-forest">Rhizome</strong> — turmeric</span></li><li className="flex items-center gap-3"><i className="h-2 w-2 rounded-full bg-champagne" /><span><strong className="text-forest">Root</strong> — ashwagandha</span></li><li className="flex items-center gap-3"><i className="h-2 w-2 rounded-full bg-champagne" /><span><strong className="text-forest">Whole herb</strong> — brahmi</span></li></ul>
        </div>
        <div className="reveal om-panel-b relative overflow-hidden p-8 sm:p-12" style={{ background: "linear-gradient(160deg,#EAF3E3,#CFE5D0)" }}><Graphic id="SCI-ANATOMY-01" className="w-full" sizes="600px" /></div>
      </section>
      <section className="relative overflow-hidden bg-botanical py-20 text-ivory">
        <OrganicBlob shape={2} color="#0F3527" opacity={0.6} className="-right-24 -top-24 w-[420px]" />
        <div className="container-page relative">
          <p className="eyebrow text-champagne">From botanical to ritual</p>
          <h2 className="display h-section mt-4">An illustrated <em className="text-champagne">overview</em></h2>
          <Graphic id="SCI-PROCESS-01" className="reveal mx-auto mt-10 w-full max-w-[900px]" sizes="900px" />
          <p className="mx-auto mt-6 max-w-2xl text-center text-sm text-ivory/65">This diagram is an illustrative overview of the journey from plant to product, not a detailed description of any specific manufacturing process.</p>
        </div>
      </section>
      {/* Nature × Science visualization grid — molecules, marine, minerals, laboratory */}
      <section className="container-page py-20">
        <div className="reveal mx-auto max-w-2xl text-center">
          <p className="eyebrow text-botanical">The wider natural world</p>
          <h2 className="display h-section mt-4 text-forest">Molecules, minerals and <em className="text-botanical">the science between</em></h2>
          <p className="mt-5 text-lg leading-relaxed text-charcoal/70">Saroni&apos;s ingredients come from more than plants — the diagrams below are illustrative tours of the four worlds our formulations draw on.</p>
        </div>
        <div className="mt-12 grid gap-6 md:grid-cols-2">
          <ScienceVisualization
            assetId="SCI-MOLECULE-01"
            eyebrow="Formulation intelligence"
            title={<>Reading a structure, <em>plainly</em></>}
            caption="An illustrative compound diagram in the style a formulation scientist would sketch — rings, bonds and substituents, no claims attached."
          />
          <ScienceVisualization
            assetId="SCI-MARINE-01"
            eyebrow="Ocean & hydration"
            title={<>Water and <em>marine minerals</em></>}
            caption="Hydration and the sea — an honest shelf: our range holds no marine-derived ingredients today, and the ocean still informs our rituals."
            tone="dark"
            background="linear-gradient(165deg,#14556B,#0E3E50)"
          />
          <ScienceVisualization
            assetId="SCI-MINERAL-01"
            eyebrow="Earth minerals"
            title={<>Crystals, salts and <em>strata</em></>}
            caption="Rock salt and purified geological preparations already appear on Saroni labels — shown exactly as named on the pack."
            background="linear-gradient(165deg,#F2E7D5,#E8DCC3)"
          />
          <ScienceVisualization
            assetId="SCI-LAB-01"
            eyebrow="Botanical extracts"
            title={<>From extract to <em>formulation</em></>}
            caption="Flask, dropper, mortar — the everyday grammar of turning a named botanical into a finished product."
            href="/ingredients"
            linkLabel="Meet the botanicals"
            accentBlob={{ shape: 5, color: "#B7CBA9", opacity: 0.4 }}
          />
        </div>
      </section>
      <section className="container-page pb-20 text-center"><h2 className="display text-4xl text-forest">Meet the <em className="text-botanical">botanicals</em></h2><Link href="/ingredients" className="btn btn-forest mt-7">Ingredient guide</Link></section>
    </>
  );
}
