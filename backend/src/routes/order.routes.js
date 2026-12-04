const express = require('express');
const { authenticate, staffOnly, requirePermission } = require('../middleware/auth.middleware');
const { AppError } = require('../middleware/errorHandler');
const msg91Service = require('../services/msg91.service');
const watiService = require('../services/wati.service');
const logger = require('../utils/logger');

const router = express.Router();

const generateOrderNumber = () => `WN${Date.now().toString(36).toUpperCase()}${Math.random().toString(36).substr(2, 4).toUpperCase()}`;

// Create order
router.post('/', authenticate, async (req, res, next) => {
  try {
    const { shippingAddressId, paymentMethod, couponCode, customerNote, items: requestItems } = req.body;

    // Support both database cart and request body cart items
    let cartItems = [];

    // First try to get from database
    const dbCartItems = await req.prisma.cartItem.findMany({ where: { userId: req.userId }, include: { product: true } });

    if (dbCartItems.length > 0) {
      cartItems = dbCartItems;
    } else if (requestItems && requestItems.length > 0) {
      // Use cart items from request body (localStorage cart)
      const productIds = requestItems.map(item => item.id);
      const products = await req.prisma.product.findMany({ where: { id: { in: productIds } } });
      const productMap = new Map(products.map(p => [p.id, p]));

      cartItems = requestItems.map(item => ({
        productId: item.id,
        variantId: item.variantId || null,
        quantity: item.quantity,
        product: productMap.get(item.id)
      })).filter(item => item.product); // Only include items with valid products
    }

    if (!cartItems.length) throw new AppError('Cart is empty', 400);

    const address = await req.prisma.address.findFirst({ where: { id: shippingAddressId, userId: req.userId } });
    if (!address) throw new AppError('Invalid address', 400);

    let subtotal = 0;
    const orderItems = [];
    for (const item of cartItems) {
      if (!item.product.isActive || item.product.stockQuantity < item.quantity) throw new AppError(`${item.product.name} unavailable`, 400);
      const itemTotal = parseFloat(item.product.price) * item.quantity;
      subtotal += itemTotal;
      orderItems.push({ productId: item.productId, variantId: item.variantId, name: item.product.name, sku: item.product.sku, price: item.product.price, quantity: item.quantity, total: itemTotal });
    }

    let couponDiscount = 0, coupon = null;
    if (couponCode) {
      coupon = await req.prisma.coupon.findUnique({ where: { code: couponCode } });
      if (coupon?.isActive && coupon.validFrom <= new Date() && coupon.validUntil >= new Date()) {
        if (coupon.minOrderAmount && subtotal < parseFloat(coupon.minOrderAmount)) throw new AppError(`Min order ₹${coupon.minOrderAmount}`, 400);
        couponDiscount = coupon.type === 'PERCENTAGE' ? Math.min((subtotal * parseFloat(coupon.value)) / 100, coupon.maxDiscount ? parseFloat(coupon.maxDiscount) : Infinity) : parseFloat(coupon.value);
        // Spec V2 §6 pricing integrity: a discount may never exceed the subtotal —
        // otherwise a large fixed coupon yields a negative order total.
        couponDiscount = Math.min(couponDiscount, subtotal);
      }
    }

    const shippingCharge = subtotal >= 999 ? 0 : 59; // Matches FREE_SHIPPING_THRESHOLD / SHIPPING_FEE in frontend lib/format.ts and the site banner
    const total = subtotal - couponDiscount + shippingCharge;

    // Everything that mutates stock/coupons/cart must succeed or roll back together.
    // Atomic guarded decrement prevents overselling under concurrent orders.
    const order = await req.prisma.$transaction(async (tx) => {
      for (const item of orderItems) {
        const updated = await tx.product.updateMany({
          where: { id: item.productId, stockQuantity: { gte: item.quantity }, isActive: true },
          data: { stockQuantity: { decrement: item.quantity }, salesCount: { increment: item.quantity } },
        });
        if (updated.count === 0) throw new AppError(`${item.name} went out of stock`, 400);
      }

      const created = await tx.order.create({
        data: {
          orderNumber: generateOrderNumber(), userId: req.userId, status: 'PENDING', paymentStatus: paymentMethod === 'COD' ? 'PENDING' : 'PROCESSING',
          subtotal, discount: couponDiscount, couponId: coupon?.id, couponCode: coupon?.code, couponDiscount, shippingCharge, tax: 0, total,
          shippingAddressId, shippingSnapshot: address, paymentMethod: paymentMethod || 'COD', customerNote,
          items: { create: orderItems }, statusHistory: { create: { status: 'PENDING', note: 'Order placed' } },
        },
        include: { items: true, user: { select: { firstName: true, email: true, phone: true } } },
      });

      if (coupon) await tx.coupon.update({ where: { id: coupon.id }, data: { usageCount: { increment: 1 } } });
      await tx.cartItem.deleteMany({ where: { userId: req.userId } });
      return created;
    });

    try {
      if (order.user.phone) {
        await msg91Service.sendOrderConfirmationSMS(order.user.phone, order.orderNumber, order.total);
        await watiService.sendOrderConfirmation(order.user.phone, { orderNumber: order.orderNumber, total: order.total, itemsCount: order.items.length });
      }
    } catch (e) { logger.warn('Notification failed:', e.message); }

    res.status(201).json({ success: true, order: { id: order.id, orderNumber: order.orderNumber, total: order.total, status: order.status, paymentMethod: order.paymentMethod } });
  } catch (error) { next(error); }
});

// Get user orders
router.get('/', authenticate, async (req, res, next) => {
  try {
    const { status, page = 1, limit = 10 } = req.query;
    const where = { userId: req.userId };
    if (status) where.status = status;

    const [orders, total] = await Promise.all([
      req.prisma.order.findMany({ where, include: { items: { include: { product: { select: { name: true, images: { where: { isPrimary: true }, take: 1 } } } } } }, orderBy: { createdAt: 'desc' }, skip: (parseInt(page) - 1) * parseInt(limit), take: parseInt(limit) }),
      req.prisma.order.count({ where }),
    ]);
    res.json({ success: true, orders, pagination: { page: parseInt(page), limit: parseInt(limit), total, pages: Math.ceil(total / parseInt(limit)) } });
  } catch (error) { next(error); }
});

// Get single order
router.get('/:id', authenticate, async (req, res, next) => {
  try {
    const order = await req.prisma.order.findFirst({ where: { id: req.params.id, userId: req.userId }, include: { items: { include: { product: true } }, statusHistory: { orderBy: { createdAt: 'desc' } }, shippingAddress: true } });
    if (!order) throw new AppError('Order not found', 404);
    res.json({ success: true, order });
  } catch (error) { next(error); }
});

// Cancel order
router.post('/:id/cancel', authenticate, async (req, res, next) => {
  try {
    const order = await req.prisma.order.findFirst({ where: { id: req.params.id, userId: req.userId, status: { in: ['PENDING', 'CONFIRMED'] } } });
    if (!order) throw new AppError('Cannot cancel order', 400);

    await req.prisma.$transaction(async (tx) => {
      await tx.order.update({ where: { id: order.id }, data: { status: 'CANCELLED', cancelledAt: new Date(), statusHistory: { create: { status: 'CANCELLED', note: req.body.reason || 'Cancelled by customer' } } } });
      const items = await tx.orderItem.findMany({ where: { orderId: order.id } });
      for (const item of items) await tx.product.update({ where: { id: item.productId }, data: { stockQuantity: { increment: item.quantity } } });
    });

    res.json({ success: true, message: 'Order cancelled' });
  } catch (error) { next(error); }
});

// Admin: Get all orders
router.get('/admin/all', authenticate, staffOnly, requirePermission('orders:view'), async (req, res, next) => {
  try {
    const { status, paymentStatus, search, page = 1, limit = 20 } = req.query;
    const where = {};
    if (status) where.status = status;
    if (paymentStatus) where.paymentStatus = paymentStatus;
    if (search) where.OR = [{ orderNumber: { contains: search, mode: 'insensitive' } }, { user: { email: { contains: search, mode: 'insensitive' } } }];

    const [orders, total] = await Promise.all([
      req.prisma.order.findMany({ where, include: { user: { select: { firstName: true, lastName: true, email: true, phone: true } }, items: { select: { name: true, quantity: true } } }, orderBy: { createdAt: 'desc' }, skip: (parseInt(page) - 1) * parseInt(limit), take: parseInt(limit) }),
      req.prisma.order.count({ where }),
    ]);
    res.json({ success: true, orders, pagination: { page: parseInt(page), limit: parseInt(limit), total, pages: Math.ceil(total / parseInt(limit)) } });
  } catch (error) { next(error); }
});

// Admin: Update status
router.patch('/:id/status', authenticate, staffOnly, requirePermission('orders:update'), async (req, res, next) => {
  try {
    const { status, note, trackingNumber, estimatedDelivery } = req.body;
    const data = { status, statusHistory: { create: { status, note, changedBy: req.userId } } };
    if (trackingNumber) data.trackingNumber = trackingNumber;
    if (estimatedDelivery) data.estimatedDelivery = new Date(estimatedDelivery);
    if (status === 'DELIVERED') data.deliveredAt = new Date();

    const order = await req.prisma.order.update({ where: { id: req.params.id }, data, include: { user: { select: { phone: true, firstName: true } } } });

    try {
      if (status === 'SHIPPED' && order.user.phone) await watiService.sendOrderShipped(order.user.phone, { orderNumber: order.orderNumber, trackingNumber: order.trackingNumber });
      if (status === 'DELIVERED' && order.user.phone) await watiService.sendOrderDelivered(order.user.phone, { orderNumber: order.orderNumber, customerName: order.user.firstName });
    } catch (e) { logger.warn('Status notification failed:', e.message); }

    res.json({ success: true, order });
  } catch (error) { next(error); }
});

module.exports = router;
