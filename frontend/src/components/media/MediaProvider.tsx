"use client";

/**
 * MEDIA PROVIDER — Cloudinary ↔ Database sync on the storefront side.
 *
 * The backend `GET /api/v1/media` returns every `MediaAsset` row (one per
 * graphic slot, keyed by the asset ids in `src/lib/graphics.ts`). Rows are
 * created when an image is uploaded via Admin → Graphics, which stores the
 * file on Cloudinary and the secure_url in Postgres.
 *
 * Every `<Graphic id="..." />` and media-aware frame resolves its source as:
 *   1. DB override (Cloudinary URL) when present
 *   2. local registry default (file shipped in /public/graphics)
 * so the site renders instantly from local defaults (SSR/hydration) and then
 * swaps in the Cloudinary versions once the media list arrives.
 */
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { getAsset } from "@/lib/graphics";

export type MediaOverride = {
  assetId: string;
  url: string;
  section?: string;
  width?: number | null;
  height?: number | null;
  cloudinaryPublicId?: string | null;
};

type MediaState = {
  overrides: Record<string, MediaOverride>;
  loaded: boolean;
};

const MediaContext = createContext<MediaState>({ overrides: {}, loaded: false });

export function MediaProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<MediaState>({ overrides: {}, loaded: false });

  useEffect(() => {
    let alive = true;
    fetch("/api/v1/media", { headers: { Accept: "application/json" } })
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then((d) => {
        if (!alive) return;
        const list: MediaOverride[] = Array.isArray(d?.overrides) ? d.overrides : [];
        setState({
          overrides: Object.fromEntries(list.map((o) => [o.assetId, o])),
          loaded: true,
        });
      })
      .catch(() => {
        // API unreachable → keep shipped local defaults, never block rendering
        if (alive) setState((s) => ({ ...s, loaded: true }));
      });
    return () => {
      alive = false;
    };
  }, []);

  return <MediaContext.Provider value={state}>{children}</MediaContext.Provider>;
}

export function useMediaOverrides() {
  return useContext(MediaContext);
}

/** Resolve the display URL for a graphic slot: DB/Cloudinary override → registry default. */
export function useGraphicSrc(assetId: string): string {
  const { overrides } = useContext(MediaContext);
  const o = overrides[assetId];
  if (o?.url) return o.url;
  try {
    return getAsset(assetId).path;
  } catch {
    return "";
  }
}
