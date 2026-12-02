/**
 * Floating video ad routes (spec V2 §7) — admin manager + public active feed.
 * Videos live on Cloudinary; only public IDs/URLs and metadata are stored here.
 */
const express = require('express');
const { authenticate, staffOnly, requirePermission } = require('../middleware/auth.middleware');
const { AppError } = require('../middleware/errorHandler');

const router = express.Router();

// ---------- Admin ----------
router.get('/admin', authenticate, staffOnly, requirePermission('cms:manage'), async (req, res, next) => {
  try {
    const ads = await req.prisma.floatingVideoAd.findMany({ orderBy: [{ priority: 'desc' }, { updatedAt: 'desc' }], take: 100 });
    res.json({ success: true, ads });
  } catch (error) { next(error); }
});

router.post('/admin', authenticate, staffOnly, requirePermission('cms:manage'), async (req, res, next) => {
  try {
    const { title, videoUrl } = req.body || {};
    if (!title || !videoUrl) throw new AppError('Title and video URL/public ID are required', 400);
    const ad = await req.prisma.floatingVideoAd.create({ data: req.body });
    res.status(201).json({ success: true, ad });
  } catch (error) { next(error); }
});

router.put('/admin/:id', authenticate, staffOnly, requirePermission('cms:manage'), async (req, res, next) => {
  try {
    const existing = await req.prisma.floatingVideoAd.findUnique({ where: { id: req.params.id } });
    if (!existing) throw new AppError('Ad not found', 404);
    const ad = await req.prisma.floatingVideoAd.update({ where: { id: req.params.id }, data: req.body });
    res.json({ success: true, ad });
  } catch (error) { next(error); }
});

router.delete('/admin/:id', authenticate, staffOnly, requirePermission('cms:manage'), async (req, res, next) => {
  try {
    await req.prisma.floatingVideoAd.delete({ where: { id: req.params.id } });
    res.json({ success: true });
  } catch (error) { next(error); }
});

// ---------- Public: the enabled ad for this page/device (or none) ----------
router.get('/active', async (req, res, next) => {
  try {
    const { page = '', device = 'desktop' } = req.query;
    const now = new Date();
    const ads = await req.prisma.floatingVideoAd.findMany({ where: { enabled: true }, orderBy: [{ priority: 'desc' }], take: 10 });
    const active = ads
      .filter((a) => !a.startAt || new Date(a.startAt) <= now)
      .filter((a) => !a.endAt || new Date(a.endAt) >= now)
      .filter((a) => !a.devices?.length || a.devices.includes(device))
      .filter((a) => !a.pages?.length || a.pages.includes(String(page)));
    res.json({ success: true, ad: active[0] || null });
  } catch (error) { next(error); }
});

module.exports = router;
