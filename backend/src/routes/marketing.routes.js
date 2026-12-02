/**
 * MARKETING API ROUTES
 * Welnaceuticals
 * 
 * Endpoints for:
 * - Website Builder
 * - Social Media Management
 * - Campaign Management
 * - Analytics
 */

const express = require('express');
const { authenticate, authorize } = require('../middleware/auth.middleware');
const { AppError } = require('../middleware/errorHandler');
const { PAGE_TEMPLATES, COMPONENTS, SEOService, ABTestingService, AnalyticsService } = require('../services/website-builder.service');
const { socialMedia, ContentGenerator } = require('../services/social-media.service');
const { campaignManager } = require('../services/campaign-manager.service');
const Anthropic = require('@anthropic-ai/sdk');

const router = express.Router();
const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

// =============================================================================
// WEBSITE BUILDER
// =============================================================================

/**
 * Get page templates
 * GET /marketing/templates
 */
router.get('/templates', authenticate, async (req, res) => {
  res.json({
    success: true,
    templates: Object.values(PAGE_TEMPLATES),
    components: COMPONENTS,
  });
});

/**
 * Create page from template
 * POST /marketing/pages
 */
router.post('/pages',
  authenticate,
  authorize(['ADMIN', 'SUPER_ADMIN', 'MARKETING']),
  async (req, res, next) => {
    try {
      const { templateId, title, slug, content } = req.body;
      
      const template = PAGE_TEMPLATES[templateId];
      
      const page = await req.prisma.page.create({
        data: {
          title,
          slug: slug || generateSlug(title),
          templateId,
          sections: template?.sections || [],
          content: content || {},
          status: 'DRAFT',
          createdBy: req.userId,
        },
      });

      res.status(201).json({
        success: true,
        page,
        requestId: req.requestId,
      });
    } catch (error) {
      next(error);
    }
  }
);

/**
 * Update page
 * PUT /marketing/pages/:id
 */
router.put('/pages/:id',
  authenticate,
  authorize(['ADMIN', 'SUPER_ADMIN', 'MARKETING']),
  async (req, res, next) => {
    try {
      const { title, slug, sections, content, seoTitle, seoDescription, status } = req.body;

      const page = await req.prisma.page.update({
        where: { id: req.params.id },
        data: {
          title,
          slug,
          sections,
          content,
          seoTitle,
          seoDescription,
          status,
          updatedBy: req.userId,
        },
      });

      res.json({
        success: true,
        page,
        requestId: req.requestId,
      });
    } catch (error) {
      next(error);
    }
  }
);

/**
 * Analyze page SEO
 * POST /marketing/pages/:id/seo-analysis
 */
router.post('/pages/:id/seo-analysis',
  authenticate,
  authorize(['ADMIN', 'SUPER_ADMIN', 'MARKETING']),
  async (req, res, next) => {
    try {
      const page = await req.prisma.page.findUnique({ where: { id: req.params.id } });
      if (!page) throw new AppError('Page not found', 404);

      const analysis = SEOService.analyzeSEO(page, JSON.stringify(page.content));

      res.json({
        success: true,
        seoAnalysis: analysis,
        requestId: req.requestId,
      });
    } catch (error) {
      next(error);
    }
  }
);

/**
 * Generate sitemap
 * GET /marketing/sitemap.xml
 */
router.get('/sitemap.xml', async (req, res, next) => {
  try {
    const sitemap = await SEOService.generateSitemap(req.prisma);
    res.setHeader('Content-Type', 'application/xml');
    res.send(sitemap);
  } catch (error) {
    next(error);
  }
});

// =============================================================================
// A/B TESTING
// =============================================================================

/**
 * Create A/B test
 * POST /marketing/ab-tests
 */
router.post('/ab-tests',
  authenticate,
  authorize(['ADMIN', 'SUPER_ADMIN', 'MARKETING']),
  async (req, res, next) => {
    try {
      const test = await ABTestingService.createTest(req.prisma, req.body);
      res.status(201).json({ success: true, test, requestId: req.requestId });
    } catch (error) {
      next(error);
    }
  }
);

/**
 * Get A/B test results
 * GET /marketing/ab-tests/:id/results
 */
router.get('/ab-tests/:id/results',
  authenticate,
  authorize(['ADMIN', 'SUPER_ADMIN', 'MARKETING']),
  async (req, res, next) => {
    try {
      const results = await ABTestingService.getResults(req.prisma, req.params.id);
      res.json({ success: true, results, requestId: req.requestId });
    } catch (error) {
      next(error);
    }
  }
);

// =============================================================================
// SOCIAL MEDIA
// =============================================================================

/**
 * Post to social media
 * POST /marketing/social/post
 */
router.post('/social/post',
  authenticate,
  authorize(['ADMIN', 'SUPER_ADMIN', 'MARKETING', 'SOCIAL_MEDIA']),
  async (req, res, next) => {
    try {
      const { content, platforms, mediaUrl, scheduledTime, link } = req.body;

      if (!platforms || platforms.length === 0) {
        throw new AppError('At least one platform is required', 400);
      }

      const results = await socialMedia.postToMultiple(
        { text: content },
        platforms,
        { mediaUrl, scheduledTime, link }
      );

      // Log posts
      for (const result of results) {
        await req.prisma.socialPost.create({
          data: {
            platform: result.platform,
            content,
            mediaUrl,
            postId: result.postId || result.tweetId,
            status: result.success ? 'PUBLISHED' : 'FAILED',
            error: result.error,
            postedBy: req.userId,
          },
        });
      }

      res.json({
        success: true,
        results,
        requestId: req.requestId,
      });
    } catch (error) {
      next(error);
    }
  }
);

/**
 * Generate social media content
 * POST /marketing/social/generate
 */
router.post('/social/generate',
  authenticate,
  authorize(['ADMIN', 'SUPER_ADMIN', 'MARKETING', 'SOCIAL_MEDIA']),
  async (req, res, next) => {
    try {
      const { productName, productBenefits, platform, tone, includeHashtags } = req.body;

      const content = await ContentGenerator.generateContent(anthropic, {
        productName,
        productBenefits,
        platform,
        tone,
        includeHashtags,
      });

      let hashtags = [];
      if (includeHashtags) {
        hashtags = await ContentGenerator.suggestHashtags(anthropic, content, platform);
      }

      res.json({
        success: true,
        content,
        hashtags,
        requestId: req.requestId,
      });
    } catch (error) {
      next(error);
    }
  }
);

/**
 * Generate content calendar
 * POST /marketing/social/calendar
 */
router.post('/social/calendar',
  authenticate,
  authorize(['ADMIN', 'SUPER_ADMIN', 'MARKETING']),
  async (req, res, next) => {
    try {
      const { duration, postsPerWeek, themes, products } = req.body;

      const calendar = await ContentGenerator.generateCalendar(anthropic, {
        duration,
        postsPerWeek,
        themes,
        products,
      });

      res.json({
        success: true,
        calendar,
        requestId: req.requestId,
      });
    } catch (error) {
      next(error);
    }
  }
);

/**
 * Get social media analytics
 * GET /marketing/social/analytics
 */
router.get('/social/analytics',
  authenticate,
  authorize(['ADMIN', 'SUPER_ADMIN', 'MARKETING']),
  async (req, res, next) => {
    try {
      const { startDate, endDate } = req.query;
      const analytics = await socialMedia.getUnifiedAnalytics(startDate, endDate);

      res.json({
        success: true,
        analytics,
        requestId: req.requestId,
      });
    } catch (error) {
      next(error);
    }
  }
);

/**
 * Schedule posts
 * POST /marketing/social/schedule
 */
router.post('/social/schedule',
  authenticate,
  authorize(['ADMIN', 'SUPER_ADMIN', 'MARKETING', 'SOCIAL_MEDIA']),
  async (req, res, next) => {
    try {
      const { posts } = req.body; // Array of { content, platform, scheduledTime, mediaUrl }

      const scheduled = [];
      for (const post of posts) {
        const record = await req.prisma.scheduledPost.create({
          data: {
            platform: post.platform,
            content: post.content,
            mediaUrl: post.mediaUrl,
            scheduledTime: new Date(post.scheduledTime),
            status: 'SCHEDULED',
            createdBy: req.userId,
          },
        });
        scheduled.push(record);
      }

      res.status(201).json({
        success: true,
        scheduled,
        requestId: req.requestId,
      });
    } catch (error) {
      next(error);
    }
  }
);

// =============================================================================
// CAMPAIGN MANAGEMENT
// =============================================================================

/**
 * Create ad campaign
 * POST /marketing/campaigns
 */
router.post('/campaigns',
  authenticate,
  authorize(['ADMIN', 'SUPER_ADMIN', 'MARKETING']),
  async (req, res, next) => {
    try {
      const { name, platforms, budget, objective, targeting, creatives, startDate, endDate } = req.body;

      // Create campaign in database
      const campaign = await req.prisma.adCampaign.create({
        data: {
          name,
          platforms,
          totalBudget: budget,
          objective,
          targeting,
          startDate: new Date(startDate),
          endDate: endDate ? new Date(endDate) : null,
          status: 'DRAFT',
          createdBy: req.userId,
        },
      });

      // Create on ad platforms
      const platformResults = await campaignManager.createCampaign({
        platforms,
        google: platforms.includes('google') ? {
          name,
          dailyBudget: budget / 30,
          startDate,
          endDate,
        } : null,
        meta: platforms.includes('meta') ? {
          name,
          objective,
        } : null,
        linkedin: platforms.includes('linkedin') ? {
          name,
          totalBudget: budget,
          startDate,
          endDate,
        } : null,
      });

      // Update with platform IDs
      await req.prisma.adCampaign.update({
        where: { id: campaign.id },
        data: {
          platformIds: platformResults,
        },
      });

      res.status(201).json({
        success: true,
        campaign,
        platformResults,
        requestId: req.requestId,
      });
    } catch (error) {
      next(error);
    }
  }
);

/**
 * Get campaign performance
 * GET /marketing/campaigns/:id/performance
 */
router.get('/campaigns/:id/performance',
  authenticate,
  authorize(['ADMIN', 'SUPER_ADMIN', 'MARKETING']),
  async (req, res, next) => {
    try {
      const { startDate, endDate } = req.query;

      const campaign = await req.prisma.adCampaign.findUnique({
        where: { id: req.params.id },
      });

      if (!campaign) throw new AppError('Campaign not found', 404);

      const performance = await campaignManager.getUnifiedAnalytics(
        campaign.platformIds,
        { start: startDate, end: endDate }
      );

      res.json({
        success: true,
        campaign: {
          id: campaign.id,
          name: campaign.name,
          status: campaign.status,
        },
        performance,
        requestId: req.requestId,
      });
    } catch (error) {
      next(error);
    }
  }
);

/**
 * Optimize campaign budget
 * POST /marketing/campaigns/:id/optimize
 */
router.post('/campaigns/:id/optimize',
  authenticate,
  authorize(['ADMIN', 'SUPER_ADMIN', 'MARKETING']),
  async (req, res, next) => {
    try {
      const { totalBudget, optimizationGoal } = req.body;

      const campaign = await req.prisma.adCampaign.findUnique({
        where: { id: req.params.id },
      });

      if (!campaign) throw new AppError('Campaign not found', 404);

      const recommendation = await campaignManager.optimizeBudget(
        campaign.platformIds,
        totalBudget || campaign.totalBudget,
        optimizationGoal
      );

      res.json({
        success: true,
        recommendation,
        requestId: req.requestId,
      });
    } catch (error) {
      next(error);
    }
  }
);

/**
 * List campaigns
 * GET /marketing/campaigns
 */
router.get('/campaigns',
  authenticate,
  authorize(['ADMIN', 'SUPER_ADMIN', 'MARKETING']),
  async (req, res, next) => {
    try {
      const { status, page = 1, limit = 10 } = req.query;

      const where = status ? { status } : {};

      const [campaigns, total] = await Promise.all([
        req.prisma.adCampaign.findMany({
          where,
          orderBy: { createdAt: 'desc' },
          skip: (parseInt(page) - 1) * parseInt(limit),
          take: parseInt(limit),
        }),
        req.prisma.adCampaign.count({ where }),
      ]);

      res.json({
        success: true,
        campaigns,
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

// =============================================================================
// ANALYTICS & TRACKING
// =============================================================================

/**
 * Get tracking script
 * GET /marketing/tracking-script
 */
router.get('/tracking-script',
  authenticate,
  authorize(['ADMIN', 'SUPER_ADMIN']),
  async (req, res) => {
    const script = AnalyticsService.getTrackingScript({
      ga4Id: process.env.GA4_MEASUREMENT_ID,
      fbPixelId: process.env.FB_PIXEL_ID,
      gtmId: process.env.GTM_ID,
    });

    res.json({
      success: true,
      script,
    });
  }
);

/**
 * Get e-commerce events code
 * GET /marketing/ecommerce-events
 */
router.get('/ecommerce-events', authenticate, async (req, res) => {
  res.json({
    success: true,
    events: AnalyticsService.getEcommerceEvents(),
  });
});

// =============================================================================
// HELPER FUNCTIONS
// =============================================================================

function generateSlug(title) {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

module.exports = router;
