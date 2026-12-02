/**
 * SETTINGS ROUTES - CREDENTIALS MANAGEMENT
 * Welnaceuticals
 * 
 * Secure API credential management without developer intervention
 * Supports: Payment Gateways, WhatsApp Providers, Call Centers
 */

const express = require('express');
const crypto = require('crypto');
const { authenticate, authorize } = require('../middleware/auth.middleware');

const router = express.Router();

// Encryption key - in production, use a secure key management service
const ENCRYPTION_KEY = process.env.CREDENTIALS_ENCRYPTION_KEY || 
  crypto.scryptSync(process.env.JWT_ACCESS_SECRET || 'default-key', 'salt', 32);
const IV_LENGTH = 16;

// =============================================================================
// ENCRYPTION UTILITIES
// =============================================================================

/**
 * Encrypt sensitive data
 */
function encrypt(text) {
  if (!text) return null;
  const iv = crypto.randomBytes(IV_LENGTH);
  const cipher = crypto.createCipheriv('aes-256-cbc', ENCRYPTION_KEY, iv);
  let encrypted = cipher.update(text, 'utf8', 'hex');
  encrypted += cipher.final('hex');
  return iv.toString('hex') + ':' + encrypted;
}

/**
 * Decrypt sensitive data
 */
function decrypt(text) {
  if (!text) return null;
  try {
    const [ivHex, encryptedHex] = text.split(':');
    const iv = Buffer.from(ivHex, 'hex');
    const decipher = crypto.createDecipheriv('aes-256-cbc', ENCRYPTION_KEY, iv);
    let decrypted = decipher.update(encryptedHex, 'hex', 'utf8');
    decrypted += decipher.final('utf8');
    return decrypted;
  } catch (error) {
    console.error('Decryption error:', error);
    return null;
  }
}

/**
 * Mask sensitive value for display
 */
function maskValue(value) {
  if (!value || value.length < 8) return '••••••••';
  return value.substring(0, 4) + '••••••••' + value.substring(value.length - 4);
}

// Sensitive field keys that should be encrypted
const SENSITIVE_FIELDS = [
  'RAZORPAY_KEY_SECRET', 'RAZORPAY_WEBHOOK_SECRET',
  'EAZEBUZZ_SALT',
  'MSG91_AUTH_KEY',
  'WATI_API_TOKEN', 'WATI_WEBHOOK_SECRET',
  'WHATSAPP_CLOUD_TOKEN',
  'EXOTEL_API_TOKEN', 'KNOWLARITY_API_KEY', 'OZONETEL_API_KEY',
];

// =============================================================================
// ROUTES
// =============================================================================

/**
 * Get all saved credentials (masked)
 * GET /settings/credentials
 */
router.get('/credentials',
  authenticate,
  authorize(['ADMIN', 'SUPER_ADMIN']),
  async (req, res, next) => {
    try {
      const settings = await req.prisma.setting.findMany({
        where: {
          key: { startsWith: 'credentials_' },
        },
      });

      const credentials = {};
      
      for (const setting of settings) {
        const provider = setting.key.replace('credentials_', '');
        const data = JSON.parse(setting.value);
        
        // Mask sensitive values
        const masked = {};
        for (const [key, value] of Object.entries(data)) {
          if (SENSITIVE_FIELDS.includes(key)) {
            // Decrypt and mask
            const decrypted = decrypt(value);
            masked[key] = decrypted ? maskValue(decrypted) : '';
          } else {
            masked[key] = value;
          }
        }
        
        credentials[provider] = masked;
      }

      res.json({
        success: true,
        credentials,
      });
    } catch (error) {
      next(error);
    }
  }
);

/**
 * Save credentials for a provider
 * POST /settings/credentials
 */
router.post('/credentials',
  authenticate,
  authorize(['ADMIN', 'SUPER_ADMIN']),
  async (req, res, next) => {
    try {
      const { provider, type, credentials } = req.body;

      if (!provider || !credentials) {
        return res.status(400).json({
          success: false,
          message: 'Provider and credentials are required',
        });
      }

      // Encrypt sensitive fields
      const encryptedCredentials = {};
      for (const [key, value] of Object.entries(credentials)) {
        if (SENSITIVE_FIELDS.includes(key) && value) {
          encryptedCredentials[key] = encrypt(value);
        } else {
          encryptedCredentials[key] = value;
        }
      }

      // Save to database
      await req.prisma.setting.upsert({
        where: { key: `credentials_${provider}` },
        update: {
          value: JSON.stringify(encryptedCredentials),
          group: type,
          updatedAt: new Date(),
        },
        create: {
          key: `credentials_${provider}`,
          value: JSON.stringify(encryptedCredentials),
          group: type,
        },
      });

      // Log the action
      await req.prisma.auditLog.create({
        data: {
          userId: req.userId,
          action: 'UPDATE_CREDENTIALS',
          entity: 'Setting',
          entityId: provider,
          newData: {
            provider,
            type,
            fields: Object.keys(credentials),
          },
        },
      });

      // Update environment variables in memory (for immediate use)
      for (const [key, value] of Object.entries(credentials)) {
        if (value) {
          process.env[key] = value;
        }
      }

      res.json({
        success: true,
        message: 'Credentials saved successfully',
      });
    } catch (error) {
      next(error);
    }
  }
);

/**
 * Test credentials connection
 * POST /settings/credentials/test
 */
router.post('/credentials/test',
  authenticate,
  authorize(['ADMIN', 'SUPER_ADMIN']),
  async (req, res, next) => {
    try {
      const { provider, type, credentials } = req.body;

      let testResult = { success: false, message: 'Unknown provider' };

      // Payment Gateway Tests
      if (type === 'payment') {
        if (provider === 'razorpay') {
          testResult = await testRazorpay(credentials);
        } else if (provider === 'eazebuzz') {
          testResult = await testEazebuzz(credentials);
        }
      }
      
      // WhatsApp Provider Tests
      else if (type === 'whatsapp') {
        if (provider === 'msg91') {
          testResult = await testMSG91(credentials);
        } else if (provider === 'wati') {
          testResult = await testWATI(credentials);
        } else if (provider === 'meta') {
          testResult = await testMetaWhatsApp(credentials);
        }
      }

      res.json(testResult);
    } catch (error) {
      res.json({
        success: false,
        message: error.message,
        error: error.toString(),
      });
    }
  }
);

/**
 * Get decrypted credentials (internal use only)
 * POST /settings/credentials/decrypt
 */
router.post('/credentials/decrypt',
  authenticate,
  authorize(['SUPER_ADMIN']),
  async (req, res, next) => {
    try {
      const { provider } = req.body;

      const setting = await req.prisma.setting.findUnique({
        where: { key: `credentials_${provider}` },
      });

      if (!setting) {
        return res.status(404).json({
          success: false,
          message: 'Credentials not found',
        });
      }

      const data = JSON.parse(setting.value);
      const decrypted = {};

      for (const [key, value] of Object.entries(data)) {
        if (SENSITIVE_FIELDS.includes(key)) {
          decrypted[key] = decrypt(value);
        } else {
          decrypted[key] = value;
        }
      }

      // Log access
      await req.prisma.auditLog.create({
        data: {
          userId: req.userId,
          action: 'ACCESS_CREDENTIALS',
          entity: 'Setting',
          entityId: provider,
          newData: { provider },
        },
      });

      res.json({
        success: true,
        credentials: decrypted,
      });
    } catch (error) {
      next(error);
    }
  }
);

/**
 * Delete credentials for a provider
 * DELETE /settings/credentials/:provider
 */
router.delete('/credentials/:provider',
  authenticate,
  authorize(['SUPER_ADMIN']),
  async (req, res, next) => {
    try {
      const { provider } = req.params;

      await req.prisma.setting.delete({
        where: { key: `credentials_${provider}` },
      });

      // Log the action
      await req.prisma.auditLog.create({
        data: {
          userId: req.userId,
          action: 'DELETE_CREDENTIALS',
          entity: 'Setting',
          entityId: provider,
        },
      });

      res.json({
        success: true,
        message: 'Credentials deleted successfully',
      });
    } catch (error) {
      next(error);
    }
  }
);

// =============================================================================
// TEST FUNCTIONS
// =============================================================================

async function testRazorpay(credentials) {
  try {
    const Razorpay = require('razorpay');
    const instance = new Razorpay({
      key_id: credentials.RAZORPAY_KEY_ID,
      key_secret: credentials.RAZORPAY_KEY_SECRET,
    });

    // Try to fetch orders (limit 1) to verify credentials
    const orders = await instance.orders.all({ count: 1 });

    return {
      success: true,
      message: 'Razorpay connection successful',
      details: {
        environment: credentials.RAZORPAY_KEY_ID?.startsWith('rzp_test') ? 'Test' : 'Live',
        ordersAccessible: true,
      },
    };
  } catch (error) {
    return {
      success: false,
      message: 'Razorpay connection failed',
      error: error.message,
    };
  }
}

async function testEazebuzz(credentials) {
  try {
    // Eazebuzz doesn't have a simple ping endpoint
    // Verify by checking if required fields are present
    if (!credentials.EAZEBUZZ_KEY || !credentials.EAZEBUZZ_SALT) {
      throw new Error('Missing required credentials');
    }

    return {
      success: true,
      message: 'Eazebuzz credentials validated',
      details: {
        environment: credentials.EAZEBUZZ_ENV === 'prod' ? 'Production' : 'Test',
        note: 'Full verification occurs during first transaction',
      },
    };
  } catch (error) {
    return {
      success: false,
      message: 'Eazebuzz validation failed',
      error: error.message,
    };
  }
}

async function testMSG91(credentials) {
  try {
    const axios = require('axios');
    
    // MSG91 balance check to verify auth key
    const response = await axios.get(
      `https://control.msg91.com/api/balance.php?authkey=${credentials.MSG91_AUTH_KEY}&type=1`,
    );

    if (response.data && !response.data.includes('error')) {
      return {
        success: true,
        message: 'MSG91 connection successful',
        details: {
          balance: response.data,
          whatsappNumber: credentials.MSG91_WHATSAPP_NUMBER,
        },
      };
    }

    throw new Error(response.data || 'Invalid response');
  } catch (error) {
    return {
      success: false,
      message: 'MSG91 connection failed',
      error: error.message,
    };
  }
}

async function testWATI(credentials) {
  try {
    const axios = require('axios');
    
    // WATI health check
    const response = await axios.get(
      `${credentials.WATI_API_URL}/api/v1/getContacts?pageSize=1`,
      {
        headers: {
          'Authorization': `Bearer ${credentials.WATI_API_TOKEN}`,
        },
      }
    );

    return {
      success: true,
      message: 'WATI connection successful',
      details: {
        apiUrl: credentials.WATI_API_URL,
        contactsAccessible: true,
      },
    };
  } catch (error) {
    return {
      success: false,
      message: 'WATI connection failed',
      error: error.response?.data?.message || error.message,
    };
  }
}

async function testMetaWhatsApp(credentials) {
  try {
    const axios = require('axios');
    
    // Verify phone number ID
    const response = await axios.get(
      `https://graph.facebook.com/v18.0/${credentials.WHATSAPP_PHONE_NUMBER_ID}`,
      {
        headers: {
          'Authorization': `Bearer ${credentials.WHATSAPP_CLOUD_TOKEN}`,
        },
      }
    );

    return {
      success: true,
      message: 'Meta WhatsApp connection successful',
      details: {
        phoneNumberId: credentials.WHATSAPP_PHONE_NUMBER_ID,
        displayPhoneNumber: response.data.display_phone_number,
        verifiedName: response.data.verified_name,
      },
    };
  } catch (error) {
    return {
      success: false,
      message: 'Meta WhatsApp connection failed',
      error: error.response?.data?.error?.message || error.message,
    };
  }
}

// =============================================================================
// UTILITY ROUTES
// =============================================================================

/**
 * Load credentials into environment on server start
 */
async function loadCredentialsToEnv(prisma) {
  try {
    const settings = await prisma.setting.findMany({
      where: {
        key: { startsWith: 'credentials_' },
      },
    });

    for (const setting of settings) {
      const data = JSON.parse(setting.value);
      for (const [key, value] of Object.entries(data)) {
        if (SENSITIVE_FIELDS.includes(key)) {
          const decrypted = decrypt(value);
          if (decrypted) {
            process.env[key] = decrypted;
          }
        } else if (value) {
          process.env[key] = value;
        }
      }
    }

    console.log('✅ Credentials loaded to environment');
  } catch (error) {
    console.error('Failed to load credentials:', error);
  }
}

module.exports = router;
module.exports.loadCredentialsToEnv = loadCredentialsToEnv;
