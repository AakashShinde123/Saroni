/**
 * MEDIA CAMPAIGN MANAGER SERVICE
 * Welnaceuticals
 * 
 * Platforms:
 * - Google Ads
 * - Meta Ads (Facebook/Instagram)
 * - LinkedIn Ads
 * - YouTube Ads
 * - Programmatic (DV360)
 * 
 * Features:
 * - Campaign Creation & Management
 * - Audience Targeting
 * - Budget Management
 * - Performance Tracking
 * - A/B Testing
 * - Automated Optimization
 * - ROI Analytics
 */

const axios = require('axios');

// =============================================================================
// GOOGLE ADS
// =============================================================================

class GoogleAdsService {
  constructor() {
    this.customerId = process.env.GOOGLE_ADS_CUSTOMER_ID;
    this.developerToken = process.env.GOOGLE_ADS_DEV_TOKEN;
    this.accessToken = process.env.GOOGLE_ADS_ACCESS_TOKEN;
    this.baseUrl = 'https://googleads.googleapis.com/v14';
  }

  /**
   * Create Search Campaign
   */
  async createSearchCampaign(campaignData) {
    const campaign = {
      name: campaignData.name,
      advertisingChannelType: 'SEARCH',
      status: campaignData.status || 'PAUSED',
      campaignBudget: await this.createBudget(campaignData.dailyBudget),
      biddingStrategyType: campaignData.biddingStrategy || 'MAXIMIZE_CONVERSIONS',
      startDate: formatGoogleDate(campaignData.startDate),
      endDate: campaignData.endDate ? formatGoogleDate(campaignData.endDate) : null,
      networkSettings: {
        targetGoogleSearch: true,
        targetSearchNetwork: campaignData.searchPartners || false,
        targetContentNetwork: false,
      },
      geoTargetTypeSetting: {
        positiveGeoTargetType: 'PRESENCE',
      },
    };

    return this.makeRequest('campaigns:mutate', { operations: [{ create: campaign }] });
  }

  /**
   * Create Display Campaign
   */
  async createDisplayCampaign(campaignData) {
    const campaign = {
      name: campaignData.name,
      advertisingChannelType: 'DISPLAY',
      status: 'PAUSED',
      campaignBudget: await this.createBudget(campaignData.dailyBudget),
      biddingStrategyType: 'TARGET_CPA',
      targetCpa: { targetCpaMicros: campaignData.targetCpa * 1000000 },
    };

    return this.makeRequest('campaigns:mutate', { operations: [{ create: campaign }] });
  }

  /**
   * Create Performance Max Campaign
   */
  async createPMaxCampaign(campaignData) {
    const campaign = {
      name: campaignData.name,
      advertisingChannelType: 'PERFORMANCE_MAX',
      status: 'PAUSED',
      campaignBudget: await this.createBudget(campaignData.dailyBudget),
      biddingStrategyType: 'MAXIMIZE_CONVERSION_VALUE',
      urlExpansionOptOut: false,
    };

    return this.makeRequest('campaigns:mutate', { operations: [{ create: campaign }] });
  }

  /**
   * Create Budget
   */
  async createBudget(dailyBudgetInr) {
    const budget = {
      name: `Budget_${Date.now()}`,
      amountMicros: dailyBudgetInr * 1000000,
      deliveryMethod: 'STANDARD',
    };

    const result = await this.makeRequest('campaignBudgets:mutate', { operations: [{ create: budget }] });
    return result.results[0].resourceName;
  }

  /**
   * Create Ad Group
   */
  async createAdGroup(campaignId, adGroupData) {
    const adGroup = {
      name: adGroupData.name,
      campaign: `customers/${this.customerId}/campaigns/${campaignId}`,
      status: 'ENABLED',
      type: adGroupData.type || 'SEARCH_STANDARD',
      cpcBidMicros: adGroupData.bidAmount * 1000000,
    };

    return this.makeRequest('adGroups:mutate', { operations: [{ create: adGroup }] });
  }

  /**
   * Add Keywords
   */
  async addKeywords(adGroupId, keywords) {
    const operations = keywords.map(kw => ({
      create: {
        adGroup: `customers/${this.customerId}/adGroups/${adGroupId}`,
        keywordInfo: {
          text: kw.text,
          matchType: kw.matchType || 'BROAD',
        },
        status: 'ENABLED',
      },
    }));

    return this.makeRequest('adGroupCriteria:mutate', { operations });
  }

  /**
   * Create Responsive Search Ad
   */
  async createResponsiveSearchAd(adGroupId, adData) {
    const ad = {
      adGroup: `customers/${this.customerId}/adGroups/${adGroupId}`,
      responsiveSearchAd: {
        headlines: adData.headlines.map(h => ({ text: h })),
        descriptions: adData.descriptions.map(d => ({ text: d })),
        finalUrls: adData.finalUrls,
        path1: adData.path1,
        path2: adData.path2,
      },
      status: 'ENABLED',
    };

    return this.makeRequest('adGroupAds:mutate', { operations: [{ create: ad }] });
  }

  /**
   * Get Campaign Performance
   */
  async getCampaignPerformance(campaignId, dateRange) {
    const query = `
      SELECT
        campaign.id,
        campaign.name,
        metrics.impressions,
        metrics.clicks,
        metrics.cost_micros,
        metrics.conversions,
        metrics.conversions_value,
        metrics.ctr,
        metrics.average_cpc
      FROM campaign
      WHERE campaign.id = ${campaignId}
      AND segments.date BETWEEN '${dateRange.start}' AND '${dateRange.end}'
    `;

    return this.makeRequest('googleAds:searchStream', { query });
  }

  /**
   * Make API Request
   */
  async makeRequest(endpoint, body) {
    try {
      const response = await axios.post(
        `${this.baseUrl}/customers/${this.customerId}/${endpoint}`,
        body,
        {
          headers: {
            'Authorization': `Bearer ${this.accessToken}`,
            'developer-token': this.developerToken,
            'Content-Type': 'application/json',
          },
        }
      );
      return response.data;
    } catch (error) {
      console.error('Google Ads API error:', error.response?.data || error.message);
      throw error;
    }
  }
}

// =============================================================================
// META ADS (FACEBOOK / INSTAGRAM)
// =============================================================================

class MetaAdsService {
  constructor() {
    this.accessToken = process.env.META_ADS_ACCESS_TOKEN;
    this.adAccountId = process.env.META_AD_ACCOUNT_ID;
    this.baseUrl = 'https://graph.facebook.com/v18.0';
  }

  /**
   * Create Campaign
   */
  async createCampaign(campaignData) {
    try {
      const response = await axios.post(
        `${this.baseUrl}/act_${this.adAccountId}/campaigns`,
        {
          name: campaignData.name,
          objective: mapMetaObjective(campaignData.objective),
          status: 'PAUSED',
          special_ad_categories: campaignData.specialCategories || [],
          access_token: this.accessToken,
        }
      );

      return {
        success: true,
        campaignId: response.data.id,
      };
    } catch (error) {
      console.error('Meta campaign error:', error.response?.data || error.message);
      throw error;
    }
  }

  /**
   * Create Ad Set (Audience + Budget)
   */
  async createAdSet(campaignId, adSetData) {
    try {
      const response = await axios.post(
        `${this.baseUrl}/act_${this.adAccountId}/adsets`,
        {
          name: adSetData.name,
          campaign_id: campaignId,
          billing_event: 'IMPRESSIONS',
          optimization_goal: adSetData.optimizationGoal || 'LINK_CLICKS',
          bid_strategy: adSetData.bidStrategy || 'LOWEST_COST_WITHOUT_CAP',
          daily_budget: adSetData.dailyBudget * 100, // In paise/cents
          targeting: adSetData.targeting,
          start_time: adSetData.startTime,
          end_time: adSetData.endTime,
          status: 'PAUSED',
          access_token: this.accessToken,
        }
      );

      return {
        success: true,
        adSetId: response.data.id,
      };
    } catch (error) {
      throw error;
    }
  }

  /**
   * Create Ad Creative
   */
  async createCreative(creativeData) {
    try {
      const response = await axios.post(
        `${this.baseUrl}/act_${this.adAccountId}/adcreatives`,
        {
          name: creativeData.name,
          object_story_spec: {
            page_id: creativeData.pageId,
            link_data: {
              image_hash: creativeData.imageHash,
              link: creativeData.link,
              message: creativeData.primaryText,
              name: creativeData.headline,
              description: creativeData.description,
              call_to_action: {
                type: creativeData.ctaType || 'LEARN_MORE',
              },
            },
          },
          access_token: this.accessToken,
        }
      );

      return {
        success: true,
        creativeId: response.data.id,
      };
    } catch (error) {
      throw error;
    }
  }

  /**
   * Create Ad
   */
  async createAd(adSetId, creativeId, name) {
    try {
      const response = await axios.post(
        `${this.baseUrl}/act_${this.adAccountId}/ads`,
        {
          name,
          adset_id: adSetId,
          creative: { creative_id: creativeId },
          status: 'PAUSED',
          access_token: this.accessToken,
        }
      );

      return {
        success: true,
        adId: response.data.id,
      };
    } catch (error) {
      throw error;
    }
  }

  /**
   * Upload Image
   */
  async uploadImage(imageUrl) {
    try {
      const response = await axios.post(
        `${this.baseUrl}/act_${this.adAccountId}/adimages`,
        {
          url: imageUrl,
          access_token: this.accessToken,
        }
      );

      const images = response.data.images;
      const imageHash = Object.values(images)[0].hash;
      return imageHash;
    } catch (error) {
      throw error;
    }
  }

  /**
   * Create Custom Audience
   */
  async createCustomAudience(audienceData) {
    try {
      const response = await axios.post(
        `${this.baseUrl}/act_${this.adAccountId}/customaudiences`,
        {
          name: audienceData.name,
          subtype: audienceData.subtype || 'CUSTOM',
          description: audienceData.description,
          customer_file_source: audienceData.source || 'USER_PROVIDED_ONLY',
          access_token: this.accessToken,
        }
      );

      return {
        success: true,
        audienceId: response.data.id,
      };
    } catch (error) {
      throw error;
    }
  }

  /**
   * Create Lookalike Audience
   */
  async createLookalikeAudience(sourceAudienceId, options) {
    try {
      const response = await axios.post(
        `${this.baseUrl}/act_${this.adAccountId}/customaudiences`,
        {
          name: options.name,
          subtype: 'LOOKALIKE',
          origin_audience_id: sourceAudienceId,
          lookalike_spec: JSON.stringify({
            type: 'similarity',
            country: options.country || 'IN',
            ratio: options.ratio || 0.01, // 1% lookalike
          }),
          access_token: this.accessToken,
        }
      );

      return {
        success: true,
        audienceId: response.data.id,
      };
    } catch (error) {
      throw error;
    }
  }

  /**
   * Get Campaign Insights
   */
  async getCampaignInsights(campaignId, dateRange) {
    try {
      const response = await axios.get(
        `${this.baseUrl}/${campaignId}/insights`,
        {
          params: {
            fields: 'impressions,reach,clicks,spend,cpc,cpm,ctr,conversions,cost_per_conversion,roas',
            time_range: JSON.stringify({ since: dateRange.start, until: dateRange.end }),
            access_token: this.accessToken,
          },
        }
      );

      return response.data.data[0];
    } catch (error) {
      throw error;
    }
  }
}

// =============================================================================
// LINKEDIN ADS
// =============================================================================

class LinkedInAdsService {
  constructor() {
    this.accessToken = process.env.LINKEDIN_ADS_ACCESS_TOKEN;
    this.adAccountId = process.env.LINKEDIN_AD_ACCOUNT_ID;
    this.baseUrl = 'https://api.linkedin.com/v2';
  }

  /**
   * Create Campaign Group
   */
  async createCampaignGroup(data) {
    try {
      const response = await axios.post(
        `${this.baseUrl}/adCampaignGroupsV2`,
        {
          account: `urn:li:sponsoredAccount:${this.adAccountId}`,
          name: data.name,
          status: 'DRAFT',
          runSchedule: {
            start: data.startDate,
            end: data.endDate,
          },
          totalBudget: {
            amount: data.totalBudget.toString(),
            currencyCode: 'INR',
          },
        },
        {
          headers: {
            'Authorization': `Bearer ${this.accessToken}`,
            'Content-Type': 'application/json',
          },
        }
      );

      return { success: true, groupId: response.data.id };
    } catch (error) {
      throw error;
    }
  }

  /**
   * Create Campaign
   */
  async createCampaign(campaignGroupId, data) {
    try {
      const response = await axios.post(
        `${this.baseUrl}/adCampaignsV2`,
        {
          account: `urn:li:sponsoredAccount:${this.adAccountId}`,
          campaignGroup: `urn:li:sponsoredCampaignGroup:${campaignGroupId}`,
          name: data.name,
          status: 'DRAFT',
          type: data.type || 'SPONSORED_UPDATES',
          costType: data.costType || 'CPM',
          dailyBudget: {
            amount: data.dailyBudget.toString(),
            currencyCode: 'INR',
          },
          unitCost: {
            amount: data.bidAmount.toString(),
            currencyCode: 'INR',
          },
          targetingCriteria: data.targeting,
          creativeSelection: 'OPTIMIZED',
        },
        {
          headers: {
            'Authorization': `Bearer ${this.accessToken}`,
            'Content-Type': 'application/json',
          },
        }
      );

      return { success: true, campaignId: response.data.id };
    } catch (error) {
      throw error;
    }
  }

  /**
   * Get Campaign Analytics
   */
  async getCampaignAnalytics(campaignId, dateRange) {
    try {
      const response = await axios.get(
        `${this.baseUrl}/adAnalyticsV2`,
        {
          params: {
            q: 'analytics',
            pivot: 'CAMPAIGN',
            campaigns: `urn:li:sponsoredCampaign:${campaignId}`,
            dateRange: {
              start: { year: dateRange.startYear, month: dateRange.startMonth, day: dateRange.startDay },
              end: { year: dateRange.endYear, month: dateRange.endMonth, day: dateRange.endDay },
            },
            fields: 'impressions,clicks,costInLocalCurrency,conversions',
          },
          headers: {
            'Authorization': `Bearer ${this.accessToken}`,
          },
        }
      );

      return response.data.elements;
    } catch (error) {
      throw error;
    }
  }
}

// =============================================================================
// CAMPAIGN MANAGER (UNIFIED)
// =============================================================================

class CampaignManager {
  constructor() {
    this.googleAds = new GoogleAdsService();
    this.metaAds = new MetaAdsService();
    this.linkedInAds = new LinkedInAdsService();
  }

  /**
   * Create Multi-Platform Campaign
   */
  async createCampaign(campaignConfig) {
    const results = {};

    if (campaignConfig.platforms.includes('google')) {
      try {
        results.google = await this.googleAds.createSearchCampaign(campaignConfig.google);
      } catch (e) {
        results.google = { error: e.message };
      }
    }

    if (campaignConfig.platforms.includes('meta')) {
      try {
        results.meta = await this.metaAds.createCampaign(campaignConfig.meta);
      } catch (e) {
        results.meta = { error: e.message };
      }
    }

    if (campaignConfig.platforms.includes('linkedin')) {
      try {
        results.linkedin = await this.linkedInAds.createCampaignGroup(campaignConfig.linkedin);
      } catch (e) {
        results.linkedin = { error: e.message };
      }
    }

    return results;
  }

  /**
   * Get Unified Analytics
   */
  async getUnifiedAnalytics(campaignIds, dateRange) {
    const analytics = {
      totalSpend: 0,
      totalImpressions: 0,
      totalClicks: 0,
      totalConversions: 0,
      platforms: {},
    };

    // Aggregate from each platform
    for (const [platform, id] of Object.entries(campaignIds)) {
      try {
        let data;
        switch (platform) {
          case 'google':
            data = await this.googleAds.getCampaignPerformance(id, dateRange);
            break;
          case 'meta':
            data = await this.metaAds.getCampaignInsights(id, dateRange);
            break;
          case 'linkedin':
            data = await this.linkedInAds.getCampaignAnalytics(id, dateRange);
            break;
        }
        
        analytics.platforms[platform] = data;
        // Aggregate metrics
        if (data) {
          analytics.totalSpend += parseFloat(data.spend || data.cost_micros / 1000000 || 0);
          analytics.totalImpressions += parseInt(data.impressions || 0);
          analytics.totalClicks += parseInt(data.clicks || 0);
          analytics.totalConversions += parseFloat(data.conversions || 0);
        }
      } catch (e) {
        analytics.platforms[platform] = { error: e.message };
      }
    }

    // Calculate aggregate metrics
    analytics.ctr = analytics.totalImpressions > 0 
      ? (analytics.totalClicks / analytics.totalImpressions * 100).toFixed(2) 
      : 0;
    analytics.cpc = analytics.totalClicks > 0 
      ? (analytics.totalSpend / analytics.totalClicks).toFixed(2) 
      : 0;
    analytics.costPerConversion = analytics.totalConversions > 0 
      ? (analytics.totalSpend / analytics.totalConversions).toFixed(2) 
      : 0;

    return analytics;
  }

  /**
   * Budget Optimizer
   */
  async optimizeBudget(campaignIds, totalBudget, optimizationGoal = 'conversions') {
    const analytics = await this.getUnifiedAnalytics(campaignIds, getLast7Days());
    
    const platformScores = {};
    let totalScore = 0;

    for (const [platform, data] of Object.entries(analytics.platforms)) {
      if (data && !data.error) {
        let score;
        switch (optimizationGoal) {
          case 'conversions':
            score = parseFloat(data.conversions || 0) / Math.max(parseFloat(data.spend || 1), 1);
            break;
          case 'clicks':
            score = parseInt(data.clicks || 0) / Math.max(parseFloat(data.spend || 1), 1);
            break;
          case 'impressions':
            score = parseInt(data.impressions || 0) / Math.max(parseFloat(data.spend || 1), 1);
            break;
        }
        platformScores[platform] = score;
        totalScore += score;
      }
    }

    // Allocate budget proportionally
    const budgetAllocation = {};
    for (const [platform, score] of Object.entries(platformScores)) {
      budgetAllocation[platform] = totalScore > 0 
        ? Math.round(totalBudget * (score / totalScore)) 
        : Math.round(totalBudget / Object.keys(platformScores).length);
    }

    return {
      recommendation: budgetAllocation,
      basedOn: optimizationGoal,
      scores: platformScores,
    };
  }
}

// =============================================================================
// HELPER FUNCTIONS
// =============================================================================

function formatGoogleDate(date) {
  const d = new Date(date);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function mapMetaObjective(objective) {
  const mapping = {
    awareness: 'BRAND_AWARENESS',
    traffic: 'LINK_CLICKS',
    engagement: 'POST_ENGAGEMENT',
    leads: 'LEAD_GENERATION',
    conversions: 'CONVERSIONS',
    sales: 'PRODUCT_CATALOG_SALES',
  };
  return mapping[objective] || 'LINK_CLICKS';
}

function getLast7Days() {
  const end = new Date();
  const start = new Date();
  start.setDate(start.getDate() - 7);
  return {
    start: start.toISOString().split('T')[0],
    end: end.toISOString().split('T')[0],
  };
}

// =============================================================================
// EXPORTS
// =============================================================================

module.exports = {
  GoogleAdsService,
  MetaAdsService,
  LinkedInAdsService,
  CampaignManager,
  campaignManager: new CampaignManager(),
};
