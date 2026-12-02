const express = require('express');
const { authenticate, staffOnly, requirePermission } = require('../middleware/auth.middleware');
const { AppError } = require('../middleware/errorHandler');
const supportService = require('../services/support.service');
const logger = require('../utils/logger');

const router = express.Router();

// ============================================
// CUSTOMER ENDPOINTS
// ============================================

// Create a support ticket
router.post('/tickets', authenticate, async (req, res, next) => {
  try {
    const { category, subject, message, orderId, priority, attachments } = req.body;
    if (!category || !subject || !message) throw new AppError('category, subject, and message are required', 400);

    const validCategories = ['ORDER_ISSUE', 'RETURN_REFUND', 'PAYMENT_ISSUE', 'PRODUCT_INQUIRY', 'SHIPPING', 'ACCOUNT', 'GENERAL'];
    if (!validCategories.includes(category)) throw new AppError('Invalid ticket category', 400);

    const ticket = await supportService.createTicket(req.prisma, req.userId, {
      category, subject, message, orderId, priority, attachments,
    });

    res.status(201).json({ success: true, ticket });
  } catch (error) { next(error); }
});

// Get user's tickets
router.get('/tickets', authenticate, async (req, res, next) => {
  try {
    const { status, page = 1, limit = 10 } = req.query;
    const where = { userId: req.userId };
    if (status) where.status = status;

    const [tickets, total] = await Promise.all([
      req.prisma.supportTicket.findMany({
        where,
        include: {
          messages: { orderBy: { createdAt: 'desc' }, take: 1 },
        },
        orderBy: { updatedAt: 'desc' },
        skip: (parseInt(page) - 1) * parseInt(limit),
        take: parseInt(limit),
      }),
      req.prisma.supportTicket.count({ where }),
    ]);

    res.json({ success: true, tickets, pagination: { page: parseInt(page), limit: parseInt(limit), total, pages: Math.ceil(total / parseInt(limit)) } });
  } catch (error) { next(error); }
});

// Get single ticket with messages
router.get('/tickets/:id', authenticate, async (req, res, next) => {
  try {
    const ticket = await req.prisma.supportTicket.findFirst({
      where: { id: req.params.id, userId: req.userId },
      include: {
        messages: {
          orderBy: { createdAt: 'asc' },
          include: { sender: { select: { firstName: true, lastName: true, role: true } } },
        },
      },
    });
    if (!ticket) throw new AppError('Ticket not found', 404);
    res.json({ success: true, ticket });
  } catch (error) { next(error); }
});

// Reply to a ticket
router.post('/tickets/:id/reply', authenticate, async (req, res, next) => {
  try {
    const { message, attachments } = req.body;
    if (!message) throw new AppError('Message is required', 400);

    // Verify ticket belongs to user
    const ticket = await req.prisma.supportTicket.findFirst({
      where: { id: req.params.id, userId: req.userId },
    });
    if (!ticket) throw new AppError('Ticket not found', 404);
    if (['CLOSED', 'RESOLVED'].includes(ticket.status)) throw new AppError('Cannot reply to a closed ticket', 400);

    const ticketMessage = await supportService.addMessage(req.prisma, req.params.id, req.userId, 'CUSTOMER', message, attachments);
    res.status(201).json({ success: true, message: ticketMessage });
  } catch (error) { next(error); }
});

// Close own ticket
router.post('/tickets/:id/close', authenticate, async (req, res, next) => {
  try {
    const ticket = await req.prisma.supportTicket.findFirst({
      where: { id: req.params.id, userId: req.userId },
    });
    if (!ticket) throw new AppError('Ticket not found', 404);

    const updated = await supportService.closeTicket(req.prisma, req.params.id);
    res.json({ success: true, ticket: updated });
  } catch (error) { next(error); }
});

// Contact form (public-ish, still needs auth)
router.post('/contact', authenticate, async (req, res, next) => {
  try {
    const { name, email, message, subject } = req.body;
    if (!message) throw new AppError('Message is required', 400);

    const ticket = await supportService.createTicket(req.prisma, req.userId, {
      category: 'GENERAL',
      subject: subject || `Contact from ${name || email || 'Customer'}`,
      message,
      priority: 'MEDIUM',
    });

    res.status(201).json({ success: true, message: 'Your message has been received. We will get back to you soon.', ticketNumber: ticket.ticketNumber });
  } catch (error) { next(error); }
});

// ============================================
// ADMIN ENDPOINTS
// ============================================

// Admin: Get all tickets
router.get('/admin/tickets', authenticate, staffOnly, requirePermission('orders:view'), async (req, res, next) => {
  try {
    const { status, category, priority, search, page = 1, limit = 20 } = req.query;
    const where = {};
    if (status) where.status = status;
    if (category) where.category = category;
    if (priority) where.priority = priority;
    if (search) {
      where.OR = [
        { ticketNumber: { contains: search, mode: 'insensitive' } },
        { subject: { contains: search, mode: 'insensitive' } },
      ];
    }

    const [tickets, total] = await Promise.all([
      req.prisma.supportTicket.findMany({
        where,
        include: {
          user: { select: { firstName: true, lastName: true, email: true, phone: true } },
          messages: { orderBy: { createdAt: 'desc' }, take: 1 },
        },
        orderBy: { updatedAt: 'desc' },
        skip: (parseInt(page) - 1) * parseInt(limit),
        take: parseInt(limit),
      }),
      req.prisma.supportTicket.count({ where }),
    ]);

    res.json({ success: true, tickets, pagination: { page: parseInt(page), limit: parseInt(limit), total, pages: Math.ceil(total / parseInt(limit)) } });
  } catch (error) { next(error); }
});

// Admin: Get ticket details
router.get('/admin/tickets/:id', authenticate, staffOnly, requirePermission('orders:view'), async (req, res, next) => {
  try {
    const ticket = await req.prisma.supportTicket.findUnique({
      where: { id: req.params.id },
      include: {
        user: { select: { firstName: true, lastName: true, email: true, phone: true } },
        messages: {
          orderBy: { createdAt: 'asc' },
          include: { sender: { select: { firstName: true, lastName: true, role: true } } },
        },
      },
    });
    if (!ticket) throw new AppError('Ticket not found', 404);
    res.json({ success: true, ticket });
  } catch (error) { next(error); }
});

// Admin: Reply to ticket
router.post('/admin/tickets/:id/reply', authenticate, staffOnly, requirePermission('orders:update'), async (req, res, next) => {
  try {
    const { message, attachments } = req.body;
    if (!message) throw new AppError('Message is required', 400);

    const ticketMessage = await supportService.addMessage(req.prisma, req.params.id, req.userId, req.user.role, message, attachments);
    res.status(201).json({ success: true, message: ticketMessage });
  } catch (error) { next(error); }
});

// Admin: Assign ticket
router.patch('/admin/tickets/:id/assign', authenticate, staffOnly, requirePermission('orders:update'), async (req, res, next) => {
  try {
    const { assignedTo } = req.body;
    const ticket = await req.prisma.supportTicket.update({
      where: { id: req.params.id },
      data: { assignedTo, status: 'IN_PROGRESS' },
    });
    res.json({ success: true, ticket });
  } catch (error) { next(error); }
});

// Admin: Resolve ticket
router.post('/admin/tickets/:id/resolve', authenticate, staffOnly, requirePermission('orders:update'), async (req, res, next) => {
  try {
    const ticket = await supportService.resolveTicket(req.prisma, req.params.id, req.userId);
    res.json({ success: true, ticket });
  } catch (error) { next(error); }
});

// Admin: Close ticket
router.post('/admin/tickets/:id/close', authenticate, staffOnly, requirePermission('orders:update'), async (req, res, next) => {
  try {
    const ticket = await supportService.closeTicket(req.prisma, req.params.id);
    res.json({ success: true, ticket });
  } catch (error) { next(error); }
});

module.exports = router;
