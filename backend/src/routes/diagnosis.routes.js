/**
 * FACIAL DIAGNOSIS ROUTES
 * Welnaceuticals
 * 
 * AI-Powered Medical Diagnosis Features:
 * - Skin Condition Analysis (AI Dermatologist)
 * - Facial Phenotype Screening
 * - ModiFace-style Skin Metrics
 * - Comprehensive Analysis
 */

const express = require('express');
const multer = require('multer');
const { authenticate, optionalAuth } = require('../middleware/auth.middleware');
const { AppError } = require('../middleware/errorHandler');
const facialDiagnosis = require('../services/facial-diagnosis.service');

const router = express.Router();

// Configure multer for image upload
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB max
  },
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new AppError('Only image files are allowed', 400), false);
    }
  },
});

/**
 * AI Dermatologist - Skin Condition Analysis
 * POST /diagnosis/skin
 */
router.post('/skin', authenticate, upload.single('image'), async (req, res, next) => {
  try {
    if (!req.file) {
      throw new AppError('Please upload a facial image', 400);
    }

    const imageBase64 = req.file.buffer.toString('base64');
    const additionalContext = req.body.context || req.body.symptoms || '';

    const result = await facialDiagnosis.analyzeSkinCondition(
      imageBase64,
      req.userId,
      additionalContext
    );

    // Log the analysis for tracking
    await req.prisma.aIConversation.create({
      data: {
        userId: req.userId,
        type: 'SKIN_ANALYSIS',
        messages: {
          create: {
            role: 'ASSISTANT',
            content: JSON.stringify(result.analysis),
            metadata: { type: 'skin_analysis' },
          },
        },
      },
    });

    // Fetch recommended products
    const productSkus = result.analysis?.product_recommendations || [];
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
          images: { take: 1 },
        },
      });
    }

    res.json({
      success: true,
      ...result,
      recommended_products: products,
      requestId: req.requestId,
    });
  } catch (error) {
    next(error);
  }
});

/**
 * Facial Phenotype Screening
 * POST /diagnosis/phenotype
 * Screens facial features for potential health indicators
 */
router.post('/phenotype', authenticate, upload.single('image'), async (req, res, next) => {
  try {
    if (!req.file) {
      throw new AppError('Please upload a facial image', 400);
    }

    const imageBase64 = req.file.buffer.toString('base64');

    const result = await facialDiagnosis.analyzeFacialPhenotype(
      imageBase64,
      req.userId
    );

    // Log the analysis
    await req.prisma.aIConversation.create({
      data: {
        userId: req.userId,
        type: 'PHENOTYPE_SCREENING',
        messages: {
          create: {
            role: 'ASSISTANT',
            content: JSON.stringify(result.analysis),
            metadata: { type: 'phenotype_screening' },
          },
        },
      },
    });

    res.json({
      success: true,
      ...result,
      requestId: req.requestId,
    });
  } catch (error) {
    next(error);
  }
});

/**
 * ModiFace-style Skin Metrics
 * POST /diagnosis/skin-metrics
 */
router.post('/skin-metrics', authenticate, upload.single('image'), async (req, res, next) => {
  try {
    if (!req.file) {
      throw new AppError('Please upload a facial image', 400);
    }

    const imageBase64 = req.file.buffer.toString('base64');

    const result = await facialDiagnosis.analyzeModiFaceStyle(
      imageBase64,
      req.userId
    );

    // Log the analysis
    await req.prisma.aIConversation.create({
      data: {
        userId: req.userId,
        type: 'SKIN_METRICS',
        messages: {
          create: {
            role: 'ASSISTANT',
            content: JSON.stringify(result.analysis),
            metadata: { type: 'skin_metrics' },
          },
        },
      },
    });

    res.json({
      success: true,
      ...result,
      requestId: req.requestId,
    });
  } catch (error) {
    next(error);
  }
});

/**
 * Comprehensive Analysis
 * POST /diagnosis/comprehensive
 * Performs all analyses and returns combined results
 */
router.post('/comprehensive', authenticate, upload.single('image'), async (req, res, next) => {
  try {
    if (!req.file) {
      throw new AppError('Please upload a facial image', 400);
    }

    const imageBase64 = req.file.buffer.toString('base64');
    const userContext = req.body.context || '';

    const result = await facialDiagnosis.performComprehensiveAnalysis(
      imageBase64,
      req.userId,
      userContext
    );

    // Log the analysis
    await req.prisma.aIConversation.create({
      data: {
        userId: req.userId,
        type: 'COMPREHENSIVE_ANALYSIS',
        messages: {
          create: {
            role: 'ASSISTANT',
            content: JSON.stringify(result.comprehensive_analysis),
            metadata: { type: 'comprehensive_analysis' },
          },
        },
      },
    });

    // Fetch all recommended products
    const allSkus = [
      ...(result.comprehensive_analysis.skin_condition?.product_recommendations || []),
      ...(result.comprehensive_analysis.skin_metrics?.product_recommendations?.essential || []),
    ];

    let products = [];
    if (allSkus.length > 0) {
      products = await req.prisma.product.findMany({
        where: { sku: { in: [...new Set(allSkus)] }, isActive: true },
        select: {
          id: true,
          name: true,
          slug: true,
          price: true,
          mrp: true,
          shortDescription: true,
          hasGold: true,
          images: { take: 1 },
        },
      });
    }

    res.json({
      success: true,
      ...result,
      recommended_products: products,
      requestId: req.requestId,
    });
  } catch (error) {
    next(error);
  }
});

/**
 * Get Analysis History
 * GET /diagnosis/history
 */
router.get('/history', authenticate, async (req, res, next) => {
  try {
    const { type, page = 1, limit = 10 } = req.query;

    const where = {
      userId: req.userId,
      type: type ? { in: ['SKIN_ANALYSIS', 'PHENOTYPE_SCREENING', 'SKIN_METRICS', 'COMPREHENSIVE_ANALYSIS'].filter(t => t.includes(type.toUpperCase())) } : { in: ['SKIN_ANALYSIS', 'PHENOTYPE_SCREENING', 'SKIN_METRICS', 'COMPREHENSIVE_ANALYSIS'] },
    };

    const [analyses, total] = await Promise.all([
      req.prisma.aIConversation.findMany({
        where,
        include: {
          messages: {
            orderBy: { createdAt: 'desc' },
            take: 1,
          },
        },
        orderBy: { createdAt: 'desc' },
        skip: (parseInt(page) - 1) * parseInt(limit),
        take: parseInt(limit),
      }),
      req.prisma.aIConversation.count({ where }),
    ]);

    res.json({
      success: true,
      analyses: analyses.map(a => ({
        id: a.id,
        type: a.type,
        createdAt: a.createdAt,
        summary: a.messages[0]?.content ? JSON.parse(a.messages[0].content) : null,
      })),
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
 * Get Single Analysis
 * GET /diagnosis/:id
 */
router.get('/:id', authenticate, async (req, res, next) => {
  try {
    const analysis = await req.prisma.aIConversation.findFirst({
      where: {
        id: req.params.id,
        userId: req.userId,
      },
      include: {
        messages: true,
      },
    });

    if (!analysis) {
      throw new AppError('Analysis not found', 404);
    }

    res.json({
      success: true,
      analysis: {
        id: analysis.id,
        type: analysis.type,
        createdAt: analysis.createdAt,
        results: analysis.messages.map(m => ({
          role: m.role,
          content: JSON.parse(m.content),
          timestamp: m.createdAt,
        })),
      },
      requestId: req.requestId,
    });
  } catch (error) {
    next(error);
  }
});

/**
 * Get Condition Database
 * GET /diagnosis/conditions
 * Returns the skin conditions database for frontend reference
 */
router.get('/reference/conditions', async (req, res) => {
  res.json({
    success: true,
    conditions: facialDiagnosis.SKIN_CONDITIONS,
    phenotype_markers: facialDiagnosis.PHENOTYPE_MARKERS,
  });
});

module.exports = router;
