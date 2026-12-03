'use client';

import { useState, useEffect } from 'react';
import {
  Settings, Store, Truck, Bell, Globe, CheckCircle, AlertCircle, RefreshCw
} from 'lucide-react';
import GraphicUrlField, { SLOTS } from '@/components/admin/GraphicUrlField';
import { Button } from '@/components/ui';

interface Settings {
  storeName: string;
  storeEmail: string;
  storePhone: string;
  storeAddress: string;
  logoUrl: string;
  faviconUrl: string;
  primaryColor: string;
  currency: string;
  currencySymbol: string;
  taxRate: number;
  taxIncluded: boolean;
  freeShippingThreshold: number;
  defaultShippingRate: number;
  expressShippingRate: number;
  minOrderAmount: number;
  maxOrderItems: number;
  orderPrefix: string;
  orderNotificationEmail: string;
  lowStockThreshold: number;
  enableEmailNotifications: boolean;
  enableSmsNotifications: boolean;
  metaTitle: string;
  metaDescription: string;
  googleAnalyticsId: string;
  facebookUrl: string;
  instagramUrl: string;
  twitterUrl: string;
  youtubeUrl: string;
  maintenanceMode: boolean;
  maintenanceMessage: string;
}

const defaultSettings: Settings = {
  storeName: 'Saroni', storeEmail: 'support@saroni.life', storePhone: '+91 9876543210', storeAddress: '',
  logoUrl: '', faviconUrl: '', primaryColor: '#059669',
  currency: 'INR', currencySymbol: '₹', taxRate: 18, taxIncluded: true,
  freeShippingThreshold: 500, defaultShippingRate: 50, expressShippingRate: 100,
  minOrderAmount: 199, maxOrderItems: 50, orderPrefix: 'WEL',
  orderNotificationEmail: '', lowStockThreshold: 10, enableEmailNotifications: true, enableSmsNotifications: false,
  metaTitle: '', metaDescription: '', googleAnalyticsId: '',
  facebookUrl: '', instagramUrl: '', twitterUrl: '', youtubeUrl: '',
  maintenanceMode: false, maintenanceMessage: 'We are currently undergoing maintenance. Please check back soon.'
};

type TabKey = 'store' | 'shipping' | 'notifications' | 'seo' | 'maintenance';

const inputClass = "w-full px-4 py-2.5 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent font-sans text-charcoal placeholder:text-muted";
const labelClass = "block font-sans text-sm font-medium text-charcoal mb-1";

export default function SettingsPage() {
  const [settings, setSettings] = useState<Settings>(defaultSettings);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState<TabKey>('store');

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('adminToken');
      const response = await fetch('/api/v1/admin/settings', {
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (response.ok) {
        const data = await response.json();
        // GET /admin/settings returns { settings: { key: stringValue } } — the
        // settings API stores every value as a string, so coerce back to the
        // UI types using the shape of the defaults.
        const saved: Record<string, unknown> = data?.settings ?? data?.data ?? {};
        const merged: Settings = { ...defaultSettings };
        for (const [key, value] of Object.entries(saved)) {
          if (!(key in defaultSettings) || value === null || value === undefined) continue;
          const def = (defaultSettings as unknown as Record<string, unknown>)[key];
          if (typeof def === 'boolean') {
            (merged as unknown as Record<string, unknown>)[key] = String(value).trim().toLowerCase() === 'true';
          } else if (typeof def === 'number') {
            const n = Number(value);
            (merged as unknown as Record<string, unknown>)[key] = Number.isFinite(n) ? n : def;
          } else {
            (merged as unknown as Record<string, unknown>)[key] = String(value);
          }
        }
        setSettings(merged);
      }
    } catch (error) {
      console.error('Error fetching settings:', error);
    } finally {
      setLoading(false);
    }
  };

  const saveSettings = async () => {
    try {
      setSaving(true);
      setError('');
      setSaved(false);

      const token = localStorage.getItem('adminToken');
      const response = await fetch('/api/v1/admin/settings', {
        method: 'PUT',
        headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify(settings)
      });

      if (response.ok) {
        setSaved(true);
        setTimeout(() => setSaved(false), 3000);
      } else {
        const data = await response.json();
        setError(data.error || data.message || 'Failed to save settings');
      }
    } catch (error) {
      console.error('Error saving settings:', error);
      setError('An error occurred while saving');
    } finally {
      setSaving(false);
    }
  };

  const updateSetting = <K extends keyof Settings>(key: K, value: Settings[K]) => {
    setSettings(prev => ({ ...prev, [key]: value }));
  };

  const tabs: { key: TabKey; label: string; icon: React.ElementType }[] = [
    { key: 'store', label: 'Store Info', icon: Store },
    { key: 'shipping', label: 'Shipping & Tax', icon: Truck },
    { key: 'notifications', label: 'Notifications', icon: Bell },
    { key: 'seo', label: 'SEO & Social', icon: Globe },
    { key: 'maintenance', label: 'Maintenance', icon: Settings }
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-zinc-300"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="font-serif text-2xl font-bold text-charcoal">Settings</h1>
          <p className="font-sans text-stone mt-1">Configure your store settings</p>
        </div>
        <div className="flex items-center gap-3">
          {saved && (
            <span className="flex items-center gap-2 font-sans text-zinc-800 text-sm">
              <CheckCircle className="w-5 h-5" />
              Saved successfully
            </span>
          )}
          {error && (
            <span className="flex items-center gap-2 font-sans text-destructive text-sm">
              <AlertCircle className="w-5 h-5" />
              {error}
            </span>
          )}
          <Button variant="primary" size="sm" onClick={saveSettings} loading={saving}>
            {saving ? (
              <>
                <RefreshCw className="w-5 h-5 animate-spin" />
                Saving...
              </>
            ) : (
              'Save Changes'
            )}
          </Button>
        </div>
      </div>

      {/* Tabs */}
      <div className="bg-white border border-border rounded-card overflow-hidden">
        <div className="border-b border-border">
          <div className="flex overflow-x-auto">
            {tabs.map(tab => (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                className={`flex items-center gap-2 px-6 py-4 font-sans text-sm font-medium whitespace-nowrap border-b-2 transition-colors ${
                  activeTab === tab.key
                    ? 'border-zinc-300 text-zinc-800'
                    : 'border-transparent text-stone hover:text-charcoal'
                }`}
              >
                <tab.icon className="w-5 h-5" />
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="p-6">
          {/* Store Info Tab */}
          {activeTab === 'store' && (
            <div className="space-y-6 max-w-2xl">
              <div>
                <h3 className="font-serif text-lg font-semibold text-charcoal mb-4">Store Information</h3>
                <div className="grid gap-4">
                  <div>
                    <label className={labelClass}>Store Name</label>
                    <input type="text" value={settings.storeName} onChange={(e) => updateSetting('storeName', e.target.value)} className={inputClass} />
                  </div>
                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <label className={labelClass}>Email</label>
                      <input type="email" value={settings.storeEmail} onChange={(e) => updateSetting('storeEmail', e.target.value)} className={inputClass} />
                    </div>
                    <div>
                      <label className={labelClass}>Phone</label>
                      <input type="tel" value={settings.storePhone} onChange={(e) => updateSetting('storePhone', e.target.value)} className={inputClass} />
                    </div>
                  </div>
                  <div>
                    <label className={labelClass}>Address</label>
                    <textarea value={settings.storeAddress} onChange={(e) => updateSetting('storeAddress', e.target.value)} rows={3} className={inputClass + ' resize-none'} />
                  </div>
                </div>
              </div>

              <div>
                <h3 className="font-serif text-lg font-semibold text-charcoal mb-4">Branding</h3>
                <div className="grid gap-4">
                  <div className="grid sm:grid-cols-2 gap-4">
                    <GraphicUrlField label="Logo (Cloudinary)" value={settings.logoUrl} onChange={(v) => updateSetting('logoUrl', v)} slot={SLOTS.siteLogo} placeholder="Wordmark fallback" />
                    <GraphicUrlField label="Favicon (Cloudinary)" value={settings.faviconUrl} onChange={(v) => updateSetting('faviconUrl', v)} slot={SLOTS.siteFavicon} placeholder="Default favicon" />
                  </div>
                  <div>
                    <label className={labelClass}>Primary Color</label>
                    <div className="flex gap-3 items-center">
                      <input type="color" value={settings.primaryColor} onChange={(e) => updateSetting('primaryColor', e.target.value)} className="w-12 h-10 rounded-lg cursor-pointer border border-border" />
                      <input type="text" value={settings.primaryColor} onChange={(e) => updateSetting('primaryColor', e.target.value)} className="w-32 px-4 py-2.5 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 font-sans text-charcoal" />
                    </div>
                  </div>
                </div>
              </div>

              <div>
                <h3 className="font-serif text-lg font-semibold text-charcoal mb-4">Order Settings</h3>
                <div className="grid sm:grid-cols-3 gap-4">
                  <div>
                    <label className={labelClass}>Order Prefix</label>
                    <input type="text" value={settings.orderPrefix} onChange={(e) => updateSetting('orderPrefix', e.target.value.toUpperCase())} maxLength={5} className={inputClass} />
                  </div>
                  <div>
                    <label className={labelClass}>Min Order Amount (₹)</label>
                    <input type="number" value={settings.minOrderAmount} onChange={(e) => updateSetting('minOrderAmount', parseInt(e.target.value) || 0)} min={0} className={inputClass} />
                  </div>
                  <div>
                    <label className={labelClass}>Max Items per Order</label>
                    <input type="number" value={settings.maxOrderItems} onChange={(e) => updateSetting('maxOrderItems', parseInt(e.target.value) || 1)} min={1} className={inputClass} />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Shipping & Tax Tab */}
          {activeTab === 'shipping' && (
            <div className="space-y-6 max-w-2xl">
              <div>
                <h3 className="font-serif text-lg font-semibold text-charcoal mb-4">Tax Settings</h3>
                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className={labelClass}>Tax Rate (%)</label>
                    <input type="number" value={settings.taxRate} onChange={(e) => updateSetting('taxRate', parseFloat(e.target.value) || 0)} min={0} max={100} step={0.1} className={inputClass} />
                  </div>
                  <div className="flex items-end">
                    <label className="flex items-center gap-3 cursor-pointer">
                      <input type="checkbox" checked={settings.taxIncluded} onChange={(e) => updateSetting('taxIncluded', e.target.checked)} className="w-5 h-5 rounded border-border text-zinc-800 focus:ring-indigo-500" />
                      <span className="font-sans text-sm text-charcoal">Prices include tax</span>
                    </label>
                  </div>
                </div>
              </div>

              <div>
                <h3 className="font-serif text-lg font-semibold text-charcoal mb-4">Shipping Rates</h3>
                <div className="grid gap-4">
                  <div>
                    <label className={labelClass}>Free Shipping Threshold (₹)</label>
                    <input type="number" value={settings.freeShippingThreshold} onChange={(e) => updateSetting('freeShippingThreshold', parseInt(e.target.value) || 0)} min={0} className={inputClass} />
                    <p className="font-sans text-xs text-stone mt-1">Orders above this amount get free shipping. Set to 0 to disable.</p>
                  </div>
                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <label className={labelClass}>Standard Shipping (₹)</label>
                      <input type="number" value={settings.defaultShippingRate} onChange={(e) => updateSetting('defaultShippingRate', parseInt(e.target.value) || 0)} min={0} className={inputClass} />
                    </div>
                    <div>
                      <label className={labelClass}>Express Shipping (₹)</label>
                      <input type="number" value={settings.expressShippingRate} onChange={(e) => updateSetting('expressShippingRate', parseInt(e.target.value) || 0)} min={0} className={inputClass} />
                    </div>
                  </div>
                </div>
              </div>

              <div>
                <h3 className="font-serif text-lg font-semibold text-charcoal mb-4">Currency</h3>
                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className={labelClass}>Currency Code</label>
                    <select value={settings.currency} onChange={(e) => updateSetting('currency', e.target.value)} className={inputClass + ' bg-white'}>
                      <option value="INR">INR - Indian Rupee</option>
                      <option value="USD">USD - US Dollar</option>
                      <option value="EUR">EUR - Euro</option>
                      <option value="GBP">GBP - British Pound</option>
                    </select>
                  </div>
                  <div>
                    <label className={labelClass}>Currency Symbol</label>
                    <input type="text" value={settings.currencySymbol} onChange={(e) => updateSetting('currencySymbol', e.target.value)} maxLength={3} className={inputClass} />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Notifications Tab */}
          {activeTab === 'notifications' && (
            <div className="space-y-6 max-w-2xl">
              <div>
                <h3 className="font-serif text-lg font-semibold text-charcoal mb-4">Email Notifications</h3>
                <div className="space-y-4">
                  <div>
                    <label className={labelClass}>Order Notification Email</label>
                    <input type="email" value={settings.orderNotificationEmail} onChange={(e) => updateSetting('orderNotificationEmail', e.target.value)} className={inputClass} placeholder="orders@saroni.life" />
                    <p className="font-sans text-xs text-stone mt-1">Email address to receive new order notifications</p>
                  </div>
                  <label className="flex items-center gap-3 cursor-pointer">
                    <input type="checkbox" checked={settings.enableEmailNotifications} onChange={(e) => updateSetting('enableEmailNotifications', e.target.checked)} className="w-5 h-5 rounded border-border text-zinc-800 focus:ring-indigo-500" />
                    <span className="font-sans text-sm text-charcoal">Enable email notifications</span>
                  </label>
                </div>
              </div>

              <div>
                <h3 className="font-serif text-lg font-semibold text-charcoal mb-4">SMS Notifications</h3>
                <label className="flex items-center gap-3 cursor-pointer">
                  <input type="checkbox" checked={settings.enableSmsNotifications} onChange={(e) => updateSetting('enableSmsNotifications', e.target.checked)} className="w-5 h-5 rounded border-border text-zinc-800 focus:ring-indigo-500" />
                  <span className="font-sans text-sm text-charcoal">Enable SMS notifications (requires SMS gateway)</span>
                </label>
              </div>

              <div>
                <h3 className="font-serif text-lg font-semibold text-charcoal mb-4">Inventory Alerts</h3>
                <div>
                  <label className={labelClass}>Low Stock Threshold</label>
                  <input type="number" value={settings.lowStockThreshold} onChange={(e) => updateSetting('lowStockThreshold', parseInt(e.target.value) || 0)} min={0} className={inputClass} />
                  <p className="font-sans text-xs text-stone mt-1">Products with stock below this number will trigger alerts</p>
                </div>
              </div>
            </div>
          )}

          {/* SEO & Social Tab */}
          {activeTab === 'seo' && (
            <div className="space-y-6 max-w-2xl">
              <div>
                <h3 className="font-serif text-lg font-semibold text-charcoal mb-4">SEO Settings</h3>
                <div className="space-y-4">
                  <div>
                    <label className={labelClass}>Meta Title</label>
                    <input type="text" value={settings.metaTitle} onChange={(e) => updateSetting('metaTitle', e.target.value)} maxLength={60} className={inputClass} placeholder="Saroni - Premium Ayurvedic Products" />
                    <p className="font-sans text-xs text-stone mt-1">{settings.metaTitle.length}/60 characters</p>
                  </div>
                  <div>
                    <label className={labelClass}>Meta Description</label>
                    <textarea value={settings.metaDescription} onChange={(e) => updateSetting('metaDescription', e.target.value)} maxLength={160} rows={3} className={inputClass + ' resize-none'} placeholder="Shop premium Ayurvedic products for digestive health, immunity, and wellness..." />
                    <p className="font-sans text-xs text-stone mt-1">{settings.metaDescription.length}/160 characters</p>
                  </div>
                  <div>
                    <label className={labelClass}>Google Analytics ID</label>
                    <input type="text" value={settings.googleAnalyticsId} onChange={(e) => updateSetting('googleAnalyticsId', e.target.value)} className={inputClass} placeholder="G-XXXXXXXXXX" />
                  </div>
                </div>
              </div>

              <div>
                <h3 className="font-serif text-lg font-semibold text-charcoal mb-4">Social Media</h3>
                <div className="grid gap-4">
                  {[
                    { key: 'facebookUrl' as const, label: 'Facebook URL', placeholder: 'https://facebook.com/saroni' },
                    { key: 'instagramUrl' as const, label: 'Instagram URL', placeholder: 'https://instagram.com/saroni' },
                    { key: 'twitterUrl' as const, label: 'Twitter URL', placeholder: 'https://twitter.com/saroni' },
                    { key: 'youtubeUrl' as const, label: 'YouTube URL', placeholder: 'https://youtube.com/@saroni' },
                  ].map(({ key, label, placeholder }) => (
                    <div key={key}>
                      <label className={labelClass}>{label}</label>
                      <input type="url" value={settings[key]} onChange={(e) => updateSetting(key, e.target.value)} className={inputClass} placeholder={placeholder} />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Maintenance Tab */}
          {activeTab === 'maintenance' && (
            <div className="space-y-6 max-w-2xl">
              <div className="bg-indigo-500/10 border border-indigo-300/20 rounded-lg p-4">
                <div className="flex items-start gap-3">
                  <AlertCircle className="w-5 h-5 text-indigo-700 mt-0.5 flex-shrink-0" />
                  <div>
                    <h4 className="font-sans font-medium text-charcoal">Warning</h4>
                    <p className="font-sans text-sm text-stone mt-1">
                      Enabling maintenance mode will prevent customers from accessing your store. Only use this during planned maintenance.
                    </p>
                  </div>
                </div>
              </div>

              <label className="flex items-center gap-3 cursor-pointer">
                <input type="checkbox" checked={settings.maintenanceMode} onChange={(e) => updateSetting('maintenanceMode', e.target.checked)} className="w-5 h-5 rounded border-border text-zinc-800 focus:ring-indigo-500" />
                <span className="font-sans text-sm font-medium text-charcoal">Enable Maintenance Mode</span>
              </label>

              <div>
                <label className={labelClass}>Maintenance Message</label>
                <textarea value={settings.maintenanceMessage} onChange={(e) => updateSetting('maintenanceMessage', e.target.value)} rows={4} className={inputClass + ' resize-none'} placeholder="We are currently undergoing maintenance..." />
                <p className="font-sans text-xs text-stone mt-1">This message will be shown to visitors during maintenance</p>
              </div>

              {settings.maintenanceMode && (
                <div className="bg-destructive/10 border border-destructive/20 rounded-lg p-4">
                  <div className="flex items-center gap-3">
                    <div className="w-3 h-3 bg-destructive rounded-full animate-pulse"></div>
                    <span className="font-sans font-medium text-destructive">Maintenance mode is currently ACTIVE</span>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
