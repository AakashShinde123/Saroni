/**
 * MEDICAL REPORTS API ROUTES
 * Welnaceuticals
 * Partner: Maruti Techlabs
 * 
 * HIPAA & GDPR Compliant Medical Data Management
 * 
 * Features:
 * - Secure file upload with encryption
 * - AI-powered report analysis
 * - Audit logging
 * - Consent management
 * - Data subject rights
 */

const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs').promises;
const { authenticate } = require('../middleware/auth.middleware');
const { AppError } = require('../middleware/errorHandler');
const {
  encryptPHI,
  decryptPHI,
  encryptFile,
  decryptFile,
  generateChecksum,
  logMedicalAccess,
  auditMedicalAccess,
  requireConsent,
  recordConsent,
  exportUserMedicalData,
  hipaaSecurityHeaders,
} = require('../middleware/hipaa-compliance.middleware');
const medicalAnalysis = require('../services/medical-analysis.service');

const router = express.Router();

// Apply HIPAA security headers to all medical routes
router.use(hipaaSecurityHeaders);

// Configure multer for encrypted file storage
const storage = multer.memoryStorage();
const upload = multer({
  storage,
  limits: { fileSize: 25 * 1024 * 1024 }, // 25MB
  fileFilter: (req, file, cb) => {
    const allowedTypes = [
      'application/pdf',
      'image/jpeg',
      'image/png',
      'image/webp',
      'application/dicom',
    ];
    if (allowedTypes.includes(file.mimetype) || file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new AppError('Invalid file type. Allowed: PDF, JPEG, PNG, DICOM', 400), false);
    }
  },
});

// Encrypted file storage directory
const ENCRYPTED_UPLOADS_DIR = process.env.ENCRYPTED_UPLOADS_DIR || 'uploads/encrypted';

// =============================================================================
// CONSENT MANAGEMENT
// =============================================================================

/**
 * Get consent status
 * GET /medical/consent
 */
router.get('/consent', authenticate, async (req, res, next) => {
  try {
    const consents = await req.prisma.dataProcessingConsent.findMany({
      where: { userId: req.userId },
      select: {
        consentType: true,
        given: true,
        givenAt: true,
        withdrawnAt: true,
        purposeOfProcessing: true,
        expiresAt: true,
      },
    });

    res.json({
      success: true,
      consents,
      required: ['MEDICAL_DATA_PROCESSING', 'AI_ANALYSIS'],
      requestId: req.requestId,
    });
  } catch (error) {
    next(error);
  }
});

/**
 * Give consent
 * POST /medical/consent
 */
router.post('/consent', authenticate, async (req, res, next) => {
  try {
    const { consentType, given } = req.body;

    const validTypes = ['MEDICAL_DATA_PROCESSING', 'AI_ANALYSIS', 'DATA_SHARING', 'RESEARCH'];
    if (!validTypes.includes(consentType)) {
      throw new AppError('Invalid consent type', 400);
    }

    const consent = await recordConsent(req.prisma, {
      userId: req.userId,
      consentType,
      given,
      purposeOfProcessing: getPurposeText(consentType),
      dataCategories: getDataCategories(consentType),
      ipAddress: req.ip,
      userAgent: req.get('User-Agent'),
    });

    res.json({
      success: true,
      consent: {
        consentType: consent.consentType,
        given: consent.given,
        timestamp: consent.givenAt || consent.withdrawnAt,
      },
      requestId: req.requestId,
    });
  } catch (error) {
    next(error);
  }
});

// =============================================================================
// REPORT UPLOAD
// =============================================================================

/**
 * Upload medical report
 * POST /medical/reports
 */
router.post('/reports',
  authenticate,
  requireConsent('MEDICAL_DATA_PROCESSING'),
  upload.single('file'),
  async (req, res, next) => {
    try {
      if (!req.file) {
        throw new AppError('Please upload a file', 400);
      }

      const { reportType, title, reportDate, facilityName, doctorName } = req.body;

      // Generate checksum before encryption
      const checksum = generateChecksum(req.file.buffer);

      // Encrypt file
      const encryptedBuffer = encryptFile(req.file.buffer);
      const encryptedFileName = `${req.userId}_${Date.now()}_${Math.random().toString(36).substring(7)}.enc`;

      // Ensure directory exists
      await fs.mkdir(ENCRYPTED_UPLOADS_DIR, { recursive: true });

      // Save encrypted file
      const filePath = path.join(ENCRYPTED_UPLOADS_DIR, encryptedFileName);
      await fs.writeFile(filePath, encryptedBuffer);

      // Calculate retention period (7 years)
      const retentionDays = 2555;
      const scheduledDeletion = new Date();
      scheduledDeletion.setDate(scheduledDeletion.getDate() + retentionDays);

      // Create database record
      const report = await req.prisma.medicalReport.create({
        data: {
          userId: req.userId,
          reportType: reportType || 'OTHER',
          title: title || req.file.originalname,
          originalFileName: req.file.originalname,
          encryptedFileName,
          fileSize: req.file.size,
          mimeType: req.file.mimetype,
          checksum,
          reportDate: reportDate ? new Date(reportDate) : null,
          facilityName,
          doctorName,
          consentGiven: true,
          consentTimestamp: new Date(),
          consentIpAddress: req.ip,
          retentionPeriod: retentionDays,
          scheduledDeletion,
          status: 'PENDING',
        },
      });

      // Log access
      await logMedicalAccess(req.prisma, {
        reportId: report.id,
        userId: req.userId,
        userRole: req.userRole,
        action: 'VIEW',
        accessedFields: ['upload'],
        ipAddress: req.ip,
        userAgent: req.get('User-Agent'),
        success: true,
      });

      res.status(201).json({
        success: true,
        report: {
          id: report.id,
          title: report.title,
          reportType: report.reportType,
          status: report.status,
          createdAt: report.createdAt,
        },
        message: 'Report uploaded securely. Ready for AI analysis.',
        requestId: req.requestId,
      });
    } catch (error) {
      next(error);
    }
  }
);

/**
 * Get user's reports
 * GET /medical/reports
 */
router.get('/reports',
  authenticate,
  auditMedicalAccess('VIEW', () => 'list'),
  async (req, res, next) => {
    try {
      const { page = 1, limit = 10, type, status } = req.query;

      const where = {
        userId: req.userId,
        deletedAt: null,
      };
      if (type) where.reportType = type;
      if (status) where.status = status;

      const [reports, total] = await Promise.all([
        req.prisma.medicalReport.findMany({
          where,
          select: {
            id: true,
            reportType: true,
            title: true,
            reportDate: true,
            facilityName: true,
            status: true,
            createdAt: true,
            aiAnalysis: {
              select: {
                overallStatus: true,
                riskLevel: true,
                requiresAttention: true,
              },
            },
          },
          orderBy: { createdAt: 'desc' },
          skip: (parseInt(page) - 1) * parseInt(limit),
          take: parseInt(limit),
        }),
        req.prisma.medicalReport.count({ where }),
      ]);

      res.json({
        success: true,
        reports,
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
 * Get single report
 * GET /medical/reports/:id
 */
router.get('/reports/:id',
  authenticate,
  auditMedicalAccess('VIEW'),
  async (req, res, next) => {
    try {
      const report = await req.prisma.medicalReport.findFirst({
        where: {
          id: req.params.id,
          userId: req.userId,
          deletedAt: null,
        },
        include: {
          aiAnalysis: true,
        },
      });

      if (!report) {
        throw new AppError('Report not found', 404);
      }

      // Decrypt analysis results if present
      let analysisResults = null;
      if (report.aiAnalysis?.encryptedResults) {
        try {
          analysisResults = JSON.parse(decryptPHI(report.aiAnalysis.encryptedResults));
        } catch (e) {
          analysisResults = { decryption_error: true };
        }
      }

      res.json({
        success: true,
        report: {
          id: report.id,
          reportType: report.reportType,
          title: report.title,
          reportDate: report.reportDate,
          facilityName: report.facilityName,
          doctorName: report.doctorName,
          status: report.status,
          createdAt: report.createdAt,
          analysis: report.aiAnalysis ? {
            overallStatus: report.aiAnalysis.overallStatus,
            riskLevel: report.aiAnalysis.riskLevel,
            keyFindings: report.aiAnalysis.keyFindings,
            recommendations: report.aiAnalysis.recommendations,
            requiresAttention: report.aiAnalysis.requiresAttention,
            results: analysisResults,
          } : null,
        },
        requestId: req.requestId,
      });
    } catch (error) {
      next(error);
    }
  }
);

/**
 * Download report file
 * GET /medical/reports/:id/download
 */
router.get('/reports/:id/download',
  authenticate,
  auditMedicalAccess('DOWNLOAD'),
  async (req, res, next) => {
    try {
      const report = await req.prisma.medicalReport.findFirst({
        where: {
          id: req.params.id,
          userId: req.userId,
          deletedAt: null,
        },
      });

      if (!report) {
        throw new AppError('Report not found', 404);
      }

      const filePath = path.join(ENCRYPTED_UPLOADS_DIR, report.encryptedFileName);
      const encryptedBuffer = await fs.readFile(filePath);
      const decryptedBuffer = decryptFile(encryptedBuffer);

      // Verify integrity
      const currentChecksum = generateChecksum(decryptedBuffer);
      if (currentChecksum !== report.checksum) {
        throw new AppError('File integrity check failed', 500);
      }

      res.setHeader('Content-Type', report.mimeType);
      res.setHeader('Content-Disposition', `attachment; filename="${report.originalFileName}"`);
      res.setHeader('Content-Length', decryptedBuffer.length);
      res.send(decryptedBuffer);
    } catch (error) {
      next(error);
    }
  }
);

// =============================================================================
// AI ANALYSIS
// =============================================================================

/**
 * Analyze report with AI
 * POST /medical/reports/:id/analyze
 */
router.post('/reports/:id/analyze',
  authenticate,
  requireConsent('AI_ANALYSIS'),
  auditMedicalAccess('ANALYZE'),
  async (req, res, next) => {
    try {
      const report = await req.prisma.medicalReport.findFirst({
        where: {
          id: req.params.id,
          userId: req.userId,
          deletedAt: null,
        },
      });

      if (!report) {
        throw new AppError('Report not found', 404);
      }

      if (report.status === 'ANALYZED') {
        throw new AppError('Report already analyzed', 400);
      }

      // Update status to processing
      await req.prisma.medicalReport.update({
        where: { id: report.id },
        data: { status: 'PROCESSING' },
      });

      // Read and decrypt file
      const filePath = path.join(ENCRYPTED_UPLOADS_DIR, report.encryptedFileName);
      const encryptedBuffer = await fs.readFile(filePath);
      const decryptedBuffer = decryptFile(encryptedBuffer);

      let analysisResult;
      const startTime = Date.now();

      // Determine analysis type based on report type
      if (report.mimeType.startsWith('image/') || report.mimeType === 'application/pdf') {
        // Extract text first
        const imageBase64 = decryptedBuffer.toString('base64');
        const extraction = await medicalAnalysis.extractTextFromDocument(imageBase64, report.reportType);
        
        // Then analyze based on type
        switch (report.reportType) {
          case 'BLOOD_TEST':
          case 'LIPID_PROFILE':
          case 'LIVER_FUNCTION':
          case 'KIDNEY_FUNCTION':
          case 'THYROID_PANEL':
          case 'DIABETES_PANEL':
          case 'VITAMIN_PANEL':
          case 'HORMONE_PANEL':
            analysisResult = await medicalAnalysis.analyzeBloodTest(extraction.extractedText, {
              reportType: report.reportType,
            });
            break;
          
          case 'IMAGING_XRAY':
          case 'IMAGING_MRI':
          case 'IMAGING_CT':
          case 'IMAGING_ULTRASOUND':
            analysisResult = await medicalAnalysis.analyzeImagingReport(
              extraction.extractedText,
              imageBase64,
              report.reportType
            );
            break;
          
          case 'PRESCRIPTION':
            analysisResult = await medicalAnalysis.analyzePrescription(
              extraction.extractedText,
              imageBase64
            );
            break;
          
          default:
            analysisResult = await medicalAnalysis.analyzeBloodTest(extraction.extractedText);
        }
      }

      const processingTime = Date.now() - startTime;

      // Encrypt and store analysis
      const encryptedResults = encryptPHI(JSON.stringify(analysisResult.analysis));

      // Determine status and risk
      const analysis = analysisResult.analysis;
      const overallStatus = analysis.overall_health_status || analysis.overall_status || 'REQUIRES_REVIEW';
      const riskLevel = analysis.risk_level || 'LOW';
      const requiresAttention = analysis.requires_immediate_attention || riskLevel === 'HIGH' || riskLevel === 'CRITICAL';

      // Save analysis
      await req.prisma.medicalAnalysis.create({
        data: {
          reportId: report.id,
          analysisType: analysisResult.analysisType,
          encryptedResults,
          overallStatus,
          riskLevel,
          requiresAttention,
          keyFindings: analysis.key_findings || [],
          recommendations: analysis.recommendations?.lifestyle || analysis.recommendations || [],
          suggestedProducts: analysis.recommended_product_skus || analysis.ayurvedic_suggestions?.products || [],
          abnormalValues: analysis.abnormal_count || 0,
          criticalValues: analysis.critical_count || 0,
          modelVersion: 'claude-sonnet-4-20250514',
          confidenceScore: analysis.confidence_score,
          processingTime,
        },
      });

      // Update report status
      await req.prisma.medicalReport.update({
        where: { id: report.id },
        data: { status: 'ANALYZED' },
      });

      // Fetch recommended products
      const productSkus = analysis.recommended_product_skus || [];
      let products = [];
      if (productSkus.length > 0) {
        products = await req.prisma.product.findMany({
          where: { sku: { in: productSkus }, isActive: true },
          select: {
            id: true,
            name: true,
            slug: true,
            price: true,
            mrp: true,
            shortDescription: true,
          },
        });
      }

      res.json({
        success: true,
        analysis: {
          overallStatus,
          riskLevel,
          requiresAttention,
          keyFindings: analysis.key_findings,
          recommendations: analysis.recommendations,
          ayurvedicSuggestions: analysis.ayurvedic_suggestions,
        },
        recommendedProducts: products,
        disclaimer: analysisResult.disclaimer,
        processingTime: `${processingTime}ms`,
        requestId: req.requestId,
      });
    } catch (error) {
      // Update status to failed
      if (req.params.id) {
        await req.prisma.medicalReport.update({
          where: { id: req.params.id },
          data: { status: 'FAILED' },
        }).catch(() => {});
      }
      next(error);
    }
  }
);

/**
 * Comprehensive health analysis
 * POST /medical/comprehensive-analysis
 */
router.post('/comprehensive-analysis',
  authenticate,
  requireConsent('AI_ANALYSIS'),
  async (req, res, next) => {
    try {
      // Get all user's analyzed reports
      const reports = await req.prisma.medicalReport.findMany({
        where: {
          userId: req.userId,
          status: 'ANALYZED',
          deletedAt: null,
        },
        include: {
          aiAnalysis: true,
        },
        orderBy: { reportDate: 'desc' },
        take: 10, // Last 10 reports
      });

      if (reports.length === 0) {
        throw new AppError('No analyzed reports found. Please upload and analyze reports first.', 400);
      }

      // Prepare report summaries for analysis
      const reportSummaries = reports.map(r => ({
        type: r.reportType,
        date: r.reportDate,
        status: r.aiAnalysis?.overallStatus,
        riskLevel: r.aiAnalysis?.riskLevel,
        keyFindings: r.aiAnalysis?.keyFindings,
      }));

      const result = await medicalAnalysis.comprehensiveHealthAnalysis(reportSummaries);

      // Fetch recommended products
      const productSkus = result.analysis?.ayurvedic_protocol?.recommended_products || [];
      let products = [];
      if (productSkus.length > 0) {
        products = await req.prisma.product.findMany({
          where: { sku: { in: productSkus }, isActive: true },
          select: {
            id: true,
            name: true,
            slug: true,
            price: true,
            mrp: true,
            shortDescription: true,
            hasGold: true,
          },
        });
      }

      res.json({
        success: true,
        comprehensiveAnalysis: result.analysis,
        recommendedProducts: products,
        reportsAnalyzed: reports.length,
        disclaimer: result.disclaimer,
        requestId: req.requestId,
      });
    } catch (error) {
      next(error);
    }
  }
);

// =============================================================================
// DATA SUBJECT RIGHTS (GDPR)
// =============================================================================

/**
 * Export all medical data (Right to Portability)
 * GET /medical/export
 */
router.get('/export',
  authenticate,
  auditMedicalAccess('EXPORT', () => 'all'),
  async (req, res, next) => {
    try {
      const exportData = await exportUserMedicalData(req.prisma, req.userId);

      res.setHeader('Content-Type', 'application/json');
      res.setHeader('Content-Disposition', `attachment; filename="medical-data-export-${Date.now()}.json"`);
      res.json(exportData);
    } catch (error) {
      next(error);
    }
  }
);

/**
 * Delete report (Right to Erasure)
 * DELETE /medical/reports/:id
 */
router.delete('/reports/:id',
  authenticate,
  auditMedicalAccess('DELETE'),
  async (req, res, next) => {
    try {
      const report = await req.prisma.medicalReport.findFirst({
        where: {
          id: req.params.id,
          userId: req.userId,
          deletedAt: null,
        },
      });

      if (!report) {
        throw new AppError('Report not found', 404);
      }

      // Soft delete (keep for audit trail per regulations)
      await req.prisma.medicalReport.update({
        where: { id: report.id },
        data: {
          deletedAt: new Date(),
          status: 'DELETED',
        },
      });

      res.json({
        success: true,
        message: 'Report deleted successfully',
        note: 'As per medical regulations, anonymized records may be retained for the mandatory retention period.',
        requestId: req.requestId,
      });
    } catch (error) {
      next(error);
    }
  }
);

/**
 * Submit data subject request
 * POST /medical/data-request
 */
router.post('/data-request', authenticate, async (req, res, next) => {
  try {
    const { requestType, description } = req.body;

    const validTypes = ['ACCESS', 'RECTIFICATION', 'ERASURE', 'PORTABILITY', 'RESTRICTION', 'OBJECTION'];
    if (!validTypes.includes(requestType)) {
      throw new AppError('Invalid request type', 400);
    }

    // Due date is 30 days per GDPR
    const dueDate = new Date();
    dueDate.setDate(dueDate.getDate() + 30);

    const request = await req.prisma.dataSubjectRequest.create({
      data: {
        userId: req.userId,
        requestType,
        description,
        dueDate,
      },
    });

    res.status(201).json({
      success: true,
      request: {
        id: request.id,
        requestType: request.requestType,
        status: request.status,
        dueDate: request.dueDate,
      },
      message: 'Your request has been submitted. We will respond within 30 days.',
      requestId: req.requestId,
    });
  } catch (error) {
    next(error);
  }
});

// =============================================================================
// HELPER FUNCTIONS
// =============================================================================

function getPurposeText(consentType) {
  const purposes = {
    MEDICAL_DATA_PROCESSING: 'To securely store and manage your medical reports',
    AI_ANALYSIS: 'To analyze your medical reports using AI and provide health insights',
    DATA_SHARING: 'To share your data with healthcare providers you authorize',
    RESEARCH: 'To use anonymized data for health research',
  };
  return purposes[consentType] || '';
}

function getDataCategories(consentType) {
  const categories = {
    MEDICAL_DATA_PROCESSING: ['Medical reports', 'Health records', 'Personal identifiers'],
    AI_ANALYSIS: ['Medical reports', 'Analysis results', 'Health metrics'],
    DATA_SHARING: ['Medical reports', 'Health records', 'Contact information'],
    RESEARCH: ['Anonymized health data', 'Aggregated statistics'],
  };
  return categories[consentType] || [];
}

module.exports = router;
