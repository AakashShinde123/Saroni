"use client";

import Image from "next/image";
import { useId, useState } from "react";
import { goalForProduct } from "@/lib/catalog";
import type { StoreProduct } from "@/lib/catalog";

function wrap(name: string, max = 13): string[] {
  const words = name.split(" ");
  const lines: string[] = [];
  let cur = "";
  for (const w of words) {
    if ((cur + " " + w).trim().length > max && cur) {
      lines.push(cur);
      cur = w;
    } else cur = (cur + " " + w).trim();
  }
  if (cur) lines.push(cur);
  return lines.slice(0, 4);
}

/**
 * Product packshot slot.
 * - If the product has a real image (uploaded via the admin panel / backend API)
 *   it is shown untouched; if that image fails to load (e.g. a dead external URL)
 *   we fall back to the placeholder pack instead of showing a broken image icon.
 * - Otherwise a generic SVG PLACEHOLDER pack is rendered (clearly not a real label).
 *   Replace by uploading product images in Admin → Products.
 */
export function Packshot({ product, className = "", sizes, priority }: { product: StoreProduct; className?: string; sizes?: string; priority?: boolean }) {
  const uid = useId().replace(/:/g, "");
  const [imgFailed, setImgFailed] = useState(false);
  const showImage = Boolean(product.imageUrl) && !imgFailed;
  if (showImage) {
    return (
      <div className={`relative aspect-square ${className}`}>
        <Image
          src={product.imageUrl as string}
          alt={product.name}
          fill
          sizes={sizes ?? "400px"}
          priority={priority}
          onError={() => setImgFailed(true)}
          className="object-contain drop-shadow-[0_24px_24px_rgba(15,53,39,0.25)]"
        />
      </div>
    );
  }
  const g = goalForProduct(product);
  const band = g?.bg2 ?? "#1D5C42";
  const lines = wrap(product.name, 11);
  const label = (x: number, y: number, w: number) => (
    <g>
      <text x={x + w / 2} y={y + 24} textAnchor="middle" fontFamily="var(--font-sans)" fontSize="8.5" fontWeight="700" letterSpacing="3.5" fill="#0F3527">SARONI</text>
      <path d={`M${x + w / 2 - 14} ${y + 33} q14 -10 28 0`} stroke="#0F3527" strokeWidth="1" fill="none" opacity=".5" />
      {lines.map((l, i) => (
        <text key={i} x={x + w / 2} y={y + 56 + i * 20} textAnchor="middle" fontFamily="var(--font-serif)" fontSize="17" fill="#0F3527">{l}</text>
      ))}
      {product.size ? (
        <text x={x + w / 2} y={y + 56 + lines.length * 20 + 10} textAnchor="middle" fontFamily="var(--font-sans)" fontSize="7.5" letterSpacing="1.8" fill="#0F3527" opacity=".7">{product.size.toUpperCase()}</text>
      ) : null}
    </g>
  );
  return (
    <svg viewBox="0 0 400 400" role="img" aria-label={`${product.name} (placeholder packshot)`} data-placeholder="packshot" className={`aspect-square ${className}`}>
      <defs>
        <linearGradient id={`${uid}s`} x1="0" x2="1">
          <stop offset="0" stopColor="#000" stopOpacity=".22" /><stop offset=".25" stopColor="#fff" stopOpacity=".28" /><stop offset=".6" stopColor="#fff" stopOpacity="0" /><stop offset="1" stopColor="#000" stopOpacity=".28" />
        </linearGradient>
        <linearGradient id={`${uid}c`} x1="0" x2="1">
          <stop offset="0" stopColor="#0A241B" /><stop offset=".3" stopColor="#1D5C42" /><stop offset="1" stopColor="#0A241B" />
        </linearGradient>
        <linearGradient id={`${uid}a`} x1="0" x2="1">
          <stop offset="0" stopColor="#3B2A16" /><stop offset=".3" stopColor="#7A5530" /><stop offset="1" stopColor="#2C1E0F" />
        </linearGradient>
      </defs>
      {/* cream jar */}
      <g transform="translate(64 168)">
        <ellipse cx="70" cy="176" rx="92" ry="12" fill="#0F3527" opacity=".14" />
        <rect x="8" y="42" width="124" height="118" rx="18" fill={`url(#${uid}c)`} />
        <rect x="8" y="42" width="124" height="118" rx="18" fill={`url(#${uid}s)`} />
        <rect x="2" y="26" width="136" height="30" rx="14" fill={`url(#${uid}a)`} />
        <rect x="20" y="62" width="100" height="84" rx="10" fill="#FAF6EB" opacity=".94" />
        {label(20, 62, 100)}
      </g>
      {/* tall capsule bottle */}
      <g transform="translate(208 92)">
        <ellipse cx="88" cy="252" rx="86" ry="11" fill="#0F3527" opacity=".16" />
        <rect x="26" y="26" width="124" height="224" rx="20" fill="#F4EFE2" />
        <rect x="26" y="26" width="124" height="224" rx="20" fill={`url(#${uid}s)`} />
        <rect x="40" y="6" width="96" height="30" rx="10" fill={`url(#${uid}c)`} />
        <rect x="26" y="96" width="124" height="118" fill={band} opacity=".9" />
        <rect x="26" y="96" width="124" height="118" fill={`url(#${uid}s)`} />
        <rect x="38" y="108" width="100" height="94" rx="8" fill="#FAF6EB" opacity=".96" />
        {label(38, 108, 100)}
      </g>
    </svg>
  );
}
