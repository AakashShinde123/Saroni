/**
 * Floating video ad routes (spec V2 §7, hardened per master re-audit 2026-12-02).
 * Admin manager + public active feed. Videos live on Cloudinary; only
 * public IDs/URLs and metadata are stored here — media URLs are never invented.
 *
 * Campaign lifecycle: draft | scheduled | active | paused | expired (status field).
 * The public feed serves only enabled, in-window, page/device-matching campaigns
 * whose status allows display, and strips internal metadata from the payload.
 */
const express = require('express');
const { authenticate, staffOnly, requirePermission } = require('../middleware/auth.middleware');
const { AppError } = require('../middleware/errorHandler');

const router = express.Router();

/** Writable fields (security: never pass raw req.body into Prisma). */
const AD_FIELDS = [
  'title', 'description', 'videoUrl', 'videoPublicId', 'posterUrl',
  'ctaText', 'ctaUrl', 'position', 'desktopWidth', 'mobileWidth',
  'pages', 'devices', 'enabled', 'status', 'frequency', 'autoplay', 'muted',
  'priority', 'startAt', 'endAt',
];

const STATUSES = ['draft', 'scheduled', 'active', 'paused', 'expired'];

function pickAdFields(body = {}) {
  const out = {};
  for (const key of AD_FIELDS) {
    if (body[key] !== undefined) out[key] = body[key];
  }
  if (out.status !== undefined && !STATUSES.includes(out.status)) {
    throw new AppError(`Invalid status "${out.status}" (allowed: ${STATUSES.join(', ')})`, 400);
  }
  for (const key of ['startAt', 'endAt']) {
    if (out[key] !== undefined && out[key] !== null && out[key] !== '') {
      const d = new Date(out[key]);
      if (Number.isNaN(d.getTime())) throw new AppError(`Invalid ${key} date`, 400);
      out[key] = d;
    } else if (out[key] === '') {
      out[key] = null;
    }
  }
  for (const key of ['desktopWidth', 'mobileWidth', 'priority']) {
    if (out[key] !== undefined) out[key] = parseInt(out[key]) || 0;
  }
  if (out.position !== undefined && !['left', 'right'].includes(out.position)) {
    throw new AppError('Position must be "left" or "right"', 400);
  }
  if (out.frequency !== undefined && !['always', 'once-per-visit', 'once-ever'].includes(out.frequency)) {
    throw new AppError('Invalid display frequency', 400);
  }
  return out;
}

// ---------- Admin ----------
router.get('/admin', authenticate, staffOnly, requirePermission('cms:manage'), async (req, res, next) => {
  try {
    const ads = await req.prisma.floatingVideoAd.findMany({ orderBy: [{ priority: 'desc' }, { updatedAt: 'desc' }], take: 100 });
    const now = Date.now();
    // Derived display state alongside the stored campaign status.
    const withDerived = ads.map((a) => ({
      ...a,
      derivedStatus:
        a.status === 'paused' ? 'paused'
        : !a.enabled ? 'draft'
        : (a.startAt && new Date(a.startAt).getTime() > now) ? 'scheduled'
        : (a.endAt && new Date(a.endAt).getTime() < now) ? 'expired'
        : a.status === 'draft' ? 'draft'
        : 'active',
    }));
    res.json({ success: true, ads: withDerived });
  } catch (error) { next(error); }
});

router.post('/admin', authenticate, staffOnly, requirePermission('cms:manage'), async (req, res, next) => {
  try {
    const data = pickAdFields(req.body);
    const { title, videoUrl } = data;
    if (!title || !videoUrl) throw new AppError('Title and video URL/public ID are required', 400);
    const ad = await req.prisma.floatingVideoAd.create({ data });
    res.status(201).json({ success: true, ad });
  } catch (error) { next(error); }
});

router.put('/admin/:id', authenticate, staffOnly, requirePermission('cms:manage'), async (req, res, next) => {
  try {
    const existing = await req.prisma.floatingVideoAd.findUnique({ where: { id: req.params.id } });
    if (!existing) throw new AppError('Ad not found', 404);
    const ad = await req.prisma.floatingVideoAd.update({ where: { id: req.params.id }, data: pickAdFields(req.body) });
    res.json({ success: true, ad });
  } catch (error) { next(error); }
});

router.delete('/admin/:id', authenticate, staffOnly, requirePermission('cms:manage'), async (req, res, next) => {
  try {
    await req.prisma.floatingVideoAd.delete({ where: { id: req.params.id } });
    res.json({ success: true });
  } catch (error) { next(error); }
});

// ---------- Public: the eligible ad for this page/device (or none) ----------
router.get('/active', async (req, res, next) => {
  try {
    const { page = '', device = 'desktop' } = req.query;
    const now = new Date();
    const ads = await req.prisma.floatingVideoAd.findMany({
      where: { enabled: true, status: { in: ['active', 'scheduled'] } },
      orderBy: [{ priority: 'desc' }],
      take: 10,
    });
    const active = ads
      .filter((a) => !a.startAt || new Date(a.startAt) <= now)
      .filter((a) => !a.endAt || new Date(a.endAt) >= now)
      .filter((a) => !a.devices?.length || a.devices.includes(device))
      .filter((a) => !a.pages?.length || a.pages.includes(String(page)))
      .map((a) => ({
        // public payload only — no internal ids/priority bookkeeping
        id: a.id, title: a.title, description: a.description,
        videoUrl: a.videoUrl, posterUrl: a.posterUrl,
        ctaText: a.ctaText, ctaUrl: a.ctaUrl,
        position: a.position, desktopWidth: a.desktopWidth, mobileWidth: a.mobileWidth,
        frequency: a.frequency, autoplay: a.autoplay, muted: a.muted,
      }));
    res.json({ success: true, ad: active[0] || null });
  } catch (error) { next(error); }
});

module.exports = router;
