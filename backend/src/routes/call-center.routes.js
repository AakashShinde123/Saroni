/**
 * CALL CENTER API ROUTES
 * Welnaceuticals
 * 
 * Endpoints for:
 * - Click-to-Call
 * - Call Logs
 * - WhatsApp Messaging
 * - Support Tickets
 * - Agent Management
 * - Analytics
 */

const express = require('express');
const { authenticate, authorize } = require('../middleware/auth.middleware');
const { AppError } = require('../middleware/errorHandler');
const { callCenter, WatiService, FreshdeskService } = require('../services/call-center.service');

const router = express.Router();

// =============================================================================
// CLICK-TO-CALL
// =============================================================================

/**
 * Initiate call to customer
 * POST /call-center/call
 */
router.post('/call',
  authenticate,
  authorize(['ADMIN', 'SUPER_ADMIN', 'SUPPORT_AGENT', 'SALES_REP']),
  async (req, res, next) => {
    try {
      const { customerPhone, agentPhone, orderId, reason, provider } = req.body;

      if (!customerPhone) {
        throw new AppError('Customer phone is required', 400);
      }

      // Get agent phone from user profile if not provided
      const agent = await req.prisma.user.findUnique({
        where: { id: req.userId },
        select: { phone: true, firstName: true, lastName: true },
      });

      const agentNumber = agentPhone || agent?.phone;
      if (!agentNumber) {
        throw new AppError('Agent phone number not configured', 400);
      }

      // Initiate call
      const result = await callCenter.initiateCall(customerPhone, agentNumber, { provider });

      // Log the call
      await req.prisma.callLog.create({
        data: {
          callId: result.callSid || result.callId,
          provider: result.provider,
          customerPhone,
          agentPhone: agentNumber,
          agentId: req.userId,
          agentName: `${agent?.firstName || ''} ${agent?.lastName || ''}`.trim(),
          orderId,
          reason,
          direction: 'OUTBOUND',
          status: 'INITIATED',
        },
      });

      res.json({
        success: true,
        call: result,
        message: 'Call initiated successfully',
        requestId: req.requestId,
      });
    } catch (error) {
      next(error);
    }
  }
);

/**
 * Request callback (customer-facing)
 * POST /call-center/callback-request
 */
router.post('/callback-request', async (req, res, next) => {
  try {
    const { name, phone, email, orderId, reason, preferredTime } = req.body;

    if (!phone || !name) {
      throw new AppError('Name and phone are required', 400);
    }

    // Create callback request
    const callback = await req.prisma.callbackRequest.create({
      data: {
        name,
        phone,
        email,
        orderId,
        reason: reason || 'General Inquiry',
        preferredTime,
        status: 'PENDING',
      },
    });

    // Create ticket in Freshdesk
    const freshdesk = new FreshdeskService();
    try {
      await freshdesk.createTicket({
        name,
        phone,
        email,
        subject: `Callback Request: ${reason || 'General Inquiry'}`,
        description: `
Customer requested a callback.

Name: ${name}
Phone: ${phone}
Email: ${email || 'Not provided'}
Order ID: ${orderId || 'N/A'}
Reason: ${reason || 'General Inquiry'}
Preferred Time: ${preferredTime || 'ASAP'}
        `,
        priority: 2,
        type: 'Callback Request',
      });
    } catch (e) {
      console.error('Freshdesk ticket creation failed:', e);
    }

    // Send WhatsApp confirmation
    const wati = new WatiService();
    try {
      await wati.sendTemplate(phone, 'callback_confirmation', [
        { name: 'name', value: name },
        { name: 'time', value: preferredTime || '24 hours' },
      ]);
    } catch (e) {
      console.error('WhatsApp confirmation failed:', e);
    }

    res.status(201).json({
      success: true,
      message: 'Callback request submitted successfully. Our team will call you shortly.',
      callbackId: callback.id,
      requestId: req.requestId,
    });
  } catch (error) {
    next(error);
  }
});

/**
 * Get call logs
 * GET /call-center/calls
 */
router.get('/calls',
  authenticate,
  authorize(['ADMIN', 'SUPER_ADMIN', 'SUPPORT_AGENT', 'MANAGER']),
  async (req, res, next) => {
    try {
      const { page = 1, limit = 20, agentId, status, startDate, endDate } = req.query;

      const where = {
        ...(agentId ? { agentId } : {}),
        ...(status ? { status } : {}),
        ...(startDate && endDate ? {
          createdAt: {
            gte: new Date(startDate),
            lte: new Date(endDate),
          },
        } : {}),
      };

      const [calls, total] = await Promise.all([
        req.prisma.callLog.findMany({
          where,
          orderBy: { createdAt: 'desc' },
          skip: (parseInt(page) - 1) * parseInt(limit),
          take: parseInt(limit),
          include: {
            agent: {
              select: { firstName: true, lastName: true },
            },
          },
        }),
        req.prisma.callLog.count({ where }),
      ]);

      res.json({
        success: true,
        calls,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / parseInt(limit)),
        },
        requestId: req.requestId,
      });
    } catch (error) {
      next(error);
    }
  }
);

/**
 * Update call log (after call completion)
 * PUT /call-center/calls/:id
 */
router.put('/calls/:id',
  authenticate,
  authorize(['ADMIN', 'SUPER_ADMIN', 'SUPPORT_AGENT']),
  async (req, res, next) => {
    try {
      const { status, duration, notes, disposition, recordingUrl } = req.body;

      const call = await req.prisma.callLog.update({
        where: { id: req.params.id },
        data: {
          status,
          duration,
          notes,
          disposition,
          recordingUrl,
          endedAt: status === 'COMPLETED' ? new Date() : undefined,
        },
      });

      res.json({
        success: true,
        call,
        requestId: req.requestId,
      });
    } catch (error) {
      next(error);
    }
  }
);

// =============================================================================
// WHATSAPP MESSAGING
// =============================================================================

/**
 * Send WhatsApp message
 * POST /call-center/whatsapp/send
 */
router.post('/whatsapp/send',
  authenticate,
  authorize(['ADMIN', 'SUPER_ADMIN', 'SUPPORT_AGENT', 'SALES_REP']),
  async (req, res, next) => {
    try {
      const { phone, template, message, parameters } = req.body;

      if (!phone) {
        throw new AppError('Phone number is required', 400);
      }

      let result;
      if (template) {
        result = await callCenter.sendWhatsApp(phone, template, parameters || []);
      } else if (message) {
        result = await callCenter.sendWhatsApp(phone, message);
      } else {
        throw new AppError('Template or message is required', 400);
      }

      // Log the message
      await req.prisma.messageLog.create({
        data: {
          channel: 'WHATSAPP',
          messageId: result.messageId,
          phone,
          template,
          content: message,
          direction: 'OUTBOUND',
          status: 'SENT',
          sentBy: req.userId,
        },
      });

      res.json({
        success: true,
        message: 'WhatsApp message sent',
        result,
        requestId: req.requestId,
      });
    } catch (error) {
      next(error);
    }
  }
);

/**
 * Get WhatsApp conversation
 * GET /call-center/whatsapp/messages/:phone
 */
router.get('/whatsapp/messages/:phone',
  authenticate,
  authorize(['ADMIN', 'SUPER_ADMIN', 'SUPPORT_AGENT']),
  async (req, res, next) => {
    try {
      const wati = new WatiService();
      const result = await wati.getMessages(req.params.phone);

      res.json({
        success: true,
        messages: result.messages,
        requestId: req.requestId,
      });
    } catch (error) {
      next(error);
    }
  }
);

/**
 * Send bulk WhatsApp campaign
 * POST /call-center/whatsapp/campaign
 */
router.post('/whatsapp/campaign',
  authenticate,
  authorize(['ADMIN', 'SUPER_ADMIN', 'MARKETING']),
  async (req, res, next) => {
    try {
      const { template, recipients, parameters } = req.body;

      if (!template || !recipients?.length) {
        throw new AppError('Template and recipients are required', 400);
      }

      // Queue campaign (in production, use a job queue)
      const results = [];
      for (const recipient of recipients.slice(0, 100)) { // Limit to 100 for safety
        try {
          const result = await callCenter.sendWhatsApp(
            recipient.phone,
            template,
            parameters?.map(p => ({
              name: p.name,
              value: recipient[p.field] || p.defaultValue || '',
            })) || []
          );
          results.push({ phone: recipient.phone, success: true, messageId: result.messageId });
        } catch (e) {
          results.push({ phone: recipient.phone, success: false, error: e.message });
        }
      }

      res.json({
        success: true,
        sent: results.filter(r => r.success).length,
        failed: results.filter(r => !r.success).length,
        results,
        requestId: req.requestId,
      });
    } catch (error) {
      next(error);
    }
  }
);

// =============================================================================
// SUPPORT TICKETS
// =============================================================================

/**
 * Create support ticket
 * POST /call-center/tickets
 */
router.post('/tickets', async (req, res, next) => {
  try {
    const { name, email, phone, subject, description, orderId, priority } = req.body;

    if (!email && !phone) {
      throw new AppError('Email or phone is required', 400);
    }

    const freshdesk = new FreshdeskService();
    const result = await freshdesk.createTicket({
      name,
      email,
      phone,
      subject: subject || 'Support Request',
      description,
      orderId,
      priority: priority || 2,
    });

    res.status(201).json({
      success: true,
      ticket: {
        id: result.ticketId,
        url: result.ticketUrl,
      },
      message: 'Support ticket created successfully',
      requestId: req.requestId,
    });
  } catch (error) {
    next(error);
  }
});

/**
 * Get ticket by ID
 * GET /call-center/tickets/:id
 */
router.get('/tickets/:id',
  authenticate,
  authorize(['ADMIN', 'SUPER_ADMIN', 'SUPPORT_AGENT']),
  async (req, res, next) => {
    try {
      const freshdesk = new FreshdeskService();
      const result = await freshdesk.getTicket(req.params.id);

      res.json({
        success: true,
        ticket: result.ticket,
        requestId: req.requestId,
      });
    } catch (error) {
      next(error);
    }
  }
);

/**
 * Search tickets
 * GET /call-center/tickets/search
 */
router.get('/tickets/search',
  authenticate,
  authorize(['ADMIN', 'SUPER_ADMIN', 'SUPPORT_AGENT']),
  async (req, res, next) => {
    try {
      const { query, orderId, phone } = req.query;

      const freshdesk = new FreshdeskService();
      const searchQuery = orderId ? `cf_order_id:${orderId}` : (phone || query);
      const result = await freshdesk.searchTickets(searchQuery);

      res.json({
        success: true,
        tickets: result.tickets,
        total: result.total,
        requestId: req.requestId,
      });
    } catch (error) {
      next(error);
    }
  }
);

// =============================================================================
// CALLBACK REQUESTS
// =============================================================================

/**
 * Get callback requests
 * GET /call-center/callbacks
 */
router.get('/callbacks',
  authenticate,
  authorize(['ADMIN', 'SUPER_ADMIN', 'SUPPORT_AGENT', 'SALES_REP']),
  async (req, res, next) => {
    try {
      const { status, page = 1, limit = 20 } = req.query;

      const where = status ? { status } : {};

      const [callbacks, total] = await Promise.all([
        req.prisma.callbackRequest.findMany({
          where,
          orderBy: { createdAt: 'desc' },
          skip: (parseInt(page) - 1) * parseInt(limit),
          take: parseInt(limit),
        }),
        req.prisma.callbackRequest.count({ where }),
      ]);

      res.json({
        success: true,
        callbacks,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / parseInt(limit)),
        },
        requestId: req.requestId,
      });
    } catch (error) {
      next(error);
    }
  }
);

/**
 * Update callback request
 * PUT /call-center/callbacks/:id
 */
router.put('/callbacks/:id',
  authenticate,
  authorize(['ADMIN', 'SUPER_ADMIN', 'SUPPORT_AGENT', 'SALES_REP']),
  async (req, res, next) => {
    try {
      const { status, notes, assignedTo } = req.body;

      const callback = await req.prisma.callbackRequest.update({
        where: { id: req.params.id },
        data: {
          status,
          notes,
          assignedTo,
          completedAt: status === 'COMPLETED' ? new Date() : undefined,
        },
      });

      res.json({
        success: true,
        callback,
        requestId: req.requestId,
      });
    } catch (error) {
      next(error);
    }
  }
);

// =============================================================================
// ANALYTICS
// =============================================================================

/**
 * Get call center analytics
 * GET /call-center/analytics
 */
router.get('/analytics',
  authenticate,
  authorize(['ADMIN', 'SUPER_ADMIN', 'MANAGER']),
  async (req, res, next) => {
    try {
      const { startDate, endDate } = req.query;
      
      const start = startDate ? new Date(startDate) : new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
      const end = endDate ? new Date(endDate) : new Date();

      const [
        totalCalls,
        callsByStatus,
        callsByAgent,
        avgDuration,
        callbacksPending,
        ticketsOpen,
      ] = await Promise.all([
        req.prisma.callLog.count({
          where: { createdAt: { gte: start, lte: end } },
        }),
        req.prisma.callLog.groupBy({
          by: ['status'],
          where: { createdAt: { gte: start, lte: end } },
          _count: true,
        }),
        req.prisma.callLog.groupBy({
          by: ['agentId'],
          where: { createdAt: { gte: start, lte: end } },
          _count: true,
          _avg: { duration: true },
        }),
        req.prisma.callLog.aggregate({
          where: { createdAt: { gte: start, lte: end }, duration: { not: null } },
          _avg: { duration: true },
        }),
        req.prisma.callbackRequest.count({
          where: { status: 'PENDING' },
        }),
        req.prisma.messageLog.count({
          where: { channel: 'WHATSAPP', createdAt: { gte: start, lte: end } },
        }),
      ]);

      res.json({
        success: true,
        analytics: {
          period: { start, end },
          calls: {
            total: totalCalls,
            byStatus: callsByStatus.reduce((acc, s) => ({ ...acc, [s.status]: s._count }), {}),
            averageDuration: Math.round(avgDuration._avg?.duration || 0),
          },
          agents: {
            totalActive: callsByAgent.length,
            performance: callsByAgent.map(a => ({
              agentId: a.agentId,
              calls: a._count,
              avgDuration: Math.round(a._avg?.duration || 0),
            })),
          },
          callbacks: {
            pending: callbacksPending,
          },
          whatsapp: {
            messagesSent: ticketsOpen,
          },
        },
        requestId: req.requestId,
      });
    } catch (error) {
      next(error);
    }
  }
);

// =============================================================================
// WEBHOOKS
// =============================================================================

/**
 * Exotel webhook
 * POST /call-center/webhooks/exotel
 */
router.post('/webhooks/exotel', async (req, res, next) => {
  try {
    const { CallSid, Status, Duration, RecordingUrl, From, To } = req.body;

    // Update call log
    await req.prisma.callLog.updateMany({
      where: { callId: CallSid },
      data: {
        status: mapExotelStatus(Status),
        duration: parseInt(Duration) || 0,
        recordingUrl: RecordingUrl,
        endedAt: new Date(),
      },
    });

    res.status(200).send('OK');
  } catch (error) {
    console.error('Exotel webhook error:', error);
    res.status(500).send('Error');
  }
});

/**
 * WATI webhook
 * POST /call-center/webhooks/wati
 */
router.post('/webhooks/wati', async (req, res, next) => {
  try {
    const { waId, text, timestamp, type } = req.body;

    // Log incoming message
    if (type === 'text') {
      await req.prisma.messageLog.create({
        data: {
          channel: 'WHATSAPP',
          phone: waId,
          content: text,
          direction: 'INBOUND',
          status: 'RECEIVED',
        },
      });
    }

    res.status(200).send('OK');
  } catch (error) {
    console.error('WATI webhook error:', error);
    res.status(500).send('Error');
  }
});

// =============================================================================
// HELPER FUNCTIONS
// =============================================================================

function mapExotelStatus(status) {
  const map = {
    'queued': 'QUEUED',
    'ringing': 'RINGING',
    'in-progress': 'IN_PROGRESS',
    'completed': 'COMPLETED',
    'busy': 'BUSY',
    'no-answer': 'NO_ANSWER',
    'failed': 'FAILED',
    'canceled': 'CANCELLED',
  };
  return map[status?.toLowerCase()] || 'UNKNOWN';
}

module.exports = router;
