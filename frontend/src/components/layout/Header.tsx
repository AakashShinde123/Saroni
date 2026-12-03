'use client';

import Link from 'next/link';
import Image from 'next/image';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { useCart } from '@/context/CartContext';
import { useAuth } from '@/context/AuthContext';
import { categoriesApi } from '@/lib/api';
import { useSearch } from '@/lib/queries';
import { Icon } from '@/components/ui/Icon';
import { Graphic } from '@/components/Graphic';
import { OrganicBlob } from '@/components/organic';
import { goalForSlug, type Goal } from '@/lib/catalog';
import { FREE_SHIPPING_THRESHOLD, inr } from '@/lib/format';

/* ---------------------------------- types --------------------------------- */

type Suggestion = { slug: string; name: string; price: number; categoryName?: string };
type CategoryLite = { id: string; name: string; slug: string; _count?: { products?: number } };

const ZEN_AI_LINKS = [
  { label: 'AI Wellness Consultant', href: '/ai-consultant' },
  { label: 'Skin Wisdom', href: '/skin-diagnosis' },
  { label: 'Face Reading', href: '/face-reading' },
  { label: 'Report Insights', href: '/medical-reports' },
];

const ZEN_AI_ACTIVE_PATHS = ['/ai-consultant', '/skin-diagnosis', '/face-reading', '/medical-reports'];

/* ------------------------------ announcement ------------------------------ */
/* Kept compact and OUTSIDE the main navigation height (spec: its height is
   not counted in the 64–72px navbar). */

function AnnouncementBar() {
  return (
    <div className="relative z-[60] bg-forest text-ivory">
      <div className="container-page flex items-center justify-between gap-6 py-1.5 text-[0.72rem]">
        <p className="flex-1 truncate text-center md:text-left">
          <Icon name="sparkle" size={12} className="mr-1.5 inline text-champagne" /> Complimentary shipping on orders above {inr(FREE_SHIPPING_THRESHOLD)}
          <span className="mx-3 hidden text-ivory/40 sm:inline">|</span>
          <Link href="/products" className="hidden underline decoration-champagne underline-offset-4 sm:inline">Explore the full Saroni range <Icon name="arrow" size={12} className="inline" /></Link>
        </p>
        <nav aria-label="Utility" className="hidden items-center gap-5 text-ivory/80 md:flex">
          <Link href="/about" className="hover:text-champagne">About Saroni</Link>
          <Link href="/faq" className="hover:text-champagne">FAQ</Link>
          <Link href="/contact-us" className="hover:text-champagne">Contact</Link>
        </nav>
      </div>
    </div>
  );
}

/* -------------------------------- search box ------------------------------- */

function useDebouncedValue<T>(value: T, delay: number): T {
  const [v, setV] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setV(value), delay);
    return () => clearTimeout(t);
  }, [value, delay]);
  return v;
}

function SearchBox({ className = '', onDone }: { className?: string; onDone?: () => void }) {
  const router = useRouter();
  const [q, setQ] = useState('');
  const [items, setItems] = useState<Suggestion[]>([]);
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);

  // Debounced search suggestions via TanStack Query (cached per query string)
  const debouncedQ = useDebouncedValue(q, 220);
  const { data: searchRes, isError } = useSearch(debouncedQ, debouncedQ.trim().length >= 2);
  useEffect(() => {
    if (isError) { setItems([]); return; }
    const raw = (searchRes as { products?: unknown[] } | undefined)?.products ?? (searchRes as unknown[] | undefined) ?? [];
    setItems((raw as Record<string, unknown>[]).slice(0, 6).map((p) => ({
      slug: String(p.slug ?? ''),
      name: String(p.name ?? ''),
      price: Number(p.price ?? 0),
      categoryName: (p.category as { name?: string } | undefined)?.name,
    })));
  }, [searchRes, isError]);

  useEffect(() => {
    const h = (e: MouseEvent) => {
      if (box.current && !box.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', h);
    return () => document.removeEventListener('mousedown', h);
  }, []);

  return (
    <div ref={box} className={`relative ${className}`}>
      <form
        role="search"
        onSubmit={(e) => {
          e.preventDefault();
          if (!q.trim()) return;
          setOpen(false);
          onDone?.();
          router.push(`/products?q=${encodeURIComponent(q.trim())}`);
        }}
        className="flex items-center gap-2 rounded-full border border-forest/15 bg-white/80 py-1.5 pl-4 pr-1.5 shadow-sm transition focus-within:border-botanical focus-within:shadow-md"
      >
        <Icon name="search" size={16} className="shrink-0 text-forest/60" />
        <input
          value={q}
          onChange={(e) => { setQ(e.target.value); setOpen(true); }}
          onFocus={() => setOpen(true)}
          placeholder="Search ashwagandha, sleep, immunity…"
          aria-label="Search products"
          className="min-w-0 flex-1 bg-transparent text-[0.82rem] outline-none placeholder:text-charcoal/45"
        />
        <button type="submit" className="rounded-full bg-forest px-3.5 py-1 text-[0.72rem] font-medium text-ivory transition hover:bg-botanical">Search</button>
      </form>
      {open && q.trim().length >= 2 && items.length > 0 && (
        <ul className="absolute inset-x-0 top-[calc(100%+8px)] z-50 overflow-hidden rounded-3xl border border-forest/10 bg-white p-2 shadow-2xl">
          {items.map((s) => (
            <li key={s.slug}>
              <Link href={`/products/${s.slug}`} onClick={() => { setOpen(false); onDone?.(); }} className="flex items-center justify-between rounded-2xl px-4 py-3 text-sm hover:bg-lilac/70">
                <span><span className="font-medium text-forest">{s.name}</span>{s.categoryName ? <span className="text-charcoal/50"> · {s.categoryName}</span> : null}</span>
                <span className="font-serif text-forest">{inr(s.price)}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/* -------------------------------- mega menu -------------------------------- */

function CategoryMega({ categories }: { categories: CategoryLite[] }) {
  return (
    <div className="mega absolute inset-x-0 top-full z-50 pt-0">
      <div className="mx-auto max-w-[1320px] px-8 pb-8">
        <div className="relative grid grid-cols-[1fr_320px] gap-6 overflow-hidden rounded-[2rem] bg-ivory p-6 shadow-[0_40px_80px_-30px_rgba(21,61,50,0.5)] ring-1 ring-forest/10">
          <div className="grid grid-cols-3 gap-4">
            {categories.map((c, i) => {
              const g: Goal = goalForSlug(c.slug, i);
              return (
                <Link key={c.slug} href={`/categories/${c.slug}`} className="group relative flex h-[130px] items-center overflow-hidden rounded-[1.6rem] p-5 transition hover:-translate-y-1" style={{ background: `linear-gradient(135deg, ${g.bg}, ${g.bg2}55)`, color: g.ink }}>
                  <span className="relative z-10 max-w-[55%]">
                    <span className="block font-serif text-lg leading-tight">{c.name}</span>
                    <span className="mt-1 block text-xs opacity-70">{g.short}</span>
                  </span>
                  <Graphic id={g.assetId} className="absolute -bottom-3 -right-3 w-[46%] transition group-hover:rotate-3 group-hover:scale-110" sizes="120px" />
                </Link>
              );
            })}
          </div>
          <div className="relative overflow-hidden rounded-[1.8rem] bg-navy p-6 text-ivory">
            <OrganicBlob shape={2} color="#28765D" opacity={0.55} className="-right-10 -top-10 w-56" />
            <Graphic id="GLOBAL-SPRIG-A" className="absolute -bottom-6 -right-6 w-44 opacity-80" sizes="180px" />
            <p className="eyebrow relative text-lavender">Start here</p>
            <p className="display relative mt-3 text-3xl">Find your <em>ritual</em></p>
            <p className="relative mt-3 max-w-[16rem] text-sm text-ivory/75">Browse every Saroni formulation by collection.</p>
            <Link href="/products" className="btn btn-gold relative mt-5 !py-2.5 text-sm">Shop all <Icon name="arrow" size={16} /></Link>
          </div>
        </div>
      </div>
    </div>
  );
}

function ZenAIMega() {
  return (
    <div className="mega absolute inset-x-0 top-full z-50">
      <div className="mx-auto max-w-[1320px] px-8 pb-8">
        <div className="grid grid-cols-4 gap-4 rounded-[2rem] bg-ivory p-6 shadow-[0_40px_80px_-30px_rgba(21,61,50,0.5)] ring-1 ring-forest/10">
          {ZEN_AI_LINKS.map((l, i) => (
            <Link key={l.href} href={l.href} className="group text-center">
              <div className={`om-arch relative mx-auto h-[140px] w-[115px] transition group-hover:-translate-y-1`} style={{ background: ['#DCD3EE', '#F0EAF7', '#D8C8AA', '#E1E7F2'][i % 4] }}>
                <Graphic id={['SCI-PLATE-01', 'SCI-ANATOMY-01', 'SCI-PROCESS-01', 'GLOBAL-SPRIG-A'][i % 4]} ratio={false} className="absolute inset-x-2 bottom-1 top-3 transition group-hover:scale-110" sizes="120px" />
              </div>
              <p className="mt-2 font-serif text-base text-forest">{l.label}</p>
              <p className="text-xs italic text-charcoal/55">Zen AI</p>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}

/* -------------------------------- user menu -------------------------------- */

function UserMenu() {
  const [isOpen, setIsOpen] = useState(false);
  const { isAuthenticated, user, logout } = useAuth();

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="relative grid h-10 w-10 place-items-center rounded-full text-forest transition hover:bg-forest/10"
        aria-label="Account"
      >
        <Icon name="user" />
      </button>
      {isOpen && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setIsOpen(false)} />
          <div className="absolute right-0 top-[calc(100%+8px)] z-50 w-60 rounded-3xl border border-forest/10 bg-white py-2 shadow-2xl">
            {isAuthenticated ? (
              <>
                <div className="border-b border-forest/10 px-5 py-3">
                  <p className="text-sm font-semibold text-forest">{user?.firstName || 'Welcome'}</p>
                  <p className="truncate text-xs text-charcoal/55">{user?.email || user?.phone}</p>
                </div>
                <Link href="/account" onClick={() => setIsOpen(false)} className="flex items-center gap-3 px-5 py-2.5 text-sm text-charcoal transition hover:bg-lilac/70 hover:text-forest"><Icon name="user" size={16} /> My Account</Link>
                <Link href="/orders" onClick={() => setIsOpen(false)} className="flex items-center gap-3 px-5 py-2.5 text-sm text-charcoal transition hover:bg-lilac/70 hover:text-forest"><Icon name="package" size={16} /> My Orders</Link>
                <div className="my-1 border-t border-forest/10" />
                <button onClick={() => { logout(); setIsOpen(false); }} className="w-full px-5 py-2.5 text-left text-sm text-terracotta transition hover:bg-rose/40">Sign Out</button>
              </>
            ) : (
              <>
                <Link href="/auth/login" onClick={() => setIsOpen(false)} className="block px-5 py-2.5 text-sm text-charcoal transition hover:bg-lilac/70 hover:text-forest">Sign In</Link>
                <Link href="/auth/signup" onClick={() => setIsOpen(false)} className="block px-5 py-2.5 text-sm text-charcoal transition hover:bg-lilac/70 hover:text-forest">Create Account</Link>
                <div className="my-1 border-t border-forest/10" />
                <Link href="/admin/login" onClick={() => setIsOpen(false)} className="block px-5 py-2.5 text-sm text-stone transition hover:bg-lilac/70">Admin Login</Link>
              </>
            )}
          </div>
        </>
      )}
    </div>
  );
}

/* --------------------------------- header --------------------------------- */
/* Compact premium navbar — single 68px row on desktop (spec Phase 3):
   logo 110–130px · 14–15px nav labels · compact search pill · compact icons
   · subtle bottom border · frosted-glass sticky. Announcement bar separate. */

export function Header() {
  const { itemCount } = useCart();
  const [drawer, setDrawer] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [categories, setCategories] = useState<CategoryLite[]>([]);
  const pathname = usePathname();

  useEffect(() => {
    let alive = true;
    categoriesApi.getAll().then((res) => {
      if (!alive) return;
      const list = res.data?.categories ?? [];
      setCategories(list.filter((c: CategoryLite & { isActive?: boolean }) => c.isActive !== false));
    }).catch(() => setCategories([]));
    return () => { alive = false; };
  }, []);

  useEffect(() => {
    document.body.style.overflow = drawer ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [drawer]);

  useEffect(() => {
    setDrawer(false);
    setSearchOpen(false);
  }, [pathname]);

  const iconBtn = 'relative grid h-10 w-10 place-items-center rounded-full text-forest transition hover:bg-forest/10';
  const badge = 'absolute -right-0.5 -top-0.5 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-terracotta px-1 text-[0.6rem] font-bold text-white';
  const navLink = (active: boolean) =>
    `group flex items-center gap-1 px-3 py-2 text-[0.9rem] font-normal text-forest transition hover:text-forest ${active ? '' : ''}`;

  const NavLinkLabel = ({ label, active }: { label: string; active: boolean }) => (
    <span className="relative">
      {label}
      <span className={`absolute -bottom-1 left-0 h-[2px] w-0 bg-champagne transition-all duration-300 ${active ? 'w-full' : 'group-hover:w-full'}`} />
    </span>
  );

  return (
    <>
      <AnnouncementBar />
      <header className="sticky top-0 z-50 border-b border-forest/10 bg-cream/92 backdrop-blur-xl">
        <div className="container-page flex h-[68px] items-center gap-2 sm:gap-3 lg:gap-6">
          <button type="button" className={`${iconBtn} lg:hidden`} aria-label="Open menu" onClick={() => setDrawer(true)}><Icon name="menu" /></button>
          <Link href="/" aria-label="Saroni Wellness home" className="flex shrink-0 items-center gap-1.5">
            <Image src="/saroni-wellness-icon.png" alt="" width={32} height={32} priority className="h-8 w-auto object-contain" />
            <Image src="/saroni-wellness-logo.png" alt="Saroni Wellness" width={130} height={50} priority className="hidden h-7 w-auto object-contain md:block" />
          </Link>
          <nav aria-label="Primary" className="hidden items-center lg:flex">
            <ul className="flex items-center">
              <li className="nav-item static">
                <Link href="/products" className={navLink(pathname.startsWith('/products') || pathname.startsWith('/categories'))}>
                  <NavLinkLabel label="Shop" active={pathname.startsWith('/products') || pathname.startsWith('/categories')} />
                  <Icon name="chevron" size={13} />
                </Link>
                <CategoryMega categories={categories} />
              </li>
              <li className="nav-item static">
                <Link href="/ai-consultant" className={navLink(ZEN_AI_ACTIVE_PATHS.includes(pathname))}>
                  <NavLinkLabel label="Zen AI" active={ZEN_AI_ACTIVE_PATHS.includes(pathname)} />
                  <Icon name="chevron" size={13} />
                </Link>
                <ZenAIMega />
              </li>
              {[
                { label: 'Collections', href: '/categories', active: pathname === '/categories' },
                { label: 'Our Story', href: '/about', active: pathname === '/about' },
                { label: 'Our Science', href: '/science', active: pathname === '/science' },
                { label: 'Ingredients', href: '/ingredients', active: pathname === '/ingredients' },
                { label: 'Journal', href: '/journal', active: pathname.startsWith('/journal') },
              ].map((n) => (
                <li key={n.href} className="relative">
                  <Link href={n.href} className={navLink(n.active)}>
                    <NavLinkLabel label={n.label} active={n.active} />
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <SearchBox className="hidden min-w-0 flex-1 lg:block lg:max-w-[260px] xl:max-w-sm" />
          <div className="ml-auto flex items-center gap-0.5 lg:ml-0">
            <button type="button" className={`${iconBtn} lg:hidden`} aria-label="Search" onClick={() => setSearchOpen((s) => !s)}><Icon name="search" /></button>
            <div className="hidden sm:block">
              <UserMenu />
            </div>
            <Link href="/wishlist" className={`${iconBtn} hidden sm:grid`} aria-label="Wishlist">
              <Icon name="heart" />
            </Link>
            <Link href="/cart" className={iconBtn} aria-label={`Shopping bag, ${itemCount} items`} data-cart-icon>
              <Icon name="bag" />
              {itemCount > 0 && <span className={badge}>{itemCount > 99 ? '99+' : itemCount}</span>}
            </Link>
          </div>
        </div>
        {searchOpen && <div className="container-page pb-3 lg:hidden"><SearchBox onDone={() => setSearchOpen(false)} /></div>}
      </header>

      {/* mobile / tablet drawer */}
      <div className={`fixed inset-0 z-[90] lg:hidden ${drawer ? '' : 'pointer-events-none'}`} aria-hidden={!drawer}>
        <div onClick={() => setDrawer(false)} className={`absolute inset-0 bg-forest/60 transition-opacity duration-300 ${drawer ? 'opacity-100' : 'opacity-0'}`} />
        <aside className={`absolute inset-y-0 left-0 flex w-[88%] max-w-[400px] flex-col overflow-y-auto bg-ivory p-6 shadow-2xl transition-transform duration-500 ease-out ${drawer ? 'translate-x-0' : '-translate-x-full'}`}>
          <div className="flex items-center justify-between">
            <Image src="/saroni-wellness-icon.png" alt="Saroni Wellness" width={44} height={44} className="h-10 w-auto object-contain" />
            <button type="button" className={iconBtn} aria-label="Close menu" onClick={() => setDrawer(false)}><Icon name="close" /></button>
          </div>
          <p className="eyebrow mt-8 text-botanical">Shop by collection</p>
          <ul className="mt-3 grid grid-cols-2 gap-2.5">
            {categories.map((c, i) => {
              const g = goalForSlug(c.slug, i);
              return (
                <li key={c.slug}>
                  <Link href={`/categories/${c.slug}`} onClick={() => setDrawer(false)} className="relative block overflow-hidden rounded-2xl p-3.5 pb-9 font-serif text-[0.98rem] leading-tight" style={{ background: g.bg, color: g.ink }}>
                    {c.name}
                    <Graphic id={g.assetId} className="absolute -bottom-2 -right-2 w-12" sizes="60px" />
                  </Link>
                </li>
              );
            })}
          </ul>
          <ul className="mt-6 divide-y divide-forest/10 border-y border-forest/10">
            {[{ label: 'All Products', href: '/products' }, { label: 'Zen AI Consultant', href: '/ai-consultant' }, { label: 'Our Story', href: '/about' }, { label: 'Our Science', href: '/science' }, { label: 'Journal', href: '/journal' }, { label: 'FAQ', href: '/faq' }, { label: 'Contact', href: '/contact-us' }].map((n) => (
              <li key={n.href}>
                <Link href={n.href} onClick={() => setDrawer(false)} className="flex items-center justify-between py-4 font-serif text-xl text-forest">{n.label}<Icon name="arrow" size={18} /></Link>
              </li>
            ))}
          </ul>
          <div className="mt-6 flex flex-col gap-3 text-sm text-forest/80">
            <Link href="/auth/login" onClick={() => setDrawer(false)}>Login / Register</Link>
            <Link href="/wishlist" onClick={() => setDrawer(false)}>Wishlist</Link>
            <Link href="/orders" onClick={() => setDrawer(false)}>Track my order</Link>
            <Link href="/admin/login" onClick={() => setDrawer(false)} className="text-stone">Admin Login</Link>
          </div>
        </aside>
      </div>
    </>
  );
}
