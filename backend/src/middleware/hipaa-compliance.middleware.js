/**
 * HIPAA & GDPR COMPLIANCE MIDDLEWARE
 * Welnaceuticals
 * Partner: Maruti Techlabs
 * 
 * Features:
 * - AES-256-GCM Encryption for PHI
 * - Audit Logging
 * - Data Access Controls
 * - Consent Management
 * - Data Subject Rights
 */

const crypto = require('crypto');

// =============================================================================
// ENCRYPTION SERVICE (AES-256-GCM)
// =============================================================================

const ENCRYPTION_ALGORITHM = 'aes-256-gcm';
const IV_LENGTH = 16;
const AUTH_TAG_LENGTH = 16;
const SALT_LENGTH = 32;

/**
 * Derive encryption key from master key using PBKDF2
 */
function deriveKey(masterKey, salt) {
  return crypto.pbkdf2Sync(masterKey, salt, 100000, 32, 'sha512');
}

/**
 * Encrypt sensitive data (PHI)
 * @param {string} plaintext - Data to encrypt
 * @param {string} masterKey - Master encryption key from env
 * @returns {string} - Encrypted data with salt:iv:authTag:ciphertext format
 */
function encryptPHI(plaintext, masterKey = process.env.PHI_ENCRYPTION_KEY) {
  if (!masterKey) throw new Error('PHI_ENCRYPTION_KEY not configured');
  
  const salt = crypto.randomBytes(SALT_LENGTH);
  const key = deriveKey(masterKey, salt);
  const iv = crypto.randomBytes(IV_LENGTH);
  
  const cipher = crypto.createCipheriv(ENCRYPTION_ALGORITHM, key, iv);
  
  let encrypted = cipher.update(plaintext, 'utf8', 'base64');
  encrypted += cipher.final('base64');
  
  const authTag = cipher.getAuthTag();
  
  // Format: salt:iv:authTag:ciphertext (all base64)
  return [
    salt.toString('base64'),
    iv.toString('base64'),
    authTag.toString('base64'),
    encrypted
  ].join(':');
}

/**
 * Decrypt sensitive data (PHI)
 * @param {string} encryptedData - Encrypted data string
 * @param {string} masterKey - Master encryption key
 * @returns {string} - Decrypted plaintext
 */
function decryptPHI(encryptedData, masterKey = process.env.PHI_ENCRYPTION_KEY) {
  if (!masterKey) throw new Error('PHI_ENCRYPTION_KEY not configured');
  
  const [saltB64, ivB64, authTagB64, ciphertext] = encryptedData.split(':');
  
  const salt = Buffer.from(saltB64, 'base64');
  const iv = Buffer.from(ivB64, 'base64');
  const authTag = Buffer.from(authTagB64, 'base64');
  const key = deriveKey(masterKey, salt);
  
  const decipher = crypto.createDecipheriv(ENCRYPTION_ALGORITHM, key, iv);
  decipher.setAuthTag(authTag);
  
  let decrypted = decipher.update(ciphertext, 'base64', 'utf8');
  decrypted += decipher.final('utf8');
  
  return decrypted;
}

/**
 * Hash sensitive data for searching (one-way)
 */
function hashPHI(data, salt = process.env.PHI_HASH_SALT) {
  return crypto.createHmac('sha256', salt).update(data).digest('hex');
}

/**
 * Generate file checksum for integrity verification
 */
function generateChecksum(buffer) {
  return crypto.createHash('sha256').update(buffer).digest('hex');
}

/**
 * Encrypt file buffer
 */
function encryptFile(buffer, masterKey = process.env.PHI_ENCRYPTION_KEY) {
  const salt = crypto.randomBytes(SALT_LENGTH);
  const key = deriveKey(masterKey, salt);
  const iv = crypto.randomBytes(IV_LENGTH);
  
  const cipher = crypto.createCipheriv(ENCRYPTION_ALGORITHM, key, iv);
  
  const encrypted = Buffer.concat([cipher.update(buffer), cipher.final()]);
  const authTag = cipher.getAuthTag();
  
  // Prepend metadata: salt (32) + iv (16) + authTag (16) + encrypted data
  return Buffer.concat([salt, iv, authTag, encrypted]);
}

/**
 * Decrypt file buffer
 */
function decryptFile(encryptedBuffer, masterKey = process.env.PHI_ENCRYPTION_KEY) {
  const salt = encryptedBuffer.slice(0, SALT_LENGTH);
  const iv = encryptedBuffer.slice(SALT_LENGTH, SALT_LENGTH + IV_LENGTH);
  const authTag = encryptedBuffer.slice(SALT_LENGTH + IV_LENGTH, SALT_LENGTH + IV_LENGTH + AUTH_TAG_LENGTH);
  const ciphertext = encryptedBuffer.slice(SALT_LENGTH + IV_LENGTH + AUTH_TAG_LENGTH);
  
  const key = deriveKey(masterKey, salt);
  
  const decipher = crypto.createDecipheriv(ENCRYPTION_ALGORITHM, key, iv);
  decipher.setAuthTag(authTag);
  
  return Buffer.concat([decipher.update(ciphertext), decipher.final()]);
}

// =============================================================================
// AUDIT LOGGING
// =============================================================================

/**
 * Log medical data access for HIPAA compliance
 */
async function logMedicalAccess(prisma, {
  reportId,
  userId,
  userRole,
  action,
  accessedFields = [],
  ipAddress,
  userAgent,
  success = true,
  failureReason = null,
}) {
  try {
    await prisma.medicalAccessLog.create({
      data: {
        reportId,
        userId,
        userRole,
        action,
        accessedFields,
        ipAddress: hashPHI(ipAddress), // Hash IP for privacy
        userAgent: userAgent?.substring(0, 500),
        success,
        failureReason,
      },
    });
  } catch (error) {
    console.error('Failed to log medical access:', error);
    // Don't throw - logging failure shouldn't break the operation
  }
}

/**
 * Audit logging middleware
 */
const auditMedicalAccess = (action, getReportId) => async (req, res, next) => {
  const originalJson = res.json.bind(res);
  
  res.json = function(data) {
    // Log after response
    setImmediate(async () => {
      try {
        const reportId = typeof getReportId === 'function' ? getReportId(req) : req.params.id;
        if (reportId) {
          await logMedicalAccess(req.prisma, {
            reportId,
            userId: req.userId,
            userRole: req.userRole,
            action,
            ipAddress: req.ip,
            userAgent: req.get('User-Agent'),
            success: data.success !== false,
            failureReason: data.error,
          });
        }
      } catch (e) {
        console.error('Audit log error:', e);
      }
    });
    
    return originalJson(data);
  };
  
  next();
};

// =============================================================================
// CONSENT MANAGEMENT
// =============================================================================

/**
 * Check if user has given required consent
 */
async function checkConsent(prisma, userId, consentType) {
  const consent = await prisma.dataProcessingConsent.findUnique({
    where: { userId_consentType: { userId, consentType } },
  });
  
  if (!consent || !consent.given) return false;
  if (consent.withdrawnAt) return false;
  if (consent.expiresAt && consent.expiresAt < new Date()) return false;
  
  return true;
}

/**
 * Consent verification middleware
 */
const requireConsent = (consentType) => async (req, res, next) => {
  try {
    const hasConsent = await checkConsent(req.prisma, req.userId, consentType);
    
    if (!hasConsent) {
      return res.status(403).json({
        success: false,
        error: 'Consent required',
        code: 'CONSENT_REQUIRED',
        consentType,
        consentUrl: `/api/v1/consent/${consentType.toLowerCase()}`,
        requestId: req.requestId,
      });
    }
    
    next();
  } catch (error) {
    next(error);
  }
};

/**
 * Record consent
 */
async function recordConsent(prisma, {
  userId,
  consentType,
  given,
  purposeOfProcessing,
  dataCategories,
  thirdPartySharing = false,
  ipAddress,
  userAgent,
  expiresAt = null,
}) {
  return prisma.dataProcessingConsent.upsert({
    where: { userId_consentType: { userId, consentType } },
    update: {
      given,
      givenAt: given ? new Date() : null,
      withdrawnAt: !given ? new Date() : null,
      ipAddress,
      userAgent,
      expiresAt,
    },
    create: {
      userId,
      consentType,
      given,
      givenAt: given ? new Date() : null,
      purposeOfProcessing,
      dataCategories,
      thirdPartySharing,
      ipAddress,
      userAgent,
      expiresAt,
    },
  });
}

// =============================================================================
// DATA SUBJECT RIGHTS (GDPR)
// =============================================================================

/**
 * Export user's medical data (Right to Portability)
 */
async function exportUserMedicalData(prisma, userId) {
  const [reports, analyses, consents, accessLogs] = await Promise.all([
    prisma.medicalReport.findMany({
      where: { userId, deletedAt: null },
      select: {
        id: true,
        reportType: true,
        title: true,
        reportDate: true,
        facilityName: true,
        doctorName: true,
        createdAt: true,
      },
    }),
    prisma.medicalAnalysis.findMany({
      where: { report: { userId } },
      select: {
        analysisType: true,
        overallStatus: true,
        keyFindings: true,
        recommendations: true,
        createdAt: true,
      },
    }),
    prisma.dataProcessingConsent.findMany({
      where: { userId },
      select: {
        consentType: true,
        given: true,
        givenAt: true,
        withdrawnAt: true,
      },
    }),
    prisma.medicalAccessLog.count({
      where: { report: { userId } },
    }),
  ]);
  
  return {
    exportDate: new Date().toISOString(),
    format: 'JSON',
    dataSubject: { userId },
    medicalReports: reports,
    analyses: analyses,
    consents: consents,
    accessLogCount: accessLogs,
    retentionPolicy: 'Medical records retained for 7 years as per regulations',
  };
}

/**
 * Anonymize user data (Right to Erasure - partial)
 */
async function anonymizeUserData(prisma, userId) {
  const anonymizedId = `ANON_${crypto.randomBytes(16).toString('hex')}`;
  
  // Soft delete and anonymize
  await prisma.$transaction([
    prisma.medicalReport.updateMany({
      where: { userId },
      data: {
        deletedAt: new Date(),
        // Keep for legal retention but anonymize
      },
    }),
    prisma.user.update({
      where: { id: userId },
      data: {
        email: `${anonymizedId}@anonymized.local`,
        phone: null,
        firstName: 'Anonymized',
        lastName: 'User',
        isActive: false,
      },
    }),
  ]);
  
  return { anonymizedId, timestamp: new Date() };
}

// =============================================================================
// DATA MINIMIZATION
// =============================================================================

/**
 * Remove PHI from response based on user role
 */
function sanitizeForRole(data, role) {
  const sensitiveFields = ['encryptedResults', 'encryptedFileName', 'checksum'];
  
  if (role === 'CUSTOMER') {
    // Customers see their own data but not system internals
    sensitiveFields.forEach(field => delete data[field]);
  }
  
  return data;
}

/**
 * Scheduled task: Delete expired data
 */
async function cleanupExpiredData(prisma) {
  const now = new Date();
  
  // Find reports past retention period
  const expiredReports = await prisma.medicalReport.findMany({
    where: {
      scheduledDeletion: { lte: now },
      deletedAt: null,
    },
  });
  
  for (const report of expiredReports) {
    await prisma.$transaction([
      // Delete file from storage
      // await deleteEncryptedFile(report.encryptedFileName),
      
      // Soft delete record
      prisma.medicalReport.update({
        where: { id: report.id },
        data: { deletedAt: now, status: 'DELETED' },
      }),
    ]);
  }
  
  return { deletedCount: expiredReports.length };
}

// =============================================================================
// HIPAA SECURITY HEADERS
// =============================================================================

const hipaaSecurityHeaders = (req, res, next) => {
  // Prevent caching of PHI
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, private');
  res.setHeader('Pragma', 'no-cache');
  res.setHeader('Expires', '0');
  
  // Prevent embedding
  res.setHeader('X-Frame-Options', 'DENY');
  
  // Strict transport security
  res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
  
  next();
};

// =============================================================================
// EXPORTS
// =============================================================================

module.exports = {
  // Encryption
  encryptPHI,
  decryptPHI,
  hashPHI,
  generateChecksum,
  encryptFile,
  decryptFile,
  
  // Audit
  logMedicalAccess,
  auditMedicalAccess,
  
  // Consent
  checkConsent,
  requireConsent,
  recordConsent,
  
  // Data Subject Rights
  exportUserMedicalData,
  anonymizeUserData,
  cleanupExpiredData,
  
  // Utilities
  sanitizeForRole,
  hipaaSecurityHeaders,
};
