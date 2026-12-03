/**
 * SARONI DESIGN STUDIO — design configuration API
 * ------------------------------------------------
 * Public (storefront reads PUBLISHED configs only):
 *   GET /api/v1/design/config/card      → published card style map (default + per category)
 *   GET /api/v1/design/config/theme     → published brand theme
 *   GET /api/v1/design/config/section   → published section style map
 *
 * Admin (Bearer token + design:* permissions — server-side enforced):
 *   GET    /api/v1/design/admin/overview                    → all kinds: drafts, published, revision counts
 *   GET    /api/v1/design/admin/config/:kind                → drafts + published for kind
 *   PUT    /api/v1/design/admin/config/:kind/:key           → save DRAFT                       (design:update)
 *   POST   /api/v1/design/admin/config/:kind/:key/publish   → publish draft + snapshot         (design:publish)
 *   GET    /api/v1/design/admin/config/:kind/:key/revisions → version history                  (design:view)
 *   POST   /api/v1/design/admin/config/:kind/:key/rollback  → restore a revision               (design:publish)
 *   GET    /api/v1/design/admin/audit                       → latest audit entries             (design:view)
 *
 * Publishing never touches product data; configs are additive metadata.
 */
const express = require('express');
const { verifyAdminToken, requirePermission } = require('../middleware/admin.middleware');
const {
  KINDS, KEYS, THEME_COLOR_KEYS,
  sanitizeCardConfig, sanitizeThemeConfig, sanitizeSectionConfig,
} = require('../data/design-defaults');

const router = express.Router();

const SANITIZERS = {
  card: sanitizeCardConfig,
  theme: sanitizeThemeConfig,
  section: sanitizeSectionConfig,
};

/** theme is a single global config; card default + per-category; section per asset id */
function validKey(kind, key) {
  if (!key || typeof key !== 'string' || key.length > 80) return false;
  const allowed = KEYS[kind];
  if (allowed) return allowed.includes(key);
  if (kind === 'card') return key === 'default' || /^[a-z0-9-]{1,60}$/.test(key);
  if (kind === 'section') return /^[A-Z0-9-]{2,60}$/.test(key); // registry asset ids
  return false;
}

const changedBy = (req) => req.user?.email || 'admin';

/* ============================== PUBLIC ============================== */

async function publishedMap(prisma, kind) {
  const rows = await prisma.designConfig.findMany({ where: { kind, status: 'PUBLISHED' } });
  return Object.fromEntries(rows.map((r) => [r.key, r.data]));
}

router.get('/config/card', async (req, res) => {
  try {
    const map = await publishedMap(req.prisma, 'card');
    res.json({ success: true, default: map.default || null, byCategory: Object.fromEntries(Object.entries(map).filter(([k]) => k !== 'default')) });
  } catch (error) {
    res.json({ success: true, default: null, byCategory: {}, degraded: true });
  }
});

router.get('/config/theme', async (req, res) => {
  try {
    const map = await publishedMap(req.prisma, 'theme');
    res.json({ success: true, theme: map.global || null });
  } catch (error) {
    res.json({ success: true, theme: null, degraded: true });
  }
});

router.get('/config/section', async (req, res) => {
  try {
    const map = await publishedMap(req.prisma, 'section');
    res.json({ success: true, sections: map });
  } catch (error) {
    res.json({ success: true, sections: {}, degraded: true });
  }
});

/**
 * GET /api/v1/design/config/maintenance → public storefront flag.
 * Written by Admin → Settings → Maintenance (stored in Setting as strings by
 * PUT /admin/settings). Only the exact string 'true' enables — a truthy-but-wrong
 * stored value must never take the store down. Fails CLOSED: an API hiccup
 * keeps the storefront open.
 */
router.get('/config/maintenance', async (req, res) => {
  try {
    const rows = await req.prisma.setting.findMany({
      where: { key: { in: ['maintenanceMode', 'maintenanceMessage'] } },
    });
    const map = Object.fromEntries(rows.map((r) => [r.key, r.value]));
    const enabled = String(map.maintenanceMode ?? '').trim().toLowerCase() === 'true';
    res.json({
      success: true,
      maintenance: {
        enabled,
        message: enabled
          ? (map.maintenanceMessage || 'We are currently undergoing scheduled maintenance. Please check back soon.')
          : '',
      },
    });
  } catch (error) {
    res.json({ success: true, maintenance: { enabled: false, message: '' } });
  }
});

/* ============================== ADMIN ============================== */
router.use('/admin', verifyAdminToken);

router.get('/admin/overview', requirePermission('design:view'), async (req, res) => {
  try {
    const [configs, revisionCounts] = await Promise.all([
      req.prisma.designConfig.findMany({ orderBy: [{ kind: 'asc' }, { key: 'asc' }] }),
      req.prisma.designRevision.groupBy({ by: ['kind', 'key'], _count: { _all: true } }),
    ]);
    const counts = Object.fromEntries(revisionCounts.map((r) => [`${r.kind}:${r.key}`, r._count._all]));
    res.json({
      success: true,
      configs: configs.map((c) => ({
        kind: c.kind, key: c.key, status: c.status, version: c.version,
        updatedBy: c.updatedBy, updatedAt: c.updatedAt,
      })),
      revisionCounts: counts,
    });
  } catch (error) {
    console.error('Design overview error:', error);
    res.status(500).json({ success: false, message: error.message || 'Failed to load design overview' });
  }
});

router.get('/admin/config/:kind', requirePermission('design:view'), async (req, res) => {
  const { kind } = req.params;
  if (!KINDS.includes(kind)) return res.status(400).json({ success: false, message: `Unknown kind: ${kind}` });
  try {
    const rows = await req.prisma.designConfig.findMany({ where: { kind }, orderBy: [{ key: 'asc' }, { status: 'asc' }] });
    res.json({ success: true, kind, configs: rows });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message || 'Failed to load configs' });
  }
});

/** Save a DRAFT. Never affects the live site until publish. */
router.put('/admin/config/:kind/:key', requirePermission('design:update'), async (req, res) => {
  const { kind, key } = req.params;
  if (!KINDS.includes(kind)) return res.status(400).json({ success: false, message: `Unknown kind: ${kind}` });
  if (!validKey(kind, key)) return res.status(400).json({ success: false, message: `Invalid key: ${key}` });
  try {
    const sanitize = SANITIZERS[kind];
    const data = sanitize(req.body?.data ?? req.body);
    const existing = await req.prisma.designConfig.findUnique({
      where: { kind_key_status: { kind, key, status: 'DRAFT' } },
    });
    const row = await req.prisma.designConfig.upsert({
      where: { kind_key_status: { kind, key, status: 'DRAFT' } },
      update: { data, version: (existing?.version || 1) + 1, updatedBy: changedBy(req), updatedAt: new Date() },
      create: { kind, key, status: 'DRAFT', data, version: 1, updatedBy: changedBy(req) },
    });
    res.json({ success: true, config: row, note: 'Saved as draft — preview it, then publish to apply on the live site.' });
  } catch (error) {
    console.error('Design save error:', error);
    res.status(500).json({ success: false, message: error.message || 'Failed to save draft' });
  }
});

/** Publish the DRAFT for (kind,key): becomes live + immutable revision snapshot. */
router.post('/admin/config/:kind/:key/publish', async (req, res) => {
  const { kind, key } = req.params;
  if (!KINDS.includes(kind)) return res.status(400).json({ success: false, message: `Unknown kind: ${kind}` });
  if (!validKey(kind, key)) return res.status(400).json({ success: false, message: `Invalid key: ${key}` });
  const perm = kind === 'theme' ? 'design:theme:manage' : 'design:publish';
  return requirePermission(perm)(req, res, async () => {
    try {
      const draft = await req.prisma.designConfig.findUnique({
        where: { kind_key_status: { kind, key, status: 'DRAFT' } },
      });
      if (!draft) return res.status(404).json({ success: false, message: 'No draft to publish. Save a draft first.' });

      const current = await req.prisma.designConfig.findUnique({
        where: { kind_key_status: { kind, key, status: 'PUBLISHED' } },
      });
      const nextVersion = (current?.version || 0) + 1;

      const published = await req.prisma.designConfig.upsert({
        where: { kind_key_status: { kind, key, status: 'PUBLISHED' } },
        update: { data: draft.data, version: nextVersion, updatedBy: changedBy(req), updatedAt: new Date() },
        create: { kind, key, status: 'PUBLISHED', data: draft.data, version: nextVersion, updatedBy: changedBy(req) },
      });

      await req.prisma.designRevision.create({
        data: {
          kind, key, version: nextVersion,
          data: draft.data,
          changedBy: changedBy(req),
          note: req.body?.note ? String(req.body.note).slice(0, 200) : `Published draft v${draft.version}`,
        },
      });

      res.json({ success: true, published, version: nextVersion });
    } catch (error) {
      console.error('Design publish error:', error);
      res.status(500).json({ success: false, message: error.message || 'Publish failed' });
    }
  });
});

router.get('/admin/config/:kind/:key/revisions', requirePermission('design:view'), async (req, res) => {
  const { kind, key } = req.params;
  if (!KINDS.includes(kind)) return res.status(400).json({ success: false, message: `Unknown kind: ${kind}` });
  try {
    const revisions = await req.prisma.designRevision.findMany({
      where: { kind, key },
      orderBy: { version: 'desc' },
      take: 50,
    });
    res.json({ success: true, revisions });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message || 'Failed to load revisions' });
  }
});

/** Restore a revision → saved as a fresh draft AND published. */
router.post('/admin/config/:kind/:key/rollback', requirePermission('design:publish'), async (req, res) => {
  const { kind, key } = req.params;
  const { version } = req.body || {};
  if (!KINDS.includes(kind)) return res.status(400).json({ success: false, message: `Unknown kind: ${kind}` });
  if (!validKey(kind, key)) return res.status(400).json({ success: false, message: `Invalid key: ${key}` });
  try {
    const revision = await req.prisma.designRevision.findFirst({
      where: { kind, key, version: Number(version) },
      orderBy: { createdAt: 'desc' },
    });
    if (!revision) return res.status(404).json({ success: false, message: `Revision v${version} not found` });

    const current = await req.prisma.designConfig.findUnique({
      where: { kind_key_status: { kind, key, status: 'PUBLISHED' } },
    });
    const nextVersion = (current?.version || 0) + 1;
    const who = changedBy(req);

    await req.prisma.$transaction([
      req.prisma.designConfig.upsert({
        where: { kind_key_status: { kind, key, status: 'DRAFT' } },
        update: { data: revision.data, version: nextVersion, updatedBy: who, updatedAt: new Date() },
        create: { kind, key, status: 'DRAFT', data: revision.data, version: nextVersion, updatedBy: who },
      }),
      req.prisma.designConfig.upsert({
        where: { kind_key_status: { kind, key, status: 'PUBLISHED' } },
        update: { data: revision.data, version: nextVersion, updatedBy: who, updatedAt: new Date() },
        create: { kind, key, status: 'PUBLISHED', data: revision.data, version: nextVersion, updatedBy: who },
      }),
      req.prisma.designRevision.create({
        data: {
          kind, key, version: nextVersion, data: revision.data,
          changedBy: who,
          note: `Rollback to v${revision.version}`,
        },
      }),
    ]);
    res.json({ success: true, restoredTo: revision.version, newVersion: nextVersion });
  } catch (error) {
    console.error('Design rollback error:', error);
    res.status(500).json({ success: false, message: error.message || 'Rollback failed' });
  }
});

/** Change audit log (latest design + asset events). */
router.get('/admin/audit', requirePermission('design:view'), async (req, res) => {
  try {
    const [designEvents, assetEvents] = await Promise.all([
      req.prisma.designRevision.findMany({ orderBy: { createdAt: 'desc' }, take: 40 }),
      req.prisma.mediaAssetRevision.findMany({ orderBy: { createdAt: 'desc' }, take: 40 }),
    ]);
    const events = [
      ...designEvents.map((e) => ({ type: 'design', kind: e.kind, key: e.key, version: e.version, note: e.note, changedBy: e.changedBy, at: e.createdAt })),
      ...assetEvents.map((e) => ({ type: 'asset', key: e.assetId, url: e.url, note: e.changeType, changedBy: e.changedBy, at: e.createdAt })),
    ].sort((a, b) => new Date(b.at) - new Date(a.at)).slice(0, 60);
    res.json({ success: true, events });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message || 'Failed to load audit log' });
  }
});

module.exports = router;
