/**
 * FACE READING HEALTH DETECTION ROUTES
 * Welnaceuticals
 * 
 * API endpoints for comprehensive face reading health analysis
 * Supports: Real-time camera scanning & Image upload
 */

const express = require('express');
const multer = require('multer');
const { authenticate, optionalAuth } = require('../middleware/auth.middleware');
const FaceReadingHealthService = require('../services/face-reading-health.service');

const router = express.Router();

// Configure multer for image uploads
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB max
  },
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only image files are allowed'));
    }
  },
});

// Initialize service
const faceReadingService = new FaceReadingHealthService();

// =============================================================================
// IMAGE UPLOAD ANALYSIS
// =============================================================================

/**
 * Complete face health analysis from uploaded image
 * POST /face-reading/analyze
 */
router.post('/analyze',
  optionalAuth,
  upload.single('image'),
  async (req, res, next) => {
    try {
      let imageBase64;

      // Handle file upload or base64 in body
      if (req.file) {
        imageBase64 = req.file.buffer.toString('base64');
      } else if (req.body.image) {
        imageBase64 = req.body.image;
      } else {
        return res.status(400).json({
          success: false,
          message: 'No image provided. Upload a file or send base64 in body.',
        });
      }

      // Parse options
      const options = {
        includeAyurveda: req.body.includeAyurveda !== 'false',
        includeTCM: req.body.includeTCM !== 'false',
        includePhysiognomy: req.body.includePhysiognomy !== 'false',
        includeDermatology: req.body.includeDermatology !== 'false',
        includeIridology: req.body.includeIridology !== 'false',
        includePhenotype: req.body.includePhenotype !== 'false',
        userAge: req.body.age ? parseInt(req.body.age) : null,
        userGender: req.body.gender || null,
        existingConditions: req.body.existingConditions 
          ? JSON.parse(req.body.existingConditions) 
          : [],
      };

      // Perform analysis
      const result = await faceReadingService.analyzeface(imageBase64, options);

      // Save to user history if authenticated
      if (req.userId) {
        await req.prisma.healthAnalysis.create({
          data: {
            userId: req.userId,
            type: 'FACE_READING',
            results: result,
            createdAt: new Date(),
          },
        });
      }

      res.json(result);
    } catch (error) {
      next(error);
    }
  }
);

/**
 * Quick skin analysis only
 * POST /face-reading/skin-analysis
 */
router.post('/skin-analysis',
  optionalAuth,
  upload.single('image'),
  async (req, res, next) => {
    try {
      let imageBase64;

      if (req.file) {
        imageBase64 = req.file.buffer.toString('base64');
      } else if (req.body.image) {
        imageBase64 = req.body.image;
      } else {
        return res.status(400).json({
          success: false,
          message: 'No image provided',
        });
      }

      const [dermatology, skinMetrics] = await Promise.all([
        faceReadingService.dermatologyAnalysis(imageBase64),
        faceReadingService.skinMetricsAnalysis(imageBase64),
      ]);

      res.json({
        success: true,
        dermatology,
        skinMetrics,
        productSuggestions: await faceReadingService.getProductSuggestions({
          summary: { topConcerns: skinMetrics.topConcerns?.map(c => c.concern) || [] }
        }),
        disclaimer: faceReadingService.getDisclaimer(),
      });
    } catch (error) {
      next(error);
    }
  }
);

/**
 * Ayurvedic face mapping only
 * POST /face-reading/ayurveda
 */
router.post('/ayurveda',
  optionalAuth,
  upload.single('image'),
  async (req, res, next) => {
    try {
      let imageBase64;

      if (req.file) {
        imageBase64 = req.file.buffer.toString('base64');
      } else if (req.body.image) {
        imageBase64 = req.body.image;
      } else {
        return res.status(400).json({
          success: false,
          message: 'No image provided',
        });
      }

      const result = await faceReadingService.ayurvedicFaceMapping(imageBase64);

      res.json({
        success: true,
        analysis: result,
        disclaimer: faceReadingService.getDisclaimer(),
      });
    } catch (error) {
      next(error);
    }
  }
);

/**
 * TCM face reading only
 * POST /face-reading/tcm
 */
router.post('/tcm',
  optionalAuth,
  upload.single('image'),
  async (req, res, next) => {
    try {
      let imageBase64;

      if (req.file) {
        imageBase64 = req.file.buffer.toString('base64');
      } else if (req.body.image) {
        imageBase64 = req.body.image;
      } else {
        return res.status(400).json({
          success: false,
          message: 'No image provided',
        });
      }

      const result = await faceReadingService.tcmFaceReading(imageBase64);

      res.json({
        success: true,
        analysis: result,
        disclaimer: faceReadingService.getDisclaimer(),
      });
    } catch (error) {
      next(error);
    }
  }
);

/**
 * Phenotype screening
 * POST /face-reading/phenotype
 */
router.post('/phenotype',
  optionalAuth,
  upload.single('image'),
  async (req, res, next) => {
    try {
      let imageBase64;

      if (req.file) {
        imageBase64 = req.file.buffer.toString('base64');
      } else if (req.body.image) {
        imageBase64 = req.body.image;
      } else {
        return res.status(400).json({
          success: false,
          message: 'No image provided',
        });
      }

      const result = await faceReadingService.phenotypeScreening(
        imageBase64,
        req.body.age ? parseInt(req.body.age) : null,
        req.body.gender || null
      );

      res.json({
        success: true,
        analysis: result,
        disclaimer: faceReadingService.getDisclaimer(),
      });
    } catch (error) {
      next(error);
    }
  }
);

// =============================================================================
// REAL-TIME CAMERA SUPPORT
// =============================================================================

/**
 * Validate image quality before full analysis
 * POST /face-reading/validate
 */
router.post('/validate',
  upload.single('image'),
  async (req, res, next) => {
    try {
      let imageBase64;

      if (req.file) {
        imageBase64 = req.file.buffer.toString('base64');
      } else if (req.body.image) {
        imageBase64 = req.body.image;
      } else {
        return res.status(400).json({
          success: false,
          message: 'No image provided',
        });
      }

      const validation = await faceReadingService.validateImageQuality(imageBase64);

      res.json({
        success: true,
        validation,
      });
    } catch (error) {
      next(error);
    }
  }
);

/**
 * Get real-time camera guidance
 * GET /face-reading/guidance
 */
router.get('/guidance', (req, res) => {
  const guidance = faceReadingService.getRealTimeGuidance();
  res.json({
    success: true,
    guidance,
  });
});

/**
 * Real-time frame analysis (for camera mode)
 * POST /face-reading/realtime
 * Lighter analysis for real-time feedback
 */
router.post('/realtime',
  upload.single('image'),
  async (req, res, next) => {
    try {
      let imageBase64;

      if (req.file) {
        imageBase64 = req.file.buffer.toString('base64');
      } else if (req.body.image) {
        imageBase64 = req.body.image;
      } else {
        return res.status(400).json({
          success: false,
          message: 'No image provided',
        });
      }

      // Quick validation for real-time
      const validation = await faceReadingService.validateImageQuality(imageBase64);

      // If image is acceptable, do quick analysis
      let quickAnalysis = null;
      if (validation.isAcceptable) {
        // Only do color analysis for speed in real-time mode
        quickAnalysis = await faceReadingService.colorAnalysis(imageBase64);
      }

      res.json({
        success: true,
        validation,
        quickAnalysis,
        readyForFullAnalysis: validation.isAcceptable && validation.qualityScore >= 70,
      });
    } catch (error) {
      next(error);
    }
  }
);

// =============================================================================
// ANALYSIS HISTORY
// =============================================================================

/**
 * Get user's analysis history
 * GET /face-reading/history
 */
router.get('/history',
  authenticate,
  async (req, res, next) => {
    try {
      const { page = 1, limit = 10 } = req.query;

      const [analyses, total] = await Promise.all([
        req.prisma.healthAnalysis.findMany({
          where: {
            userId: req.userId,
            type: 'FACE_READING',
          },
          orderBy: { createdAt: 'desc' },
          skip: (parseInt(page) - 1) * parseInt(limit),
          take: parseInt(limit),
          select: {
            id: true,
            type: true,
            results: true,
            createdAt: true,
          },
        }),
        req.prisma.healthAnalysis.count({
          where: {
            userId: req.userId,
            type: 'FACE_READING',
          },
        }),
      ]);

      res.json({
        success: true,
        analyses,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / parseInt(limit)),
        },
      });
    } catch (error) {
      next(error);
    }
  }
);

/**
 * Get specific analysis
 * GET /face-reading/history/:id
 */
router.get('/history/:id',
  authenticate,
  async (req, res, next) => {
    try {
      const analysis = await req.prisma.healthAnalysis.findFirst({
        where: {
          id: req.params.id,
          userId: req.userId,
        },
      });

      if (!analysis) {
        return res.status(404).json({
          success: false,
          message: 'Analysis not found',
        });
      }

      res.json({
        success: true,
        analysis,
      });
    } catch (error) {
      next(error);
    }
  }
);

/**
 * Compare two analyses
 * POST /face-reading/compare
 */
router.post('/compare',
  authenticate,
  async (req, res, next) => {
    try {
      const { analysisId1, analysisId2 } = req.body;

      const [analysis1, analysis2] = await Promise.all([
        req.prisma.healthAnalysis.findFirst({
          where: { id: analysisId1, userId: req.userId },
        }),
        req.prisma.healthAnalysis.findFirst({
          where: { id: analysisId2, userId: req.userId },
        }),
      ]);

      if (!analysis1 || !analysis2) {
        return res.status(404).json({
          success: false,
          message: 'One or both analyses not found',
        });
      }

      // Calculate differences
      const comparison = {
        dates: {
          first: analysis1.createdAt,
          second: analysis2.createdAt,
          daysBetween: Math.round(
            (new Date(analysis2.createdAt) - new Date(analysis1.createdAt)) / (1000 * 60 * 60 * 24)
          ),
        },
        skinMetrics: {
          globalScoreChange: 
            (analysis2.results.analyses?.skinMetrics?.globalScore || 0) -
            (analysis1.results.analyses?.skinMetrics?.globalScore || 0),
        },
        improvements: [],
        declines: [],
      };

      // Compare skin metrics
      const metrics1 = analysis1.results.analyses?.skinMetrics?.metrics || {};
      const metrics2 = analysis2.results.analyses?.skinMetrics?.metrics || {};

      Object.keys(metrics2).forEach(key => {
        if (metrics1[key] && metrics2[key]) {
          const diff = (metrics2[key].score || 0) - (metrics1[key].score || 0);
          if (diff > 5) {
            comparison.improvements.push({ metric: key, change: diff });
          } else if (diff < -5) {
            comparison.declines.push({ metric: key, change: diff });
          }
        }
      });

      res.json({
        success: true,
        comparison,
        analysis1: { id: analysis1.id, date: analysis1.createdAt },
        analysis2: { id: analysis2.id, date: analysis2.createdAt },
      });
    } catch (error) {
      next(error);
    }
  }
);

// =============================================================================
// DISCLAIMER & INFO
// =============================================================================

/**
 * Get disclaimer
 * GET /face-reading/disclaimer
 */
router.get('/disclaimer', (req, res) => {
  res.json({
    success: true,
    disclaimer: faceReadingService.getDisclaimer(),
  });
});

/**
 * Get available analysis types
 * GET /face-reading/types
 */
router.get('/types', (req, res) => {
  res.json({
    success: true,
    analysisTypes: [
      {
        id: 'complete',
        name: 'Complete Face Health Analysis',
        description: 'Comprehensive analysis using all available methods',
        includes: ['ayurveda', 'tcm', 'physiognomy', 'dermatology', 'iridology', 'phenotype', 'skinMetrics'],
        duration: '30-60 seconds',
      },
      {
        id: 'skin',
        name: 'Skin Analysis',
        description: 'Detailed dermatological and skin metrics analysis',
        includes: ['dermatology', 'skinMetrics'],
        duration: '15-20 seconds',
      },
      {
        id: 'ayurveda',
        name: 'Ayurvedic Face Mapping',
        description: 'Traditional Ayurvedic face mapping for dosha and organ health',
        includes: ['ayurveda'],
        duration: '15-20 seconds',
      },
      {
        id: 'tcm',
        name: 'TCM Face Reading',
        description: 'Traditional Chinese Medicine face reading',
        includes: ['tcm'],
        duration: '15-20 seconds',
      },
      {
        id: 'phenotype',
        name: 'Phenotype Screening',
        description: 'Facial phenotype screening for health indicators',
        includes: ['phenotype'],
        duration: '15-20 seconds',
      },
    ],
  });
});

module.exports = router;
