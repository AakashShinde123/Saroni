/**
 * WEBSITE BUILDER SERVICE
 * Welnaceuticals
 * 
 * Features:
 * - Drag & Drop Page Builder
 * - Pre-built Templates
 * - SEO Management
 * - Landing Page Generator
 * - Blog/Content Management
 * - A/B Testing
 * - Analytics Integration
 */

// =============================================================================
// PAGE TEMPLATES
// =============================================================================

const PAGE_TEMPLATES = {
  // Landing Pages
  PRODUCT_LANDING: {
    id: 'product-landing',
    name: 'Product Landing Page',
    category: 'landing',
    thumbnail: '/templates/product-landing.jpg',
    sections: [
      { type: 'hero', config: { style: 'centered', hasVideo: true } },
      { type: 'benefits', config: { columns: 3, icons: true } },
      { type: 'product-showcase', config: { layout: 'gallery' } },
      { type: 'testimonials', config: { style: 'carousel' } },
      { type: 'ingredients', config: { style: 'grid' } },
      { type: 'faq', config: { style: 'accordion' } },
      { type: 'cta', config: { style: 'full-width' } },
    ],
  },
  
  LEAD_CAPTURE: {
    id: 'lead-capture',
    name: 'Lead Capture Page',
    category: 'landing',
    thumbnail: '/templates/lead-capture.jpg',
    sections: [
      { type: 'hero', config: { style: 'split', hasForm: true } },
      { type: 'social-proof', config: { logos: true, stats: true } },
      { type: 'benefits', config: { columns: 2 } },
      { type: 'form', config: { fields: ['name', 'email', 'phone'] } },
    ],
  },
  
  CAMPAIGN_PAGE: {
    id: 'campaign',
    name: 'Marketing Campaign',
    category: 'landing',
    thumbnail: '/templates/campaign.jpg',
    sections: [
      { type: 'countdown-hero', config: { hasTimer: true } },
      { type: 'offer-details', config: { style: 'cards' } },
      { type: 'product-grid', config: { columns: 4 } },
      { type: 'urgency-cta', config: { hasCountdown: true } },
    ],
  },
  
  // Content Pages
  BLOG_POST: {
    id: 'blog-post',
    name: 'Blog Article',
    category: 'content',
    sections: [
      { type: 'article-header', config: { hasFeaturedImage: true } },
      { type: 'content-body', config: { hasTableOfContents: true } },
      { type: 'author-bio', config: {} },
      { type: 'related-posts', config: { count: 3 } },
      { type: 'newsletter-signup', config: {} },
    ],
  },
  
  CATEGORY_PAGE: {
    id: 'category',
    name: 'Product Category',
    category: 'ecommerce',
    sections: [
      { type: 'category-header', config: { hasBanner: true } },
      { type: 'filters-sidebar', config: {} },
      { type: 'product-grid', config: { columns: 4, pagination: true } },
    ],
  },
  
  // Ayurvedic Specific
  DOSHA_QUIZ: {
    id: 'dosha-quiz',
    name: 'Dosha Assessment Quiz',
    category: 'interactive',
    sections: [
      { type: 'quiz-intro', config: {} },
      { type: 'quiz-questions', config: { questions: 20 } },
      { type: 'quiz-results', config: { hasProductRecs: true } },
    ],
  },
  
  HEALTH_CONCERN: {
    id: 'health-concern',
    name: 'Health Concern Page',
    category: 'content',
    sections: [
      { type: 'concern-header', config: {} },
      { type: 'symptoms-checker', config: {} },
      { type: 'ayurvedic-approach', config: {} },
      { type: 'recommended-products', config: {} },
      { type: 'expert-consultation-cta', config: {} },
    ],
  },
};

// =============================================================================
// COMPONENT LIBRARY
// =============================================================================

const COMPONENTS = {
  // Layout Components
  HERO: {
    type: 'hero',
    name: 'Hero Section',
    category: 'layout',
    variants: ['centered', 'split', 'video-background', 'slider'],
    props: {
      headline: { type: 'text', default: 'Welcome to Welnaceuticals' },
      subheadline: { type: 'text', default: '' },
      backgroundImage: { type: 'image', default: null },
      backgroundVideo: { type: 'video', default: null },
      ctaText: { type: 'text', default: 'Shop Now' },
      ctaLink: { type: 'url', default: '/products' },
      alignment: { type: 'select', options: ['left', 'center', 'right'] },
    },
  },
  
  PRODUCT_GRID: {
    type: 'product-grid',
    name: 'Product Grid',
    category: 'ecommerce',
    props: {
      columns: { type: 'number', default: 4, min: 2, max: 6 },
      products: { type: 'products', default: [] },
      showFilters: { type: 'boolean', default: true },
      showSort: { type: 'boolean', default: true },
    },
  },
  
  TESTIMONIALS: {
    type: 'testimonials',
    name: 'Testimonials',
    category: 'social-proof',
    variants: ['carousel', 'grid', 'masonry'],
    props: {
      testimonials: { type: 'array', default: [] },
      autoplay: { type: 'boolean', default: true },
      showRating: { type: 'boolean', default: true },
    },
  },
  
  FAQ: {
    type: 'faq',
    name: 'FAQ Section',
    category: 'content',
    variants: ['accordion', 'tabs', 'two-column'],
    props: {
      items: { type: 'array', default: [] },
      searchable: { type: 'boolean', default: false },
    },
  },
  
  FORM: {
    type: 'form',
    name: 'Form',
    category: 'lead-capture',
    props: {
      fields: { type: 'form-fields', default: [] },
      submitText: { type: 'text', default: 'Submit' },
      successMessage: { type: 'text', default: 'Thank you!' },
      webhookUrl: { type: 'url', default: '' },
    },
  },
  
  COUNTDOWN: {
    type: 'countdown',
    name: 'Countdown Timer',
    category: 'urgency',
    props: {
      endDate: { type: 'datetime', default: null },
      expiredMessage: { type: 'text', default: 'Offer Expired' },
      style: { type: 'select', options: ['flip', 'simple', 'circular'] },
    },
  },
  
  VIDEO: {
    type: 'video',
    name: 'Video Player',
    category: 'media',
    props: {
      source: { type: 'select', options: ['youtube', 'vimeo', 'upload'] },
      videoId: { type: 'text', default: '' },
      autoplay: { type: 'boolean', default: false },
      controls: { type: 'boolean', default: true },
    },
  },
  
  BEFORE_AFTER: {
    type: 'before-after',
    name: 'Before/After Slider',
    category: 'social-proof',
    props: {
      beforeImage: { type: 'image', default: null },
      afterImage: { type: 'image', default: null },
      caption: { type: 'text', default: '' },
    },
  },
  
  INGREDIENTS: {
    type: 'ingredients',
    name: 'Ingredients Showcase',
    category: 'product',
    props: {
      ingredients: { type: 'array', default: [] },
      style: { type: 'select', options: ['grid', 'list', 'carousel'] },
    },
  },
};

// =============================================================================
// SEO MANAGEMENT
// =============================================================================

const SEOService = {
  /**
   * Generate meta tags for a page
   */
  generateMetaTags(page) {
    const siteName = 'Welnaceuticals - Ayurvedic Wellness';
    const baseUrl = process.env.FRONTEND_URL || 'https://welnaceuticals.in';
    
    return {
      title: page.seoTitle || page.title,
      description: page.seoDescription || page.excerpt?.substring(0, 160),
      canonical: `${baseUrl}${page.slug}`,
      openGraph: {
        type: page.type === 'product' ? 'product' : 'website',
        title: page.seoTitle || page.title,
        description: page.seoDescription,
        url: `${baseUrl}${page.slug}`,
        siteName,
        images: [
          {
            url: page.featuredImage || `${baseUrl}/og-default.jpg`,
            width: 1200,
            height: 630,
            alt: page.title,
          },
        ],
      },
      twitter: {
        card: 'summary_large_image',
        title: page.seoTitle || page.title,
        description: page.seoDescription,
        image: page.featuredImage,
      },
      structuredData: generateStructuredData(page),
    };
  },
  
  /**
   * Generate sitemap
   */
  async generateSitemap(prisma) {
    const [pages, products, categories, posts] = await Promise.all([
      prisma.page.findMany({ where: { status: 'PUBLISHED' }, select: { slug: true, updatedAt: true } }),
      prisma.product.findMany({ where: { isActive: true }, select: { slug: true, updatedAt: true } }),
      prisma.category.findMany({ where: { isActive: true }, select: { slug: true, updatedAt: true } }),
      prisma.blogPost.findMany({ where: { status: 'PUBLISHED' }, select: { slug: true, updatedAt: true } }),
    ]);
    
    const baseUrl = process.env.FRONTEND_URL;
    const urls = [
      { loc: baseUrl, priority: 1.0, changefreq: 'daily' },
      { loc: `${baseUrl}/products`, priority: 0.9, changefreq: 'daily' },
      { loc: `${baseUrl}/categories`, priority: 0.8, changefreq: 'weekly' },
      { loc: `${baseUrl}/blog`, priority: 0.7, changefreq: 'daily' },
      ...pages.map(p => ({ loc: `${baseUrl}${p.slug}`, lastmod: p.updatedAt, priority: 0.6 })),
      ...products.map(p => ({ loc: `${baseUrl}/products/${p.slug}`, lastmod: p.updatedAt, priority: 0.8 })),
      ...categories.map(c => ({ loc: `${baseUrl}/categories/${c.slug}`, lastmod: c.updatedAt, priority: 0.7 })),
      ...posts.map(p => ({ loc: `${baseUrl}/blog/${p.slug}`, lastmod: p.updatedAt, priority: 0.6 })),
    ];
    
    return generateSitemapXML(urls);
  },
  
  /**
   * Analyze page SEO
   */
  analyzeSEO(page, content) {
    const issues = [];
    const warnings = [];
    const passed = [];
    
    // Title checks
    if (!page.seoTitle) {
      issues.push({ type: 'title', message: 'Missing SEO title' });
    } else if (page.seoTitle.length < 30) {
      warnings.push({ type: 'title', message: 'Title too short (< 30 chars)' });
    } else if (page.seoTitle.length > 60) {
      warnings.push({ type: 'title', message: 'Title too long (> 60 chars)' });
    } else {
      passed.push({ type: 'title', message: 'Title length is optimal' });
    }
    
    // Description checks
    if (!page.seoDescription) {
      issues.push({ type: 'description', message: 'Missing meta description' });
    } else if (page.seoDescription.length < 120) {
      warnings.push({ type: 'description', message: 'Description too short' });
    } else if (page.seoDescription.length > 160) {
      warnings.push({ type: 'description', message: 'Description too long' });
    } else {
      passed.push({ type: 'description', message: 'Description length is optimal' });
    }
    
    // Image checks
    if (!page.featuredImage) {
      warnings.push({ type: 'image', message: 'No featured image set' });
    }
    
    // Heading structure
    const h1Count = (content.match(/<h1/g) || []).length;
    if (h1Count === 0) {
      issues.push({ type: 'heading', message: 'Missing H1 heading' });
    } else if (h1Count > 1) {
      warnings.push({ type: 'heading', message: 'Multiple H1 headings found' });
    }
    
    // Calculate score
    const score = Math.max(0, 100 - (issues.length * 20) - (warnings.length * 5));
    
    return { score, issues, warnings, passed };
  },
};

// =============================================================================
// A/B TESTING
// =============================================================================

const ABTestingService = {
  /**
   * Create A/B test
   */
  async createTest(prisma, testConfig) {
    return prisma.abTest.create({
      data: {
        name: testConfig.name,
        pageId: testConfig.pageId,
        variants: testConfig.variants,
        trafficSplit: testConfig.trafficSplit || [50, 50],
        goal: testConfig.goal, // 'conversion', 'engagement', 'bounce_rate'
        status: 'DRAFT',
      },
    });
  },
  
  /**
   * Get variant for visitor
   */
  async getVariant(prisma, testId, visitorId) {
    const test = await prisma.abTest.findUnique({ where: { id: testId } });
    if (!test || test.status !== 'RUNNING') return null;
    
    // Consistent hashing for same visitor
    const hash = hashString(visitorId + testId);
    const bucket = hash % 100;
    
    let cumulative = 0;
    for (let i = 0; i < test.trafficSplit.length; i++) {
      cumulative += test.trafficSplit[i];
      if (bucket < cumulative) {
        return { variantIndex: i, variant: test.variants[i] };
      }
    }
    
    return { variantIndex: 0, variant: test.variants[0] };
  },
  
  /**
   * Track conversion
   */
  async trackConversion(prisma, testId, variantIndex, visitorId) {
    await prisma.abTestResult.create({
      data: {
        testId,
        variantIndex,
        visitorId,
        converted: true,
      },
    });
  },
  
  /**
   * Get test results
   */
  async getResults(prisma, testId) {
    const results = await prisma.abTestResult.groupBy({
      by: ['variantIndex', 'converted'],
      where: { testId },
      _count: true,
    });
    
    // Calculate conversion rates
    const variantStats = {};
    results.forEach(r => {
      if (!variantStats[r.variantIndex]) {
        variantStats[r.variantIndex] = { views: 0, conversions: 0 };
      }
      if (r.converted) {
        variantStats[r.variantIndex].conversions = r._count;
      }
      variantStats[r.variantIndex].views += r._count;
    });
    
    Object.keys(variantStats).forEach(key => {
      const stats = variantStats[key];
      stats.conversionRate = stats.views > 0 ? (stats.conversions / stats.views * 100).toFixed(2) : 0;
    });
    
    return variantStats;
  },
};

// =============================================================================
// ANALYTICS INTEGRATION
// =============================================================================

const AnalyticsService = {
  /**
   * Generate tracking script
   */
  getTrackingScript(config) {
    const scripts = [];
    
    // Google Analytics 4
    if (config.ga4Id) {
      scripts.push(`
        <script async src="https://www.googletagmanager.com/gtag/js?id=${config.ga4Id}"></script>
        <script>
          window.dataLayer = window.dataLayer || [];
          function gtag(){dataLayer.push(arguments);}
          gtag('js', new Date());
          gtag('config', '${config.ga4Id}');
        </script>
      `);
    }
    
    // Facebook Pixel
    if (config.fbPixelId) {
      scripts.push(`
        <script>
          !function(f,b,e,v,n,t,s)
          {if(f.fbq)return;n=f.fbq=function(){n.callMethod?
          n.callMethod.apply(n,arguments):n.queue.push(arguments)};
          if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
          n.queue=[];t=b.createElement(e);t.async=!0;
          t.src=v;s=b.getElementsByTagName(e)[0];
          s.parentNode.insertBefore(t,s)}(window, document,'script',
          'https://connect.facebook.net/en_US/fbevents.js');
          fbq('init', '${config.fbPixelId}');
          fbq('track', 'PageView');
        </script>
      `);
    }
    
    // Google Tag Manager
    if (config.gtmId) {
      scripts.push(`
        <script>(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
        new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
        j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
        'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
        })(window,document,'script','dataLayer','${config.gtmId}');</script>
      `);
    }
    
    return scripts.join('\n');
  },
  
  /**
   * E-commerce tracking events
   */
  getEcommerceEvents() {
    return {
      viewItem: (product) => `gtag('event', 'view_item', ${JSON.stringify({
        currency: 'INR',
        value: product.price,
        items: [{ item_id: product.sku, item_name: product.name, price: product.price }]
      })});`,
      
      addToCart: (product, quantity) => `gtag('event', 'add_to_cart', ${JSON.stringify({
        currency: 'INR',
        value: product.price * quantity,
        items: [{ item_id: product.sku, item_name: product.name, price: product.price, quantity }]
      })});`,
      
      purchase: (order) => `gtag('event', 'purchase', ${JSON.stringify({
        transaction_id: order.orderNumber,
        currency: 'INR',
        value: order.total,
        items: order.items.map(i => ({ item_id: i.sku, item_name: i.name, price: i.price, quantity: i.quantity }))
      })});`,
    };
  },
};

// =============================================================================
// HELPER FUNCTIONS
// =============================================================================

function generateStructuredData(page) {
  const baseUrl = process.env.FRONTEND_URL;
  
  if (page.type === 'product') {
    return {
      '@context': 'https://schema.org',
      '@type': 'Product',
      name: page.title,
      description: page.seoDescription,
      image: page.featuredImage,
      brand: { '@type': 'Brand', name: 'Welnaceuticals' },
      offers: {
        '@type': 'Offer',
        price: page.price,
        priceCurrency: 'INR',
        availability: 'https://schema.org/InStock',
      },
    };
  }
  
  return {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: page.title,
    description: page.seoDescription,
    url: `${baseUrl}${page.slug}`,
  };
}

function generateSitemapXML(urls) {
  const urlsXml = urls.map(u => `
    <url>
      <loc>${u.loc}</loc>
      ${u.lastmod ? `<lastmod>${new Date(u.lastmod).toISOString()}</lastmod>` : ''}
      ${u.changefreq ? `<changefreq>${u.changefreq}</changefreq>` : ''}
      ${u.priority ? `<priority>${u.priority}</priority>` : ''}
    </url>
  `).join('');
  
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urlsXml}
</urlset>`;
}

function hashString(str) {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash;
  }
  return Math.abs(hash);
}

// =============================================================================
// EXPORTS
// =============================================================================

module.exports = {
  PAGE_TEMPLATES,
  COMPONENTS,
  SEOService,
  ABTestingService,
  AnalyticsService,
};
