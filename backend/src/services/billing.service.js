/**
 * FINANCIAL & BILLING SERVICE
 * Welnaceuticals
 * 
 * Features:
 * - GST Compliance (India)
 * - Multi-currency Support
 * - International Invoicing
 * - Tax Calculations
 * - E-Invoice Generation
 */

const crypto = require('crypto');

// =============================================================================
// GST CONFIGURATION
// =============================================================================

const GST_CONFIG = {
  // State Codes for GST
  STATE_CODES: {
    '01': 'Jammu & Kashmir', '02': 'Himachal Pradesh', '03': 'Punjab',
    '04': 'Chandigarh', '05': 'Uttarakhand', '06': 'Haryana',
    '07': 'Delhi', '08': 'Rajasthan', '09': 'Uttar Pradesh',
    '10': 'Bihar', '11': 'Sikkim', '12': 'Arunachal Pradesh',
    '13': 'Nagaland', '14': 'Manipur', '15': 'Mizoram',
    '16': 'Tripura', '17': 'Meghalaya', '18': 'Assam',
    '19': 'West Bengal', '20': 'Jharkhand', '21': 'Odisha',
    '22': 'Chhattisgarh', '23': 'Madhya Pradesh', '24': 'Gujarat',
    '26': 'Dadra & Nagar Haveli and Daman & Diu', '27': 'Maharashtra',
    '28': 'Andhra Pradesh (Old)', '29': 'Karnataka', '30': 'Goa',
    '31': 'Lakshadweep', '32': 'Kerala', '33': 'Tamil Nadu',
    '34': 'Puducherry', '35': 'Andaman & Nicobar', '36': 'Telangana',
    '37': 'Andhra Pradesh', '38': 'Ladakh',
  },
  
  // Billing Details
  SELLER: {
    gstin: process.env.BUSINESS_GSTIN || '27AABTS1234A1Z5',
    legalName: 'Saroni Wellness',
    tradeName: 'Welnaceuticals',
    stateCode: '27', // Maharashtra
    address: 'E-547 Thane, Maharashtra',
    email: 'billing@welnaceuticals.in',
    phone: process.env.BUSINESS_PHONE,
  },
  
  // Default HSN Codes for Ayurvedic Products
  HSN_CODES: {
    AYURVEDIC_MEDICINE: '3004',
    HEALTH_SUPPLEMENT: '2106',
    HERBAL_PRODUCT: '1211',
    COSMETIC: '3304',
  },
  
  // GST Rates
  RATES: {
    EXEMPT: 0,
    LOW: 5,
    STANDARD: 12,
    HIGH: 18,
    LUXURY: 28,
  },
};

// =============================================================================
// CURRENCY CONFIGURATION
// =============================================================================

const CURRENCIES = {
  INR: { symbol: '₹', name: 'Indian Rupee', decimals: 2, position: 'before' },
  USD: { symbol: '$', name: 'US Dollar', decimals: 2, position: 'before' },
  EUR: { symbol: '€', name: 'Euro', decimals: 2, position: 'before' },
  GBP: { symbol: '£', name: 'British Pound', decimals: 2, position: 'before' },
  AED: { symbol: 'AED', name: 'UAE Dirham', decimals: 2, position: 'before' },
  SGD: { symbol: 'S$', name: 'Singapore Dollar', decimals: 2, position: 'before' },
  AUD: { symbol: 'A$', name: 'Australian Dollar', decimals: 2, position: 'before' },
  CAD: { symbol: 'C$', name: 'Canadian Dollar', decimals: 2, position: 'before' },
};

// =============================================================================
// INVOICE NUMBER GENERATION
// =============================================================================

/**
 * Generate invoice number
 * Format: WN/2024-25/00001
 */
async function generateInvoiceNumber(prisma, type = 'SALE') {
  const now = new Date();
  const year = now.getMonth() >= 3 ? now.getFullYear() : now.getFullYear() - 1;
  const financialYear = `${year}-${(year + 1).toString().slice(-2)}`;
  
  const series = type === 'EXPORT' ? 'EXP' : 'WN';
  
  // Get last sequence
  const lastInvoice = await prisma.invoice.findFirst({
    where: { financialYear, invoiceSeries: series },
    orderBy: { sequenceNumber: 'desc' },
  });
  
  const sequenceNumber = (lastInvoice?.sequenceNumber || 0) + 1;
  const invoiceNumber = `${series}/${financialYear}/${sequenceNumber.toString().padStart(5, '0')}`;
  
  return { invoiceNumber, financialYear, sequenceNumber, invoiceSeries: series };
}

// =============================================================================
// TAX CALCULATIONS
// =============================================================================

/**
 * Calculate GST based on place of supply
 */
function calculateGST(amount, gstRate, sellerState, buyerState, isExport = false) {
  if (isExport) {
    // Export - Zero rated
    return { cgst: 0, sgst: 0, igst: 0, cess: 0, total: 0 };
  }
  
  const isInterState = sellerState !== buyerState;
  
  if (isInterState) {
    // IGST for inter-state
    const igst = roundCurrency(amount * gstRate / 100);
    return { cgst: 0, sgst: 0, igst, cess: 0, total: igst };
  } else {
    // CGST + SGST for intra-state
    const halfRate = gstRate / 2;
    const cgst = roundCurrency(amount * halfRate / 100);
    const sgst = roundCurrency(amount * halfRate / 100);
    return { cgst, sgst, igst: 0, cess: 0, total: cgst + sgst };
  }
}

/**
 * Calculate international tax (VAT/Sales Tax)
 */
function calculateInternationalTax(amount, country, state = null) {
  // VAT/Sales Tax rates by country (simplified)
  const TAX_RATES = {
    US: { type: 'SALES_TAX', rate: 0 }, // Varies by state, usually exempt for supplements
    GB: { type: 'VAT', rate: 0 },       // Food supplements often zero-rated
    EU: { type: 'VAT', rate: 0 },       // Export from India - zero rated
    AE: { type: 'VAT', rate: 5 },
    SG: { type: 'GST', rate: 8 },
    AU: { type: 'GST', rate: 10 },
    CA: { type: 'GST/HST', rate: 5 },   // Federal only
  };
  
  const taxConfig = TAX_RATES[country] || { type: 'NONE', rate: 0 };
  const taxAmount = roundCurrency(amount * taxConfig.rate / 100);
  
  return {
    taxType: taxConfig.type,
    taxRate: taxConfig.rate,
    taxAmount,
  };
}

// =============================================================================
// INVOICE GENERATION
// =============================================================================

/**
 * Create invoice from order
 */
async function createInvoiceFromOrder(prisma, orderId, options = {}) {
  const order = await prisma.order.findUnique({
    where: { id: orderId },
    include: {
      user: true,
      items: { include: { product: { include: { taxSlab: true } } } },
      shippingAddress: true,
    },
  });
  
  if (!order) throw new Error('Order not found');
  
  // Determine if domestic or international
  const isExport = order.shippingAddress?.country !== 'IN';
  const buyerState = order.shippingAddress?.state || '';
  const buyerStateCode = getStateCode(buyerState);
  const isInterState = GST_CONFIG.SELLER.stateCode !== buyerStateCode;
  
  // Generate invoice number
  const invoiceNumData = await generateInvoiceNumber(prisma, isExport ? 'EXPORT' : 'SALE');
  
  // Calculate line items with tax
  const lineItems = order.items.map((item, index) => {
    const unitPrice = parseFloat(item.price);
    const quantity = item.quantity;
    const discount = parseFloat(item.discount || 0);
    const taxableAmount = roundCurrency((unitPrice * quantity) - discount);
    
    const gstRate = item.product?.taxSlab?.gstRate || 12; // Default 12%
    const tax = isExport 
      ? { cgst: 0, sgst: 0, igst: 0, cess: 0, total: 0 }
      : calculateGST(taxableAmount, gstRate, GST_CONFIG.SELLER.stateCode, buyerStateCode);
    
    return {
      productId: item.productId,
      description: item.product?.name || item.name,
      hsnCode: item.product?.taxSlab?.hsnCode || GST_CONFIG.HSN_CODES.AYURVEDIC_MEDICINE,
      sku: item.product?.sku,
      quantity,
      unit: 'NOS',
      unitPrice,
      discount,
      discountType: 'FIXED',
      taxableAmount,
      cgstRate: isInterState || isExport ? 0 : gstRate / 2,
      cgstAmount: tax.cgst,
      sgstRate: isInterState || isExport ? 0 : gstRate / 2,
      sgstAmount: tax.sgst,
      igstRate: isInterState && !isExport ? gstRate : 0,
      igstAmount: tax.igst,
      cessRate: 0,
      cessAmount: 0,
      totalTax: tax.total,
      totalAmount: roundCurrency(taxableAmount + tax.total),
      lineNumber: index + 1,
    };
  });
  
  // Calculate totals
  const subtotal = lineItems.reduce((sum, item) => sum + item.taxableAmount, 0);
  const totalCgst = lineItems.reduce((sum, item) => sum + item.cgstAmount, 0);
  const totalSgst = lineItems.reduce((sum, item) => sum + item.sgstAmount, 0);
  const totalIgst = lineItems.reduce((sum, item) => sum + item.igstAmount, 0);
  const totalTax = totalCgst + totalSgst + totalIgst;
  
  // Shipping
  const shippingCharges = parseFloat(order.shippingFee || 0);
  const shippingTax = isExport ? 0 : calculateGST(shippingCharges, 18, GST_CONFIG.SELLER.stateCode, buyerStateCode);
  
  // Grand total
  const totalAmount = roundCurrency(subtotal + totalTax + shippingCharges + (shippingTax.total || 0));
  const roundOff = roundCurrency(Math.round(totalAmount) - totalAmount);
  const grandTotal = Math.round(totalAmount);
  
  // Currency handling
  const currency = order.currency || 'INR';
  const exchangeRate = options.exchangeRate || 1;
  const grandTotalBase = roundCurrency(grandTotal * exchangeRate);
  
  // Create invoice
  const invoice = await prisma.invoice.create({
    data: {
      ...invoiceNumData,
      invoiceType: 'SALE',
      documentType: isExport ? 'EXPORT_INVOICE' : 'TAX_INVOICE',
      orderId: order.id,
      sellerId: GST_CONFIG.SELLER.gstin,
      buyerId: order.userId,
      buyerGstin: order.user?.gstin,
      buyerName: `${order.user?.firstName || ''} ${order.user?.lastName || ''}`.trim() || order.shippingAddress?.fullName,
      buyerAddress: formatAddress(order.shippingAddress),
      buyerState: buyerState,
      buyerStateCode,
      buyerCountry: order.shippingAddress?.country || 'IN',
      placeOfSupply: buyerStateCode,
      isInterState,
      isExport,
      currency,
      exchangeRate,
      subtotal,
      discountAmount: order.discountAmount || 0,
      taxableAmount: subtotal,
      cgstAmount: totalCgst,
      sgstAmount: totalSgst,
      igstAmount: totalIgst,
      cessAmount: 0,
      totalTaxAmount: totalTax,
      shippingCharges,
      shippingTaxRate: 18,
      shippingTaxAmount: shippingTax.total || 0,
      totalAmount,
      totalAmountInWords: numberToWords(grandTotal, currency),
      roundOff,
      grandTotal,
      grandTotalBase,
      invoiceDate: new Date(),
      dueDate: getDueDate(30),
      supplyDate: new Date(),
      paymentStatus: order.paymentStatus,
      amountPaid: order.paymentStatus === 'PAID' ? grandTotal : 0,
      amountDue: order.paymentStatus === 'PAID' ? 0 : grandTotal,
      status: 'PENDING',
      termsAndConditions: getDefaultTerms(isExport),
      items: {
        create: lineItems,
      },
    },
    include: { items: true },
  });
  
  return invoice;
}

// =============================================================================
// E-INVOICE (GST)
// =============================================================================

/**
 * Generate E-Invoice JSON for GST Portal
 */
function generateEInvoiceJson(invoice) {
  return {
    Version: '1.1',
    TranDtls: {
      TaxSch: 'GST',
      SupTyp: invoice.isExport ? 'EXPWP' : (invoice.isInterState ? 'B2B' : 'B2B'),
      RegRev: 'N',
      EcmGstin: null,
      IgstOnIntra: 'N',
    },
    DocDtls: {
      Typ: 'INV',
      No: invoice.invoiceNumber,
      Dt: formatDate(invoice.invoiceDate),
    },
    SellerDtls: {
      Gstin: GST_CONFIG.SELLER.gstin,
      LglNm: GST_CONFIG.SELLER.legalName,
      TrdNm: GST_CONFIG.SELLER.tradeName,
      Addr1: GST_CONFIG.SELLER.address,
      Loc: 'Thane',
      Pin: 400601,
      Stcd: GST_CONFIG.SELLER.stateCode,
      Ph: GST_CONFIG.SELLER.phone,
      Em: GST_CONFIG.SELLER.email,
    },
    BuyerDtls: {
      Gstin: invoice.buyerGstin || 'URP', // Unregistered Person
      LglNm: invoice.buyerName,
      TrdNm: invoice.buyerName,
      Addr1: invoice.buyerAddress?.substring(0, 100),
      Loc: invoice.buyerState,
      Pin: parseInt(invoice.buyerPincode) || 0,
      Stcd: invoice.buyerStateCode || '96', // 96 for foreign
      Ph: invoice.buyerPhone,
      Em: invoice.buyerEmail,
    },
    ItemList: invoice.items.map((item, i) => ({
      SlNo: (i + 1).toString(),
      PrdDesc: item.description,
      IsServc: 'N',
      HsnCd: item.hsnCode,
      Qty: parseFloat(item.quantity),
      Unit: item.unit || 'NOS',
      UnitPrice: parseFloat(item.unitPrice),
      TotAmt: parseFloat(item.taxableAmount),
      Discount: parseFloat(item.discount),
      AssAmt: parseFloat(item.taxableAmount),
      GstRt: parseFloat(item.cgstRate) * 2 || parseFloat(item.igstRate),
      IgstAmt: parseFloat(item.igstAmount),
      CgstAmt: parseFloat(item.cgstAmount),
      SgstAmt: parseFloat(item.sgstAmount),
      CesRt: 0,
      CesAmt: 0,
      TotItemVal: parseFloat(item.totalAmount),
    })),
    ValDtls: {
      AssVal: parseFloat(invoice.taxableAmount),
      CgstVal: parseFloat(invoice.cgstAmount),
      SgstVal: parseFloat(invoice.sgstAmount),
      IgstVal: parseFloat(invoice.igstAmount),
      CesVal: 0,
      Discount: parseFloat(invoice.discountAmount),
      OthChrg: parseFloat(invoice.shippingCharges),
      RndOffAmt: parseFloat(invoice.roundOff),
      TotInvVal: parseFloat(invoice.grandTotal),
    },
  };
}

// =============================================================================
// INTERNATIONAL INVOICE
// =============================================================================

/**
 * Create international invoice
 */
async function createInternationalInvoice(prisma, orderId, options = {}) {
  const invoice = await createInvoiceFromOrder(prisma, orderId, {
    ...options,
    exchangeRate: options.exchangeRate || 1,
  });
  
  // Add export-specific fields
  if (invoice.isExport) {
    await prisma.invoice.update({
      where: { id: invoice.id },
      data: {
        documentType: 'EXPORT_INVOICE',
        notes: `Export Invoice - LUT/Bond Number: ${process.env.EXPORT_LUT_NUMBER || 'N/A'}\nPort of Loading: Mumbai\nCountry of Destination: ${invoice.buyerCountry}`,
      },
    });
  }
  
  return invoice;
}

// =============================================================================
// GST RETURN DATA
// =============================================================================

/**
 * Generate GSTR-1 data for a period
 */
async function generateGSTR1Data(prisma, gstin, year, month) {
  const startDate = new Date(year, month - 1, 1);
  const endDate = new Date(year, month, 0);
  
  const invoices = await prisma.invoice.findMany({
    where: {
      sellerId: gstin,
      invoiceDate: { gte: startDate, lte: endDate },
      status: { not: 'CANCELLED' },
    },
    include: { items: true },
  });
  
  // B2B Sales (to registered dealers)
  const b2b = invoices
    .filter(inv => inv.buyerGstin && inv.buyerGstin !== 'URP' && !inv.isExport)
    .map(inv => ({
      ctin: inv.buyerGstin,
      inv: [{
        inum: inv.invoiceNumber,
        idt: formatDate(inv.invoiceDate),
        val: parseFloat(inv.grandTotal),
        pos: inv.placeOfSupply,
        rchrg: 'N',
        itms: inv.items.map(item => ({
          num: item.lineNumber,
          itm_det: {
            txval: parseFloat(item.taxableAmount),
            rt: parseFloat(item.cgstRate) * 2 || parseFloat(item.igstRate),
            camt: parseFloat(item.cgstAmount),
            samt: parseFloat(item.sgstAmount),
            iamt: parseFloat(item.igstAmount),
          },
        })),
      }],
    }));
  
  // B2C Sales (to unregistered)
  const b2cs = invoices
    .filter(inv => (!inv.buyerGstin || inv.buyerGstin === 'URP') && !inv.isExport)
    .reduce((acc, inv) => {
      const key = `${inv.placeOfSupply}_${inv.items[0]?.cgstRate * 2 || inv.items[0]?.igstRate || 0}`;
      if (!acc[key]) acc[key] = { pos: inv.placeOfSupply, rt: 0, txval: 0, camt: 0, samt: 0, iamt: 0 };
      acc[key].txval += parseFloat(inv.taxableAmount);
      acc[key].camt += parseFloat(inv.cgstAmount);
      acc[key].samt += parseFloat(inv.sgstAmount);
      acc[key].iamt += parseFloat(inv.igstAmount);
      return acc;
    }, {});
  
  // Export Sales
  const exp = invoices
    .filter(inv => inv.isExport)
    .map(inv => ({
      inum: inv.invoiceNumber,
      idt: formatDate(inv.invoiceDate),
      val: parseFloat(inv.grandTotal),
      sbpcode: 'INMUN1', // Mumbai port
      sbnum: inv.shippingBillNumber,
      sbdt: formatDate(inv.shippingBillDate),
    }));
  
  return {
    gstin,
    fp: `${month.toString().padStart(2, '0')}${year}`,
    b2b,
    b2cs: Object.values(b2cs),
    exp: { expTyp: 'WPAY', inv: exp },
    summary: {
      totalInvoices: invoices.length,
      totalValue: invoices.reduce((sum, inv) => sum + parseFloat(inv.grandTotal), 0),
      totalTax: invoices.reduce((sum, inv) => sum + parseFloat(inv.totalTaxAmount), 0),
    },
  };
}

// =============================================================================
// UTILITY FUNCTIONS
// =============================================================================

function roundCurrency(amount, decimals = 2) {
  return Math.round(amount * Math.pow(10, decimals)) / Math.pow(10, decimals);
}

function getStateCode(stateName) {
  const entry = Object.entries(GST_CONFIG.STATE_CODES).find(
    ([code, name]) => name.toLowerCase() === stateName?.toLowerCase()
  );
  return entry ? entry[0] : '96'; // 96 for foreign
}

function formatAddress(address) {
  if (!address) return '';
  return [address.line1, address.line2, address.city, address.state, address.postalCode, address.country]
    .filter(Boolean)
    .join(', ');
}

function formatDate(date) {
  const d = new Date(date);
  return `${d.getDate().toString().padStart(2, '0')}/${(d.getMonth() + 1).toString().padStart(2, '0')}/${d.getFullYear()}`;
}

function getDueDate(days) {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return date;
}

function numberToWords(num, currency = 'INR') {
  const ones = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine'];
  const tens = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];
  const teens = ['Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen'];
  
  if (num === 0) return 'Zero';
  
  const currencyNames = { INR: 'Rupees', USD: 'Dollars', EUR: 'Euros', GBP: 'Pounds' };
  
  // Simplified - for production use a proper library
  const intPart = Math.floor(num);
  return `${currencyNames[currency] || currency} ${intPart} Only`;
}

function getDefaultTerms(isExport) {
  if (isExport) {
    return `1. Payment due within 30 days
2. Export under LUT - GST not applicable
3. All disputes subject to Mumbai jurisdiction
4. E&OE`;
  }
  return `1. Payment due within 30 days
2. Goods once sold will not be taken back
3. Subject to Mumbai jurisdiction
4. E&OE`;
}

// =============================================================================
// EXPORTS
// =============================================================================

module.exports = {
  GST_CONFIG,
  CURRENCIES,
  generateInvoiceNumber,
  calculateGST,
  calculateInternationalTax,
  createInvoiceFromOrder,
  createInternationalInvoice,
  generateEInvoiceJson,
  generateGSTR1Data,
  roundCurrency,
  getStateCode,
  numberToWords,
};
