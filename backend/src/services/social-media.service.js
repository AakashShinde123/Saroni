/**
 * SOCIAL MEDIA MANAGEMENT SERVICE
 * Welnaceuticals
 * 
 * Supported Platforms:
 * - Facebook / Instagram (Meta Business Suite)
 * - Twitter/X
 * - LinkedIn
 * - YouTube
 * - Pinterest
 * 
 * Features:
 * - Multi-platform posting
 * - Content scheduling
 * - Analytics & Insights
 * - Hashtag suggestions
 * - Content calendar
 * - AI content generation
 */

const axios = require('axios');

// =============================================================================
// FACEBOOK / INSTAGRAM (META)
// =============================================================================

class MetaService {
  constructor() {
    this.accessToken = process.env.META_ACCESS_TOKEN;
    this.pageId = process.env.META_PAGE_ID;
    this.instagramId = process.env.META_INSTAGRAM_ID;
    this.baseUrl = 'https://graph.facebook.com/v18.0';
  }

  /**
   * Post to Facebook Page
   */
  async postToFacebook(content, options = {}) {
    try {
      const endpoint = options.mediaUrl 
        ? `${this.baseUrl}/${this.pageId}/photos`
        : `${this.baseUrl}/${this.pageId}/feed`;
      
      const response = await axios.post(endpoint, {
        message: content.text,
        ...(options.mediaUrl ? { url: options.mediaUrl } : {}),
        ...(options.link ? { link: options.link } : {}),
        access_token: this.accessToken,
        ...(options.scheduledTime ? { scheduled_publish_time: Math.floor(options.scheduledTime.getTime() / 1000), published: false } : {}),
      });

      return {
        success: true,
        platform: 'facebook',
        postId: response.data.id || response.data.post_id,
      };
    } catch (error) {
      console.error('Facebook post error:', error.response?.data || error.message);
      throw new Error('Failed to post to Facebook');
    }
  }

  /**
   * Post to Instagram
   */
  async postToInstagram(content, mediaUrl, options = {}) {
    try {
      // Step 1: Create media container
      const containerResponse = await axios.post(
        `${this.baseUrl}/${this.instagramId}/media`,
        {
          image_url: mediaUrl,
          caption: content.text,
          access_token: this.accessToken,
        }
      );

      const containerId = containerResponse.data.id;

      // Step 2: Publish media
      const publishResponse = await axios.post(
        `${this.baseUrl}/${this.instagramId}/media_publish`,
        {
          creation_id: containerId,
          access_token: this.accessToken,
        }
      );

      return {
        success: true,
        platform: 'instagram',
        postId: publishResponse.data.id,
      };
    } catch (error) {
      console.error('Instagram post error:', error.response?.data || error.message);
      throw new Error('Failed to post to Instagram');
    }
  }

  /**
   * Get Page Insights
   */
  async getInsights(period = 'day', metrics = ['page_impressions', 'page_engaged_users']) {
    try {
      const response = await axios.get(
        `${this.baseUrl}/${this.pageId}/insights`,
        {
          params: {
            metric: metrics.join(','),
            period,
            access_token: this.accessToken,
          },
        }
      );

      return {
        success: true,
        insights: response.data.data,
      };
    } catch (error) {
      throw new Error('Failed to get insights');
    }
  }

  /**
   * Get Post Performance
   */
  async getPostInsights(postId) {
    try {
      const response = await axios.get(
        `${this.baseUrl}/${postId}/insights`,
        {
          params: {
            metric: 'post_impressions,post_engaged_users,post_clicks',
            access_token: this.accessToken,
          },
        }
      );

      return response.data.data;
    } catch (error) {
      throw new Error('Failed to get post insights');
    }
  }
}

// =============================================================================
// TWITTER / X
// =============================================================================

class TwitterService {
  constructor() {
    this.apiKey = process.env.TWITTER_API_KEY;
    this.apiSecret = process.env.TWITTER_API_SECRET;
    this.accessToken = process.env.TWITTER_ACCESS_TOKEN;
    this.accessSecret = process.env.TWITTER_ACCESS_SECRET;
    this.bearerToken = process.env.TWITTER_BEARER_TOKEN;
    this.baseUrl = 'https://api.twitter.com/2';
  }

  /**
   * Post Tweet
   */
  async postTweet(text, options = {}) {
    try {
      const response = await axios.post(
        `${this.baseUrl}/tweets`,
        {
          text,
          ...(options.mediaIds ? { media: { media_ids: options.mediaIds } } : {}),
          ...(options.replyTo ? { reply: { in_reply_to_tweet_id: options.replyTo } } : {}),
        },
        {
          headers: {
            'Authorization': `Bearer ${this.bearerToken}`,
            'Content-Type': 'application/json',
          },
        }
      );

      return {
        success: true,
        platform: 'twitter',
        tweetId: response.data.data.id,
      };
    } catch (error) {
      console.error('Twitter post error:', error.response?.data || error.message);
      throw new Error('Failed to post tweet');
    }
  }

  /**
   * Upload Media
   */
  async uploadMedia(mediaUrl) {
    // Twitter requires OAuth 1.0a for media upload
    // Implementation would use oauth-1.0a library
    throw new Error('Media upload requires OAuth 1.0a implementation');
  }

  /**
   * Get Tweet Metrics
   */
  async getTweetMetrics(tweetId) {
    try {
      const response = await axios.get(
        `${this.baseUrl}/tweets/${tweetId}`,
        {
          params: {
            'tweet.fields': 'public_metrics,organic_metrics',
          },
          headers: {
            'Authorization': `Bearer ${this.bearerToken}`,
          },
        }
      );

      return response.data.data.public_metrics;
    } catch (error) {
      throw new Error('Failed to get tweet metrics');
    }
  }
}

// =============================================================================
// LINKEDIN
// =============================================================================

class LinkedInService {
  constructor() {
    this.accessToken = process.env.LINKEDIN_ACCESS_TOKEN;
    this.organizationId = process.env.LINKEDIN_ORG_ID;
    this.baseUrl = 'https://api.linkedin.com/v2';
  }

  /**
   * Post to Company Page
   */
  async postToCompany(content, options = {}) {
    try {
      const postBody = {
        author: `urn:li:organization:${this.organizationId}`,
        lifecycleState: 'PUBLISHED',
        specificContent: {
          'com.linkedin.ugc.ShareContent': {
            shareCommentary: { text: content.text },
            shareMediaCategory: options.mediaUrl ? 'IMAGE' : 'NONE',
            ...(options.mediaUrl ? {
              media: [{
                status: 'READY',
                originalUrl: options.mediaUrl,
              }],
            } : {}),
          },
        },
        visibility: { 'com.linkedin.ugc.MemberNetworkVisibility': 'PUBLIC' },
      };

      const response = await axios.post(
        `${this.baseUrl}/ugcPosts`,
        postBody,
        {
          headers: {
            'Authorization': `Bearer ${this.accessToken}`,
            'Content-Type': 'application/json',
            'X-Restli-Protocol-Version': '2.0.0',
          },
        }
      );

      return {
        success: true,
        platform: 'linkedin',
        postId: response.data.id,
      };
    } catch (error) {
      console.error('LinkedIn post error:', error.response?.data || error.message);
      throw new Error('Failed to post to LinkedIn');
    }
  }

  /**
   * Get Company Statistics
   */
  async getCompanyStats() {
    try {
      const response = await axios.get(
        `${this.baseUrl}/organizationalEntityShareStatistics`,
        {
          params: {
            q: 'organizationalEntity',
            organizationalEntity: `urn:li:organization:${this.organizationId}`,
          },
          headers: {
            'Authorization': `Bearer ${this.accessToken}`,
          },
        }
      );

      return response.data.elements;
    } catch (error) {
      throw new Error('Failed to get company stats');
    }
  }
}

// =============================================================================
// YOUTUBE
// =============================================================================

class YouTubeService {
  constructor() {
    this.apiKey = process.env.YOUTUBE_API_KEY;
    this.accessToken = process.env.YOUTUBE_ACCESS_TOKEN;
    this.channelId = process.env.YOUTUBE_CHANNEL_ID;
    this.baseUrl = 'https://www.googleapis.com/youtube/v3';
  }

  /**
   * Upload Video
   */
  async uploadVideo(videoFile, metadata) {
    // YouTube upload requires resumable upload API
    // This is a simplified version
    throw new Error('Video upload requires resumable upload implementation');
  }

  /**
   * Update Video Metadata
   */
  async updateVideo(videoId, metadata) {
    try {
      const response = await axios.put(
        `${this.baseUrl}/videos`,
        {
          id: videoId,
          snippet: {
            title: metadata.title,
            description: metadata.description,
            tags: metadata.tags,
            categoryId: metadata.categoryId || '22', // People & Blogs
          },
        },
        {
          params: { part: 'snippet' },
          headers: {
            'Authorization': `Bearer ${this.accessToken}`,
            'Content-Type': 'application/json',
          },
        }
      );

      return { success: true, video: response.data };
    } catch (error) {
      throw new Error('Failed to update video');
    }
  }

  /**
   * Get Channel Analytics
   */
  async getAnalytics(startDate, endDate) {
    try {
      const response = await axios.get(
        'https://youtubeanalytics.googleapis.com/v2/reports',
        {
          params: {
            ids: `channel==${this.channelId}`,
            startDate,
            endDate,
            metrics: 'views,estimatedMinutesWatched,subscribersGained',
            dimensions: 'day',
          },
          headers: {
            'Authorization': `Bearer ${this.accessToken}`,
          },
        }
      );

      return response.data;
    } catch (error) {
      throw new Error('Failed to get analytics');
    }
  }

  /**
   * Get Video Performance
   */
  async getVideoStats(videoId) {
    try {
      const response = await axios.get(
        `${this.baseUrl}/videos`,
        {
          params: {
            id: videoId,
            part: 'statistics,snippet',
            key: this.apiKey,
          },
        }
      );

      return response.data.items[0];
    } catch (error) {
      throw new Error('Failed to get video stats');
    }
  }
}

// =============================================================================
// PINTEREST
// =============================================================================

class PinterestService {
  constructor() {
    this.accessToken = process.env.PINTEREST_ACCESS_TOKEN;
    this.baseUrl = 'https://api.pinterest.com/v5';
  }

  /**
   * Create Pin
   */
  async createPin(boardId, content, mediaUrl) {
    try {
      const response = await axios.post(
        `${this.baseUrl}/pins`,
        {
          board_id: boardId,
          title: content.title,
          description: content.description,
          link: content.link,
          media_source: {
            source_type: 'image_url',
            url: mediaUrl,
          },
        },
        {
          headers: {
            'Authorization': `Bearer ${this.accessToken}`,
            'Content-Type': 'application/json',
          },
        }
      );

      return {
        success: true,
        platform: 'pinterest',
        pinId: response.data.id,
      };
    } catch (error) {
      console.error('Pinterest error:', error.response?.data || error.message);
      throw new Error('Failed to create pin');
    }
  }

  /**
   * Get Pin Analytics
   */
  async getPinAnalytics(pinId) {
    try {
      const response = await axios.get(
        `${this.baseUrl}/pins/${pinId}/analytics`,
        {
          params: {
            start_date: getDateNDaysAgo(30),
            end_date: getToday(),
            metric_types: 'IMPRESSION,SAVE,PIN_CLICK,OUTBOUND_CLICK',
          },
          headers: {
            'Authorization': `Bearer ${this.accessToken}`,
          },
        }
      );

      return response.data;
    } catch (error) {
      throw new Error('Failed to get pin analytics');
    }
  }
}

// =============================================================================
// CONTENT GENERATION (AI)
// =============================================================================

const ContentGenerator = {
  /**
   * Generate social media content
   */
  async generateContent(anthropic, params) {
    const { productName, productBenefits, platform, tone, includeHashtags } = params;
    
    const platformLimits = {
      twitter: 280,
      instagram: 2200,
      facebook: 500,
      linkedin: 700,
    };
    
    const prompt = `Create a ${platform} post for ${productName}.
Benefits: ${productBenefits.join(', ')}
Tone: ${tone || 'professional yet friendly'}
Character limit: ${platformLimits[platform] || 500}
${includeHashtags ? 'Include relevant hashtags.' : 'No hashtags needed.'}

The post should be engaging and encourage interaction.`;

    const response = await anthropic.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 500,
      messages: [{ role: 'user', content: prompt }],
    });

    return response.content[0].text;
  },

  /**
   * Generate hashtag suggestions
   */
  async suggestHashtags(anthropic, content, platform, count = 10) {
    const prompt = `Suggest ${count} relevant hashtags for this ${platform} post about Ayurvedic wellness products:

"${content}"

Return only hashtags, one per line, most relevant first. Include a mix of popular and niche hashtags.`;

    const response = await anthropic.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 200,
      messages: [{ role: 'user', content: prompt }],
    });

    return response.content[0].text.split('\n').filter(h => h.startsWith('#'));
  },

  /**
   * Generate content calendar
   */
  async generateCalendar(anthropic, params) {
    const { duration, postsPerWeek, themes, products } = params;
    
    const prompt = `Create a ${duration}-week social media content calendar for an Ayurvedic wellness brand.
Posts per week: ${postsPerWeek}
Themes to cover: ${themes.join(', ')}
Products to feature: ${products.join(', ')}

For each post, provide:
1. Day and platform
2. Content type (educational, promotional, testimonial, etc.)
3. Topic/theme
4. Brief content idea

Format as a structured calendar.`;

    const response = await anthropic.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 2000,
      messages: [{ role: 'user', content: prompt }],
    });

    return response.content[0].text;
  },
};

// =============================================================================
// UNIFIED SOCIAL MEDIA SERVICE
// =============================================================================

class SocialMediaService {
  constructor() {
    this.meta = new MetaService();
    this.twitter = new TwitterService();
    this.linkedin = new LinkedInService();
    this.youtube = new YouTubeService();
    this.pinterest = new PinterestService();
  }

  /**
   * Post to multiple platforms
   */
  async postToMultiple(content, platforms, options = {}) {
    const results = [];
    
    for (const platform of platforms) {
      try {
        let result;
        switch (platform) {
          case 'facebook':
            result = await this.meta.postToFacebook(content, options);
            break;
          case 'instagram':
            if (!options.mediaUrl) throw new Error('Instagram requires media');
            result = await this.meta.postToInstagram(content, options.mediaUrl, options);
            break;
          case 'twitter':
            result = await this.twitter.postTweet(content.text, options);
            break;
          case 'linkedin':
            result = await this.linkedin.postToCompany(content, options);
            break;
          case 'pinterest':
            if (!options.mediaUrl || !options.boardId) throw new Error('Pinterest requires media and board');
            result = await this.pinterest.createPin(options.boardId, content, options.mediaUrl);
            break;
        }
        results.push({ platform, success: true, ...result });
      } catch (error) {
        results.push({ platform, success: false, error: error.message });
      }
    }
    
    return results;
  }

  /**
   * Get unified analytics
   */
  async getUnifiedAnalytics(startDate, endDate) {
    const analytics = {};
    
    try {
      analytics.facebook = await this.meta.getInsights('day');
    } catch (e) {
      analytics.facebook = { error: e.message };
    }
    
    try {
      analytics.linkedin = await this.linkedin.getCompanyStats();
    } catch (e) {
      analytics.linkedin = { error: e.message };
    }
    
    try {
      analytics.youtube = await this.youtube.getAnalytics(startDate, endDate);
    } catch (e) {
      analytics.youtube = { error: e.message };
    }
    
    return analytics;
  }
}

// =============================================================================
// HELPER FUNCTIONS
// =============================================================================

function getDateNDaysAgo(n) {
  const date = new Date();
  date.setDate(date.getDate() - n);
  return date.toISOString().split('T')[0];
}

function getToday() {
  return new Date().toISOString().split('T')[0];
}

// =============================================================================
// EXPORTS
// =============================================================================

module.exports = {
  MetaService,
  TwitterService,
  LinkedInService,
  YouTubeService,
  PinterestService,
  ContentGenerator,
  SocialMediaService,
  socialMedia: new SocialMediaService(),
};
