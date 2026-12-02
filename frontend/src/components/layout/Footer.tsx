import Link from "next/link";
import Image from "next/image";
import { Graphic } from "@/components/Graphic";
import { OrganicBlob, OrganicWave } from "@/components/organic";
import { NewsletterForm } from "@/components/forms/NewsletterForm";
import { DISCLAIMER } from "@/lib/catalog";

const cols = [
  {
    title: "Shop",
    links: [
      ["All products", "/products"],
      ["Collections", "/categories"],
      ["Wishlist", "/wishlist"],
      ["Bag", "/cart"],
      ["Track order", "/track-order"],
    ],
  },
  {
    title: "Discover",
    links: [
      ["Our science", "/science"],
      ["Ingredients", "/ingredients"],
      ["Wellness journal", "/journal"],
      ["About Saroni", "/about"],
      ["Healthzen AI", "/ai-consultant"],
    ],
  },
  {
    title: "Support",
    links: [
      ["Contact", "/contact-us"],
      ["FAQ", "/faq"],
      ["Shipping information", "/shipping-info"],
      ["Returns & refunds", "/returns-policy"],
      ["Start a return", "/returns/new"],
      ["My account", "/account"],
    ],
  },
];

export function Footer() {
  return (
    <footer className="relative mt-0 overflow-hidden bg-forest text-ivory">
      <OrganicWave variant={2} fill="#FAF6EB" height={80} className="relative z-10" />
      <div aria-hidden className="absolute inset-0 opacity-[0.07]" style={{ backgroundImage: "url(/graphics/global/leaf-pattern.svg)", backgroundSize: "400px", filter: "invert(1)" }} />
      <OrganicBlob shape={4} color="#1D5C42" opacity={0.7} className="-left-40 top-20 w-[560px]" />
      <OrganicBlob shape={1} color="#E0C37E" opacity={0.12} className="-right-32 bottom-0 w-[520px]" delay={3} />
      <Graphic id="GLOBAL-SPRIG-A" className="pointer-events-none absolute -right-8 bottom-24 hidden w-[250px] opacity-40 md:block" sizes="250px" />

      <div className="container-page relative pb-10 pt-10">
        <div className="grid gap-12 lg:grid-cols-[1.4fr_2fr]">
          <div>
            <div className="flex items-center gap-3">
              <Image src="/saroni-wellness-icon.png" alt="" width={44} height={44} className="h-10 w-auto object-contain" />
              <span className="font-serif text-2xl tracking-[0.12em] text-ivory">SARONI</span>
            </div>
            <p className="display mt-8 max-w-md text-3xl text-ivory/95 sm:text-4xl">Botanical ingredients, <em className="text-champagne">modern wellness science.</em></p>
            <p className="mt-5 max-w-md text-sm leading-relaxed text-ivory/65">Saroni presents Welnaceuticals — authentic Ayurvedic healthcare, manufactured by EBNL.</p>
            <div className="mt-8 max-w-md">
              <p className="eyebrow mb-3 text-champagne">Join the Saroni letter</p>
              <NewsletterForm tone="dark" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-10 sm:grid-cols-4">
            {cols.map((c) => (
              <div key={c.title}>
                <p className="eyebrow text-champagne">{c.title}</p>
                <ul className="mt-5 space-y-3 text-sm text-ivory/75">
                  {c.links.map(([l, h]) => (<li key={l}><Link href={h} className="transition hover:text-champagne">{l}</Link></li>))}
                </ul>
              </div>
            ))}
            <div>
              <p className="eyebrow text-champagne">Legal</p>
              <ul className="mt-5 space-y-3 text-sm text-ivory/75">
                <li><Link href="/privacy" className="transition hover:text-champagne">Privacy Policy</Link></li>
                <li><Link href="/terms" className="transition hover:text-champagne">Terms &amp; Conditions</Link></li>
                <li><Link href="/shipping-info" className="transition hover:text-champagne">Shipping</Link></li>
                <li><Link href="/returns-policy" className="transition hover:text-champagne">Returns</Link></li>
              </ul>
            </div>
          </div>
        </div>
        <div className="mt-14 border-t border-ivory/15 pt-8">
          <p className="max-w-4xl text-xs leading-relaxed text-ivory/50">{DISCLAIMER}</p>
          <div className="mt-6 flex flex-col justify-between gap-3 text-xs text-ivory/60 sm:flex-row">
            <p>© {new Date().getFullYear()} Saroni Wellness. Manufactured by EBNL.</p>
            <p className="flex gap-5"><Link href="/privacy" className="hover:text-champagne">Privacy</Link><Link href="/terms" className="hover:text-champagne">Terms</Link><Link href="/contact-us" className="hover:text-champagne">Contact</Link></p>
          </div>
        </div>
      </div>
    </footer>
  );
}
