/**
 * Phase 4A (2/2) — point DB + fallback map at the transparent cutouts for the
 * two true packshots. Editorial scenes keep their original JPEGs (intentional
 * composition, not faked transparency). Originals are never overwritten.
 */
const { PrismaClient } = require('@prisma/client');
const p = new PrismaClient();

const CUTOUTS = [
  // packshot sources that cut out cleanly
  ['calm-cream', '/products/calm-cream.jpg', '/products/calm-cream.png'],
  ['magicream', '/products/magicream.jpg', '/products/magicream.png'],
];

(async () => {
  const images = await p.productImage.findMany({
    where: { url: { in: CUTOUTS.flatMap(([, from]) => [from]) } },
  });
  for (const img of images) {
    const entry = CUTOUTS.find(([, from]) => from === img.url);
    if (!entry) continue;
    await p.productImage.update({ where: { id: img.id }, data: { url: entry[2] } });
    console.log(`productImage ${img.id}: ${entry[1]} -> ${entry[2]}`);
  }
  const counts = await Promise.all(
    CUTOUTS.map(async ([slug]) => {
      const prod = await p.product.findFirst({ where: { slug }, select: { slug: true, images: true } });
      return `${slug}: ${(prod?.images ?? []).map((i) => i.url).join(', ') || 'none'}`;
    })
  );
  console.log(counts.join('\n'));
  await p.$disconnect();
})();
