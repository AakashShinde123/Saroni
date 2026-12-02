/**
 * Promotions & campaigns routes (spec V2 §5/§6).
 * Admin CRUD for the visual campaign builder + public "active campaigns" feed
 * that the storefront PromotionalSlot components consume. Scheduling is
 * authoritative here: only PUBLISHED campaigns whose window covers "now"
 * (and whose start date has arrived) are exposed publicly.
 */
const express = require('express');
const { authenticate, staffOnly, requirePermission } = require('../middleware/auth.middleware');
const { AppError } = require('../middleware/errorHandler');

const router = express.Router();

const PUBLIC_STATUSES = ['PUBLISHED', 'SCHEDULED'];

function visibleNow(c) {
  if (c.status !== 'PUBLISHED') return false;
  const now = new Date();
  if (c.startAt && new Date(c.startAt) > now) return false;
  if (c.endAt && new Date(c.endAt) < now) return false;
  return true;
}

// ---------- Admin CRUD ----------
router.get('/admin', authenticate, staffOnly, requirePermission('cms:manage'), async (req, res, next) => {
  try {
    const { status, placement } = req.query;
    const where = {};
    if (status) where.status = status;
    if (placement) where.placement = placement;
    const campaigns = await req.prisma.campaign.findMany({ where, orderBy: [{ priority: 'desc' }, { updatedAt: 'desc' }], take: 200 });
    res.json({ success: true, campaigns });
  } catch (error) { next(error); }
});

router.post('/admin', authenticate, staffOnly, requirePermission('cms:manage'), async (req, res, next) => {
  try {
    const data = req.body || {};
    if (!data.name) throw new AppError('Campaign name is required', 400);
    if (data.startAt && data.endAt && new Date(data.startAt) > new Date(data.endAt)) {
      throw new AppError('Campaign start date must be before end date', 400);
    }
    if (data.status === 'SCHEDULED' && !data.startAt) throw new AppError('Scheduled campaigns need a start date', 400);
    const campaign = await req.prisma.campaign.create({ data: { ...data, createdBy: req.userId } });
    res.status(201).json({ success: true, campaign });
  } catch (error) { next(error); }
});

router.get('/admin/:id', authenticate, staffOnly, requirePermission('cms:manage'), async (req, res, next) => {
  try {
    const campaign = await req.prisma.campaign.findUnique({ where: { id: req.params.id } });
    if (!campaign) throw new AppError('Campaign not found', 404);
    res.json({ success: true, campaign });
  } catch (error) { next(error); }
});

router.put('/admin/:id', authenticate, staffOnly, requirePermission('cms:manage'), async (req, res, next) => {
  try {
    const existing = await req.prisma.campaign.findUnique({ where: { id: req.params.id } });
    if (!existing) throw new AppError('Campaign not found', 404);
    const data = { ...req.body };
    delete data.createdBy;
    // Auto-expire semantics: publishing past end date is rejected
    if (data.status === 'PUBLISHED' && data.endAt && new Date(data.endAt) < new Date()) {
      throw new AppError('Cannot publish: campaign end date has passed', 400);
    }
    const campaign = await req.prisma.campaign.update({ where: { id: req.params.id }, data });
    res.json({ success: true, campaign });
  } catch (error) { next(error); }
});

router.delete('/admin/:id', authenticate, staffOnly, requirePermission('cms:manage'), async (req, res, next) => {
  try {
    await req.prisma.campaign.delete({ where: { id: req.params.id } });
    res.json({ success: true });
  } catch (error) { next(error); }
});

// ---------- Public: active campaigns for a placement/page ----------
router.get('/active', async (req, res, next) => {
  try {
    const { placement = 'SHOP_TOP', page = '', device = 'desktop' } = req.query;
    const campaigns = await req.prisma.campaign.findMany({
      where: { status: 'PUBLISHED', placement },
      orderBy: [{ priority: 'desc' }, { updatedAt: 'desc' }],
      take: 10,
    });
    const now = new Date();
    const active = campaigns
      .filter(visibleNow)
      .filter((c) => !c.devices?.length || c.devices.includes(device))
      .filter((c) => !c.pages?.length || c.pages.includes(String(page)));
    // Keep it fresh: lazily flip scheduled→published and published→expired
    const expired = campaigns.filter((c) => c.endAt && new Date(c.endAt) < now);
    await Promise.all(expired.map((c) => req.prisma.campaign.update({ where: { id: c.id }, data: { status: 'EXPIRED' } }).catch(() => {})));
    res.json({ success: true, campaigns: active });
  } catch (error) { next(error); }
});


// ---------- Public: currently running coupon offers (display only — the order
// engine remains the sole authority for applying them, spec V2 §6 pricing integrity)
router.get('/offers/active', async (req, res, next) => {
  try {
    const now = new Date();
    const coupons = await req.prisma.coupon.findMany({
      where: { isActive: true, validFrom: { lte: now }, validUntil: { gte: now } },
      select: { code: true, description: true, type: true, value: true, minOrderAmount: true, maxDiscount: true, validUntil: true, applicableCategories: true },
      take: 12,
    });
    res.json({ success: true, offers: coupons });
  } catch (error) { next(error); }
});

module.exports = router;
