const logger = require('../utils/logger');

const RETURN_WINDOW_DAYS = 7;

const generateReturnNumber = () => `RN${Date.now().toString(36).toUpperCase()}${Math.random().toString(36).substr(2, 4).toUpperCase()}`;

/**
 * Check if an order is eligible for return
 */
const checkReturnEligibility = (order) => {
  // Must be delivered
  if (order.status !== 'DELIVERED') {
    return { eligible: false, reason: 'Order must be delivered before requesting a return' };
  }

  // Check return window (7 days from delivery)
  if (!order.deliveredAt) {
    return { eligible: false, reason: 'Delivery date not recorded' };
  }

  const daysSinceDelivery = Math.floor((Date.now() - new Date(order.deliveredAt).getTime()) / (1000 * 60 * 60 * 24));
  if (daysSinceDelivery > RETURN_WINDOW_DAYS) {
    return { eligible: false, reason: `Return window of ${RETURN_WINDOW_DAYS} days has expired (delivered ${daysSinceDelivery} days ago)` };
  }

  return { eligible: true, daysRemaining: RETURN_WINDOW_DAYS - daysSinceDelivery };
};

/**
 * Calculate refund amount based on items and conditions
 */
const calculateRefundAmount = (items, orderItems) => {
  let refundAmount = 0;

  for (const item of items) {
    const orderItem = orderItems.find(oi => oi.id === item.orderItemId);
    if (!orderItem) continue;

    const unitPrice = parseFloat(orderItem.price);
    let itemRefund = unitPrice * item.quantity;

    // Deduct for opened/used items
    if (item.condition === 'OPENED_USED') {
      itemRefund *= 0.7; // 30% restocking fee
    } else if (item.condition === 'DAMAGED') {
      itemRefund *= 0.5; // 50% for damaged items
    }

    refundAmount += itemRefund;
  }

  return Math.round(refundAmount * 100) / 100;
};

/**
 * Create a return request
 */
const createReturnRequest = async (prisma, userId, orderId, data) => {
  const order = await prisma.order.findFirst({
    where: { id: orderId, userId },
    include: { items: true },
  });

  if (!order) throw new Error('Order not found');

  const eligibility = checkReturnEligibility(order);
  if (!eligibility.eligible) throw new Error(eligibility.reason);

  // Check for existing pending return on this order
  const existingReturn = await prisma.returnRequest.findFirst({
    where: { orderId, status: { in: ['PENDING', 'APPROVED', 'PICKUP_SCHEDULED', 'PICKED_UP', 'RECEIVED'] } },
  });
  if (existingReturn) throw new Error('A return request already exists for this order');

  // Validate items
  const returnItems = [];
  for (const item of data.items) {
    const orderItem = order.items.find(oi => oi.id === item.orderItemId);
    if (!orderItem) throw new Error(`Order item ${item.orderItemId} not found`);
    if (item.quantity > orderItem.quantity) throw new Error(`Cannot return more than ordered quantity for ${orderItem.name}`);

    returnItems.push({
      orderItemId: item.orderItemId,
      productId: orderItem.productId,
      name: orderItem.name,
      sku: orderItem.sku,
      quantity: item.quantity,
      price: orderItem.price,
      reason: item.reason || data.reason,
      condition: item.condition || 'UNOPENED',
    });
  }

  const refundAmount = calculateRefundAmount(data.items, order.items);

  const returnRequest = await prisma.returnRequest.create({
    data: {
      returnNumber: generateReturnNumber(),
      orderId,
      userId,
      reason: data.reason,
      description: data.description,
      images: data.images || [],
      refundMethod: data.refundMethod || 'ORIGINAL_PAYMENT',
      refundAmount,
      pickupAddress: data.pickupAddress,
      items: { create: returnItems },
    },
    include: { items: true, order: { select: { orderNumber: true } } },
  });

  logger.info(`Return request ${returnRequest.returnNumber} created for order ${order.orderNumber}`);
  return returnRequest;
};

/**
 * Approve a return request (admin)
 */
const approveReturn = async (prisma, returnId, adminId, data = {}) => {
  const returnRequest = await prisma.returnRequest.findUnique({
    where: { id: returnId },
    include: { order: true },
  });

  if (!returnRequest) throw new Error('Return request not found');
  if (returnRequest.status !== 'PENDING') throw new Error('Return is not in pending status');

  const updated = await prisma.returnRequest.update({
    where: { id: returnId },
    data: {
      status: 'APPROVED',
      processedBy: adminId,
      approvedAt: new Date(),
      adminNote: data.adminNote,
      pickupDate: data.pickupDate ? new Date(data.pickupDate) : null,
      refundAmount: data.refundAmount || returnRequest.refundAmount,
    },
    include: { items: true, order: { select: { orderNumber: true } } },
  });

  logger.info(`Return ${returnRequest.returnNumber} approved by ${adminId}`);
  return updated;
};

/**
 * Reject a return request (admin)
 */
const rejectReturn = async (prisma, returnId, adminId, reason) => {
  const returnRequest = await prisma.returnRequest.findUnique({ where: { id: returnId } });
  if (!returnRequest) throw new Error('Return request not found');
  if (returnRequest.status !== 'PENDING') throw new Error('Return is not in pending status');

  const updated = await prisma.returnRequest.update({
    where: { id: returnId },
    data: {
      status: 'REJECTED',
      processedBy: adminId,
      rejectedAt: new Date(),
      adminNote: reason,
    },
  });

  logger.info(`Return ${returnRequest.returnNumber} rejected by ${adminId}`);
  return updated;
};

/**
 * Complete a return and trigger refund
 */
const completeReturn = async (prisma, returnId, adminId) => {
  const returnRequest = await prisma.returnRequest.findUnique({
    where: { id: returnId },
    include: { items: true, order: true },
  });

  if (!returnRequest) throw new Error('Return request not found');
  if (!['APPROVED', 'RECEIVED', 'INSPECTED'].includes(returnRequest.status)) {
    throw new Error('Return must be approved/received/inspected to complete');
  }

  // Update return status
  const updated = await prisma.returnRequest.update({
    where: { id: returnId },
    data: {
      status: 'COMPLETED',
      refundStatus: 'PROCESSING',
      completedAt: new Date(),
      processedBy: adminId,
    },
  });

  // Update order status
  await prisma.order.update({
    where: { id: returnRequest.orderId },
    data: {
      status: 'RETURNED',
      statusHistory: { create: { status: 'RETURNED', note: `Return ${returnRequest.returnNumber} completed`, changedBy: adminId } },
    },
  });

  // Restock items
  for (const item of returnRequest.items) {
    if (item.condition === 'UNOPENED' || item.condition === 'OPENED_UNUSED') {
      await prisma.product.update({
        where: { id: item.productId },
        data: { stockQuantity: { increment: item.quantity } },
      });
    }
  }

  logger.info(`Return ${returnRequest.returnNumber} completed, refund of ₹${returnRequest.refundAmount} pending`);
  return updated;
};

module.exports = {
  checkReturnEligibility,
  calculateRefundAmount,
  createReturnRequest,
  approveReturn,
  rejectReturn,
  completeReturn,
  generateReturnNumber,
  RETURN_WINDOW_DAYS,
};
