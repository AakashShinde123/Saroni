/**
 * Update Product Images — Maps new product packaging images to products
 * Run: node src/seeders/update-product-images.seed.js
 *
 * This script:
 *  1. Clears existing ProductImage records for each mapped product
 *  2. Inserts new images in the correct sort order (isPrimary = first image)
 *
 * Images must already be present in: frontend/public/products/
 * They are served at: /products/<filename>
 */

const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

/**
 * Product → image mapping
 * Key   : product slug (matches the `slug` column in Product table)
 * Value : array of image objects in display order
 *         { url, alt }   — url is the public path served by Next.js
 */
const productImageMap = {

  // ── Calm Cream ──────────────────────────────────────────────────────────────
  'calm-cream': [
    { url: '/products/calm-cream-1.png', alt: 'CalmCream Herbal Lotion Bottle Mockup' },
    { url: '/products/calm-cream-2.png', alt: 'CalmCream Skin Care Herbal Cream' },
  ],

  // ── Calm Cream RESQ ──────────────────────────────────────────────────────────
  'calm-cream-resq': [
    { url: '/products/calm-cream-resq-1.png', alt: 'CalmCream ResQ Burn Relief Packaging' },
    { url: '/products/calm-cream-resq-2.png', alt: 'CalmCream ResQ Lotion Bottle Mockup' },
  ],

  // ── Cute-N-Comely ────────────────────────────────────────────────────────────
  'cute-n-comely': [
    { url: '/products/cute-n-comely-1.png', alt: 'Cute-N-Comely Botanical Skincare Mockup' },
    { url: '/products/cute-n-comely-3.png', alt: 'Radiant Skin Care Lotion Spa Display' },
    { url: '/products/cute-n-comely-2.png', alt: 'Cute-N-Comely Skincare Duo' },
  ],

  // ── MagiCream ────────────────────────────────────────────────────────────────
  'magicream': [
    { url: '/products/magicream-1.png', alt: 'MagiCream Herbal Skin Care Lotion Label' },
    { url: '/products/magicream-2.png', alt: 'MagiCream Skin Care Nutritional Skin Repair Cream' },
    { url: '/products/magicream-3.png', alt: 'MagiCream Skin Repair Packaging' },
  ],

  // ── Muscle Flex Gel ──────────────────────────────────────────────────────────
  'muscle-flex-gel': [
    { url: '/products/muscle-flex-gel-3.png', alt: 'Muscle Flex Gel Spa Product Showcase' },
    { url: '/products/muscle-flex-gel-2.png', alt: 'Muscle Flex Gel Spa Product Display' },
    { url: '/products/muscle-flex-gel-1.png', alt: 'Muscle Flex Gel Packaging Mockup' },
  ],

  // ── BanDruff Cream / Shampoo ─────────────────────────────────────────────────
  // Folder "Bandruff Shampoo" → product slug "bandruff-cream" in DB
  'bandruff-cream': [
    { url: '/products/bandruff-shampoo-1.png', alt: 'BanDruff Herbal Scalp Care Infographic' },
    { url: '/products/bandruff-shampoo-2.png', alt: 'BanDruff Herbal Shampoo Product Mockup' },
  ],

  // ── ElectriQ Capsules for Men (with gold) ────────────────────────────────────
  'electriq-capsules-for-men-with-gold': [
    { url: '/products/electriq-men-1.png', alt: 'ElectriQ Gold Capsules Packaging Scene' },
  ],

  // ── ElectriQ Capsules for Women (with gold) ──────────────────────────────────
  'electriq-capsules-for-women-with-gold': [
    { url: '/products/electriq-women-1.png', alt: "ElectriQ Women's Wellness Elixir" },
  ],

  // ── MSM Gummies / Amaze MSM ─────────────────────────────────────────────────
  // Maps to msm-powder slug; adjust if a separate msm-gummies product exists
  'msm-powder': [
    { url: '/products/msm-gummies-2.png', alt: 'Amaze MSM Gummies and Drink Caps' },
    { url: '/products/msm-gummies-3.png', alt: 'Amaze MSM Gummies Travel Packs' },
    { url: '/products/msm-gummies-4.png', alt: 'Amaze MSM Wellness Product Lineup' },
    { url: '/products/msm-gummies-1.png', alt: 'Amaze MSM Drink Caps Wellness Poster' },
  ],

  // Supportt-Bones Powder and Supportt-Joint Powder are no longer combined
  // listings. Each packaging file has its own product, created by
  // packaging-products.seed.js. Do not attach the previous gallery here.

  // ── TopAce / 1st Aid Lotion ──────────────────────────────────────────────────
  // Folder "TopAce" → product slug "1st-aid-lotion" in DB
  '1st-aid-lotion': [
    { url: '/products/topace-1.png', alt: 'TopAce Herbal First Aid Lotion Mockup' },
    { url: '/products/topace-2.png', alt: 'TopAce Herbal First Aid Lotion Tube' },
  ],
};

async function updateProductImages() {
  console.log('🖼️  Starting product image update...\n');

  let totalUpdated = 0;
  let totalSkipped = 0;
  let totalImages  = 0;

  for (const [slug, images] of Object.entries(productImageMap)) {
    // Find the product by slug
    const product = await prisma.product.findFirst({ where: { slug } });

    if (!product) {
      console.warn(`⚠️  SKIPPED — Product not found: "${slug}"`);
      totalSkipped++;
      continue;
    }

    // Delete ALL existing images for this product
    const deleted = await prisma.productImage.deleteMany({
      where: { productId: product.id },
    });

    // Insert the new images in order
    let sortOrder = 0;
    for (const img of images) {
      await prisma.productImage.create({
        data: {
          productId: product.id,
          url:       img.url,
          alt:       img.alt,
          sortOrder: sortOrder,
          isPrimary: sortOrder === 0,   // first image is primary
        },
      });
      sortOrder++;
      totalImages++;
    }

    // Ensure products with images are active on the website
    await prisma.product.update({
      where: { id: product.id },
      data:  { isActive: true },
    });

    console.log(`✅  ${product.name} — removed ${deleted.count} old, added ${images.length} new image(s)`);
    totalUpdated++;
  }

  // Hide products without images from the website (without deleting them)
  const hiddenResult = await prisma.product.updateMany({
    where: { images: { none: {} } },
    data:  { isActive: false },
  });

  console.log(`
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
✨ Image update complete!
   Products updated : ${totalUpdated}
   Products hidden  : ${hiddenResult.count} (no images)
   Products skipped : ${totalSkipped}
   Total images set : ${totalImages}
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`);
}

updateProductImages()
  .catch((e) => {
    console.error('❌ Image update failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
