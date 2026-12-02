/**
 * INTEGRATION SETTINGS ROUTES
 * Welnaceuticals
 * 
 * API endpoints for managing integrations via simple toggle buttons
 */

const express = require('express');
const { authenticate, authorize } = require('../middleware/auth.middleware');
const { getIntegrationManager } = require('../services/integration-manager.service');

const router = express.Router();

// All routes require admin authentication
router.use(authenticate);
router.use(authorize(['ADMIN', 'SUPER_ADMIN']));

// =============================================================================
// GET INTEGRATION STATUS
// =============================================================================

/**
 * Get all integration statuses
 * GET /integrations/status
 */
router.get('/status', async (req, res, next) => {
  try {
    const manager = await getIntegrationManager(req.prisma);
    const status = manager.getIntegrationStatus();
    
    res.json({
      success: true,
      integrations: status,
    });
  } catch (error) {
    next(error);
  }
});

/**
 * Get full configuration
 * GET /integrations/config
 */
router.get('/config', async (req, res, next) => {
  try {
    const manager = await getIntegrationManager(req.prisma);
    const config = manager.getConfig();
    
    res.json({
      success: true,
      config,
    });
  } catch (error) {
    next(error);
  }
});

// =============================================================================
// PAYMENT GATEWAY SETTINGS
// =============================================================================

/**
 * Set primary payment gateway (one-click switch)
 * POST /integrations/payment/primary
 * Body: { provider: 'razorpay' | 'eazebuzz' }
 */
router.post('/payment/primary', async (req, res, next) => {
  try {
    const { provider } = req.body;
    const manager = await getIntegrationManager(req.prisma);
    const result = await manager.setPaymentGateway(provider);
    
    res.json({
      success: true,
      message: `${provider} is now the primary payment gateway`,
      ...result,
    });
  } catch (error) {
    next(error);
  }
});

/**
 * Toggle payment gateway on/off
 * POST /integrations/payment/toggle
 * Body: { provider: 'razorpay' | 'eazebuzz', enabled: boolean }
 */
router.post('/payment/toggle', async (req, res, next) => {
  try {
    const { provider, enabled } = req.body;
    const manager = await getIntegrationManager(req.prisma);
    const result = await manager.togglePaymentGateway(provider, enabled);
    
    res.json({
      success: true,
      message: `${provider} ${enabled ? 'enabled' : 'disabled'}`,
      ...result,
    });
  } catch (error) {
    next(error);
  }
});

/**
 * Set payment gateway test mode
 * POST /integrations/payment/test-mode
 * Body: { provider: 'razorpay' | 'eazebuzz', testMode: boolean }
 */
router.post('/payment/test-mode', async (req, res, next) => {
  try {
    const { provider, testMode } = req.body;
    const manager = await getIntegrationManager(req.prisma);
    const result = await manager.setPaymentTestMode(provider, testMode);
    
    res.json({
      success: true,
      message: `${provider} ${testMode ? 'test' : 'live'} mode activated`,
      ...result,
    });
  } catch (error) {
    next(error);
  }
});

// =============================================================================
// WHATSAPP SETTINGS
// =============================================================================

/**
 * Set primary WhatsApp provider (one-click switch)
 * POST /integrations/whatsapp/primary
 * Body: { provider: 'msg91' | 'wati' | 'meta' }
 */
router.post('/whatsapp/primary', async (req, res, next) => {
  try {
    const { provider } = req.body;
    const manager = await getIntegrationManager(req.prisma);
    const result = await manager.setWhatsAppProvider(provider);
    
    res.json({
      success: true,
      message: `${provider.toUpperCase()} is now the primary WhatsApp provider`,
      ...result,
    });
  } catch (error) {
    next(error);
  }
});

/**
 * Toggle WhatsApp provider on/off
 * POST /integrations/whatsapp/toggle
 * Body: { provider: 'msg91' | 'wati' | 'meta', enabled: boolean }
 */
router.post('/whatsapp/toggle', async (req, res, next) => {
  try {
    const { provider, enabled } = req.body;
    const manager = await getIntegrationManager(req.prisma);
    const result = await manager.toggleWhatsAppProvider(provider, enabled);
    
    res.json({
      success: true,
      message: `${provider.toUpperCase()} ${enabled ? 'enabled' : 'disabled'}`,
      ...result,
    });
  } catch (error) {
    next(error);
  }
});

// =============================================================================
// CALL CENTER SETTINGS
// =============================================================================

/**
 * Set primary call center provider
 * POST /integrations/call-center/primary
 * Body: { provider: 'exotel' | 'knowlarity' | 'ozonetel' | 'myoperator' }
 */
router.post('/call-center/primary', async (req, res, next) => {
  try {
    const { provider } = req.body;
    const manager = await getIntegrationManager(req.prisma);
    const result = await manager.setCallCenterProvider(provider);
    
    res.json({
      success: true,
      message: `${provider} is now the primary call center provider`,
      ...result,
    });
  } catch (error) {
    next(error);
  }
});

/**
 * Toggle call center provider
 * POST /integrations/call-center/toggle
 * Body: { provider: string, enabled: boolean }
 */
router.post('/call-center/toggle', async (req, res, next) => {
  try {
    const { provider, enabled } = req.body;
    const manager = await getIntegrationManager(req.prisma);
    const result = await manager.toggleCallCenterProvider(provider, enabled);
    
    res.json({
      success: true,
      message: `${provider} ${enabled ? 'enabled' : 'disabled'}`,
      ...result,
    });
  } catch (error) {
    next(error);
  }
});

// =============================================================================
// TEST CONNECTIONS
// =============================================================================

/**
 * Test integration connection
 * POST /integrations/test
 * Body: { type: 'payment' | 'whatsapp' | 'callCenter', provider: string }
 */
router.post('/test', async (req, res, next) => {
  try {
    const { type, provider } = req.body;
    const manager = await getIntegrationManager(req.prisma);
    const result = await manager.testIntegration(type, provider);
    
    res.json(result);
  } catch (error) {
    next(error);
  }
});

// =============================================================================
// BULK CONFIGURATION
// =============================================================================

/**
 * Update multiple settings at once
 * PUT /integrations/config
 * Body: { payment: {...}, whatsapp: {...}, callCenter: {...} }
 */
router.put('/config', async (req, res, next) => {
  try {
    const updates = req.body;
    const manager = await getIntegrationManager(req.prisma);
    
    // Apply payment updates
    if (updates.payment) {
      if (updates.payment.primary) {
        await manager.setPaymentGateway(updates.payment.primary);
      }
      if (updates.payment.razorpay) {
        if (typeof updates.payment.razorpay.enabled !== 'undefined') {
          await manager.togglePaymentGateway('razorpay', updates.payment.razorpay.enabled);
        }
        if (typeof updates.payment.razorpay.testMode !== 'undefined') {
          await manager.setPaymentTestMode('razorpay', updates.payment.razorpay.testMode);
        }
      }
      if (updates.payment.eazebuzz) {
        if (typeof updates.payment.eazebuzz.enabled !== 'undefined') {
          await manager.togglePaymentGateway('eazebuzz', updates.payment.eazebuzz.enabled);
        }
        if (typeof updates.payment.eazebuzz.testMode !== 'undefined') {
          await manager.setPaymentTestMode('eazebuzz', updates.payment.eazebuzz.testMode);
        }
      }
    }
    
    // Apply WhatsApp updates
    if (updates.whatsapp) {
      if (updates.whatsapp.primary) {
        await manager.setWhatsAppProvider(updates.whatsapp.primary);
      }
      for (const provider of ['msg91', 'wati', 'meta']) {
        if (updates.whatsapp[provider] && typeof updates.whatsapp[provider].enabled !== 'undefined') {
          await manager.toggleWhatsAppProvider(provider, updates.whatsapp[provider].enabled);
        }
      }
    }
    
    // Apply call center updates
    if (updates.callCenter) {
      if (updates.callCenter.primary) {
        await manager.setCallCenterProvider(updates.callCenter.primary);
      }
    }
    
    // Return updated status
    const status = manager.getIntegrationStatus();
    
    res.json({
      success: true,
      message: 'Configuration updated',
      integrations: status,
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
