const express = require('express');
const { authenticate, staffOnly, requirePermission } = require('../middleware/auth.middleware');
const { AppError } = require('../middleware/errorHandler');
const returnService = require('../services/return.service');
const logger = require('../utils/logger');

const router = express.Router();

// ============================================
// CUSTOMER ENDPOINTS
// ============================================

// Check return eligibility for an order
router.get('/eligibility/:orderId', authenticate, async (req, res, next) => {
  try {
    const order = await req.prisma.order.findFirst({
      where: { id: req.params.orderId, userId: req.userId },
      include: { items: { include: { product: { select: { name: true, images: { where: { isPrimary: true }, take: 1 } } } } } },
    });
    if (!order) throw new AppError('Order not found', 404);

    const eligibility = returnService.checkReturnEligibility(order);
    res.json({ success: true, ...eligibility, order: { id: order.id, orderNumber: order.orderNumber, items: order.items } });
  } catch (error) { next(error); }
});

// Create a return request
router.post('/', authenticate, async (req, res, next) => {
  try {
    const { orderId, reason, description, items, images, refundMethod, pickupAddress } = req.body;
    if (!orderId || !reason || !items?.length) throw new AppError('orderId, reason, and items are required', 400);

    const validReasons = ['DEFECTIVE', 'WRONG_ITEM', 'NOT_AS_DESCRIBED', 'DAMAGED_IN_TRANSIT', 'ALLERGIC_REACTION', 'EXPIRED_PRODUCT', 'QUALITY_ISSUE', 'CHANGED_MIND', 'OTHER'];
    if (!validReasons.includes(reason)) throw new AppError('Invalid return reason', 400);

    const returnRequest = await returnService.createReturnRequest(req.prisma, req.userId, orderId, {
      reason, description, items, images, refundMethod, pickupAddress,
    });

    res.status(201).json({ success: true, returnRequest });
  } catch (error) { next(error); }
});

// Get user's return requests
router.get('/', authenticate, async (req, res, next) => {
  try {
    const { status, page = 1, limit = 10 } = req.query;
    const where = { userId: req.userId };
    if (status) where.status = status;

    const [returns, total] = await Promise.all([
      req.prisma.returnRequest.findMany({
        where,
        include: {
          items: true,
          order: { select: { orderNumber: true, total: true } },
        },
        orderBy: { createdAt: 'desc' },
        skip: (parseInt(page) - 1) * parseInt(limit),
        take: parseInt(limit),
      }),
      req.prisma.returnRequest.count({ where }),
    ]);

    res.json({ success: true, returns, pagination: { page: parseInt(page), limit: parseInt(limit), total, pages: Math.ceil(total / parseInt(limit)) } });
  } catch (error) { next(error); }
});

// Get single return request
router.get('/:id', authenticate, async (req, res, next) => {
  try {
    const returnRequest = await req.prisma.returnRequest.findFirst({
      where: { id: req.params.id, userId: req.userId },
      include: {
        items: true,
        order: { select: { orderNumber: true, total: true, items: true, deliveredAt: true } },
      },
    });
    if (!returnRequest) throw new AppError('Return request not found', 404);
    res.json({ success: true, returnRequest });
  } catch (error) { next(error); }
});

// Cancel return request (only if PENDING)
router.post('/:id/cancel', authenticate, async (req, res, next) => {
  try {
    const returnRequest = await req.prisma.returnRequest.findFirst({
      where: { id: req.params.id, userId: req.userId, status: 'PENDING' },
    });
    if (!returnRequest) throw new AppError('Cannot cancel this return', 400);

    await req.prisma.returnRequest.update({
      where: { id: req.params.id },
      data: { status: 'CANCELLED' },
    });

    res.json({ success: true, message: 'Return request cancelled' });
  } catch (error) { next(error); }
});

// ============================================
// ADMIN ENDPOINTS
// ============================================

// Admin: Get all return requests
router.get('/admin/all', authenticate, staffOnly, requirePermission('orders:view'), async (req, res, next) => {
  try {
    const { status, search, page = 1, limit = 20 } = req.query;
    const where = {};
    if (status) where.status = status;
    if (search) {
      where.OR = [
        { returnNumber: { contains: search, mode: 'insensitive' } },
        { order: { orderNumber: { contains: search, mode: 'insensitive' } } },
      ];
    }

    const [returns, total] = await Promise.all([
      req.prisma.returnRequest.findMany({
        where,
        include: {
          items: true,
          user: { select: { firstName: true, lastName: true, email: true, phone: true } },
          order: { select: { orderNumber: true, total: true } },
        },
        orderBy: { createdAt: 'desc' },
        skip: (parseInt(page) - 1) * parseInt(limit),
        take: parseInt(limit),
      }),
      req.prisma.returnRequest.count({ where }),
    ]);

    res.json({ success: true, returns, pagination: { page: parseInt(page), limit: parseInt(limit), total, pages: Math.ceil(total / parseInt(limit)) } });
  } catch (error) { next(error); }
});

// Admin: Approve return
router.post('/admin/:id/approve', authenticate, staffOnly, requirePermission('orders:update'), async (req, res, next) => {
  try {
    const result = await returnService.approveReturn(req.prisma, req.params.id, req.userId, req.body);
    res.json({ success: true, returnRequest: result });
  } catch (error) { next(error); }
});

// Admin: Reject return
router.post('/admin/:id/reject', authenticate, staffOnly, requirePermission('orders:update'), async (req, res, next) => {
  try {
    if (!req.body.reason) throw new AppError('Rejection reason is required', 400);
    const result = await returnService.rejectReturn(req.prisma, req.params.id, req.userId, req.body.reason);
    res.json({ success: true, returnRequest: result });
  } catch (error) { next(error); }
});

// Admin: Update return status
router.patch('/admin/:id/status', authenticate, staffOnly, requirePermission('orders:update'), async (req, res, next) => {
  try {
    const { status, trackingNumber, adminNote } = req.body;
    const validStatuses = ['PICKUP_SCHEDULED', 'PICKED_UP', 'RECEIVED', 'INSPECTED'];
    if (!validStatuses.includes(status)) throw new AppError('Invalid status transition', 400);

    const data = { status, processedBy: req.userId };
    if (trackingNumber) data.trackingNumber = trackingNumber;
    if (adminNote) data.adminNote = adminNote;

    const result = await req.prisma.returnRequest.update({
      where: { id: req.params.id },
      data,
      include: { items: true },
    });

    res.json({ success: true, returnRequest: result });
  } catch (error) { next(error); }
});

// Admin: Complete return and process refund
router.post('/admin/:id/complete', authenticate, staffOnly, requirePermission('orders:update'), async (req, res, next) => {
  try {
    const result = await returnService.completeReturn(req.prisma, req.params.id, req.userId);
    res.json({ success: true, returnRequest: result, message: 'Return completed, refund processing initiated' });
  } catch (error) { next(error); }
});

module.exports = router;
