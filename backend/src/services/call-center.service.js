/**
 * CALL CENTER INTEGRATION SERVICE
 * Welnaceuticals
 * 
 * Supported Providers:
 * - Exotel (Primary - Voice & SMS)
 * - Wati (WhatsApp Business)
 * - Knowlarity (IVR & Cloud Telephony)
 * - Ozonetel (Contact Center)
 * - MyOperator (Virtual Number)
 * - Freshdesk (Ticketing Integration)
 * 
 * Features:
 * - Click-to-Call
 * - IVR Integration
 * - Call Recording
 * - WhatsApp Business API
 * - Ticket Management
 * - Agent Dashboard
 * - Call Analytics
 */

const axios = require('axios');
const crypto = require('crypto');

// =============================================================================
// EXOTEL INTEGRATION
// =============================================================================

class ExotelService {
  constructor() {
    this.apiKey = process.env.EXOTEL_API_KEY;
    this.apiToken = process.env.EXOTEL_API_TOKEN;
    this.sid = process.env.EXOTEL_SID;
    this.subdomain = process.env.EXOTEL_SUBDOMAIN || 'api.exotel.com';
    this.callerId = process.env.EXOTEL_CALLER_ID;
    
    this.baseUrl = `https://${this.apiKey}:${this.apiToken}@${this.subdomain}/v1/Accounts/${this.sid}`;
  }

  /**
   * Initiate click-to-call
   * Connects customer to agent
   */
  async initiateCall(customerPhone, agentPhone, options = {}) {
    try {
      const response = await axios.post(`${this.baseUrl}/Calls/connect.json`, null, {
        params: {
          From: customerPhone,
          To: agentPhone,
          CallerId: this.callerId,
          CallType: 'trans', // transactional
          TimeLimit: options.timeLimit || 3600, // 1 hour max
          TimeOut: options.timeout || 30,
          Record: options.record !== false,
          RecordingChannels: 'dual',
          StatusCallback: options.callbackUrl || process.env.EXOTEL_CALLBACK_URL,
          StatusCallbackEvents: ['terminal', 'answered'],
        },
      });

      return {
        success: true,
        provider: 'exotel',
        callSid: response.data.Call.Sid,
        status: response.data.Call.Status,
        from: response.data.Call.From,
        to: response.data.Call.To,
      };
    } catch (error) {
      console.error('Exotel call error:', error.response?.data || error.message);
      throw new Error('Failed to initiate call');
    }
  }

  /**
   * Get call details
   */
  async getCallDetails(callSid) {
    try {
      const response = await axios.get(`${this.baseUrl}/Calls/${callSid}.json`);
      return {
        success: true,
        call: response.data.Call,
      };
    } catch (error) {
      throw new Error('Failed to get call details');
    }
  }

  /**
   * Get call recording
   */
  async getRecording(callSid) {
    try {
      const response = await axios.get(`${this.baseUrl}/Calls/${callSid}/Recordings.json`);
      return {
        success: true,
        recordings: response.data.Recordings,
      };
    } catch (error) {
      throw new Error('Failed to get recording');
    }
  }

  /**
   * Send SMS via Exotel
   */
  async sendSMS(to, message, options = {}) {
    try {
      const response = await axios.post(`${this.baseUrl}/Sms/send.json`, null, {
        params: {
          From: this.callerId,
          To: to,
          Body: message,
          EncodingType: 'unicode',
          Priority: options.priority || 'normal',
          StatusCallback: options.callbackUrl,
        },
      });

      return {
        success: true,
        provider: 'exotel',
        smsSid: response.data.SMSMessage.Sid,
        status: response.data.SMSMessage.Status,
      };
    } catch (error) {
      console.error('Exotel SMS error:', error.response?.data || error.message);
      throw new Error('Failed to send SMS');
    }
  }

  /**
   * Create IVR campaign
   */
  async createIVRCampaign(name, appId, contacts) {
    try {
      const response = await axios.post(`${this.baseUrl}/Campaigns`, {
        name,
        app_id: appId,
        caller_id: this.callerId,
        contacts: contacts.map(c => ({ number: c })),
        schedule: { type: 'immediate' },
      });

      return {
        success: true,
        campaignId: response.data.campaign_id,
      };
    } catch (error) {
      throw new Error('Failed to create IVR campaign');
    }
  }
}

// =============================================================================
// KNOWLARITY INTEGRATION
// =============================================================================

class KnowlarityService {
  constructor() {
    this.apiKey = process.env.KNOWLARITY_API_KEY;
    this.authToken = process.env.KNOWLARITY_AUTH_TOKEN;
    this.srNumber = process.env.KNOWLARITY_SR_NUMBER; // SuperReceptionist number
    
    this.baseUrl = 'https://kpi.knowlarity.com/Basic/v1';
    this.headers = {
      'x-]api-key': this.apiKey,
      'Authorization': this.authToken,
      'Content-Type': 'application/json',
    };
  }

  /**
   * Click-to-call
   */
  async initiateCall(customerPhone, agentPhone, options = {}) {
    try {
      const response = await axios.post(
        `${this.baseUrl}/account/call/makecall`,
        {
          k_number: this.srNumber,
          agent_number: `+91${agentPhone.replace(/^\+91/, '')}`,
          customer_number: `+91${customerPhone.replace(/^\+91/, '')}`,
          caller_id: this.srNumber,
        },
        { headers: this.headers }
      );

      return {
        success: true,
        provider: 'knowlarity',
        callId: response.data.call_id,
        status: response.data.status,
      };
    } catch (error) {
      console.error('Knowlarity call error:', error.response?.data || error.message);
      throw new Error('Failed to initiate call');
    }
  }

  /**
   * Get call logs
   */
  async getCallLogs(startDate, endDate, options = {}) {
    try {
      const response = await axios.get(`${this.baseUrl}/account/calllog`, {
        headers: this.headers,
        params: {
          start_time: startDate.toISOString(),
          end_time: endDate.toISOString(),
          limit: options.limit || 100,
          offset: options.offset || 0,
        },
      });

      return {
        success: true,
        logs: response.data.objects,
        total: response.data.meta.total_count,
      };
    } catch (error) {
      throw new Error('Failed to get call logs');
    }
  }

  /**
   * Get agent status
   */
  async getAgentStatus(agentNumber) {
    try {
      const response = await axios.get(`${this.baseUrl}/account/agent/status`, {
        headers: this.headers,
        params: { agent_number: agentNumber },
      });

      return {
        success: true,
        status: response.data.status,
        available: response.data.available,
      };
    } catch (error) {
      throw new Error('Failed to get agent status');
    }
  }
}

// =============================================================================
// OZONETEL (CloudAgent) INTEGRATION
// =============================================================================

class OzonetelService {
  constructor() {
    this.apiKey = process.env.OZONETEL_API_KEY;
    this.username = process.env.OZONETEL_USERNAME;
    this.campaignName = process.env.OZONETEL_CAMPAIGN;
    
    this.baseUrl = 'https://api.ozonetel.com/cloudAgent';
  }

  /**
   * Dial customer
   */
  async dialCustomer(customerPhone, agentId, options = {}) {
    try {
      const response = await axios.post(`${this.baseUrl}/DialManualAPI`, null, {
        params: {
          api_key: this.apiKey,
          userName: this.username,
          campaignName: this.campaignName,
          agentId: agentId,
          phoneNumber: customerPhone,
          dialType: 'mobile',
        },
      });

      return {
        success: response.data.status === 'success',
        provider: 'ozonetel',
        message: response.data.message,
        ucid: response.data.ucid,
      };
    } catch (error) {
      throw new Error('Failed to dial customer');
    }
  }

  /**
   * Get agent list
   */
  async getAgents() {
    try {
      const response = await axios.get(`${this.baseUrl}/AgentStatusAPI`, {
        params: {
          api_key: this.apiKey,
          userName: this.username,
          campaignName: this.campaignName,
        },
      });

      return {
        success: true,
        agents: response.data.agents || [],
      };
    } catch (error) {
      throw new Error('Failed to get agents');
    }
  }

  /**
   * Get call reports
   */
  async getReports(startDate, endDate) {
    try {
      const response = await axios.get(`${this.baseUrl}/ReportsAPI`, {
        params: {
          api_key: this.apiKey,
          userName: this.username,
          fromDate: formatDate(startDate),
          toDate: formatDate(endDate),
          reportType: 'CDR',
        },
      });

      return {
        success: true,
        reports: response.data.data || [],
      };
    } catch (error) {
      throw new Error('Failed to get reports');
    }
  }
}

// =============================================================================
// MYOPERATOR INTEGRATION
// =============================================================================

class MyOperatorService {
  constructor() {
    this.apiToken = process.env.MYOPERATOR_API_TOKEN;
    this.companyId = process.env.MYOPERATOR_COMPANY_ID;
    
    this.baseUrl = 'https://api.myoperator.co/v2';
    this.headers = {
      'Authorization': `Bearer ${this.apiToken}`,
      'Content-Type': 'application/json',
    };
  }

  /**
   * Initiate call
   */
  async initiateCall(customerPhone, agentPhone) {
    try {
      const response = await axios.post(
        `${this.baseUrl}/call`,
        {
          company_id: this.companyId,
          from: customerPhone,
          to: agentPhone,
        },
        { headers: this.headers }
      );

      return {
        success: true,
        provider: 'myoperator',
        callId: response.data.call_id,
      };
    } catch (error) {
      throw new Error('Failed to initiate call');
    }
  }

  /**
   * Get call history
   */
  async getCallHistory(options = {}) {
    try {
      const response = await axios.get(`${this.baseUrl}/calls`, {
        headers: this.headers,
        params: {
          company_id: this.companyId,
          page: options.page || 1,
          limit: options.limit || 50,
          from_date: options.fromDate,
          to_date: options.toDate,
        },
      });

      return {
        success: true,
        calls: response.data.data,
        pagination: response.data.pagination,
      };
    } catch (error) {
      throw new Error('Failed to get call history');
    }
  }
}

// =============================================================================
// WATI (WhatsApp Business) INTEGRATION
// =============================================================================

class WatiService {
  constructor() {
    this.apiUrl = process.env.WATI_API_URL;
    this.apiToken = process.env.WATI_API_TOKEN;
    
    this.headers = {
      'Authorization': `Bearer ${this.apiToken}`,
      'Content-Type': 'application/json',
    };
  }

  /**
   * Send template message
   */
  async sendTemplate(phone, templateName, parameters = []) {
    try {
      const response = await axios.post(
        `${this.apiUrl}/api/v1/sendTemplateMessage`,
        {
          whatsappNumber: phone.replace(/^\+/, ''),
          templateName,
          parameters: parameters.map(p => ({ name: p.name, value: p.value })),
        },
        { headers: this.headers }
      );

      return {
        success: true,
        provider: 'wati',
        messageId: response.data.messageId,
      };
    } catch (error) {
      console.error('WATI error:', error.response?.data || error.message);
      throw new Error('Failed to send WhatsApp message');
    }
  }

  /**
   * Send session message (within 24hr window)
   */
  async sendMessage(phone, message) {
    try {
      const response = await axios.post(
        `${this.apiUrl}/api/v1/sendSessionMessage/${phone.replace(/^\+/, '')}`,
        { messageText: message },
        { headers: this.headers }
      );

      return {
        success: true,
        provider: 'wati',
        messageId: response.data.messageId,
      };
    } catch (error) {
      throw new Error('Failed to send message');
    }
  }

  /**
   * Get contact messages
   */
  async getMessages(phone, options = {}) {
    try {
      const response = await axios.get(
        `${this.apiUrl}/api/v1/getMessages/${phone.replace(/^\+/, '')}`,
        {
          headers: this.headers,
          params: { pageSize: options.limit || 50 },
        }
      );

      return {
        success: true,
        messages: response.data.messages.items,
      };
    } catch (error) {
      throw new Error('Failed to get messages');
    }
  }

  /**
   * Send media message
   */
  async sendMedia(phone, mediaUrl, caption = '') {
    try {
      const response = await axios.post(
        `${this.apiUrl}/api/v1/sendSessionFile/${phone.replace(/^\+/, '')}`,
        { url: mediaUrl, caption },
        { headers: this.headers }
      );

      return {
        success: true,
        messageId: response.data.messageId,
      };
    } catch (error) {
      throw new Error('Failed to send media');
    }
  }
}

// =============================================================================
// FRESHDESK INTEGRATION (Ticketing)
// =============================================================================

class FreshdeskService {
  constructor() {
    this.domain = process.env.FRESHDESK_DOMAIN;
    this.apiKey = process.env.FRESHDESK_API_KEY;
    
    this.baseUrl = `https://${this.domain}.freshdesk.com/api/v2`;
    this.headers = {
      'Authorization': `Basic ${Buffer.from(`${this.apiKey}:X`).toString('base64')}`,
      'Content-Type': 'application/json',
    };
  }

  /**
   * Create support ticket
   */
  async createTicket(data) {
    try {
      const response = await axios.post(
        `${this.baseUrl}/tickets`,
        {
          email: data.email,
          phone: data.phone,
          name: data.name,
          subject: data.subject,
          description: data.description,
          priority: data.priority || 2, // 1=Low, 2=Medium, 3=High, 4=Urgent
          status: data.status || 2, // 2=Open
          type: data.type || 'Support',
          source: data.source || 3, // 3=Phone
          custom_fields: {
            cf_order_id: data.orderId,
            cf_product: data.product,
          },
        },
        { headers: this.headers }
      );

      return {
        success: true,
        provider: 'freshdesk',
        ticketId: response.data.id,
        ticketUrl: `https://${this.domain}.freshdesk.com/a/tickets/${response.data.id}`,
      };
    } catch (error) {
      console.error('Freshdesk error:', error.response?.data || error.message);
      throw new Error('Failed to create ticket');
    }
  }

  /**
   * Get ticket details
   */
  async getTicket(ticketId) {
    try {
      const response = await axios.get(
        `${this.baseUrl}/tickets/${ticketId}`,
        { headers: this.headers }
      );

      return {
        success: true,
        ticket: response.data,
      };
    } catch (error) {
      throw new Error('Failed to get ticket');
    }
  }

  /**
   * Update ticket
   */
  async updateTicket(ticketId, updates) {
    try {
      const response = await axios.put(
        `${this.baseUrl}/tickets/${ticketId}`,
        updates,
        { headers: this.headers }
      );

      return {
        success: true,
        ticket: response.data,
      };
    } catch (error) {
      throw new Error('Failed to update ticket');
    }
  }

  /**
   * Add note to ticket
   */
  async addNote(ticketId, note, isPrivate = true) {
    try {
      const response = await axios.post(
        `${this.baseUrl}/tickets/${ticketId}/notes`,
        { body: note, private: isPrivate },
        { headers: this.headers }
      );

      return {
        success: true,
        noteId: response.data.id,
      };
    } catch (error) {
      throw new Error('Failed to add note');
    }
  }

  /**
   * Search tickets
   */
  async searchTickets(query) {
    try {
      const response = await axios.get(
        `${this.baseUrl}/search/tickets`,
        {
          headers: this.headers,
          params: { query: `"${query}"` },
        }
      );

      return {
        success: true,
        tickets: response.data.results,
        total: response.data.total,
      };
    } catch (error) {
      throw new Error('Failed to search tickets');
    }
  }
}

// =============================================================================
// UNIFIED CALL CENTER SERVICE
// =============================================================================

class CallCenterService {
  constructor() {
    this.exotel = new ExotelService();
    this.knowlarity = new KnowlarityService();
    this.ozonetel = new OzonetelService();
    this.myoperator = new MyOperatorService();
    this.wati = new WatiService();
    this.freshdesk = new FreshdeskService();
    
    // Default provider
    this.defaultVoiceProvider = process.env.DEFAULT_VOICE_PROVIDER || 'exotel';
    this.defaultWhatsAppProvider = 'wati';
  }

  /**
   * Get provider instance
   */
  getVoiceProvider(provider) {
    const providers = {
      exotel: this.exotel,
      knowlarity: this.knowlarity,
      ozonetel: this.ozonetel,
      myoperator: this.myoperator,
    };
    return providers[provider] || providers[this.defaultVoiceProvider];
  }

  /**
   * Initiate call with fallback
   */
  async initiateCall(customerPhone, agentPhone, options = {}) {
    const provider = options.provider || this.defaultVoiceProvider;
    
    try {
      const service = this.getVoiceProvider(provider);
      return await service.initiateCall(customerPhone, agentPhone, options);
    } catch (error) {
      // Fallback to another provider
      console.error(`${provider} failed, trying fallback...`);
      const fallbackProvider = provider === 'exotel' ? 'knowlarity' : 'exotel';
      const fallbackService = this.getVoiceProvider(fallbackProvider);
      return await fallbackService.initiateCall(customerPhone, agentPhone, options);
    }
  }

  /**
   * Send WhatsApp message
   */
  async sendWhatsApp(phone, templateOrMessage, parameters = []) {
    if (parameters.length > 0) {
      return await this.wati.sendTemplate(phone, templateOrMessage, parameters);
    }
    return await this.wati.sendMessage(phone, templateOrMessage);
  }

  /**
   * Create support ticket from call
   */
  async createTicketFromCall(callData) {
    return await this.freshdesk.createTicket({
      phone: callData.customerPhone,
      name: callData.customerName,
      email: callData.customerEmail,
      subject: `Call: ${callData.reason || 'General Inquiry'}`,
      description: `
        Call ID: ${callData.callId}
        Duration: ${callData.duration} seconds
        Agent: ${callData.agentName}
        Notes: ${callData.notes || 'N/A'}
      `,
      source: 3, // Phone
      orderId: callData.orderId,
    });
  }

  /**
   * Get unified call analytics
   */
  async getAnalytics(startDate, endDate) {
    const results = await Promise.allSettled([
      this.exotel.getCallDetails ? Promise.resolve({ total: 0 }) : Promise.resolve({ total: 0 }),
      this.knowlarity.getCallLogs(startDate, endDate),
    ]);

    return {
      period: { startDate, endDate },
      providers: {
        exotel: results[0].status === 'fulfilled' ? results[0].value : null,
        knowlarity: results[1].status === 'fulfilled' ? results[1].value : null,
      },
    };
  }
}

// =============================================================================
// HELPER FUNCTIONS
// =============================================================================

function formatDate(date) {
  return date.toISOString().split('T')[0];
}

// =============================================================================
// EXPORTS
// =============================================================================

module.exports = {
  ExotelService,
  KnowlarityService,
  OzonetelService,
  MyOperatorService,
  WatiService,
  FreshdeskService,
  CallCenterService,
  
  // Singleton instance
  callCenter: new CallCenterService(),
};
