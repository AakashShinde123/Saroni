/**
 * BILLING & INVOICE API ROUTES
 * Welnaceuticals
 * 
 * Features:
 * - Invoice Generation
 * - GST Compliance
 * - International Billing
 * - Credit/Debit Notes
 * - GST Returns Data
 */

const express = require('express');
const { authenticate, authorize } = require('../middleware/auth.middleware');
const { AppError } = require('../middleware/errorHandler');
const billingService = require('../services/billing.service');

const router = express.Router();

// =============================================================================
// INVOICES
// =============================================================================

/**
 * Generate invoice for order
 * POST /billing/invoices/generate
 */
router.post('/invoices/generate', authenticate, async (req, res, next) => {
  try {
    const { orderId, exchangeRate } = req.body;

    if (!orderId) {
      throw new AppError('Order ID is required', 400);
    }

    // Verify order belongs to user or user is admin
    const order = await req.prisma.order.findFirst({
      where: {
        id: orderId,
        ...(req.userRole !== 'ADMIN' && req.userRole !== 'SUPER_ADMIN' ? { userId: req.userId } : {}),
      },
    });

    if (!order) {
      throw new AppError('Order not found', 404);
    }

    // Check if invoice already exists
    const existingInvoice = await req.prisma.invoice.findFirst({
      where: { orderId },
    });

    if (existingInvoice) {
      throw new AppError('Invoice already exists for this order', 400);
    }

    const invoice = await billingService.createInvoiceFromOrder(req.prisma, orderId, { exchangeRate });

    res.status(201).json({
      success: true,
      invoice: {
        id: invoice.id,
        invoiceNumber: invoice.invoiceNumber,
        grandTotal: invoice.grandTotal,
        currency: invoice.currency,
        status: invoice.status,
      },
      requestId: req.requestId,
    });
  } catch (error) {
    next(error);
  }
});

/**
 * Get user's invoices
 * GET /billing/invoices
 */
router.get('/invoices', authenticate, async (req, res, next) => {
  try {
    const { page = 1, limit = 10, status, financialYear } = req.query;

    const where = {
      ...(req.userRole !== 'ADMIN' && req.userRole !== 'SUPER_ADMIN' 
        ? { order: { userId: req.userId } } 
        : {}),
      ...(status ? { status } : {}),
      ...(financialYear ? { financialYear } : {}),
    };

    const [invoices, total] = await Promise.all([
      req.prisma.invoice.findMany({
        where,
        select: {
          id: true,
          invoiceNumber: true,
          invoiceType: true,
          documentType: true,
          buyerName: true,
          grandTotal: true,
          currency: true,
          invoiceDate: true,
          dueDate: true,
          paymentStatus: true,
          status: true,
          isExport: true,
        },
        orderBy: { invoiceDate: 'desc' },
        skip: (parseInt(page) - 1) * parseInt(limit),
        take: parseInt(limit),
      }),
      req.prisma.invoice.count({ where }),
    ]);

    res.json({
      success: true,
      invoices,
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
});

/**
 * Get single invoice
 * GET /billing/invoices/:id
 */
router.get('/invoices/:id', authenticate, async (req, res, next) => {
  try {
    const invoice = await req.prisma.invoice.findFirst({
      where: {
        id: req.params.id,
        ...(req.userRole !== 'ADMIN' && req.userRole !== 'SUPER_ADMIN' 
          ? { order: { userId: req.userId } } 
          : {}),
      },
      include: {
        items: true,
        order: {
          select: { orderNumber: true },
        },
      },
    });

    if (!invoice) {
      throw new AppError('Invoice not found', 404);
    }

    // Add seller details
    const response = {
      ...invoice,
      seller: billingService.GST_CONFIG.SELLER,
    };

    res.json({
      success: true,
      invoice: response,
      requestId: req.requestId,
    });
  } catch (error) {
    next(error);
  }
});

/**
 * Download invoice PDF
 * GET /billing/invoices/:id/pdf
 */
router.get('/invoices/:id/pdf', authenticate, async (req, res, next) => {
  try {
    const invoice = await req.prisma.invoice.findFirst({
      where: {
        id: req.params.id,
        ...(req.userRole !== 'ADMIN' && req.userRole !== 'SUPER_ADMIN' 
          ? { order: { userId: req.userId } } 
          : {}),
      },
      include: { items: true },
    });

    if (!invoice) {
      throw new AppError('Invoice not found', 404);
    }

    // Return invoice data for PDF generation (frontend can use this)
    res.json({
      success: true,
      invoiceData: {
        ...invoice,
        seller: billingService.GST_CONFIG.SELLER,
        amountInWords: billingService.numberToWords(parseFloat(invoice.grandTotal), invoice.currency),
      },
      requestId: req.requestId,
    });
  } catch (error) {
    next(error);
  }
});

// =============================================================================
// E-INVOICE (GST)
// =============================================================================

/**
 * Generate E-Invoice JSON
 * POST /billing/invoices/:id/e-invoice
 */
router.post('/invoices/:id/e-invoice',
  authenticate,
  authorize(['ADMIN', 'SUPER_ADMIN', 'ACCOUNTANT']),
  async (req, res, next) => {
    try {
      const invoice = await req.prisma.invoice.findUnique({
        where: { id: req.params.id },
        include: { items: true },
      });

      if (!invoice) {
        throw new AppError('Invoice not found', 404);
      }

      if (invoice.isExport) {
        throw new AppError('E-Invoice not required for exports', 400);
      }

      const eInvoiceJson = billingService.generateEInvoiceJson(invoice);

      // In production, this would be sent to GST portal
      // For now, return the JSON for manual upload

      res.json({
        success: true,
        eInvoiceJson,
        note: 'Upload this JSON to the GST E-Invoice portal',
        requestId: req.requestId,
      });
    } catch (error) {
      next(error);
    }
  }
);

// =============================================================================
// GST RETURNS
// =============================================================================

/**
 * Generate GSTR-1 data
 * GET /billing/gst/gstr1
 */
router.get('/gst/gstr1',
  authenticate,
  authorize(['ADMIN', 'SUPER_ADMIN', 'ACCOUNTANT']),
  async (req, res, next) => {
    try {
      const { year, month } = req.query;

      if (!year || !month) {
        throw new AppError('Year and month are required', 400);
      }

      const gstr1Data = await billingService.generateGSTR1Data(
        req.prisma,
        billingService.GST_CONFIG.SELLER.gstin,
        parseInt(year),
        parseInt(month)
      );

      res.json({
        success: true,
        gstr1: gstr1Data,
        requestId: req.requestId,
      });
    } catch (error) {
      next(error);
    }
  }
);

/**
 * Get GST summary
 * GET /billing/gst/summary
 */
router.get('/gst/summary',
  authenticate,
  authorize(['ADMIN', 'SUPER_ADMIN', 'ACCOUNTANT']),
  async (req, res, next) => {
    try {
      const { financialYear } = req.query;
      const year = financialYear || getCurrentFinancialYear();

      const invoices = await req.prisma.invoice.findMany({
        where: {
          financialYear: year,
          status: { not: 'CANCELLED' },
        },
        select: {
          cgstAmount: true,
          sgstAmount: true,
          igstAmount: true,
          cessAmount: true,
          taxableAmount: true,
          grandTotal: true,
          isExport: true,
          isInterState: true,
        },
      });

      const summary = {
        financialYear: year,
        totalInvoices: invoices.length,
        domesticSales: {
          count: invoices.filter(i => !i.isExport).length,
          taxableValue: invoices.filter(i => !i.isExport).reduce((s, i) => s + parseFloat(i.taxableAmount), 0),
          cgst: invoices.reduce((s, i) => s + parseFloat(i.cgstAmount), 0),
          sgst: invoices.reduce((s, i) => s + parseFloat(i.sgstAmount), 0),
          igst: invoices.reduce((s, i) => s + parseFloat(i.igstAmount), 0),
          cess: invoices.reduce((s, i) => s + parseFloat(i.cessAmount), 0),
        },
        exportSales: {
          count: invoices.filter(i => i.isExport).length,
          value: invoices.filter(i => i.isExport).reduce((s, i) => s + parseFloat(i.grandTotal), 0),
        },
        totalTaxCollected: invoices.reduce((s, i) => 
          s + parseFloat(i.cgstAmount) + parseFloat(i.sgstAmount) + parseFloat(i.igstAmount), 0
        ),
        totalRevenue: invoices.reduce((s, i) => s + parseFloat(i.grandTotal), 0),
      };

      res.json({
        success: true,
        summary,
        requestId: req.requestId,
      });
    } catch (error) {
      next(error);
    }
  }
);

// =============================================================================
// CURRENCY & EXCHANGE RATES
// =============================================================================

/**
 * Get supported currencies
 * GET /billing/currencies
 */
router.get('/currencies', async (req, res) => {
  res.json({
    success: true,
    currencies: billingService.CURRENCIES,
    baseCurrency: 'INR',
  });
});

/**
 * Get exchange rates
 * GET /billing/exchange-rates
 */
router.get('/exchange-rates', async (req, res, next) => {
  try {
    const rates = await req.prisma.exchangeRate.findMany({
      where: {
        effectiveDate: { lte: new Date() },
        OR: [
          { expiryDate: null },
          { expiryDate: { gte: new Date() } },
        ],
      },
      include: { currency: true },
      orderBy: { effectiveDate: 'desc' },
    });

    // Group by currency, take latest
    const latestRates = {};
    rates.forEach(r => {
      if (!latestRates[r.currency.code]) {
        latestRates[r.currency.code] = {
          code: r.currency.code,
          name: r.currency.name,
          symbol: r.currency.symbol,
          rate: parseFloat(r.rate),
          effectiveDate: r.effectiveDate,
        };
      }
    });

    res.json({
      success: true,
      baseCurrency: 'INR',
      rates: Object.values(latestRates),
    });
  } catch (error) {
    next(error);
  }
});

// =============================================================================
// CREDIT NOTES
// =============================================================================

/**
 * Create credit note
 * POST /billing/credit-notes
 */
router.post('/credit-notes',
  authenticate,
  authorize(['ADMIN', 'SUPER_ADMIN', 'ACCOUNTANT']),
  async (req, res, next) => {
    try {
      const { invoiceId, reason, items, description } = req.body;

      const invoice = await req.prisma.invoice.findUnique({
        where: { id: invoiceId },
        include: { items: true },
      });

      if (!invoice) {
        throw new AppError('Original invoice not found', 404);
      }

      // Generate credit note number
      const now = new Date();
      const year = now.getMonth() >= 3 ? now.getFullYear() : now.getFullYear() - 1;
      const financialYear = `${year}-${(year + 1).toString().slice(-2)}`;

      const lastNote = await req.prisma.creditNote.findFirst({
        where: { financialYear },
        orderBy: { createdAt: 'desc' },
      });

      const seq = lastNote ? parseInt(lastNote.noteNumber.split('/').pop()) + 1 : 1;
      const noteNumber = `CN/${financialYear}/${seq.toString().padStart(5, '0')}`;

      // Calculate amounts from items
      const creditItems = items.map((item, i) => {
        const originalItem = invoice.items.find(oi => oi.id === item.originalItemId);
        return {
          description: item.description || originalItem?.description,
          hsnCode: originalItem?.hsnCode,
          quantity: item.quantity,
          unitPrice: item.unitPrice || parseFloat(originalItem?.unitPrice),
          taxableAmount: item.quantity * (item.unitPrice || parseFloat(originalItem?.unitPrice)),
          cgstAmount: item.cgstAmount || 0,
          sgstAmount: item.sgstAmount || 0,
          igstAmount: item.igstAmount || 0,
          totalAmount: item.totalAmount,
          lineNumber: i + 1,
        };
      });

      const subtotal = creditItems.reduce((s, i) => s + i.taxableAmount, 0);
      const cgstAmount = creditItems.reduce((s, i) => s + i.cgstAmount, 0);
      const sgstAmount = creditItems.reduce((s, i) => s + i.sgstAmount, 0);
      const igstAmount = creditItems.reduce((s, i) => s + i.igstAmount, 0);
      const totalAmount = subtotal + cgstAmount + sgstAmount + igstAmount;

      const creditNote = await req.prisma.creditNote.create({
        data: {
          noteNumber,
          financialYear,
          originalInvoiceId: invoiceId,
          reason,
          description,
          subtotal,
          cgstAmount,
          sgstAmount,
          igstAmount,
          totalAmount,
          currency: invoice.currency,
          exchangeRate: invoice.exchangeRate,
          noteDate: new Date(),
          status: 'ISSUED',
          items: {
            create: creditItems,
          },
        },
        include: { items: true },
      });

      res.status(201).json({
        success: true,
        creditNote,
        requestId: req.requestId,
      });
    } catch (error) {
      next(error);
    }
  }
);

// =============================================================================
// HELPER FUNCTIONS
// =============================================================================

function getCurrentFinancialYear() {
  const now = new Date();
  const year = now.getMonth() >= 3 ? now.getFullYear() : now.getFullYear() - 1;
  return `${year}-${(year + 1).toString().slice(-2)}`;
}

module.exports = router;
