/**
 * One product per file in Images/Product Packaging.
 * Run: node src/seeders/packaging-products.seed.js
 *
 * Copies each packaging file into frontend/public/products and upserts a
 * product whose name is the filename without its extension. Price, MRP,
 * category, benefits, dosage, and both descriptions are copied from the
 * parent product. A flavour line is appended only when the filename has one.
 *
 * After those products exist, the combined Supportt-Bones Powder and
 * Supportt-Joint Powder listings are removed from the store.
 */

const fs = require('fs');
const path = require('path');
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

const ROOT = path.resolve(__dirname, '../../..');
const SOURCE_DIR = path.join(ROOT, 'Images', 'Product Packaging');
const PUBLIC_DIR = path.join(ROOT, 'frontend', 'public', 'products');
const IMAGE_EXT = new Set(['.png', '.jpg', '.jpeg', '.webp', '.gif']);

const BONES_PARENT = 'Supportt-Bones Powder';
const JOINT_PARENT = 'Supportt-Joint Powder';

const OLD_SUPPORTT_FILES = [
  ...Array.from({ length: 12 }, (_, i) => `supportt-bones-${i + 1}.png`),
  'supportt-joint-1.png',
];

function walkImages(dir, rel = '') {
  const found = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const nextRel = rel ? path.join(rel, entry.name) : entry.name;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      found.push(...walkImages(full, nextRel));
    } else if (IMAGE_EXT.has(path.extname(entry.name).toLowerCase())) {
      found.push({ filename: entry.name, fullPath: full, relativePath: nextRel });
    }
  }
  return found;
}

function productNameFromFilename(filename) {
  return filename.replace(/\.[^.]+$/, '');
}

function slugify(name) {
  return name
    .replace(/['’‘]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function skuFor(slug) {
  return `PKG-${slug.toUpperCase()}`;
}

function imagePublicUrl(filename) {
  return `/products/${encodeURIComponent(filename)}`;
}

function isJointImage(name) {
  return /supportt[-\s]+joint/i.test(name);
}

function isBonesImage(name) {
  return /supportt[-\s]+bones/i.test(name) || /support[-\s]+bones/i.test(name);
}

function extractFlavour(name) {
  const collapsed = name.replace(/\s+/g, ' ').trim();
  const match = collapsed.match(
    /^(?:Supportt-Bones Powder|Support-Bones Powder|Supportt-Joint Powder)\s+(.+?)\s+(?:Flavour|Flavor)\b/i
  );
  return match ? match[1].trim() : null;
}

function extractWeight(name) {
  const match = name.match(/(\d+(?:\.\d+)?)\s*(?:g|ml)\b/i);
  if (!match) return { weight: null, weightUnit: 'g' };
  return { weight: match[1], weightUnit: 'g' };
}

function appendFlavour(text, flavour) {
  if (!flavour) return text ?? null;
  const line = `Flavour: ${flavour}.`;
  if (text == null || text === '') return line;
  return `${text}\n\n${line}`;
}

function assertFlavourAppend(label, original, result, flavour) {
  const expected = flavour
    ? (original == null || original === '' ? `Flavour: ${flavour}.` : `${original}\n\nFlavour: ${flavour}.`)
    : (original ?? null);
  if ((result ?? null) !== (expected ?? null)) {
    throw new Error(`${label} is not the parent text plus the flavour line`);
  }
}

function normalize(value) {
  return value
    .toLowerCase()
    .replace(/electricq/g, 'electriq')
    .replace(/calmcream/g, 'calm cream')
    .replace(/['’‘]/g, '')
    .replace(/[_-]+/g, ' ')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function tokensOf(value) {
  const stop = new Set(['a', 'an', 'the', 'for', 'with', 'and', 'of', 'to', 'in', 'on', 'png', 'jpg', 'jpeg']);
  return normalize(value).split(' ').filter((token) => token && !stop.has(token) && !/^\d+$/.test(token));
}

function nameScore(filename, productName) {
  const fileTokens = new Set(tokensOf(filename));
  const productTokens = tokensOf(productName);
  if (productTokens.length === 0) return 0;
  let overlap = 0;
  for (const token of productTokens) {
    if (fileTokens.has(token)) overlap += 1;
  }
  return overlap * 10 + (overlap / productTokens.length) * 5;
}

function altScore(filename, alt) {
  if (!alt) return 0;
  const fileNorm = normalize(filename);
  const altNorm = normalize(alt);
  if (!altNorm) return 0;
  if (fileNorm.startsWith(altNorm)) return 100;
  if (fileNorm.includes(altNorm)) return 80;
  return 0;
}

function chooseParent(name, filename, catalog) {
  if (isJointImage(name)) {
    const parent = catalog.find((product) => product.name === JOINT_PARENT);
    if (!parent) return { parent: null, reason: 'missing Supportt-Joint Powder' };
    return { parent, reason: 'Supportt-Joint parent' };
  }
  if (isBonesImage(name)) {
    const parent = catalog.find((product) => product.name === BONES_PARENT);
    if (!parent) return { parent: null, reason: 'missing Supportt-Bones Powder' };
    return { parent, reason: 'Supportt-Bones parent' };
  }

  let best = null;
  let bestScore = 0;
  let tied = false;
  for (const product of catalog) {
    if (product.sku.startsWith('PKG-')) continue;
    const score = Math.max(
      nameScore(name, product.name),
      ...product.images.map((image) => altScore(name, image.alt))
    );
    if (score > bestScore) {
      best = product;
      bestScore = score;
      tied = false;
    } else if (score === bestScore && score > 0) {
      tied = true;
    }
  }
  if (!best || bestScore <= 0 || tied) {
    return { parent: null, reason: tied ? 'tied parent names' : 'no matching product name' };
  }
  return { parent: best, reason: `closest name (score ${bestScore})` };
}

function buildPlan(files, catalog) {
  const unmatched = [];
  const plan = [];

  for (const file of files) {
    const name = productNameFromFilename(file.filename);
    const flavourWord = /\b(?:Flavour|Flavor)\b/i.test(name);
    const flavour = extractFlavour(name);
    if (flavourWord && !flavour) {
      throw new Error(`Could not read the flavour from ${file.filename}`);
    }
    const { weight, weightUnit } = extractWeight(name);
    const { parent, reason } = chooseParent(name, file.filename, catalog);
    if (!parent) {
      unmatched.push(file.filename);
      continue;
    }

    const description = appendFlavour(parent.description, flavour);
    const shortDescription = appendFlavour(parent.shortDescription, flavour);
    assertFlavourAppend('description', parent.description, description, flavour);
    assertFlavourAppend('shortDescription', parent.shortDescription, shortDescription, flavour);

    const slug = slugify(name);
    const sku = skuFor(slug);
    if (sku === parent.sku) {
      throw new Error(`Refusing to reuse parent SKU for ${file.filename}`);
    }

    plan.push({
      file,
      name,
      slug,
      sku,
      flavour,
      weight,
      weightUnit,
      parentName: parent.name,
      reason,
      data: {
        name,
        slug,
        sku,
        shortDescription,
        description,
        price: parent.price,
        mrp: parent.mrp,
        stockQuantity: parent.stockQuantity,
        weight: weight == null ? null : weight,
        weightUnit,
        ingredients: parent.ingredients ?? undefined,
        benefits: [...(parent.benefits || [])],
        dosage: parent.dosage,
        contraindications: parent.contraindications,
        isFeatured: false,
        isPremium: parent.isPremium,
        hasGold: parent.hasGold,
        isActive: true,
        deletedAt: null,
        tags: [...(parent.tags || [])],
        categoryId: parent.categoryId,
        currency: parent.currency,
      },
      image: {
        url: imagePublicUrl(file.filename),
        alt: name,
      },
    });
  }

  if (unmatched.length > 0) {
    console.error('No existing product to copy. Stopping. These files were not turned into products:');
    for (const filename of unmatched) console.error(` - ${filename}`);
    process.exit(1);
  }

  const slugs = new Set();
  const skus = new Set();
  for (const item of plan) {
    if (slugs.has(item.slug)) throw new Error(`Duplicate slug ${item.slug}`);
    if (skus.has(item.sku)) throw new Error(`Duplicate SKU ${item.sku}`);
    slugs.add(item.slug);
    skus.add(item.sku);
  }

  const byFlavour = new Map();
  for (const item of plan) {
    if (!item.flavour) continue;
    const key = `${item.parentName}|${item.flavour}`;
    if (!byFlavour.has(key)) byFlavour.set(key, item);
    else {
      const other = byFlavour.get(key);
      if (other.data.description !== item.data.description || other.data.shortDescription !== item.data.shortDescription) {
        throw new Error(`Flavour descriptions differ for ${item.flavour}`);
      }
    }
  }

  return plan;
}

async function upsertPackagingProduct(tx, item, index) {
  const existing = await tx.product.findFirst({
    where: { OR: [{ slug: item.slug }, { sku: item.sku }] },
  });
  if (existing && existing.sku !== item.sku && existing.slug !== item.slug) {
    throw new Error(`SKU/slug collision on ${item.slug}`);
  }
  if (existing && !existing.sku.startsWith('PKG-') && existing.sku !== item.sku) {
    throw new Error(`Refusing to overwrite unrelated product ${existing.sku}`);
  }

  const product = existing
    ? await tx.product.update({ where: { id: existing.id }, data: item.data })
    : await tx.product.create({
        data: {
          ...item.data,
          createdAt: new Date(Date.UTC(2000, 0, 1, 0, 0, index)),
        },
      });

  await tx.productImage.deleteMany({ where: { productId: product.id } });
  await tx.productImage.create({
    data: {
      productId: product.id,
      url: item.image.url,
      alt: item.image.alt,
      sortOrder: 0,
      isPrimary: true,
    },
  });
  const variants = await tx.productVariant.count({ where: { productId: product.id } });
  if (variants > 0) {
    throw new Error(`${item.slug} has variants; flavour and size must be separate products`);
  }
  return product;
}

async function retireCombinedListing(tx, parentName) {
  const parent = await tx.product.findFirst({ where: { name: parentName, sku: { not: { startsWith: 'PKG-' } } } });
  if (!parent) return;
  await tx.productImage.deleteMany({ where: { productId: parent.id } });
  await tx.product.update({
    where: { id: parent.id },
    data: { isActive: false, deletedAt: new Date() },
  });
}

function copyFiles(plan) {
  fs.mkdirSync(PUBLIC_DIR, { recursive: true });
  for (const item of plan) {
    const destination = path.join(PUBLIC_DIR, item.file.filename);
    fs.copyFileSync(item.file.fullPath, destination);
  }
}

function removeOldSupporttFiles() {
  const removed = [];
  for (const filename of OLD_SUPPORTT_FILES) {
    const destination = path.join(PUBLIC_DIR, filename);
    if (fs.existsSync(destination)) {
      fs.unlinkSync(destination);
      removed.push(filename);
    }
  }
  return removed;
}

async function main() {
  if (!fs.existsSync(SOURCE_DIR)) {
    console.error(`Packaging folder not found: ${SOURCE_DIR}`);
    process.exit(1);
  }

  const files = walkImages(SOURCE_DIR).sort((a, b) => a.relativePath.localeCompare(b.relativePath));
  console.log(`Found ${files.length} image file(s).`);
  for (const file of files) console.log(` - ${file.relativePath}`);

  const catalog = await prisma.product.findMany({ include: { images: true } });
  const plan = buildPlan(files, catalog);

  console.log('\nProducts:');
  for (const item of plan) {
    console.log([
      item.file.filename,
      item.name,
      item.slug,
      item.sku,
      item.parentName,
      item.flavour ? `Flavour: ${item.flavour}.` : 'no flavour line',
      item.weight == null ? 'no weight' : `${item.weight}${item.weightUnit}`,
    ].join(' | '));
  }

  if (process.argv.includes('--dry-run')) {
    console.log(`\nDry run only. ${plan.length} products would be written.`);
    return;
  }

  copyFiles(plan);

  const bonesCount = plan.filter((item) => item.parentName === BONES_PARENT).length;
  const jointCount = plan.filter((item) => item.parentName === JOINT_PARENT).length;

  await prisma.$transaction(async (tx) => {
    for (let index = 0; index < plan.length; index += 1) {
      await upsertPackagingProduct(tx, plan[index], index);
    }
    if (bonesCount > 0) await retireCombinedListing(tx, BONES_PARENT);
    if (jointCount > 0) await retireCombinedListing(tx, JOINT_PARENT);
  }, { timeout: 120000 });

  const removedFiles = removeOldSupporttFiles();
  console.log(`\nWrote ${plan.length} products.`);
  console.log(`Removed ${removedFiles.length} previous Supportt image file(s).`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
