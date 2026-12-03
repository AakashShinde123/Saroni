'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
  Settings, CreditCard, MessageCircle, Phone, Bot,
  Check, X, AlertCircle, Loader2, ToggleLeft, ToggleRight,
  ChevronRight, Shield, Zap, RefreshCw
} from 'lucide-react';

interface IntegrationStatus {
  enabled: boolean;
  configured: boolean;
  testMode?: boolean;
}

interface IntegrationConfig {
  payment: {
    primary: string;
    razorpay: IntegrationStatus;
    eazebuzz: IntegrationStatus;
  };
  whatsapp: {
    primary: string;
    msg91: IntegrationStatus;
    wati: IntegrationStatus;
    meta: IntegrationStatus;
  };
  callCenter: {
    primary: string;
    exotel: IntegrationStatus;
    knowlarity: IntegrationStatus;
    ozonetel: IntegrationStatus;
  };
  sms: {
    primary: string;
    msg91: IntegrationStatus;
  };
  ai: {
    primary: string;
    anthropic: IntegrationStatus;
  };
}

export default function IntegrationSettingsPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState<string | null>(null);
  const [config, setConfig] = useState<IntegrationConfig | null>(null);
  const [message, setMessage] = useState({ type: '', text: '' });

  useEffect(() => {
    fetchConfig();
  }, []);

  const fetchConfig = async () => {
    try {
      const token = localStorage.getItem('adminToken');
      const res = await fetch(`/api/v1/integrations/status`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (data.success) {
        setConfig(data.integrations);
      }
    } catch (error) {
      console.error('Error fetching config:', error);
    } finally {
      setLoading(false);
    }
  };

  const setPrimary = async (type: string, provider: string) => {
    setSaving(`${type}-${provider}`);
    try {
      const token = localStorage.getItem('adminToken');
      const res = await fetch(`/api/v1/integrations/${type}/primary`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ provider }),
      });
      const data = await res.json();
      if (data.success) {
        setMessage({ type: 'success', text: data.message });
        await fetchConfig();
      } else {
        setMessage({ type: 'error', text: data.message });
      }
    } catch (error) {
      setMessage({ type: 'error', text: 'Failed to update setting' });
    } finally {
      setSaving(null);
    }
  };

  const toggleProvider = async (type: string, provider: string, enabled: boolean) => {
    setSaving(`${type}-${provider}`);
    try {
      const token = localStorage.getItem('adminToken');
      const res = await fetch(`/api/v1/integrations/${type}/toggle`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ provider, enabled }),
      });
      const data = await res.json();
      if (data.success) {
        setMessage({ type: 'success', text: data.message });
        await fetchConfig();
      } else {
        setMessage({ type: 'error', text: data.message });
      }
    } catch (error) {
      setMessage({ type: 'error', text: 'Failed to toggle provider' });
    } finally {
      setSaving(null);
    }
  };

  const toggleTestMode = async (provider: string, testMode: boolean) => {
    setSaving(`test-${provider}`);
    try {
      const token = localStorage.getItem('adminToken');
      const res = await fetch(`/api/v1/integrations/payment/test-mode`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ provider, testMode }),
      });
      const data = await res.json();
      if (data.success) {
        setMessage({ type: 'success', text: data.message });
        await fetchConfig();
      }
    } catch (error) {
      setMessage({ type: 'error', text: 'Failed to toggle test mode' });
    } finally {
      setSaving(null);
    }
  };

  const testConnection = async (type: string, provider: string) => {
    setSaving(`test-${type}-${provider}`);
    try {
      const token = localStorage.getItem('adminToken');
      const res = await fetch(`/api/v1/integrations/test`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ type, provider }),
      });
      const data = await res.json();
      setMessage({
        type: data.success ? 'success' : 'error',
        text: data.message,
      });
    } catch (error) {
      setMessage({ type: 'error', text: 'Connection test failed' });
    } finally {
      setSaving(null);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-24">
        <Loader2 className="w-8 h-8 animate-spin text-zinc-800" />
      </div>
    );
  }

  if (!config) {
    return (
      <div className="flex items-center justify-center py-24">
        <p className="font-sans text-stone">Failed to load configuration</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="font-serif text-2xl font-bold text-charcoal flex items-center gap-2">
          <Settings className="w-6 h-6" />
          Integration Settings
        </h1>
        <p className="font-sans text-stone mt-1">
          Manage payment gateways, WhatsApp providers, and other integrations with one-click toggles
        </p>
      </div>

      {/* Message */}
      {message.text && (
        <div className={`p-4 rounded-lg flex items-center gap-2 font-sans text-sm ${
          message.type === 'success' ? 'bg-zinc-900/5 text-zinc-800 border border-zinc-300/20' : 'bg-destructive/5 text-destructive border border-destructive/20'
        }`}>
          {message.type === 'success' ? <Check size={18} /> : <AlertCircle size={18} />}
          <span className="flex-1">{message.text}</span>
          <button onClick={() => setMessage({ type: '', text: '' })}>
            <X size={16} />
          </button>
        </div>
      )}

      {/* Payment Gateways */}
      <div className="bg-white border border-border rounded-card overflow-hidden">
        <div className="p-6 border-b border-border">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-zinc-900/10 rounded-lg flex items-center justify-center">
              <CreditCard className="text-zinc-800" size={20} />
            </div>
            <div>
              <h2 className="font-sans font-semibold text-charcoal">Payment Gateways</h2>
              <p className="font-sans text-sm text-stone">Select and configure payment providers</p>
            </div>
          </div>
        </div>

        <div className="divide-y divide-border">
          {/* Razorpay */}
          <div className="p-6 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <img src="/razorpay-logo.png" alt="Razorpay" className="w-10 h-10 rounded"
                   onError={(e) => e.currentTarget.src = 'https://via.placeholder.com/40?text=RP'} />
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="font-sans font-medium text-charcoal">Razorpay</h3>
                  {config.payment.primary === 'razorpay' && (
                    <span className="font-sans text-xs bg-zinc-900/10 text-zinc-800 px-2 py-0.5 rounded-full">Primary</span>
                  )}
                  {config.payment.razorpay.testMode && (
                    <span className="font-sans text-xs bg-indigo-500/15 text-indigo-700 px-2 py-0.5 rounded-full">Test Mode</span>
                  )}
                </div>
                <p className="font-sans text-sm text-stone">
                  {config.payment.razorpay.configured ? 'Configured' : 'Not configured'}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={() => toggleTestMode('razorpay', !config.payment.razorpay.testMode)}
                disabled={saving !== null}
                className="font-sans text-sm text-stone hover:text-charcoal transition-colors"
              >
                {config.payment.razorpay.testMode ? 'Go Live' : 'Test Mode'}
              </button>
              <button
                onClick={() => toggleProvider('payment', 'razorpay', !config.payment.razorpay.enabled)}
                disabled={saving !== null}
                className="p-1"
              >
                {saving === 'payment-razorpay' ? (
                  <Loader2 className="w-6 h-6 animate-spin text-stone" />
                ) : config.payment.razorpay.enabled ? (
                  <ToggleRight className="w-8 h-8 text-zinc-800" />
                ) : (
                  <ToggleLeft className="w-8 h-8 text-muted" />
                )}
              </button>
              {config.payment.primary !== 'razorpay' && config.payment.razorpay.enabled && (
                <button
                  onClick={() => setPrimary('payment', 'razorpay')}
                  disabled={saving !== null}
                  className="px-3 py-1.5 font-sans text-sm bg-zinc-900 text-white rounded-lg hover:bg-zinc-950 disabled:opacity-50 transition-colors"
                >
                  Set Primary
                </button>
              )}
            </div>
          </div>

          {/* Eazebuzz */}
          <div className="p-6 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <img src="/eazebuzz-logo.png" alt="Eazebuzz" className="w-10 h-10 rounded"
                   onError={(e) => e.currentTarget.src = 'https://via.placeholder.com/40?text=EB'} />
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="font-sans font-medium text-charcoal">Eazebuzz</h3>
                  {config.payment.primary === 'eazebuzz' && (
                    <span className="font-sans text-xs bg-zinc-900/10 text-zinc-800 px-2 py-0.5 rounded-full">Primary</span>
                  )}
                  {config.payment.eazebuzz.testMode && (
                    <span className="font-sans text-xs bg-indigo-500/15 text-indigo-700 px-2 py-0.5 rounded-full">Test Mode</span>
                  )}
                </div>
                <p className="font-sans text-sm text-stone">
                  {config.payment.eazebuzz.configured ? 'Configured' : 'Not configured'}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={() => toggleTestMode('eazebuzz', !config.payment.eazebuzz.testMode)}
                disabled={saving !== null}
                className="font-sans text-sm text-stone hover:text-charcoal transition-colors"
              >
                {config.payment.eazebuzz.testMode ? 'Go Live' : 'Test Mode'}
              </button>
              <button
                onClick={() => toggleProvider('payment', 'eazebuzz', !config.payment.eazebuzz.enabled)}
                disabled={saving !== null}
                className="p-1"
              >
                {saving === 'payment-eazebuzz' ? (
                  <Loader2 className="w-6 h-6 animate-spin text-stone" />
                ) : config.payment.eazebuzz.enabled ? (
                  <ToggleRight className="w-8 h-8 text-zinc-800" />
                ) : (
                  <ToggleLeft className="w-8 h-8 text-muted" />
                )}
              </button>
              {config.payment.primary !== 'eazebuzz' && config.payment.eazebuzz.enabled && (
                <button
                  onClick={() => setPrimary('payment', 'eazebuzz')}
                  disabled={saving !== null}
                  className="px-3 py-1.5 font-sans text-sm bg-zinc-900 text-white rounded-lg hover:bg-zinc-950 disabled:opacity-50 transition-colors"
                >
                  Set Primary
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* WhatsApp Providers */}
      <div className="bg-white border border-border rounded-card overflow-hidden">
        <div className="p-6 border-b border-border">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-zinc-900/10 rounded-lg flex items-center justify-center">
              <MessageCircle className="text-zinc-800" size={20} />
            </div>
            <div>
              <h2 className="font-sans font-semibold text-charcoal">WhatsApp Chatbot Providers</h2>
              <p className="font-sans text-sm text-stone">Choose your WhatsApp Business API provider</p>
            </div>
          </div>
        </div>

        <div className="divide-y divide-border">
          {/* MSG91 */}
          <div className="p-6 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 bg-zinc-50 rounded-lg flex items-center justify-center font-sans font-bold text-charcoal text-sm">
                M91
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="font-sans font-medium text-charcoal">MSG91</h3>
                  {config.whatsapp.primary === 'msg91' && (
                    <span className="font-sans text-xs bg-zinc-900/10 text-zinc-800 px-2 py-0.5 rounded-full">Primary</span>
                  )}
                </div>
                <p className="font-sans text-sm text-stone">
                  {config.whatsapp.msg91.configured ? 'Configured' : 'Not configured'} • India's leading CPaaS
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={() => testConnection('whatsapp', 'msg91')}
                disabled={saving !== null}
                className="font-sans text-sm text-stone hover:text-charcoal transition-colors"
              >
                Test
              </button>
              <button
                onClick={() => toggleProvider('whatsapp', 'msg91', !config.whatsapp.msg91.enabled)}
                disabled={saving !== null}
                className="p-1"
              >
                {saving === 'whatsapp-msg91' ? (
                  <Loader2 className="w-6 h-6 animate-spin text-stone" />
                ) : config.whatsapp.msg91.enabled ? (
                  <ToggleRight className="w-8 h-8 text-zinc-800" />
                ) : (
                  <ToggleLeft className="w-8 h-8 text-muted" />
                )}
              </button>
              {config.whatsapp.primary !== 'msg91' && config.whatsapp.msg91.enabled && (
                <button
                  onClick={() => setPrimary('whatsapp', 'msg91')}
                  disabled={saving !== null}
                  className="px-3 py-1.5 font-sans text-sm bg-zinc-900 text-white rounded-lg hover:bg-zinc-950 disabled:opacity-50 transition-colors"
                >
                  Set Primary
                </button>
              )}
            </div>
          </div>

          {/* WATI */}
          <div className="p-6 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 bg-zinc-50 rounded-lg flex items-center justify-center font-sans font-bold text-charcoal">
                W
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="font-sans font-medium text-charcoal">WATI</h3>
                  {config.whatsapp.primary === 'wati' && (
                    <span className="font-sans text-xs bg-zinc-900/10 text-zinc-800 px-2 py-0.5 rounded-full">Primary</span>
                  )}
                </div>
                <p className="font-sans text-sm text-stone">
                  {config.whatsapp.wati.configured ? 'Configured' : 'Not configured'} • WhatsApp Business Solution
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={() => testConnection('whatsapp', 'wati')}
                disabled={saving !== null}
                className="font-sans text-sm text-stone hover:text-charcoal transition-colors"
              >
                Test
              </button>
              <button
                onClick={() => toggleProvider('whatsapp', 'wati', !config.whatsapp.wati.enabled)}
                disabled={saving !== null}
                className="p-1"
              >
                {saving === 'whatsapp-wati' ? (
                  <Loader2 className="w-6 h-6 animate-spin text-stone" />
                ) : config.whatsapp.wati.enabled ? (
                  <ToggleRight className="w-8 h-8 text-zinc-800" />
                ) : (
                  <ToggleLeft className="w-8 h-8 text-muted" />
                )}
              </button>
              {config.whatsapp.primary !== 'wati' && config.whatsapp.wati.enabled && (
                <button
                  onClick={() => setPrimary('whatsapp', 'wati')}
                  disabled={saving !== null}
                  className="px-3 py-1.5 font-sans text-sm bg-zinc-900 text-white rounded-lg hover:bg-zinc-950 disabled:opacity-50 transition-colors"
                >
                  Set Primary
                </button>
              )}
            </div>
          </div>

          {/* Meta Cloud API */}
          <div className="p-6 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 bg-zinc-50 rounded-lg flex items-center justify-center text-charcoal">
                <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M12 2C6.477 2 2 6.477 2 12c0 4.991 3.657 9.128 8.438 9.879V14.89h-2.54V12h2.54V9.797c0-2.506 1.492-3.89 3.777-3.89 1.094 0 2.238.195 2.238.195v2.46h-1.26c-1.243 0-1.63.771-1.63 1.562V12h2.773l-.443 2.89h-2.33v6.989C18.343 21.129 22 16.99 22 12c0-5.523-4.477-10-10-10z"/>
                </svg>
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="font-sans font-medium text-charcoal">Meta Cloud API</h3>
                  {config.whatsapp.primary === 'meta' && (
                    <span className="font-sans text-xs bg-zinc-900/10 text-zinc-800 px-2 py-0.5 rounded-full">Primary</span>
                  )}
                </div>
                <p className="font-sans text-sm text-stone">
                  {config.whatsapp.meta.configured ? 'Configured' : 'Not configured'} • Direct Meta integration
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={() => toggleProvider('whatsapp', 'meta', !config.whatsapp.meta.enabled)}
                disabled={saving !== null}
                className="p-1"
              >
                {saving === 'whatsapp-meta' ? (
                  <Loader2 className="w-6 h-6 animate-spin text-stone" />
                ) : config.whatsapp.meta.enabled ? (
                  <ToggleRight className="w-8 h-8 text-zinc-800" />
                ) : (
                  <ToggleLeft className="w-8 h-8 text-muted" />
                )}
              </button>
              {config.whatsapp.primary !== 'meta' && config.whatsapp.meta.enabled && (
                <button
                  onClick={() => setPrimary('whatsapp', 'meta')}
                  disabled={saving !== null}
                  className="px-3 py-1.5 font-sans text-sm bg-zinc-900 text-white rounded-lg hover:bg-zinc-950 disabled:opacity-50 transition-colors"
                >
                  Set Primary
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Call Center Providers */}
      <div className="bg-white border border-border rounded-card overflow-hidden">
        <div className="p-6 border-b border-border">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-indigo-500/10 rounded-lg flex items-center justify-center">
              <Phone className="text-indigo-700" size={20} />
            </div>
            <div>
              <h2 className="font-sans font-semibold text-charcoal">Call Center Providers</h2>
              <p className="font-sans text-sm text-stone">Cloud telephony and IVR integration</p>
            </div>
          </div>
        </div>

        <div className="divide-y divide-border">
          {['exotel', 'knowlarity', 'ozonetel'].map((provider) => (
            <div key={provider} className="p-6 flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 bg-zinc-50 rounded-lg flex items-center justify-center font-sans font-bold text-charcoal uppercase text-sm">
                  {provider.substring(0, 2)}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-sans font-medium text-charcoal capitalize">{provider}</h3>
                    {config.callCenter.primary === provider && (
                      <span className="font-sans text-xs bg-zinc-900/10 text-zinc-800 px-2 py-0.5 rounded-full">Primary</span>
                    )}
                  </div>
                  <p className="font-sans text-sm text-stone">
                    {(config.callCenter as any)[provider]?.configured ? 'Configured' : 'Not configured'}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <button
                  onClick={() => toggleProvider('call-center', provider, !(config.callCenter as any)[provider]?.enabled)}
                  disabled={saving !== null}
                  className="p-1"
                >
                  {saving === `call-center-${provider}` ? (
                    <Loader2 className="w-6 h-6 animate-spin text-stone" />
                  ) : (config.callCenter as any)[provider]?.enabled ? (
                    <ToggleRight className="w-8 h-8 text-zinc-800" />
                  ) : (
                    <ToggleLeft className="w-8 h-8 text-muted" />
                  )}
                </button>
                {config.callCenter.primary !== provider && (config.callCenter as any)[provider]?.enabled && (
                  <button
                    onClick={() => setPrimary('call-center', provider)}
                    disabled={saving !== null}
                    className="px-3 py-1.5 font-sans text-sm bg-zinc-900 text-white rounded-lg hover:bg-zinc-950 disabled:opacity-50 transition-colors"
                  >
                    Set Primary
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* AI Provider */}
      <div className="bg-white border border-border rounded-card overflow-hidden">
        <div className="p-6 border-b border-border">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-zinc-50 rounded-lg flex items-center justify-center">
              <Bot className="text-charcoal" size={20} />
            </div>
            <div>
              <h2 className="font-sans font-semibold text-charcoal">AI Provider</h2>
              <p className="font-sans text-sm text-stone">AI-powered health consultant and chatbot</p>
            </div>
          </div>
        </div>

        <div className="p-6 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 bg-indigo-500/10 rounded-lg flex items-center justify-center font-sans font-bold text-indigo-700">
              A
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-sans font-medium text-charcoal">Saroni AI Analysis Engine</h3>
                <span className="font-sans text-xs bg-zinc-900/10 text-zinc-800 px-2 py-0.5 rounded-full">Active</span>
              </div>
              <p className="font-sans text-sm text-stone">
                {config.ai.anthropic.configured ? 'Configured' : 'Not configured'} • Saroni vision model
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <span className="font-sans text-sm text-zinc-800 flex items-center gap-1">
              <Check size={16} />
              Connected
            </span>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="bg-zinc-900 rounded-card p-6 text-white">
        <h2 className="font-sans font-semibold mb-4">Quick Actions</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <button
            onClick={() => fetchConfig()}
            className="flex flex-col items-center p-4 bg-white/10 rounded-lg hover:bg-white/20 transition-colors"
          >
            <RefreshCw size={24} className="mb-2" />
            <span className="font-sans text-sm">Refresh Status</span>
          </button>
          <button className="flex flex-col items-center p-4 bg-white/10 rounded-lg hover:bg-white/20 transition-colors">
            <Shield size={24} className="mb-2" />
            <span className="font-sans text-sm">Security Audit</span>
          </button>
          <button className="flex flex-col items-center p-4 bg-white/10 rounded-lg hover:bg-white/20 transition-colors">
            <Zap size={24} className="mb-2" />
            <span className="font-sans text-sm">Test All</span>
          </button>
          <button
            onClick={() => router.push('/admin/logs')}
            className="flex flex-col items-center p-4 bg-white/10 rounded-lg hover:bg-white/20 transition-colors"
          >
            <ChevronRight size={24} className="mb-2" />
            <span className="font-sans text-sm">View Logs</span>
          </button>
        </div>
      </div>
    </div>
  );
}
