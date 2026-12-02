export interface NormalizedIngredient {
  name: string;
  icon?: string;
  benefits?: string;
}

/**
 * Normalizes product ingredients from array, JSON object ({ text | ingredients }),
 * comma-separated string, or null/undefined into a consistent array.
 */
export function normalizeIngredients(ingredients: unknown): NormalizedIngredient[] {
  if (!ingredients) return [];

  if (Array.isArray(ingredients)) {
    return ingredients
      .filter((ing): ing is string | NormalizedIngredient => Boolean(ing))
      .map((ing) => (typeof ing === 'string' ? { name: ing } : ing));
  }

  if (typeof ingredients === 'string') {
    return ingredients
      .split(/[,;]\s*/)
      .map((s) => s.trim())
      .filter(Boolean)
      .map((name) => ({ name }));
  }

  if (typeof ingredients === 'object') {
    const obj = ingredients as Record<string, unknown>;
    const rawText = typeof obj.text === 'string'
      ? obj.text
      : typeof obj.ingredients === 'string'
        ? obj.ingredients
        : null;
    if (rawText) {
      return rawText
        .split(/[,;]\s*/)
        .map((s) => s.trim())
        .filter(Boolean)
        .map((name) => ({ name }));
    }
  }

  return [];
}
