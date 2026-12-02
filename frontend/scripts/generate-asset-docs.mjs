/** Generates GRAPHICS-ASSET-MAP.md from src/lib/graphics.ts. Run: node scripts/generate-asset-docs.mjs */
import fs from "node:fs";
import { ASSETS, KIND_TARGETS } from "../src/lib/graphics.ts";

const gcd = (a, b) => (b ? gcd(b, a % b) : a);
const ratio = (w, h) => `${w / gcd(w, h)}:${h / gcd(w, h)}`;
let md = `# GRAPHICS-ASSET-MAP

Generated from \`src/lib/graphics.ts\` (run \`node scripts/generate-asset-docs.mjs\`).
Status key: **generated-svg** = procedurally drawn SVG by \`scripts/generate-graphics.mjs\` (vector, scalable, replaceable);
**stock-photo** = licensed stock photograph from Pexels. **No asset is a final commissioned illustration or a real Saroni packshot.**
"Target" is the layout slot size from the brief; the slot keeps that aspect ratio even if the replacement file has different pixel dimensions.

| Asset ID | Path | Target (desktop) | Tablet / Mobile target | Aspect | Actual file | Status |
|---|---|---|---|---|---|---|
`;
for (const a of ASSETS) {
  const t = KIND_TARGETS[a.kind];
  md += `| ${a.id} | \`${a.path}\` | ${a.w} × ${a.h} | ${t.tablet} / ${t.mobile} | ${ratio(a.w, a.h)} | ${a.actual} | ${a.status} |\n`;
}
md += `\n## Per-asset placement detail\n`;
for (const a of ASSETS) {
  md += `\n### ${a.id}\n- **File:** \`public${a.path}\`\n- **Usage:** ${a.usage}\n- **Display size:** ${a.display}\n- **Position:** ${a.position}\n- **Layering:** ${a.layer}\n- **Background:** ${a.background}\n- **Desktop:** ${a.desktop}\n- **Tablet:** ${a.tablet}\n- **Mobile:** ${a.mobile}\n- **Fit / crop:** ${a.fit}\n- **Fallback:** ${a.fallback}\n- **Replace:** overwrite the file (same aspect ratio) or edit \`path\` in the registry.\n`;
}
md += `
## Slots built in code (not file assets)

| Slot | Where | Target | Notes |
|---|---|---|---|
| HOME-HERO-03 hero product composition | \`HeroSections.tsx\` | 1200 × 1200 (1:1; displays ≈ 500 × 580 visual) | Three \`<Packshot>\` components layered with drop-shadows. Becomes real packshots when \`products.image_url\` is set. |
| Product packshots (PRD) | \`Packshot.tsx\` | 1200 × 1200 / 900 / 700 | **Placeholder SVG packs** until \`image_url\` is set on each product row, e.g. \`/graphics/products/<slug>.webp\`. Not real Saroni packaging. |
| Campaign 3D product stage | \`CommerceSections.tsx\` | — | CSS 3D (perspective + translateZ) composition of three packshots. Static composition, not a 3D model. |
| Wellness icons / UI icons | \`ui/Icon.tsx\` | 24 × 24 | Inline SVG. |
`;
fs.writeFileSync("GRAPHICS-ASSET-MAP.md", md);
console.log("wrote GRAPHICS-ASSET-MAP.md", ASSETS.length, "assets");
