'use client';

import { useState, useEffect } from 'react';
import {
  CreditCard, MessageCircle, Eye, EyeOff, Save,
  CheckCircle, AlertCircle, Loader2, Shield, Key, Server,
  TestTube, Info
} from 'lucide-react';
import { Button } from '@/components/ui';

interface CredentialField {
  key: string;
  label: string;
  type: 'text' | 'password' | 'select';
  placeholder: string;
  required: boolean;
  options?: { value: string; label: string }[];
  helpText?: string;
}

interface ProviderConfig {
  name: string;
  logo: string;
  description: string;
  fields: CredentialField[];
  testEndpoint?: string;
}

const PAYMENT_PROVIDERS: Record<string, ProviderConfig> = {
  razorpay: {
    name: 'Razorpay',
    logo: '💳',
    description: 'Accept payments via cards, UPI, net banking, wallets',
    fields: [
      { key: 'RAZORPAY_KEY_ID', label: 'Key ID', type: 'text', placeholder: 'rzp_live_xxxxx or rzp_test_xxxxx', required: true, helpText: 'Found in Razorpay Dashboard > Settings > API Keys' },
      { key: 'RAZORPAY_KEY_SECRET', label: 'Key Secret', type: 'password', placeholder: 'Your secret key', required: true, helpText: 'Keep this secret, never share publicly' },
      { key: 'RAZORPAY_WEBHOOK_SECRET', label: 'Webhook Secret', type: 'password', placeholder: 'Webhook signing secret', required: false, helpText: 'For verifying webhook signatures' },
      { key: 'RAZORPAY_ENV', label: 'Environment', type: 'select', placeholder: 'Select environment', required: true, options: [
        { value: 'test', label: 'Test Mode (Sandbox)' },
        { value: 'live', label: 'Live Mode (Production)' },
      ]},
    ],
  },
  eazebuzz: {
    name: 'Eazebuzz',
    logo: '🏦',
    description: 'Payment gateway with EMI options and multiple payment modes',
    fields: [
      { key: 'EAZEBUZZ_KEY', label: 'Merchant Key', type: 'text', placeholder: 'Your merchant key', required: true, helpText: 'Provided by Eazebuzz after account activation' },
      { key: 'EAZEBUZZ_SALT', label: 'Salt', type: 'password', placeholder: 'Your salt key', required: true, helpText: 'Used for signature generation' },
      { key: 'EAZEBUZZ_MERCHANT_ID', label: 'Merchant ID', type: 'text', placeholder: 'Your merchant ID', required: false },
      { key: 'EAZEBUZZ_ENV', label: 'Environment', type: 'select', placeholder: 'Select environment', required: true, options: [
        { value: 'test', label: 'Test Mode (Sandbox)' },
        { value: 'prod', label: 'Live Mode (Production)' },
      ]},
    ],
  },
};

const WHATSAPP_PROVIDERS: Record<string, ProviderConfig> = {
  msg91: {
    name: 'MSG91',
    logo: '📱',
    description: "India's leading CPaaS for WhatsApp, SMS & Email",
    fields: [
      { key: 'MSG91_AUTH_KEY', label: 'Auth Key', type: 'password', placeholder: 'Your MSG91 auth key', required: true, helpText: 'Found in MSG91 Dashboard > API Keys' },
      { key: 'MSG91_WHATSAPP_NUMBER', label: 'WhatsApp Number', type: 'text', placeholder: '919876543210', required: true, helpText: 'Your registered WhatsApp Business number with country code' },
      { key: 'MSG91_SENDER_ID', label: 'Sender ID', type: 'text', placeholder: 'WELNAC', required: false, helpText: '6 character sender ID for SMS' },
      { key: 'MSG91_DLT_TE_ID', label: 'DLT Template ID', type: 'text', placeholder: 'DLT Entity ID', required: false, helpText: 'Required for India SMS compliance' },
    ],
  },
  wati: {
    name: 'WATI',
    logo: '💬',
    description: 'Official WhatsApp Business Solution Provider',
    fields: [
      { key: 'WATI_API_URL', label: 'API URL', type: 'text', placeholder: 'https://live-server-xxxxx.wati.io', required: true, helpText: 'Your WATI server URL' },
      { key: 'WATI_API_TOKEN', label: 'API Token', type: 'password', placeholder: 'Your WATI API token', required: true, helpText: 'Found in WATI Dashboard > API Settings' },
      { key: 'WATI_WEBHOOK_SECRET', label: 'Webhook Secret', type: 'password', placeholder: 'Webhook verification secret', required: false },
    ],
  },
  meta: {
    name: 'Meta Cloud API',
    logo: '📘',
    description: 'Direct WhatsApp Cloud API from Meta',
    fields: [
      { key: 'WHATSAPP_CLOUD_TOKEN', label: 'Access Token', type: 'password', placeholder: 'Your permanent access token', required: true, helpText: 'From Meta Business Manager' },
      { key: 'WHATSAPP_PHONE_NUMBER_ID', label: 'Phone Number ID', type: 'text', placeholder: 'Your phone number ID', required: true, helpText: 'Found in WhatsApp Manager' },
      { key: 'WHATSAPP_BUSINESS_ID', label: 'Business Account ID', type: 'text', placeholder: 'Your business account ID', required: false },
      { key: 'WHATSAPP_VERIFY_TOKEN', label: 'Webhook Verify Token', type: 'text', placeholder: 'Custom verification token', required: true, helpText: 'You create this for webhook verification' },
    ],
  },
};

const inputClass = 'w-full px-4 py-3 border border-border rounded-lg font-sans text-charcoal placeholder:text-muted focus:ring-2 focus:ring-indigo-500 focus:border-transparent';
const labelClass = 'block font-sans text-sm font-medium text-charcoal mb-2';

export default function CredentialsSettingsPage() {
  const [activeSection, setActiveSection] = useState<'payment' | 'whatsapp'>('payment');
  const [selectedProvider, setSelectedProvider] = useState<string>('razorpay');
  const [credentials, setCredentials] = useState<Record<string, string>>({});
  const [savedCredentials, setSavedCredentials] = useState<Record<string, Record<string, string>>>({});
  const [showPasswords, setShowPasswords] = useState<Record<string, boolean>>({});
  const [saving, setSaving] = useState(false);
  const [testing, setTesting] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error' | 'info'; text: string } | null>(null);
  const [testResult, setTestResult] = useState<any>(null);

  useEffect(() => {
    loadCredentials();
  }, []);

  useEffect(() => {
    if (savedCredentials[selectedProvider]) {
      setCredentials(savedCredentials[selectedProvider]);
    } else {
      setCredentials({});
    }
    setTestResult(null);
  }, [selectedProvider, savedCredentials]);

  const loadCredentials = async () => {
    try {
      const token = localStorage.getItem('adminToken');
      const res = await fetch(`/api/v1/settings/credentials`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (data.success) {
        setSavedCredentials(data.credentials || {});
      }
    } catch (error) {
      console.error('Error loading credentials:', error);
    }
  };

  const handleInputChange = (key: string, value: string) => {
    setCredentials(prev => ({ ...prev, [key]: value }));
  };

  const togglePasswordVisibility = (key: string) => {
    setShowPasswords(prev => ({ ...prev, [key]: !prev[key] }));
  };

  const saveCredentials = async () => {
    setSaving(true);
    setMessage(null);
    try {
      const token = localStorage.getItem('adminToken');
      const res = await fetch(`/api/v1/settings/credentials`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          provider: selectedProvider,
          type: activeSection,
          credentials,
        }),
      });
      const data = await res.json();
      if (data.success) {
        setMessage({ type: 'success', text: 'Credentials saved successfully!' });
        setSavedCredentials(prev => ({ ...prev, [selectedProvider]: credentials }));
      } else {
        setMessage({ type: 'error', text: data.error || data.message || 'Failed to save credentials' });
      }
    } catch (error) {
      setMessage({ type: 'error', text: 'Failed to save credentials. Please try again.' });
    } finally {
      setSaving(false);
    }
  };

  const testConnection = async () => {
    setTesting(true);
    setTestResult(null);
    setMessage(null);
    try {
      const token = localStorage.getItem('adminToken');
      const res = await fetch('/api/v1/settings/credentials/test', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          provider: selectedProvider,
          type: activeSection,
          credentials,
        }),
      });
      const data = await res.json();
      setTestResult(data);
      if (data.success) {
        setMessage({ type: 'success', text: 'Connection test successful!' });
      } else {
        setMessage({ type: 'error', text: data.error || data.message || 'Connection test failed' });
      }
    } catch (error) {
      setMessage({ type: 'error', text: 'Connection test failed. Please check your credentials.' });
      setTestResult({ success: false, error: 'Network error' });
    } finally {
      setTesting(false);
    }
  };

  const setAsPrimary = async () => {
    try {
      const token = localStorage.getItem('adminToken');
      const endpoint = activeSection === 'payment'
        ? '/integrations/payment/primary'
        : '/integrations/whatsapp/primary';

      const res = await fetch(`/api/v1${endpoint}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ provider: selectedProvider }),
      });
      const data = await res.json();
      if (data.success) {
        setMessage({ type: 'success', text: `${selectedProvider} is now the primary provider!` });
      }
    } catch (error) {
      setMessage({ type: 'error', text: 'Failed to set as primary' });
    }
  };

  const providers = activeSection === 'payment' ? PAYMENT_PROVIDERS : WHATSAPP_PROVIDERS;
  const currentProvider = providers[selectedProvider];

  const isConfigured = (provider: string) => {
    const creds = savedCredentials[provider];
    if (!creds) return false;
    const config = providers[provider];
    return config.fields.filter(f => f.required).every(f => creds[f.key]);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="font-serif text-2xl font-bold text-charcoal flex items-center gap-2">
          <Key className="w-6 h-6" />
          API Credentials Settings
        </h1>
        <p className="font-sans text-stone mt-1">
          Configure your payment gateway and WhatsApp provider credentials. No developer needed!
        </p>
      </div>

      {/* Section Toggle */}
      <div className="flex gap-3">
        <button
          onClick={() => { setActiveSection('payment'); setSelectedProvider('razorpay'); }}
          className={`flex items-center gap-2 px-5 py-2.5 rounded-lg font-sans font-medium text-sm transition-all ${
            activeSection === 'payment'
              ? 'bg-zinc-900 text-white'
              : 'bg-white border border-border text-stone hover:bg-zinc-50'
          }`}
        >
          <CreditCard size={18} />
          Payment Gateways
        </button>
        <button
          onClick={() => { setActiveSection('whatsapp'); setSelectedProvider('msg91'); }}
          className={`flex items-center gap-2 px-5 py-2.5 rounded-lg font-sans font-medium text-sm transition-all ${
            activeSection === 'whatsapp'
              ? 'bg-zinc-900 text-white'
              : 'bg-white border border-border text-stone hover:bg-zinc-50'
          }`}
        >
          <MessageCircle size={18} />
          WhatsApp Providers
        </button>
      </div>

      {/* Message */}
      {message && (
        <div className={`p-4 rounded-lg flex items-center gap-2 font-sans text-sm ${
          message.type === 'success' ? 'bg-zinc-900/5 text-zinc-800 border border-zinc-300/20' :
          message.type === 'error' ? 'bg-destructive/5 text-destructive border border-destructive/20' :
          'bg-indigo-500/10 text-indigo-700 border border-indigo-300/20'
        }`}>
          {message.type === 'success' ? <CheckCircle size={18} /> :
           message.type === 'error' ? <AlertCircle size={18} /> : <Info size={18} />}
          {message.text}
        </div>
      )}

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Provider Selection */}
        <div className="lg:col-span-1 space-y-4">
          <div className="bg-white border border-border rounded-card p-4">
            <h3 className="font-sans font-semibold text-charcoal mb-4">Select Provider</h3>
            <div className="space-y-2">
              {Object.entries(providers).map(([key, provider]) => (
                <button
                  key={key}
                  onClick={() => setSelectedProvider(key)}
                  className={`w-full flex items-center gap-3 p-4 rounded-lg text-left transition-all ${
                    selectedProvider === key
                      ? 'bg-zinc-900/5 border-2 border-zinc-300'
                      : 'bg-zinc-50 border-2 border-transparent hover:bg-zinc-50/80'
                  }`}
                >
                  <span className="text-2xl">{provider.logo}</span>
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <span className="font-sans font-medium text-charcoal">{provider.name}</span>
                      {isConfigured(key) && (
                        <CheckCircle className="text-zinc-800" size={16} />
                      )}
                    </div>
                    <p className="font-sans text-xs text-stone mt-0.5">{provider.description}</p>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Security Notice */}
          <div className="bg-indigo-500/10 border border-indigo-300/20 rounded-card p-4">
            <div className="flex items-start gap-3">
              <Shield className="text-indigo-700 flex-shrink-0 mt-0.5" size={20} />
              <div>
                <h4 className="font-sans font-medium text-charcoal">Security Notice</h4>
                <p className="font-sans text-sm text-stone mt-1">
                  Your credentials are encrypted using AES-256 before storage.
                  They are never exposed in logs or API responses.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Credentials Form */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white border border-border rounded-card overflow-hidden">
            {/* Provider Header */}
            <div className="p-6 border-b border-border">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <span className="text-3xl">{currentProvider.logo}</span>
                  <div>
                    <h2 className="font-serif text-xl font-semibold text-charcoal">{currentProvider.name}</h2>
                    <p className="font-sans text-sm text-stone">{currentProvider.description}</p>
                  </div>
                </div>
                {isConfigured(selectedProvider) && (
                  <span className="flex items-center gap-1 font-sans text-sm text-zinc-800 bg-zinc-900/10 px-3 py-1 rounded-full">
                    <CheckCircle size={14} />
                    Configured
                  </span>
                )}
              </div>
            </div>

            {/* Form Fields */}
            <div className="p-6 space-y-6">
              {currentProvider.fields.map((field) => (
                <div key={field.key}>
                  <label className={labelClass}>
                    {field.label}
                    {field.required && <span className="text-destructive ml-1">*</span>}
                  </label>

                  {field.type === 'select' ? (
                    <select
                      value={credentials[field.key] || ''}
                      onChange={(e) => handleInputChange(field.key, e.target.value)}
                      className={inputClass}
                    >
                      <option value="">{field.placeholder}</option>
                      {field.options?.map((opt) => (
                        <option key={opt.value} value={opt.value}>{opt.label}</option>
                      ))}
                    </select>
                  ) : (
                    <div className="relative">
                      <input
                        type={field.type === 'password' && !showPasswords[field.key] ? 'password' : 'text'}
                        value={credentials[field.key] || ''}
                        onChange={(e) => handleInputChange(field.key, e.target.value)}
                        placeholder={field.placeholder}
                        className={`${inputClass} pr-12`}
                      />
                      {field.type === 'password' && (
                        <button
                          type="button"
                          onClick={() => togglePasswordVisibility(field.key)}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-stone hover:text-charcoal"
                        >
                          {showPasswords[field.key] ? <EyeOff size={20} /> : <Eye size={20} />}
                        </button>
                      )}
                    </div>
                  )}

                  {field.helpText && (
                    <p className="mt-1.5 font-sans text-xs text-stone flex items-center gap-1">
                      <Info size={12} />
                      {field.helpText}
                    </p>
                  )}
                </div>
              ))}

              {/* Test Result */}
              {testResult && (
                <div className={`p-4 rounded-lg ${
                  testResult.success ? 'bg-zinc-900/5 border border-zinc-300/20' : 'bg-destructive/5 border border-destructive/20'
                }`}>
                  <div className="flex items-center gap-2 mb-2">
                    {testResult.success ? (
                      <CheckCircle className="text-zinc-800" size={20} />
                    ) : (
                      <AlertCircle className="text-destructive" size={20} />
                    )}
                    <span className="font-sans font-medium text-charcoal">
                      {testResult.success ? 'Connection Successful' : 'Connection Failed'}
                    </span>
                  </div>
                  {testResult.details && (
                    <pre className="font-sans text-xs text-stone bg-zinc-50 p-2 rounded mt-2 overflow-auto">
                      {JSON.stringify(testResult.details, null, 2)}
                    </pre>
                  )}
                </div>
              )}
            </div>

            {/* Actions */}
            <div className="p-6 bg-zinc-50 border-t border-border flex flex-wrap gap-3">
              <button
                onClick={testConnection}
                disabled={testing}
                className="flex items-center gap-2 px-5 py-2.5 bg-indigo-500/10 text-indigo-700 border border-indigo-300/30 rounded-lg font-sans font-medium text-sm hover:bg-indigo-500/20 disabled:opacity-50 transition-colors"
              >
                {testing ? <Loader2 size={18} className="animate-spin" /> : <TestTube size={18} />}
                Test Connection
              </button>

              <button
                onClick={saveCredentials}
                disabled={saving}
                className="flex items-center gap-2 px-5 py-2.5 bg-zinc-900 text-white rounded-lg font-sans font-medium text-sm hover:bg-zinc-950 disabled:opacity-50 transition-colors"
              >
                {saving ? <Loader2 size={18} className="animate-spin" /> : <Save size={18} />}
                Save Credentials
              </button>

              {isConfigured(selectedProvider) && (
                <button
                  onClick={setAsPrimary}
                  className="flex items-center gap-2 px-5 py-2.5 bg-charcoal text-white rounded-lg font-sans font-medium text-sm hover:bg-charcoal/80 transition-colors"
                >
                  <Server size={18} />
                  Set as Primary
                </button>
              )}
            </div>
          </div>

          {/* Quick Setup Guide */}
          <div className="bg-white border border-border rounded-card p-6">
            <h3 className="font-sans font-semibold text-charcoal mb-4">Quick Setup Guide</h3>
            <div className="space-y-3">
              {[
                `Enter your API credentials from your ${currentProvider.name} dashboard`,
                'Click "Test Connection" to verify your credentials are correct',
                'Save your credentials and click "Set as Primary" to activate',
                `That's it! Your ${activeSection === 'payment' ? 'payment gateway' : 'WhatsApp chatbot'} is ready to use`,
              ].map((step, i) => (
                <div key={i} className="flex items-start gap-3">
                  <span className="w-6 h-6 bg-zinc-900/10 text-zinc-800 rounded-full flex items-center justify-center font-sans text-xs font-bold flex-shrink-0">{i + 1}</span>
                  <p className="font-sans text-sm text-stone">{step}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
