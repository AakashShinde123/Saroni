import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Graphic } from "@/components/Graphic";
import { OrganicWave } from "@/components/organic";
import { ARTICLES, articleBySlug } from "@/lib/journal";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const a = articleBySlug((await params).slug);
  return { title: a?.title ?? "Journal", description: a?.excerpt };
}
export function generateStaticParams() { return ARTICLES.map((a) => ({ slug: a.slug })); }

export default async function ArticlePage({ params }: { params: Promise<{ slug: string }> }) {
  const a = articleBySlug((await params).slug);
  if (!a) notFound();
  const more = ARTICLES.filter((x) => x.slug !== a.slug);
  return (
    <>
      <section className="relative overflow-hidden bg-[#DFD8F4] pb-24 pt-12">
        <div className="container-page grid items-center gap-10 lg:grid-cols-[1fr_1.1fr]">
          <div>
            <Link href="/journal" className="eyebrow text-botanical">Back to journal</Link>
            <p className="eyebrow mt-6" style={{ color: a.accent }}>{a.category} · {a.readTime}</p>
            <h1 className="display hero-rise mt-3 text-[clamp(2.4rem,4.6vw,4.2rem)] text-forest">{a.title}</h1>
            <p className="mt-5 text-lg text-charcoal/70">{a.excerpt}</p>
          </div>
          <div className="om-wave relative aspect-[4/3] overflow-hidden"><Graphic id={a.assetId} ratio={false} className="hero-unveil absolute inset-0" priority sizes="640px" /></div>
        </div>
        <div className="absolute inset-x-0 bottom-[-1px]"><OrganicWave variant={1} fill="#FAF6EB" flip height={64} /></div>
      </section>
      <article className="container-page pb-20 pt-6"><div className="mx-auto max-w-2xl space-y-6 text-lg leading-[1.8] text-charcoal/80">
        {a.body.map((b, i) => (<div key={i}>{b.h && <h2 className="display mb-3 text-3xl text-forest">{b.h}</h2>}<p>{b.p}</p></div>))}
      </div></article>
      <section className="container-page pb-24"><p className="eyebrow text-botanical">Keep reading</p><div className="mt-6 grid gap-6 md:grid-cols-2">{more.map((m) => (<Link key={m.slug} href={`/journal/${m.slug}`} className="group flex items-center gap-5 rounded-[2rem] bg-white p-4 ring-1 ring-forest/5 transition hover:shadow-lg"><div className="om-blob-a relative h-28 w-28 shrink-0 overflow-hidden"><Graphic id={m.assetId} ratio={false} className="absolute inset-0" sizes="120px" /></div><span className="font-serif text-xl text-forest">{m.title}</span></Link>))}</div></section>
    </>
  );
}
