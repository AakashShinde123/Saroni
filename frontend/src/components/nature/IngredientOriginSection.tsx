"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Graphic } from "@/components/Graphic";
import { BotanicalMask, OrganicBlob } from "@/components/organic";
import { INGREDIENTS } from "@/lib/catalog";
import {
  BOTANICAL_PRODUCTS,
  ENVIRONMENTS,
  MARINE_NOTE,
  NATURE_INGREDIENTS,
  ORIGIN_GROUPS,
  type IngredientOriginEntry,
} from "@/lib/nature";

/* ------------------------------------------------------------------ *
 * IngredientOriginSection — the ingredient index grouped by ORIGIN.
 *
 * Data honesty:
 * - botanical entries come from the catalogued INGREDIENTS list, enriched
 *   with product associations extracted from the real EBNL seed data;
 * - mineral/active entries come from NATURE_INGREDIENTS (label copy only);
 * - marine renders an explicit empty state (no invented ingredients).
 * Fully CMS-replaceable: every illustration is a registry Graphic slot.
 * ------------------------------------------------------------------ */

type OriginEntry = IngredientOriginEntry;

const MAX_PRODUCTS = 3;

function IngredientCard({ entry, index }: { entry: OriginEntry; index: number }) {
  const env = ENVIRONMENTS[entry.origin];
  return (
    <li className={`reveal group ${index % 2 === 1 ? "lg:mt-12" : ""}`} style={{ ["--d" as string]: `${Math.min(index, 8) * 70}ms` }}>
      <div className="flex h-full flex-col rounded-[2rem] bg-white p-5 shadow-[0_20px_36px_-26px_rgba(15,53,39,0.4)] ring-1 ring-forest/5 transition duration-500 group-hover:-translate-y-1.5 sm:p-6">
        <BotanicalMask shape="arch" tint={entry.tint} className="h-[190px] sm:h-[220px]">
          <Graphic id={entry.assetId} ratio={false} className="absolute inset-x-[8%] bottom-[4%] top-[10%] transition duration-700 group-hover:scale-105" sizes="260px" />
        </BotanicalMask>
        <div className="mt-4 flex items-center gap-2">
          <span className="rounded-full px-3 py-1 text-[0.64rem] font-semibold uppercase tracking-[0.14em]" style={{ background: `${env.accent}22`, color: env.deep }}>
            {entry.originGroup === "active" ? "Formulated active" : entry.originGroup === "mineral" ? "Mineral" : entry.originGroup === "marine" ? "Marine" : "Botanical"}
          </span>
          <span className="h-px flex-1" style={{ background: `${env.accent}55` }} />
        </div>
        <h3 className="mt-3 font-serif text-2xl text-forest">{entry.name}</h3>
        <p className="serif-italic text-sm text-charcoal/55">{entry.latin}</p>
        <p className="eyebrow mt-2 text-[0.62rem]" style={{ color: entry.deep }}>{entry.partUsed}</p>
        <p className="mt-2 text-[0.85rem] leading-snug text-charcoal/70">{entry.description}</p>
        {entry.products.length > 0 && (
          <div className="mt-4">
            <p className="text-[0.66rem] font-semibold uppercase tracking-[0.14em] text-charcoal/45">Found in</p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {entry.products.slice(0, MAX_PRODUCTS).map((name) => (
                <Link key={name} href="/products" className="rounded-full bg-ivory px-2.5 py-1 text-[0.7rem] font-medium text-forest ring-1 ring-forest/10 transition hover:bg-mint">
                  {name}
                </Link>
              ))}
              {entry.products.length > MAX_PRODUCTS && (
                <span className="rounded-full px-2 py-1 text-[0.7rem] text-charcoal/50">+{entry.products.length - MAX_PRODUCTS} more</span>
              )}
            </div>
          </div>
        )}
        <Link href={`/ingredients#${entry.slug}`} className="mt-auto inline-flex items-center gap-2 pt-4 text-sm font-semibold text-forest">
          Discover more <span aria-hidden>→</span>
        </Link>
      </div>
    </li>
  );
}

function MarineEmptyCard() {
  return (
    <li className="reveal relative overflow-hidden rounded-[2rem] bg-seafoam p-8 ring-1 ring-ocean/10 sm:p-10">
      <OrganicBlob shape={1} color="#8DD6D0" opacity={0.5} className="-right-14 -top-16 w-64" />
      <Graphic id="ENV-OCEAN-01" className="absolute -bottom-8 right-2 w-[36%] opacity-80" sizes="220px" />
      <p className="eyebrow relative text-ocean">Marine — reserved shelf</p>
      <h3 className="display relative mt-3 max-w-sm text-2xl text-forest sm:text-3xl">The ocean is part of Saroni&apos;s world — honestly, not yet part of our formulas.</h3>
      <p className="relative mt-3 max-w-md text-sm leading-relaxed text-charcoal/70">{MARINE_NOTE}</p>
    </li>
  );
}

export function IngredientOriginSection({ heading = true }: { heading?: boolean }) {
  const [active, setActive] = useState<string>("all");

  const entries = useMemo<OriginEntry[]>(() => {
    const botanical: OriginEntry[] = INGREDIENTS.map((i) => ({
      slug: i.slug,
      name: i.name,
      latin: i.latin,
      origin: "forest",
      originGroup: "botanical",
      partUsed: i.partUsed,
      description: i.description,
      assetId: i.assetId,
      tint: i.tint,
      deep: i.deep,
      products: BOTANICAL_PRODUCTS[i.slug] ?? [],
    }));
    return [...botanical, ...NATURE_INGREDIENTS];
  }, []);

  const filtered = useMemo(() => {
    if (active === "all") return entries;
    const group = ORIGIN_GROUPS.find((g) => g.id === active);
    if (!group) return entries;
    if (group.id === "marine") return [];
    return entries.filter((e) => e.originGroup === group.id);
  }, [active, entries]);

  const tabs = [{ id: "all", label: "All origins" }, ...ORIGIN_GROUPS.map((g) => ({ id: g.id, label: g.label }))];

  return (
    <div className="container-page relative">
      {heading && (
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div className="reveal max-w-2xl">
            <p className="eyebrow text-botanical">The nature index</p>
            <h2 className="display h-section mt-4 text-forest">
              Know your <em className="text-botanical">ingredients</em> — by origin
            </h2>
            <p className="mt-4 max-w-xl text-charcoal/70">
              Botanicals, minerals and formulated actives, grouped by where they come from — with the real products each one appears in.
            </p>
          </div>
          <Link href="/ingredients" className="reveal btn btn-ghost self-start text-forest md:self-auto">
            Full ingredient guide <span aria-hidden>→</span>
          </Link>
        </div>
      )}

      {/* origin filter — accessible tablist */}
      <div className="reveal mt-10 flex flex-wrap gap-2" role="tablist" aria-label="Filter ingredients by origin">
        {tabs.map((t) => {
          const selected = active === t.id;
          const envKey = ORIGIN_GROUPS.find((g) => g.id === t.id)?.environment;
          const accent = envKey ? ENVIRONMENTS[envKey].accent : "#1D5C42";
          return (
            <button
              key={t.id}
              role="tab"
              aria-selected={selected}
              onClick={() => setActive(t.id)}
              className="rounded-full px-5 py-2.5 text-sm font-semibold transition duration-300"
              style={selected ? { background: accent, color: "#FAF6EB" } : { background: "rgba(255,255,255,0.75)", color: "#1F2620", boxShadow: "inset 0 0 0 1px rgba(15,53,39,0.12)" }}
            >
              {t.label}
            </button>
          );
        })}
      </div>

      <ul className="mt-12 grid grid-cols-1 gap-x-5 gap-y-10 sm:grid-cols-2 lg:grid-cols-3 lg:gap-x-6">
        {filtered.length > 0 ? (
          filtered.map((e, i) => <IngredientCard key={e.slug} entry={e} index={i} />)
        ) : (
          <MarineEmptyCard />
        )}
      </ul>
    </div>
  );
}
