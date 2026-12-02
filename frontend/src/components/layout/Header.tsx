'use client';

import Link from 'next/link';
import Image from 'next/image';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { useCart } from '@/context/CartContext';
import { useAuth } from '@/context/AuthContext';
import { categoriesApi, productsApi } from '@/lib/api';
import { useSearch } from '@/lib/queries';
import { Icon } from '@/components/ui/Icon';
import { Graphic } from '@/components/Graphic';
import { OrganicBlob } from '@/components/organic';
import { goalForSlug, type Goal } from '@/lib/catalog';
import { FREE_SHIPPING_THRESHOLD, inr } from '@/lib/format';

/* ---------------------------------- types --------------------------------- */

type Suggestion = { slug: string; name: string; price: number; categoryName?: string };
type CategoryLite = { id: string; name: string; slug: string; _count?: { products?: number } };

const VAIDYA_LINKS = [
  { label: 'AI Wellness Consultant', href: '/ai-consultant' },
  { label: 'Skin Wisdom', href: '/skin-diagnosis' },
  { label: 'Face Reading', href: '/face-reading' },
  { label: 'Report Insights', href: '/medical-reports' },
];

/* ------------------------------ announcement ------------------------------ */

function AnnouncementBar() {
  return (
    <div className="relative z-[60] bg-forest text-ivory">
      <div className="container-page flex items-center justify-between gap-6 py-2.5 text-[0.78rem]">
        <p className="flex-1 truncate text-center md:text-left">
          <Icon name="sparkle" size={13} className="mr-1.5 inline text-champagne" /> Complimentary shipping on orders above {inr(FREE_SHIPPING_THRESHOLD)}
          <span className="mx-3 hidden text-ivory/40 sm:inline">|</span>
          <Link href="/products" className="hidden underline decoration-champagne underline-offset-4 sm:inline">Explore the full Saroni range <Icon name="arrow" size={13} className="inline" /></Link>
        </p>
        <nav aria-label="Utility" className="hidden items-center gap-6 text-ivory/80 md:flex">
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
        className="flex items-center gap-3 rounded-full border border-forest/15 bg-white/80 py-2.5 pl-5 pr-2 shadow-sm transition focus-within:border-botanical focus-within:shadow-md"
      >
        <Icon name="search" size={20} className="shrink-0 text-forest/60" />
        <input
          value={q}
          onChange={(e) => { setQ(e.target.value); setOpen(true); }}
          onFocus={() => setOpen(true)}
          placeholder="Search creams, capsules, powders…"
          aria-label="Search products"
          className="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-charcoal/45"
        />
        <button type="submit" className="rounded-full bg-forest px-5 py-2 text-xs font-semibold text-ivory transition hover:bg-botanical">Search</button>
      </form>
      {open && q.trim().length >= 2 && items.length > 0 && (
        <ul className="absolute inset-x-0 top-[calc(100%+8px)] z-50 overflow-hidden rounded-3xl border border-forest/10 bg-white p-2 shadow-2xl">
          {items.map((s) => (
            <li key={s.slug}>
              <Link href={`/products/${s.slug}`} onClick={() => { setOpen(false); onDone?.(); }} className="flex items-center justify-between rounded-2xl px-4 py-3 text-sm hover:bg-mint/60">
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
        <div className="relative grid grid-cols-[1fr_320px] gap-6 overflow-hidden rounded-[2rem] bg-ivory p-6 shadow-[0_40px_80px_-30px_rgba(15,53,39,0.5)] ring-1 ring-forest/10">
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
          <div className="relative overflow-hidden rounded-[1.8rem] bg-forest p-6 text-ivory">
            <OrganicBlob shape={2} color="#1D5C42" opacity={0.9} className="-right-10 -top-10 w-56" />
            <Graphic id="GLOBAL-SPRIG-A" className="absolute -bottom-6 -right-6 w-44 opacity-80" sizes="180px" />
            <p className="eyebrow relative text-champagne">Start here</p>
            <p className="display relative mt-3 text-3xl">Find your <em>ritual</em></p>
            <p className="relative mt-3 max-w-[16rem] text-sm text-ivory/75">Browse every Saroni formulation by collection.</p>
            <Link href="/products" className="btn btn-gold relative mt-5 !py-2.5 text-sm">Shop all <Icon name="arrow" size={16} /></Link>
          </div>
        </div>
      </div>
    </div>
  );
}

function VaidyaMega() {
  return (
    <div className="mega absolute inset-x-0 top-full z-50">
      <div className="mx-auto max-w-[1320px] px-8 pb-8">
        <div className="grid grid-cols-4 gap-4 rounded-[2rem] bg-ivory p-6 shadow-[0_40px_80px_-30px_rgba(15,53,39,0.5)] ring-1 ring-forest/10">
          {VAIDYA_LINKS.map((l, i) => (
            <Link key={l.href} href={l.href} className="group text-center">
              <div className={`om-arch relative mx-auto h-[140px] w-[115px] transition group-hover:-translate-y-1`} style={{ background: ['#DFD8F4', '#DCF0E1', '#EBD3A8', '#E7D6EE'][i % 4] }}>
                <Graphic id={['SCI-PLATE-01', 'SCI-ANATOMY-01', 'SCI-PROCESS-01', 'GLOBAL-SPRIG-A'][i % 4]} ratio={false} className="absolute inset-x-2 bottom-1 top-3 transition group-hover:scale-110" sizes="120px" />
              </div>
              <p className="mt-2 font-serif text-base text-forest">{l.label}</p>
              <p className="text-xs italic text-charcoal/55">Healthzen AI</p>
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
        className="relative grid h-11 w-11 place-items-center rounded-full text-forest transition hover:bg-forest/10"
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
                <Link href="/account" onClick={() => setIsOpen(false)} className="flex items-center gap-3 px-5 py-2.5 text-sm text-charcoal transition hover:bg-mint/50 hover:text-forest"><Icon name="user" size={16} /> My Account</Link>
                <Link href="/orders" onClick={() => setIsOpen(false)} className="flex items-center gap-3 px-5 py-2.5 text-sm text-charcoal transition hover:bg-mint/50 hover:text-forest"><Icon name="package" size={16} /> My Orders</Link>
                <div className="my-1 border-t border-forest/10" />
                <button onClick={() => { logout(); setIsOpen(false); }} className="w-full px-5 py-2.5 text-left text-sm text-terracotta transition hover:bg-rose/40">Sign Out</button>
              </>
            ) : (
              <>
                <Link href="/auth/login" onClick={() => setIsOpen(false)} className="block px-5 py-2.5 text-sm text-charcoal transition hover:bg-mint/50 hover:text-forest">Sign In</Link>
                <Link href="/auth/signup" onClick={() => setIsOpen(false)} className="block px-5 py-2.5 text-sm text-charcoal transition hover:bg-mint/50 hover:text-forest">Create Account</Link>
                <div className="my-1 border-t border-forest/10" />
                <Link href="/admin/login" onClick={() => setIsOpen(false)} className="block px-5 py-2.5 text-sm text-stone transition hover:bg-mint/50">Admin Login</Link>
              </>
            )}
          </div>
        </>
      )}
    </div>
  );
}

/* --------------------------------- header --------------------------------- */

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

  const iconBtn = 'relative grid h-11 w-11 place-items-center rounded-full text-forest transition hover:bg-forest/10';
  const badge = 'absolute -right-0.5 -top-0.5 grid h-5 min-w-5 place-items-center rounded-full bg-terracotta px-1 text-[0.65rem] font-bold text-white';

  return (
    <>
      <AnnouncementBar />
      <header className="sticky top-0 z-50 bg-ivory/92 backdrop-blur-xl [box-shadow:0_1px_0_rgba(15,53,39,0.08)]">
        <div className="container-page flex items-center gap-2 py-3 sm:gap-4 lg:gap-8 lg:py-4">
          <button type="button" className={`${iconBtn} lg:hidden`} aria-label="Open menu" onClick={() => setDrawer(true)}><Icon name="menu" /></button>
          <Link href="/" aria-label="Saroni Wellness home" className="shrink-0">
            <Image src="/saroni-wellness-icon.png" alt="" width={44} height={44} priority className="h-9 w-auto object-contain sm:h-10" />
            <Image src="/saroni-wellness-logo.png" alt="Saroni Wellness" width={240} height={92} priority className="hidden h-10 w-auto object-contain sm:block" />
          </Link>
          <SearchBox className="hidden flex-1 lg:block lg:max-w-xl xl:max-w-2xl mx-auto" />
          <div className="ml-auto flex items-center gap-1 lg:ml-0">
            <button type="button" className={`${iconBtn} lg:hidden`} aria-label="Search" onClick={() => setSearchOpen((s) => !s)}><Icon name="search" /></button>
            <div className="hidden sm:block">
              <UserMenu />
            </div>
            <Link href="/wishlist" className={iconBtn} aria-label="Wishlist">
              <Icon name="heart" />
            </Link>
            <Link href="/cart" className={iconBtn} aria-label={`Shopping bag, ${itemCount} items`} data-cart-icon>
              <Icon name="bag" />
              {itemCount > 0 && <span className={badge}>{itemCount > 99 ? '99+' : itemCount}</span>}
            </Link>
          </div>
        </div>
        {searchOpen && <div className="container-page pb-3 lg:hidden"><SearchBox onDone={() => setSearchOpen(false)} /></div>}

        <nav aria-label="Primary" className="hidden border-t border-forest/10 lg:block">
          <ul className="container-page flex items-center justify-between py-0.5">
            <li className="nav-item static">
              <Link href="/products" className="group flex items-center gap-1.5 px-3 py-3.5 text-[0.88rem] font-medium text-forest">
                <span className="relative">Shop<span className={`absolute -bottom-1 left-0 h-[2px] w-0 bg-champagne transition-all duration-300 ${pathname.startsWith('/products') || pathname.startsWith('/categories') ? 'w-full' : 'group-hover:w-full'}`} /></span>
                <Icon name="chevron" size={14} />
              </Link>
              <CategoryMega categories={categories} />
            </li>
            <li className="nav-item static">
              <Link href="/ai-consultant" className="group flex items-center gap-1.5 px-3 py-3.5 text-[0.88rem] font-medium text-forest">
                <span className="relative">Healthzen AI<span className={`absolute -bottom-1 left-0 h-[2px] w-0 bg-champagne transition-all duration-300 ${['/ai-consultant', '/skin-diagnosis', '/face-reading', '/medical-reports'].includes(pathname) ? 'w-full' : 'group-hover:w-full'}`} /></span>
                <Icon name="chevron" size={14} />
              </Link>
              <VaidyaMega />
            </li>
            <li className="relative">
              <Link href="/categories" className="group flex items-center gap-1.5 px-3 py-3.5 text-[0.88rem] font-medium text-forest">
                <span className="relative">Collections<span className={`absolute -bottom-1 left-0 h-[2px] w-0 bg-champagne transition-all duration-300 ${pathname === '/categories' ? 'w-full' : 'group-hover:w-full'}`} /></span>
              </Link>
            </li>
            <li className="relative">
              <Link href="/about" className="group flex items-center gap-1.5 px-3 py-3.5 text-[0.88rem] font-medium text-forest">
                <span className="relative">Our Story<span className={`absolute -bottom-1 left-0 h-[2px] w-0 bg-champagne transition-all duration-300 ${pathname === '/about' ? 'w-full' : 'group-hover:w-full'}`} /></span>
              </Link>
            </li>
            <li className="relative">
              <Link href="/science" className="group flex items-center gap-1.5 px-3 py-3.5 text-[0.88rem] font-medium text-forest">
                <span className="relative">Our Science<span className={`absolute -bottom-1 left-0 h-[2px] w-0 bg-champagne transition-all duration-300 ${pathname === '/science' ? 'w-full' : 'group-hover:w-full'}`} /></span>
              </Link>
            </li>
            <li className="relative">
              <Link href="/ingredients" className="group flex items-center gap-1.5 px-3 py-3.5 text-[0.88rem] font-medium text-forest">
                <span className="relative">Ingredients<span className={`absolute -bottom-1 left-0 h-[2px] w-0 bg-champagne transition-all duration-300 ${pathname === '/ingredients' ? 'w-full' : 'group-hover:w-full'}`} /></span>
              </Link>
            </li>
            <li className="relative">
              <Link href="/journal" className="group flex items-center gap-1.5 px-3 py-3.5 text-[0.88rem] font-medium text-forest">
                <span className="relative">Journal<span className={`absolute -bottom-1 left-0 h-[2px] w-0 bg-champagne transition-all duration-300 ${pathname === '/journal' ? 'w-full' : 'group-hover:w-full'}`} /></span>
              </Link>
            </li>
          </ul>
        </nav>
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
            {[{ label: 'All Products', href: '/products' }, { label: 'Healthzen AI Consultant', href: '/ai-consultant' }, { label: 'Our Story', href: '/about' }, { label: 'Our Science', href: '/science' }, { label: 'Journal', href: '/journal' }, { label: 'FAQ', href: '/faq' }, { label: 'Contact', href: '/contact-us' }].map((n) => (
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
