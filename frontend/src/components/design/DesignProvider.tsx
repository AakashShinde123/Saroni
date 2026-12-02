"use client";

/**
 * SARONI DESIGN SYSTEM PROVIDER
 * ------------------------------
 * Fetches the PUBLISHED design configuration from the Design Studio API and
 * distributes it to every visual component:
 *   • card config  → ProductImageStage / ProductCard (decorative background +
 *     packshot layering, chrome positions)
 *   • theme        → Brand Theme colors applied as CSS variables on :root
 *   • section styles → hero/campaign artwork overrides (scale, position, overlay)
 *
 * Nothing here is hardcoded per component: components read their settings from
 * this context, falling back to shipped defaults when the API is unreachable.
 */
import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import {
  CARD_DEFAULT, THEME_VAR, hexToRgbChannels, mergeCardConfig,
  type CardStageConfig, type SectionStyle, type ThemeColors,
} from "@/lib/design-defaults";

type DesignState = {
  cardDefault: CardStageConfig | null;
  cardByCategory: Record<string, Partial<CardStageConfig>>;
  theme: { colors: ThemeColors } | null;
  sections: Record<string, Partial<SectionStyle>>;
  loaded: boolean;
};

const DesignContext = createContext<DesignState>({
  cardDefault: null,
  cardByCategory: {},
  theme: null,
  sections: {},
  loaded: false,
});

export function DesignProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<DesignState>({
    cardDefault: null,
    cardByCategory: {},
    theme: null,
    sections: {},
    loaded: false,
  });

  useEffect(() => {
    let alive = true;
    Promise.all([
      fetch("/api/v1/design/config/card", { headers: { Accept: "application/json" } }).then((r) => (r.ok ? r.json() : null)).catch(() => null),
      fetch("/api/v1/design/config/theme", { headers: { Accept: "application/json" } }).then((r) => (r.ok ? r.json() : null)).catch(() => null),
      fetch("/api/v1/design/config/section", { headers: { Accept: "application/json" } }).then((r) => (r.ok ? r.json() : null)).catch(() => null),
    ]).then(([card, theme, section]) => {
      if (!alive) return;
      setState({
        cardDefault: card?.default ?? null,
        cardByCategory: card?.byCategory ?? {},
        theme: theme?.theme ?? null,
        sections: section?.sections ?? {},
        loaded: true,
      });
    });
    return () => { alive = false; };
  }, []);

  // Apply published brand theme to the document (CSS variables → whole site)
  useEffect(() => {
    if (!state.theme?.colors) return;
    const style = document.documentElement.style;
    for (const [key, varName] of Object.entries(THEME_VAR)) {
      const hex = (state.theme.colors as Record<string, string>)[key];
      if (hex) style.setProperty(varName, hexToRgbChannels(hex));
    }
  }, [state.theme]);

  const value = useMemo(() => state, [state]);

  return <DesignContext.Provider value={value}>{children}</DesignContext.Provider>;
}

/** Resolved card config: defaults ← published default ← published per-category. */
export function useCardConfig(categorySlug?: string | null): CardStageConfig {
  const { cardDefault, cardByCategory } = useContext(DesignContext);
  const base = cardDefault ?? CARD_DEFAULT;
  const patch = categorySlug ? cardByCategory[categorySlug] : undefined;
  return useMemo(() => mergeCardConfig(base, patch), [base, patch]);
}

/** Raw published config map (used by the Product Card Designer previews). */
export function useRawCardConfig(): Pick<DesignState, "cardDefault" | "cardByCategory" | "loaded"> {
  const { cardDefault, cardByCategory, loaded } = useContext(DesignContext);
  return { cardDefault, cardByCategory, loaded };
}

export function usePublishedTheme(): ThemeColors | null {
  return useContext(DesignContext).theme?.colors ?? null;
}

/** Section artwork overrides (hero/campaign scale, position, overlay, tint). */
export function useSectionStyle(assetId?: string): Partial<SectionStyle> | null {
  const { sections } = useContext(DesignContext);
  if (!assetId) return null;
  return sections[assetId] ?? null;
}
