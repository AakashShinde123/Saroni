import type { Metadata } from "next";
import Link from "next/link";
import { Graphic } from "@/components/Graphic";
import { PageHero } from "@/components/PageHero";
import { Icon } from "@/components/ui/Icon";
import { ARTICLES } from "@/lib/journal";

export const metadata: Metadata = { title: "Wellness journal" };

export default function JournalPage() {
  return (
    <>
      <PageHero eyebrow="The wellness journal" title={<>Stories from <em>the garden</em></>} intro="Botanical portraits, rituals and ideas." bg="#DFD8F4" art="HOME-SLEEP-01" art2="GLOBAL-SPRIG-A" />
      <section className="container-page grid gap-10 pb-24 pt-4 md:grid-cols-2 lg:grid-cols-3">
        {ARTICLES.map((a, i) => (
          <Link key={a.slug} href={`/journal/${a.slug}`} className="reveal group block" style={{ ["--d" as string]: `${i * 100}ms` }}>
            <div className={`${i % 2 ? "om-blob-a" : "om-wave"} relative aspect-[4/3] overflow-hidden`}><Graphic id={a.assetId} ratio={false} className="absolute inset-0 transition duration-700 group-hover:scale-105" sizes="420px" /></div>
            <p className="eyebrow mt-5 text-[0.66rem]" style={{ color: a.accent }}>{a.category} · {a.readTime}</p>
            <h2 className="display mt-2 text-3xl text-forest">{a.title}</h2>
            <p className="mt-2 text-charcoal/65">{a.excerpt}</p>
            <span className="mt-3 inline-flex items-center gap-2 text-sm font-semibold text-forest">Read <Icon name="arrow" size={16} /></span>
          </Link>
        ))}
      </section>
    </>
  );
}
