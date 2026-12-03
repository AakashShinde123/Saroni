/**
 * Shipping routes (spec PART 12) — admin fulfillment + customer tracking + webhook.
 * All endpoints degrade honestly (503 SHIPROCKET_NOT_CONFIGURED) when credentials
 * are absent. Shipments are only created for eligible, confirmed orders (idempotent).
 */
const express = require('express');
const { authenticate, staffOnly, requirePermission } = require('../middleware/auth.middleware');
const { AppError } = require('../middleware/errorHandler');
const shiprocket = require('../services/shiprocket.service');
const logger = require('../utils/logger');

const router = express.Router();

const guard = (req, res, next) => {
  if (!shiprocket.isConfigured) {
    return res.status(503).json({ success: false, error: 'Shiprocket is not configured (SHIPROCKET_EMAIL/SHIPROCKET_PASSWORD missing)' });
  }
  next();
};

const ELIGIBLE_STATUSES = ['CONFIRMED', 'PROCESSING', 'PACKED'];

async function ensureShipment(tx, order, providerData = {}) {
  return tx.shipment.upsert({
    where: { orderId: order.id },
    update: { ...providerData },
    create: { orderId: order.id, ...providerData },
  });
}

// Admin: orders eligible for shipment creation (paid/prepaid or COD confirmed, no live shipment)
router.get('/eligible-orders', authenticate, staffOnly, requirePermission('orders:update'), async (req, res, next) => {
  try {
    const orders = await req.prisma.order.findMany({
      where: { status: { in: ELIGIBLE_STATUSES }, shipment: null },
      include: { shippingAddress: true, items: { select: { name: true, quantity: true } }, user: { select: { email: true, firstName: true } } },
      orderBy: { createdAt: 'desc' },
      take: 50,
    });
    res.json({ success: true, orders });
  } catch (error) { next(error); }
});

// Admin: list all shipments
router.get('/shipments', authenticate, staffOnly, requirePermission('orders:view'), async (req, res, next) => {
  try {
    const shipments = await req.prisma.shipment.findMany({
      include: { order: { select: { orderNumber: true, status: true, paymentMethod: true, total: true, user: { select: { firstName: true, email: true } } } } },
      orderBy: { createdAt: 'desc' },
      take: 100,
    });
    res.json({ success: true, shipments });
  } catch (error) { next(error); }
});

// Admin: pincode serviceability + courier options
router.get('/serviceability', authenticate, staffOnly, requirePermission('orders:view'), guard, async (req, res, next) => {
  try {
    const { pincode, pickupPincode } = req.query;
    if (!pincode || !/^\d{6}$/.test(String(pincode))) throw new AppError('Valid 6-digit pincode required', 400);
    const pickup = pickupPincode || process.env.SHIPROCKET_PICKUP_PINCODE;
    if (!pickup) throw new AppError('Pickup pincode not configured (SHIPROCKET_PICKUP_PINCODE)', 400);
    const data = await shiprocket.serviceability({ pickupPincode: pickup, deliveryPincode: pincode });
    res.json({ success: true, ...data });
  } catch (error) { next(error); }
});

// Admin: create shipment + assign AWB for an order (idempotent via upsert)
router.post('/orders/:orderId/shipment', authenticate, staffOnly, requirePermission('orders:update'), guard, async (req, res, next) => {
  try {
    const order = await req.prisma.order.findUnique({
      where: { id: req.params.orderId },
      include: { items: true, user: { select: { email: true, firstName: true } }, shippingAddress: true, shipment: true },
    });
    if (!order) throw new AppError('Order not found', 404);
    if (!ELIGIBLE_STATUSES.includes(order.status)) throw new AppError(`Order status ${order.status} is not eligible for shipment`, 400);
    if (['CANCELLED', 'REFUNDED'].includes(order.paymentStatus)) throw new AppError('Order payment is cancelled/refunded', 400);

    const existing = order.shipment;
    if (existing && existing.awbCode) {
      return res.json({ success: true, shipment: existing, message: 'Shipment already exists for this order' });
    }

    // 1. Create shipment order at Shiprocket
    const srOrder = await shiprocket.createShipmentOrder(order);
    const providerOrderId = String(srOrder?.order_id || srOrder?.shipment_id || '');
    const providerShipmentId = String(srOrder?.shipment_id || srOrder?.sr_order_id || '');

    // 2. Assign AWB (optionally with a courier chosen by admin)
    let awbData = {};
    try {
      awbData = await shiprocket.assignAWB({ shipmentId: providerShipmentId || providerOrderId, courierId: req.body?.courierId });
    } catch (awbErr) {
      // AWB assignment may fail (no courier available) — keep shipment record, expose error
      const shipment = await ensureShipment(req.prisma, order, {
        provider: 'shiprocket', status: 'CREATED', providerOrderId,
        rawPayload: { srOrder, awbError: String(awbErr.message).slice(0, 300) },
      });
      return res.json({ success: true, shipment, awbAssigned: false, message: 'Shipment created but AWB assignment failed; retry later' });
    }

    const awb = awbData?.response?.data?.awb_code || awbData?.awb_code || awbData?.data?.awb_code;
    const courierName = awbData?.response?.data?.courier_name || awbData?.courier_name || awbData?.data?.courier_name;
    const shipment = await ensureShipment(req.prisma, order, {
      provider: 'shiprocket', status: 'CREATED', providerOrderId,
      courierId: req.body?.courierId ? String(req.body.courierId) : null,
      courierName: courierName || null, awbCode: awb || null,
      labelUrl: awbData?.response?.data?.label_url || awbData?.label_url || awbData?.data?.label_url || null,
      rawPayload: { srOrder, awbData },
    });

    await req.prisma.orderStatusHistory.create({ data: { orderId: order.id, status: order.status, note: `Shipment created (AWB ${awb || 'pending'})` } }).catch(() => {});
    res.status(201).json({ success: true, shipment, awbAssigned: Boolean(awb) });
  } catch (error) {
    if (String(error.message).includes('SHIPROCKET')) return next(new AppError('Shiprocket request failed: ' + error.message, 502));
    next(error);
  }
});

// Admin: schedule pickup for a shipment (where supported)
router.post('/shipments/:id/pickup', authenticate, staffOnly, requirePermission('orders:update'), guard, async (req, res, next) => {
  try {
    const shipment = await req.prisma.shipment.findUnique({ where: { id: req.params.id }, include: { order: true } });
    if (!shipment) throw new AppError('Shipment not found', 404);
    if (!shipment.providerOrderId) throw new AppError('Shipment has no provider order reference', 400);
    const result = await shiprocket.generateManifest({ shipmentId: shipment.providerOrderId });
    await req.prisma.shipment.update({ where: { id: shipment.id }, data: { status: 'PICKUP_SCHEDULED', manifestUrl: result?.manifest_url || null } });
    res.json({ success: true, result });
  } catch (error) { next(error); }
});

// Admin + customer: tracking lookup
router.get('/track/:awb', async (req, res, next) => {
  try {
    if (!shiprocket.isConfigured) return res.status(503).json({ success: false, error: 'Shiprocket is not configured' });
    const data = await shiprocket.trackByAwb(req.params.awb);
    res.json({ success: true, tracking: data });
  } catch (error) { next(error); }
});

// Customer: track own order (privacy: ownership enforced)
router.get('/order/:orderId', authenticate, async (req, res, next) => {
  try {
    const order = await req.prisma.order.findFirst({
      where: { id: req.params.orderId, userId: req.userId },
      include: { shipment: true },
    });
    if (!order) throw new AppError('Order not found', 404);
    res.json({ success: true, shipment: order.shipment, orderNumber: order.orderNumber, orderStatus: order.status });
  } catch (error) { next(error); }
});

// Inbound Shiprocket webhook (public path, token-verified, idempotent, out-of-order safe)
router.post('/webhook', async (req, res) => {
  if (!shiprocket.verifyWebhookToken(req)) {
    return res.status(401).json({ success: false, error: 'Invalid webhook token' });
  }
  try {
    const { awb, current_status, order_id, etd, scans } = req.body || {};
    const shipment = await req.prisma.shipment.findFirst({ where: { OR: [{ awbCode: awb }, { providerOrderId: order_id ? String(order_id) : undefined }] } });
    if (!shipment) return res.json({ success: true, message: 'No matching shipment' });
    const stage = shiprocket.mapStage(current_status);
    // Never move a shipment backwards (out-of-order/retried events)
    if (shiprocket.STAGE_RANK[stage] <= shiprocket.STAGE_RANK[shipment.status] && stage !== 'CANCELLED') {
      return res.json({ success: true, message: `Ignored out-of-order event (${stage})` });
    }
    await req.prisma.shipment.update({
      where: { id: shipment.id },
      data: {
        status: stage,
        estimatedDelivery: etd ? new Date(etd) : shipment.estimatedDelivery,
        trackingHistory: scans || undefined,
      },
    });
    // Customer-visible order tracking note
    if (stage === 'DELIVERED') {
      await req.prisma.orderStatusHistory.create({ data: { orderId: shipment.orderId, status: 'DELIVERED', note: 'Delivered (Shiprocket webhook)' } }).catch(() => {});
    }
    res.json({ success: true, status: stage });
  } catch (error) {
    logger.error(`Shiprocket webhook error: ${error.message}`);
    res.status(200).json({ success: false }); // do not leak internals to provider
  }
});

module.exports = router;
