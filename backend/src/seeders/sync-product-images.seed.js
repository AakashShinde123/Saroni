/**
 * DETERMINISTIC Product Images Seeder — replaces the old shuffle-based one.
 *
 * WHY: the previous uploader assigned leftover photos to products randomly
 * (shuffle + nextUrl), which is why e.g. Muscle Flex Gel showed somebody
 * else's image. Every product now gets EXACTLY its own file, or none (the
 * storefront then renders the branded placeholder pack).
 *
 * Behaviour:
 *   1. If Cloudinary is configured  → upload each file to
 *      welnaceuticals/products and store the secure_url in ProductImage.
 *   2. If Cloudinary is NOT configured → store the local path
 *      (/products/<file>) so the site still works; re-run after configuring
 *      Cloudinary to migrate the URLs (same script, idempotent).
 *   3. Products without a dedicated file get NO image row (honest placeholder).
 *
 * Run:  cd backend && node src/seeders/sync-product-images.seed.js
 */
require('dotenv').config();
const fs = require('fs');
const path = require('path');
const { PrismaClient } = require('@prisma/client');
const cloudinaryService = require('../services/cloudinary.service');

const prisma = new PrismaClient();

/** slug → file inside frontend/public/products (1:1, no sharing, no randomness) */
const SLUG_FILE_MAP = {
  'calmcream': 'calm-cream.jpg',
  'calm-cream': 'calm-cream.jpg',
  'calm-cream-resq': 'calm-cream-resq.jpg',
  'cc-99': 'calm-cream-resq.jpg',
  'cute-n-comely': 'cute-n-comely.jpg',
  'magicream': 'magicream.jpg',
  'muscle-flex-gel': 'muscle-flex-gel.jpg',
  'electriq-gel-men': 'electriq-gel-for-men-with-gold.jpg',
  'electriq-gel-women': 'electriq-gel-for-women-with-gold.jpg',
  'electriq-gel-for-men-with-gold': 'electriq-gel-for-men-with-gold.jpg',
  'electriq-gel-for-women-with-gold': 'electriq-gel-for-women-with-gold.jpg',
  'supportt-bones': 'supportt-bones-powder.jpg',
  'supportt-bones-powder': 'supportt-bones-powder.jpg',
};

/** Some seeds create size/variant slugs like "supportt-bones-powder-200g". */
function fileForSlug(slug) {
  if (SLUG_FILE_MAP[slug]) return SLUG_FILE_MAP[slug];
  const base = Object.keys(SLUG_FILE_MAP).find((s) => slug.startsWith(`${s}-`));
  return base ? SLUG_FILE_MAP[base] : null;
}

async function main() {
  const productsDir = path.resolve(__dirname, '../../../frontend/public/products');
  const useCloudinary = cloudinaryService.isConfigured();
  console.log(`Cloudinary: ${useCloudinary ? 'CONFIGURED — uploading files' : 'not configured — using local /products paths (re-run after setup to migrate)'}`);

  const products = await prisma.product.findMany({
    select: { id: true, name: true, slug: true },
    where: { isActive: true },
    orderBy: { createdAt: 'asc' },
  });
  console.log(`Products: ${products.length}`);

  let mapped = 0;
  let cleared = 0;
  let uploaded = 0;

  for (const product of products) {
    const file = fileForSlug(product.slug);

    // Always reset this product's images so stale/wrong photos can never survive
    const deleted = await prisma.productImage.deleteMany({ where: { productId: product.id } });
    cleared += deleted.count;

    if (!file) continue; // no dedicated photo → storefront placeholder pack

    const localPath = path.join(productsDir, file);
    if (!fs.existsSync(localPath)) {
      console.warn(`  !! missing file for ${product.slug}: ${file}`);
      continue;
    }

    let url = `/products/${file}`;
    if (useCloudinary) {
      const result = await cloudinaryService.uploadFile(localPath, {
        folder: 'welnaceuticals/products',
        public_id: path.parse(file).name,
        overwrite: true,
        invalidate: true,
      });
      url = result.secure_url;
      uploaded += 1;
    }

    await prisma.productImage.create({
      data: { productId: product.id, url, alt: product.name, isPrimary: true, sortOrder: 0 },
    });
    mapped += 1;
    console.log(`  ${product.slug} → ${url}`);
  }

  console.log(`\nDone. cleared=${cleared} old rows, mapped=${mapped} products, uploaded=${uploaded} files to Cloudinary.`);
  console.log('Products without a dedicated file intentionally show the placeholder pack until you upload one in Admin → Graphics → Product images.');
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(() => prisma.$disconnect());
