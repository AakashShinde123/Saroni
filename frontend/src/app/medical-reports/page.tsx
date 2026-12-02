'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  FileText, Shield, Sparkles, Eye, Loader2, X, Upload,
  Activity, ShoppingBag, CheckCircle,
} from 'lucide-react';
import { useCart } from '@/context/CartContext';
import { VaidyaBanner, UploadArea, AIDisclaimer } from '@/components/ai';

const REPORT_TYPES = [
  { value: 'BLOOD_TEST', label: 'Blood Test' },
  { value: 'LIPID_PROFILE', label: 'Lipid Profile' },
  { value: 'LIVER_FUNCTION', label: 'Liver Function Test' },
  { value: 'KIDNEY_FUNCTION', label: 'Kidney Function Test' },
  { value: 'THYROID_PANEL', label: 'Thyroid Panel' },
  { value: 'DIABETES_PANEL', label: 'Diabetes Panel (HbA1c)' },
  { value: 'VITAMIN_PANEL', label: 'Vitamin Panel' },
  { value: 'IMAGING_XRAY', label: 'X-Ray' },
  { value: 'IMAGING_MRI', label: 'MRI' },
  { value: 'PRESCRIPTION', label: 'Prescription' },
  { value: 'LAB_REPORT', label: 'Other Lab Report' },
];

const STATUS_STYLES: Record<string, string> = {
  NORMAL: 'bg-green-100 text-green-700',
  BORDERLINE: 'bg-amber-100 text-amber-700',
  ABNORMAL: 'bg-orange-100 text-orange-700',
  CRITICAL: 'bg-red-100 text-red-700',
};

function StatusBadge({ status }: { status: string }) {
  return (
    <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${STATUS_STYLES[status] || 'bg-gray-100 text-gray-700'}`}>
      {status}
    </span>
  );
}

export default function MedicalReportsPage() {
  const [reports, setReports] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [analyzing, setAnalyzing] = useState<string | null>(null);
  const [selectedReport, setSelectedReport] = useState<any>(null);
  const [showUpload, setShowUpload] = useState(false);
  const [consent, setConsent] = useState({ medical: false, ai: false });
  const [products, setProducts] = useState<any[]>([]);
  const [uploadFile, setUploadFile] = useState<File | null>(null);
  const [uploadForm, setUploadForm] = useState({
    reportType: 'BLOOD_TEST',
    title: '',
    reportDate: '',
    facilityName: '',
  });
  const { addItem } = useCart();

  useEffect(() => {
    checkConsent();
    loadReports();
  }, []);

  const checkConsent = async () => {
    try {
      const res = await fetch('/api/v1/medical/consent', { credentials: 'include' });
      const data = await res.json();
      if (data.success) {
        setConsent({
          medical: data.consents.find((c: any) => c.consentType === 'MEDICAL_DATA_PROCESSING')?.given || false,
          ai: data.consents.find((c: any) => c.consentType === 'AI_ANALYSIS')?.given || false,
        });
      }
    } catch { /* non-authenticated state */ }
  };

  const giveConsent = async (type: string) => {
    const res = await fetch('/api/v1/medical/consent', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ consentType: type, given: true }),
    });
    if (res.ok) checkConsent();
  };

  const loadReports = async () => {
    try {
      const res = await fetch('/api/v1/medical/reports', { credentials: 'include' });
      const data = await res.json();
      if (data.success) setReports(data.reports);
    } catch { /* will show empty state */ }
    finally { setLoading(false); }
  };

  const handleUpload = async () => {
    if (!uploadFile) return;
    setUploading(true);
    const formData = new FormData();
    formData.append('file', uploadFile);
    formData.append('reportType', uploadForm.reportType);
    formData.append('title', uploadForm.title || uploadFile.name);
    if (uploadForm.reportDate) formData.append('reportDate', uploadForm.reportDate);
    if (uploadForm.facilityName) formData.append('facilityName', uploadForm.facilityName);
    try {
      const res = await fetch('/api/v1/medical/reports', {
        method: 'POST',
        credentials: 'include',
        body: formData,
      });
      if (res.ok) {
        setShowUpload(false);
        setUploadFile(null);
        setUploadForm({ reportType: 'BLOOD_TEST', title: '', reportDate: '', facilityName: '' });
        loadReports();
      }
    } catch { /* error handled silently */ }
    finally { setUploading(false); }
  };

  const analyzeReport = async (id: string) => {
    setAnalyzing(id);
    try {
      const res = await fetch(`/api/v1/medical/reports/${id}/analyze`, {
        method: 'POST',
        credentials: 'include',
      });
      const data = await res.json();
      if (data.success) {
        setProducts(data.recommendedProducts || []);
        await loadReports();
        const updated = reports.find((r) => r.id === id);
        if (updated) setSelectedReport({ ...updated, analysis: data.analysis });
      }
    } catch { /* error handled silently */ }
    finally { setAnalyzing(null); }
  };

  // ── Consent gate ────────────────────────────────────────────────────────
  if (!consent.medical) {
    return (
      <div className="min-h-screen bg-ivory flex items-center justify-center p-4">
        <div className="bg-white border border-border rounded-card shadow-card-hover max-w-xl w-full p-8 text-center">
          <div className="w-14 h-14 bg-forest/10 rounded-full flex items-center justify-center mx-auto mb-5">
            <Shield size={28} className="text-forest" />
          </div>
          <h1 className="font-serif text-2xl text-charcoal mb-3">Consent Required</h1>
          <p className="font-sans text-sm text-muted mb-6">
            To use Medical Reports, we need your consent to process your data securely.
          </p>
          <div className="bg-ivory border border-border rounded-xl p-4 text-left mb-6 text-sm text-charcoal space-y-1.5">
            <p className="font-sans font-semibold text-charcoal mb-2">By consenting, you agree:</p>
            {[
              'Reports are encrypted with AES-256',
              'Only you can access your data',
              'HIPAA & GDPR compliant processing',
              'You can delete your data at any time',
            ].map((item) => (
              <div key={item} className="flex items-center gap-2">
                <CheckCircle size={13} className="text-forest flex-shrink-0" />
                <span className="font-sans text-sm text-charcoal">{item}</span>
              </div>
            ))}
          </div>
          <button
            onClick={() => giveConsent('MEDICAL_DATA_PROCESSING')}
            className="w-full py-3 bg-forest text-ivory font-sans font-medium rounded-xl hover:bg-forest/90 transition-colors"
          >
            I Consent
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-ivory">
      <VaidyaBanner
        title="Report Insights"
        subtitle="Upload your health reports and receive Ayurvedic-informed insights and personalised recommendations."
      />

      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10 space-y-6">
        {/* Security badge */}
        <div className="flex gap-3 p-4 bg-white border border-border rounded-card">
          <Shield size={18} className="text-forest flex-shrink-0 mt-0.5" />
          <div>
            <p className="font-sans font-semibold text-charcoal text-sm">Your data is protected</p>
            <p className="font-sans text-xs text-muted mt-0.5">
              All reports encrypted with AES-256 · HIPAA & GDPR compliant
            </p>
          </div>
        </div>

        {/* AI analysis consent prompt */}
        {!consent.ai && (
          <div className="flex items-center justify-between p-4 bg-white border border-border rounded-card">
            <div className="flex items-center gap-3">
              <Sparkles size={18} className="text-saffron" />
              <div>
                <p className="font-sans font-semibold text-charcoal text-sm">Enable AI Analysis</p>
                <p className="font-sans text-xs text-muted mt-0.5">
                  Get AI-powered Ayurvedic insights for each report
                </p>
              </div>
            </div>
            <button
              onClick={() => giveConsent('AI_ANALYSIS')}
              className="px-4 py-2 bg-forest text-ivory text-sm font-medium rounded-xl hover:bg-forest/90 transition-colors"
            >
              Enable
            </button>
          </div>
        )}

        {/* Upload button */}
        <div className="flex items-center justify-between">
          <h2 className="font-serif text-xl text-charcoal">Your Reports</h2>
          <button
            onClick={() => setShowUpload(true)}
            className="flex items-center gap-2 px-4 py-2.5 bg-forest text-ivory text-sm font-medium rounded-xl hover:bg-forest/90 transition-colors"
          >
            <Upload size={16} /> Upload Report
          </button>
        </div>

        {/* Reports list */}
        {loading ? (
          <div className="flex justify-center py-20">
            <Loader2 size={32} className="animate-spin text-forest" />
          </div>
        ) : reports.length === 0 ? (
          <div className="bg-white border border-border rounded-card p-14 text-center">
            <FileText size={40} className="text-border mx-auto mb-4" />
            <p className="font-sans text-muted mb-4">No reports uploaded yet</p>
            <button
              onClick={() => setShowUpload(true)}
              className="px-6 py-2.5 bg-forest text-ivory text-sm font-medium rounded-xl hover:bg-forest/90 transition-colors"
            >
              Upload Your First Report
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            {reports.map((r) => (
              <div
                key={r.id}
                className="bg-white border border-border rounded-card p-4 flex items-center justify-between"
              >
                <div className="flex items-center gap-4">
                  <div className="w-11 h-11 bg-forest/10 rounded-xl flex items-center justify-center flex-shrink-0">
                    <FileText size={20} className="text-forest" />
                  </div>
                  <div>
                    <p className="font-sans font-semibold text-charcoal text-sm">{r.title}</p>
                    <p className="font-sans text-xs text-muted mt-0.5">
                      {r.reportType} · {new Date(r.createdAt).toLocaleDateString('en-IN')}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  {r.aiAnalysis && <StatusBadge status={r.aiAnalysis.overallStatus} />}
                  {r.status === 'PENDING' && consent.ai && (
                    <button
                      onClick={() => analyzeReport(r.id)}
                      disabled={analyzing === r.id}
                      className="flex items-center gap-1.5 px-3 py-1.5 bg-forest text-ivory text-xs font-medium rounded-lg hover:bg-forest/90 disabled:opacity-50 transition-colors"
                    >
                      {analyzing === r.id ? (
                        <Loader2 size={12} className="animate-spin" />
                      ) : (
                        <><Sparkles size={12} /> Analyse</>
                      )}
                    </button>
                  )}
                  {r.status === 'ANALYZED' && (
                    <button
                      onClick={() => setSelectedReport(r)}
                      className="p-2 text-muted hover:text-forest transition-colors"
                    >
                      <Eye size={18} />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Upload modal */}
        {showUpload && (
          <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-card shadow-card-hover max-w-lg w-full p-6">
              <div className="flex items-center justify-between mb-5">
                <h2 className="font-serif text-xl text-charcoal">Upload Medical Report</h2>
                <button
                  onClick={() => setShowUpload(false)}
                  className="p-1.5 text-muted hover:text-charcoal transition-colors"
                >
                  <X size={20} />
                </button>
              </div>

              <div className="space-y-4">
                <select
                  value={uploadForm.reportType}
                  onChange={(e) => setUploadForm({ ...uploadForm, reportType: e.target.value })}
                  className="w-full border border-border rounded-xl px-4 py-2.5 font-sans text-sm text-charcoal focus:outline-none focus:border-forest bg-ivory"
                >
                  {REPORT_TYPES.map((t) => (
                    <option key={t.value} value={t.value}>{t.label}</option>
                  ))}
                </select>

                <UploadArea
                  accept=".pdf,.jpg,.jpeg,.png"
                  maxSize={20 * 1024 * 1024}
                  label="Upload report (PDF or image)"
                  onUpload={(file) => setUploadFile(file)}
                />

                <input
                  value={uploadForm.title}
                  onChange={(e) => setUploadForm({ ...uploadForm, title: e.target.value })}
                  placeholder="Title (optional)"
                  className="w-full border border-border rounded-xl px-4 py-2.5 font-sans text-sm text-charcoal placeholder:text-muted focus:outline-none focus:border-forest"
                />
                <input
                  type="date"
                  value={uploadForm.reportDate}
                  onChange={(e) => setUploadForm({ ...uploadForm, reportDate: e.target.value })}
                  className="w-full border border-border rounded-xl px-4 py-2.5 font-sans text-sm text-charcoal focus:outline-none focus:border-forest"
                />
                <input
                  value={uploadForm.facilityName}
                  onChange={(e) => setUploadForm({ ...uploadForm, facilityName: e.target.value })}
                  placeholder="Hospital / Lab name (optional)"
                  className="w-full border border-border rounded-xl px-4 py-2.5 font-sans text-sm text-charcoal placeholder:text-muted focus:outline-none focus:border-forest"
                />
              </div>

              <div className="flex gap-3 mt-6">
                <button
                  onClick={() => setShowUpload(false)}
                  className="flex-1 py-3 border border-border text-charcoal font-medium rounded-xl hover:border-forest transition-colors text-sm"
                >
                  Cancel
                </button>
                <button
                  onClick={handleUpload}
                  disabled={!uploadFile || uploading}
                  className="flex-1 py-3 bg-forest text-ivory font-medium rounded-xl hover:bg-forest/90 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 transition-colors text-sm"
                >
                  {uploading ? <Loader2 size={16} className="animate-spin" /> : 'Upload Securely'}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Report detail modal */}
        {selectedReport && (
          <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4 overflow-y-auto">
            <div className="bg-white rounded-card shadow-card-hover max-w-2xl w-full p-6 my-8">
              <div className="flex items-center justify-between mb-6">
                <h2 className="font-serif text-xl text-charcoal">{selectedReport.title}</h2>
                <button
                  onClick={() => setSelectedReport(null)}
                  className="p-1.5 text-muted hover:text-charcoal transition-colors"
                >
                  <X size={20} />
                </button>
              </div>

              {(selectedReport.analysis || selectedReport.aiAnalysis) && (
                <div className="space-y-5">
                  {/* Overall status */}
                  <div className="flex items-center gap-3">
                    <StatusBadge
                      status={
                        selectedReport.analysis?.overallStatus ||
                        selectedReport.aiAnalysis?.overallStatus
                      }
                    />
                  </div>

                  {/* Key findings — forest left accent */}
                  {(selectedReport.analysis?.keyFindings || selectedReport.aiAnalysis?.keyFindings)
                    ?.length > 0 && (
                    <div className="bg-ivory border-l-4 border-l-forest rounded-xl p-5">
                      <p className="font-sans text-xs font-semibold text-stone uppercase tracking-wider mb-3">
                        Key Findings
                      </p>
                      <ul className="space-y-2">
                        {(
                          selectedReport.analysis?.keyFindings ||
                          selectedReport.aiAnalysis?.keyFindings
                        ).map((f: string, i: number) => (
                          <li key={i} className="flex items-start gap-2 font-sans text-sm text-charcoal">
                            <Activity size={13} className="text-forest mt-0.5 flex-shrink-0" />
                            {f}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* Recommendations — saffron left accent */}
                  {(selectedReport.analysis?.recommendations || selectedReport.aiAnalysis?.recommendations)
                    ?.length > 0 && (
                    <div className="bg-ivory border-l-4 border-l-saffron rounded-xl p-5">
                      <p className="font-sans text-xs font-semibold text-stone uppercase tracking-wider mb-3">
                        Ayurvedic Recommendations
                      </p>
                      <ul className="space-y-2">
                        {(
                          selectedReport.analysis?.recommendations ||
                          selectedReport.aiAnalysis?.recommendations
                        ).map((r: string, i: number) => (
                          <li key={i} className="flex items-start gap-2 font-sans text-sm text-charcoal">
                            <CheckCircle size={13} className="text-saffron mt-0.5 flex-shrink-0" />
                            {r}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* Product recommendations */}
                  {products.length > 0 && (
                    <div className="bg-ivory border-l-4 border-l-forest rounded-xl p-5">
                      <p className="font-sans text-xs font-semibold text-stone uppercase tracking-wider mb-3">
                        Saroni Recommendations
                      </p>
                      <div className="space-y-2">
                        {products.map((p: any) => (
                          <div
                            key={p.id}
                            className="flex items-center justify-between py-2"
                          >
                            <div>
                              <Link
                                href={`/products/${p.slug}`}
                                className="font-sans font-medium text-charcoal hover:text-forest text-sm transition-colors"
                              >
                                {p.name}
                              </Link>
                              <p className="font-sans text-xs text-muted">₹{p.price}</p>
                            </div>
                            <button
                              onClick={() => addItem(p)}
                              className="p-2 bg-forest text-ivory rounded-xl hover:bg-forest/90 transition-colors"
                            >
                              <ShoppingBag size={14} />
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Disclaimer on every AI result */}
                  <AIDisclaimer />
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
