/**
 * ⚠️  DEPRECATED — DO NOT USE.
 * This seeder assigned leftover photos to products RANDOMLY (shuffle), which is
 * why products such as Muscle Flex Gel showed somebody else's image.
 * Use instead:  node src/seeders/sync-product-images.seed.js
 * (deterministic slug→file mapping, 1:1, idempotent).
 */
/**
 * Cloudinary Product Images Seeder
 * Uploads all product images from frontend/public/products/ to Cloudinary
 * and updates ProductImage URLs in the database.
 *
 * Prerequisites:
 *   Set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET in backend/.env
 *
 * Run:
 *   cd backend && node src/seeders/upload-cloudinary.seed.js
 */

require('dotenv').config();
const fs = require('fs');
const path = require('path');
const { PrismaClient } = require('@prisma/client');
const cloudinaryService = require('../services/cloudinary.service');

const prisma = new PrismaClient();

const NAMED_IMAGE_MAP = {
  'calm-cream': 'calm-cream.jpg',
  'calm-cream-resq': 'calm-cream-resq.jpg',
  'cute-n-comely': 'cute-n-comely.jpg',
  'magicream': 'magicream.jpg',
  'muscle-flex-gel': 'muscle-flex-gel.jpg',
};

function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

async function uploadAndSeed() {
  if (!cloudinaryService.isConfigured()) {
    console.error(
      'ERROR: Cloudinary env vars missing. Set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET.'
    );
    process.exit(1);
  }

  const productsDir = path.resolve(__dirname, '../../../frontend/public/products');
  const allFiles = fs
    .readdirSync(productsDir)
    .filter((f) => /\.(jpg|jpeg|png|webp)$/i.test(f));

  if (allFiles.length === 0) {
    throw new Error(`No images found in ${productsDir}`);
  }

  console.log(`Uploading ${allFiles.length} images to Cloudinary (welnaceuticals/products)...`);

  const uploadedUrls = {};
  for (const file of allFiles) {
    const filePath = path.join(productsDir, file);
    const publicId = path.parse(file).name;
    const result = await cloudinaryService.uploadFile(filePath, {
      folder: 'welnaceuticals/products',
      public_id: publicId,
      overwrite: true,
    });
    uploadedUrls[file] = result.secure_url;
    console.log(`  Uploaded: ${file} -> ${result.secure_url}`);
  }

  const namedSet = new Set(Object.values(NAMED_IMAGE_MAP));
  const poolFiles = allFiles.filter((f) => !namedSet.has(f));

  let shuffledPool = shuffle(poolFiles.length > 0 ? poolFiles : allFiles);
  let poolIndex = 0;

  const nextUrl = () => {
    if (poolIndex > 0 && poolIndex % shuffledPool.length === 0) {
      shuffledPool = shuffle(poolFiles.length > 0 ? poolFiles : allFiles);
    }
    const file = shuffledPool[poolIndex % shuffledPool.length];
    poolIndex++;
    return uploadedUrls[file];
  };

  const products = await prisma.product.findMany({
    select: { id: true, name: true, slug: true },
    where: { isActive: true },
    orderBy: { createdAt: 'asc' },
  });

  await prisma.productImage.deleteMany({});

  const toCreate = [];
  for (const product of products) {
    const namedFile = NAMED_IMAGE_MAP[product.slug];
    const primaryUrl =
      namedFile && uploadedUrls[namedFile] ? uploadedUrls[namedFile] : nextUrl();

    const galleryCount = Math.random() > 0.5 ? 2 : 1;
    const galleryUrls = Array.from({ length: galleryCount }, () => nextUrl());

    toCreate.push({
      productId: product.id,
      url: primaryUrl,
      alt: product.name,
      isPrimary: true,
      sortOrder: 0,
    });

    galleryUrls.forEach((url, idx) => {
      toCreate.push({
        productId: product.id,
        url,
        alt: `${product.name} - image ${idx + 2}`,
        isPrimary: false,
        sortOrder: idx + 1,
      });
    });
  }

  await prisma.productImage.createMany({ data: toCreate });
  console.log(`\nDone! Seeded ${toCreate.length} Cloudinary URLs for ${products.length} products.`);
}

uploadAndSeed()
  .catch((err) => {
    console.error('Cloudinary upload seed failed:', err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
