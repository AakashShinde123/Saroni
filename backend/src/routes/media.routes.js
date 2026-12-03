/**
 * MEDIA / GRAPHICS ROUTES — Saroni Asset Manager (Cloudinary ↔ Database sync)
 * ---------------------------------------------------------------------------
 * Public:
 *   GET  /api/v1/media                        → DB overrides + full registry
 *   GET  /api/v1/media/registry               → asset registry (ids, ratios, defaults)
 *   GET  /api/v1/media/status                 → cloudinary configured? asset count
 *
 * Admin (Bearer token, server-side permission checks):
 *   GET   /api/v1/media/admin/assets          → asset library (search + filters)
 *   PATCH /api/v1/media/admin/assets/:id      → update metadata (alt, name, page, slot, category, variant)
 *   GET   /api/v1/media/admin/assets/:id/history → replacement history
 *   PUT   /api/v1/media/admin/:assetId        → upload/replace slot graphic
 *   DELETE /api/v1/media/admin/:assetId       → reset slot to shipped default
 *   POST  /api/v1/media/admin/sync-graphics   → bulk push shipped defaults to Cloudinary
 *   PUT   /api/v1/media/admin/products/:productId/image → primary product image
 *
 * Security:
 *   - MIME allowlist (png/jpeg/webp/svg/avif), 10 MB cap, safe file extensions
 *   - SVG uploads are sanitized (scripts, event handlers, javascript:/data: URLs
 *     and foreignObject are stripped) before storage
 *   - every change is recorded in MediaAssetRevision (audit + rollback)
 *   - permissions: design:view / design:update / design:upload / design:delete
 */
const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');
const { verifyAdminToken, requirePermission } = require('../middleware/admin.middleware');
const cloudinaryService = require('../services/cloudinary.service');
const registry = require('../data/graphics-registry.json');

const router = express.Router();

const registryById = new Map(registry.map((a) => [a.id, a]));

// Allowed ratio drift — real-world photography is never pixel-exact.
const RATIO_TOLERANCE = 0.05;

/* ----------------------------- upload safety ----------------------------- */
const ALLOWED_MIME = new Set([
  'image/png', 'image/jpeg', 'image/webp', 'image/svg+xml', 'image/avif',
]);
const SAFE_EXT = {
  'image/png': '.png', 'image/jpeg': '.jpg', 'image/webp': '.webp',
  'image/svg+xml': '.svg', 'image/avif': '.avif',
};

/** Strip active content from SVG before it can ever be served. */
function sanitizeSvg(buffer) {
  let svg = buffer.toString('utf8');
  svg = svg
    .replace(/<script[\s\S]*?<\/script\s*>/gi, '')
    .replace(/<script[^>]*\/?>/gi, '')
    .replace(/<foreignObject[\s\S]*?<\/foreignObject\s*>/gi, '')
    .replace(/\son\w+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, '')
    .replace(/(href|xlink:href)\s*=\s*(["'])\s*javascript:[^"']*\2/gi, '$1="#')
    .replace(/(href|xlink:href)\s*=\s*(["'])\s*data:[^"']*\2/gi, '$1="#')
    .replace(/<set[^>]*>/gi, '');
  return Buffer.from(svg, 'utf8');
}

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB
  fileFilter: (req, file, cb) => {
    if (ALLOWED_MIME.has(file.mimetype)) cb(null, true);
    else cb(new Error(`Unsupported file type: ${file.mimetype}. Allowed: PNG, JPEG, WebP, SVG, AVIF.`));
  },
});

const localFallbackUrl = (req, filename) => {
  const baseUrl = (
    process.env.BACKEND_URL
    || process.env.API_URL
    || process.env.APP_URL
    || `${req.protocol}://${req.get('host')}`
  ).replace(/\/+$/, '');
  return `${baseUrl}/uploads/graphics/${filename}`;
};

/** Compare an uploaded image's ratio with the registry target. */
function checkRatio(width, height, asset) {
  if (!width || !height || !asset) return { ok: true, ratio: null };
  const actual = Number((width / height).toFixed(4));
  const target = asset.ratioValue;
  const drift = Math.abs(actual - target) / target;
  return { ok: drift <= RATIO_TOLERANCE, actual, target, drift: Number((drift * 100).toFixed(1)) };
}

/** Registry-derived metadata fallbacks for a slot. */
function registryMeta(assetId) {
  const reg = registryById.get(assetId);
  if (!reg) return { section: 'global' };
  const section = String(reg.section || '');
  const page = section === 'Homepage hero' || section === 'Campaign sections' || section === 'Wellness goal tiles'
    ? 'Homepage'
    : section === 'Brand story' ? 'About'
    : section === 'Journal covers' || section === 'Journal' ? 'Journal'
    : section === 'Science diagrams' || section === 'Science visualizations' ? 'Science'
    : section === 'Ingredient illustrations' ? 'Ingredients'
    : section.startsWith('Nature environments') || section === 'Nature editorial banner' ? 'Homepage'
    : section.startsWith('Listing hero') ? 'Products'
    : section.startsWith('Category') ? 'Categories'
    : 'Global';
  return {
    section: reg.section,
    name: `${reg.id} — ${reg.section}`,
    page,
    slot: reg.section,
  };
}

/** Upsert a MediaAsset row + audit revision. */
async function upsertMediaAsset(prisma, assetId, url, meta = {}) {
  const regMeta = registryMeta(assetId);
  const data = {
    assetId,
    section: meta.section || regMeta.section,
    url,
    cloudinaryPublicId: meta.publicId || null,
    width: meta.width || null,
    height: meta.height || null,
    format: meta.format || null,
    bytes: meta.bytes || null,
    name: meta.name || regMeta.name,
    page: meta.page || regMeta.page,
    slot: meta.slot || regMeta.slot,
    variant: meta.variant || null,
    category: meta.category || null,
    createdBy: meta.createdBy || null,
    isActive: true,
  };
  const previous = await prisma.mediaAsset.findUnique({ where: { assetId } });
  const row = await prisma.mediaAsset.upsert({
    where: { assetId },
    update: {
      url: data.url,
      cloudinaryPublicId: data.cloudinaryPublicId,
      width: data.width,
      height: data.height,
      format: data.format,
      bytes: data.bytes,
      name: data.name,
      page: data.page,
      slot: data.slot,
      variant: data.variant,
      category: data.category,
      createdBy: data.createdBy,
      isActive: true,
      ...(meta.alt !== undefined ? { alt: meta.alt } : {}),
    },
    create: { ...data, alt: meta.alt ?? `${assetId} graphic` },
  });
  await prisma.mediaAssetRevision.create({
    data: {
      assetId,
      url,
      cloudinaryPublicId: data.cloudinaryPublicId,
      width: data.width,
      height: data.height,
      format: data.format,
      bytes: data.bytes,
      changedBy: data.createdBy,
      changeType: previous ? 'update' : 'create',
    },
  });
  return row;
}

// Multer / upload validation errors → clean 400 (instead of a 500)
router.use((error, req, res, next) => {
  if (error && (error.name === 'MulterError' || /file type|image files/i.test(error.message || ''))) {
    return res.status(400).json({ success: false, message: error.message || 'Invalid upload.' });
  }
  next(error);
});

/* ============================== PUBLIC ============================== */

router.get('/', async (req, res) => {
  try {
    const overrides = await req.prisma.mediaAsset.findMany({ where: { isActive: true } });
    res.json({ success: true, count: overrides.length, overrides, registry });
  } catch (error) {
    console.error('Media list error:', error.message);
    res.json({ success: true, count: 0, overrides: [], registry, degraded: true });
  }
});

router.get('/registry', (req, res) => {
  res.json({ success: true, registry });
});

router.get('/status', (req, res) => {
  res.json({
    success: true,
    cloudinary: cloudinaryService.isConfigured(),
    storage: cloudinaryService.isConfigured() ? 'cloudinary' : 'local-defaults',
    assetCount: registry.length,
  });
});

/* ============================== ADMIN ============================== */
router.use('/admin', verifyAdminToken);

/**
 * Asset library: registry slots merged with DB state + metadata.
 * Filters: q (id/name), category, page, section, format, overridden.
 */
router.get('/admin/assets', requirePermission('design:view'), async (req, res) => {
  try {
    const { q, category, page, section, format, overridden } = req.query;
    const rows = await req.prisma.mediaAsset.findMany();
    const byId = Object.fromEntries(rows.map((r) => [r.assetId, r]));

    let assets = registry.map((reg) => {
      const row = byId[reg.id];
      return {
        assetId: reg.id,
        name: row?.name || `${reg.id} — ${reg.section}`,
        defaultPath: reg.path,
        url: row?.url || reg.path,
        overridden: Boolean(row?.cloudinaryPublicId),
        width: row?.width || reg.w,
        height: row?.height || reg.h,
        aspectRatio: reg.aspectRatio,
        orientation: reg.orientation,
        fit: reg.fit,
        format: row?.format || (reg.path.endsWith('.svg') ? 'svg' : reg.path.split('.').pop()),
        bytes: row?.bytes || null,
        section: row?.section || reg.section,
        page: row?.page || registryMeta(reg.id).page,
        slot: row?.slot || reg.section,
        category: row?.category || null,
        variant: row?.variant || null,
        alt: row?.alt || null,
        createdBy: row?.createdBy || null,
        isActive: row ? row.isActive : true,
        usage: reg.usage || null,
        updatedAt: row?.updatedAt || null,
      };
    });

    if (q) {
      const needle = String(q).toLowerCase();
      assets = assets.filter((a) => a.assetId.toLowerCase().includes(needle) || (a.name || '').toLowerCase().includes(needle));
    }
    if (category) assets = assets.filter((a) => a.category === category);
    if (page) assets = assets.filter((a) => a.page === page);
    if (section) assets = assets.filter((a) => a.section === section);
    if (format) assets = assets.filter((a) => a.format === format);
    if (overridden === '1') assets = assets.filter((a) => a.overridden);

    const facets = {
      pages: [...new Set(assets.map((a) => a.page).filter(Boolean))],
      sections: [...new Set(assets.map((a) => a.section).filter(Boolean))],
      categories: [...new Set(assets.map((a) => a.category).filter(Boolean))],
      formats: [...new Set(assets.map((a) => a.format).filter(Boolean))],
    };
    res.json({ success: true, total: assets.length, assets, facets });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message || 'Failed to list assets' });
  }
});

/** Update asset metadata (no file change). */
router.patch('/admin/assets/:assetId', requirePermission('design:update'), async (req, res) => {
  try {
    const { assetId } = req.params;
    if (!registryById.get(assetId)) return res.status(404).json({ success: false, message: `Unknown asset id: ${assetId}` });
    const allowed = {};
    for (const k of ['name', 'alt', 'page', 'slot', 'category', 'variant']) {
      if (req.body[k] !== undefined) allowed[k] = req.body[k] === null ? null : String(req.body[k]).slice(0, 200);
    }
    const row = await req.prisma.mediaAsset.upsert({
      where: { assetId },
      update: allowed,
      create: { assetId, ...registryMeta(assetId), url: registryById.get(assetId).path, ...allowed },
    });
    res.json({ success: true, asset: row });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message || 'Failed to update asset' });
  }
});

router.get('/admin/assets/:assetId/history', requirePermission('design:view'), async (req, res) => {
  try {
    const revisions = await req.prisma.mediaAssetRevision.findMany({
      where: { assetId: req.params.assetId },
      orderBy: { createdAt: 'desc' },
      take: 30,
    });
    res.json({ success: true, revisions });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message || 'Failed to load history' });
  }
});

/**
 * Upload / replace one graphic slot.
 * File → Cloudinary; URL + metadata → MediaAsset row; change → revision.
 */
router.put('/admin/:assetId', requirePermission('design:upload'), upload.single('image'), async (req, res) => {
  try {
    const { assetId } = req.params;
    const asset = registryById.get(assetId);
    if (!asset) return res.status(404).json({ success: false, message: `Unknown asset id: ${assetId}` });
    if (!req.file) return res.status(400).json({ success: false, message: 'Image file required (field name: "image")' });

    if (!cloudinaryService.isConfigured()) {
      return res.status(503).json({
        success: false,
        message: 'Cloudinary is not configured. Set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY and CLOUDINARY_API_SECRET in the backend environment.',
      });
    }

    const force = req.query.force === '1' || req.body.force === '1';

    let buffer = req.file.buffer;
    const isSvg = req.file.mimetype === 'image/svg+xml';
    if (isSvg) buffer = sanitizeSvg(buffer); // strip active content before storage

    const result = await cloudinaryService.uploadBuffer(buffer, {
      folder: `welnaceuticals/graphics/${asset.folder}`,
      public_id: `${assetId}-${crypto.randomBytes(4).toString('hex')}`,
    });

    const ratio = checkRatio(result.width, result.height, asset);
    if (!ratio.ok && !force) {
      try { await cloudinaryService.deleteByUrl(result.secure_url); } catch { /* best effort */ }
      return res.status(422).json({
        success: false,
        code: 'RATIO_MISMATCH',
        message: `This slot needs a ${asset.aspectRatio} (${asset.orientation}) image. Your file is ${result.width}×${result.height} — that is ${ratio.drift}% off target. Export at the right ratio, or re-send with ?force=1 to accept anyway.`,
        ratio,
        asset,
      });
    }

    // Replace: delete previous Cloudinary asset if there was one
    const previous = await req.prisma.mediaAsset.findUnique({ where: { assetId } });
    if (previous && previous.cloudinaryPublicId) {
      try { await cloudinaryService.deleteByUrl(previous.url); } catch { /* best effort */ }
    }

    const row = await upsertMediaAsset(req.prisma, assetId, result.secure_url, {
      publicId: result.public_id,
      width: result.width,
      height: result.height,
      format: result.format,
      bytes: result.bytes,
      alt: req.body.alt || undefined,
      name: req.body.name || undefined,
      page: req.body.page || undefined,
      slot: req.body.slot || undefined,
      category: req.body.category || undefined,
      variant: req.body.variant || undefined,
      createdBy: req.user?.email || 'admin',
    });

    res.json({ success: true, asset: row, ratio, registry: asset });
  } catch (error) {
    console.error('Media upload error:', error);
    res.status(500).json({ success: false, message: error.message || 'Failed to upload graphic' });
  }
});

/** Reset a slot back to the shipped default file (removes DB row + cloudinary object). */
router.delete('/admin/:assetId', requirePermission('design:delete'), async (req, res) => {
  try {
    const { assetId } = req.params;
    if (!registryById.get(assetId)) return res.status(404).json({ success: false, message: `Unknown asset id: ${assetId}` });
    const previous = await req.prisma.mediaAsset.findUnique({ where: { assetId } });
    if (previous) {
      if (previous.cloudinaryPublicId) {
        try { await cloudinaryService.deleteByUrl(previous.url); } catch { /* best effort */ }
      }
      await req.prisma.mediaAsset.delete({ where: { assetId } });
      await req.prisma.mediaAssetRevision.create({
        data: {
          assetId,
          url: registryById.get(assetId).path,
          changedBy: req.user?.email || 'admin',
          changeType: 'reset',
        },
      });
    }
    res.json({ success: true, reset: assetId, defaultUrl: registryById.get(assetId).path });
  } catch (error) {
    console.error('Media reset error:', error);
    res.status(500).json({ success: false, message: error.message || 'Failed to reset graphic' });
  }
});

/**
 * Bulk sync: push every local default graphic (frontend/public/graphics/**)
 * to Cloudinary and upsert MediaAsset rows keyed by registry id.
 * Idempotent — safe to re-run; skips assets already on Cloudinary unless ?overwrite=1.
 */
router.post('/admin/sync-graphics', requirePermission('design:upload'), async (req, res) => {
  try {
    if (!cloudinaryService.isConfigured()) {
      return res.status(503).json({
        success: false,
        message: 'Cloudinary is not configured. Set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY and CLOUDINARY_API_SECRET, then run this again.',
      });
    }
    const overwrite = req.query.overwrite === '1';
    const publicDir = process.env.FRONTEND_PUBLIC_DIR
      || path.join(process.cwd(), '..', 'frontend', 'public');

    const uploaded = [];
    const skipped = [];
    const failed = [];

    for (const asset of registry) {
      try {
        const existing = await req.prisma.mediaAsset.findUnique({ where: { assetId: asset.id } });
        if (existing && existing.cloudinaryPublicId && !overwrite) {
          skipped.push({ assetId: asset.id, reason: 'already on Cloudinary' });
          continue;
        }
        const localPath = path.join(publicDir, asset.path.replace(/^\//, ''));
        if (!fs.existsSync(localPath)) {
          skipped.push({ assetId: asset.id, reason: `default file missing: ${asset.path}` });
          continue;
        }
        const result = await cloudinaryService.uploadFile(localPath, {
          folder: `welnaceuticals/graphics/${asset.folder}`,
          public_id: `${asset.id}`,
          overwrite: true,
          invalidate: true,
        });
        const row = await upsertMediaAsset(req.prisma, asset.id, result.secure_url, {
          publicId: result.public_id,
          width: result.width,
          height: result.height,
          format: result.format,
          bytes: result.bytes,
          createdBy: req.user?.email || 'admin',
        });
        uploaded.push({ assetId: asset.id, url: row.url });
      } catch (err) {
        failed.push({ assetId: asset.id, error: err.message });
      }
    }

    res.json({
      success: failed.length === 0,
      uploaded: uploaded.length,
      skipped: skipped.length,
      failed: failed.length,
      details: { uploaded, skipped, failed },
    });
  } catch (error) {
    console.error('Media sync error:', error);
    res.status(500).json({ success: false, message: error.message || 'Bulk sync failed' });
  }
});

/**
 * Upload / replace the PRIMARY product image (card + hero + product page).
 * Cloudinary stores the file, ProductImage row stores the URL, and the row is
 * pinned as primary + sortOrder 0 so every surface shows the same image.
 */
router.put('/admin/products/:productId/image', requirePermission('design:upload'), upload.single('image'), async (req, res) => {
  try {
    const { productId } = req.params;
    if (!req.file) return res.status(400).json({ success: false, message: 'Image file required (field name: "image")' });

    const product = await req.prisma.product.findUnique({ where: { id: productId }, include: { images: true } });
    if (!product) return res.status(404).json({ success: false, message: 'Product not found' });

    let imageUrl;
    let publicId = null;
    let meta = {};

    if (cloudinaryService.isConfigured()) {
      let buffer = req.file.buffer;
      if (req.file.mimetype === 'image/svg+xml') buffer = sanitizeSvg(buffer);
      const result = await cloudinaryService.uploadBuffer(buffer, {
        folder: 'welnaceuticals/products',
        public_id: `${product.slug}-${crypto.randomBytes(4).toString('hex')}`,
      });
      imageUrl = result.secure_url;
      publicId = result.public_id;
      meta = { width: result.width, height: result.height, format: result.format, bytes: result.bytes };
    } else if (process.env.NODE_ENV !== 'production') {
      const dir = path.join(process.cwd(), 'uploads', 'products');
      fs.mkdirSync(dir, { recursive: true });
      const ext = SAFE_EXT[req.file.mimetype] || '.jpg';
      const filename = `${product.slug}-${crypto.randomBytes(8).toString('hex')}${ext}`;
      let buffer = req.file.buffer;
      if (req.file.mimetype === 'image/svg+xml') buffer = sanitizeSvg(buffer);
      fs.writeFileSync(path.join(dir, filename), buffer);
      imageUrl = localFallbackUrl(req, `../products/${filename}`).replace('/uploads/graphics/../products/', '/uploads/products/');
    } else {
      return res.status(503).json({ success: false, message: 'Cloudinary is not configured.' });
    }

    // Replace primary image: remove old primary rows, keep gallery images
    const oldPrimary = product.images.filter((i) => i.isPrimary || i.sortOrder === 0);
    for (const img of oldPrimary) {
      if (img.url.includes('res.cloudinary.com')) {
        try { await cloudinaryService.deleteByUrl(img.url); } catch { /* best effort */ }
      }
      await req.prisma.productImage.delete({ where: { id: img.id } });
    }

    const image = await req.prisma.productImage.create({
      data: {
        productId,
        url: imageUrl,
        alt: req.body.alt || product.name,
        sortOrder: 0,
        isPrimary: true,
      },
    });

    await req.prisma.productImage.updateMany({
      where: { productId, id: { not: image.id } },
      data: { sortOrder: 1, isPrimary: false },
    });

    res.json({ success: true, image, cloudinary: publicId ? { publicId, ...meta } : null });
  } catch (error) {
    console.error('Product image upload error:', error);
    res.status(500).json({ success: false, message: error.message || 'Failed to upload product image' });
  }
});

// Multer / upload validation errors → clean 400 (instead of a 500)
router.use((error, req, res, next) => {
  if (error && (error.name === 'MulterError' || /file type|image files|Unsupported/i.test(error.message || ''))) {
    return res.status(400).json({ success: false, message: error.message || 'Invalid upload.' });
  }
  next(error);
});

module.exports = router;
