'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ShoppingBag, AlertCircle, CheckCircle, Loader2 } from 'lucide-react';
import { useCart } from '@/context/CartContext';
import { VaidyaBanner, UploadArea, AIDisclaimer } from '@/components/ai';

type AnalysisType = 'skin' | 'phenotype' | 'comprehensive';

const ANALYSIS_MODES: { id: AnalysisType; label: string; desc: string }[] = [
  { id: 'skin', label: 'Skin Analysis', desc: 'Conditions & concerns' },
  { id: 'phenotype', label: 'Health Screening', desc: 'Facial health indicators' },
  { id: 'comprehensive', label: 'Comprehensive', desc: 'Full Ayurvedic reading' },
];

export default function SkinDiagnosisPage() {
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [analysisType, setAnalysisType] = useState<AnalysisType>('skin');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [products, setProducts] = useState<any[]>([]);
  const [error, setError] = useState('');
  const { addItem } = useCart();

  const handleUpload = (file: File) => {
    setImageFile(file);
    setResult(null);
    setError('');
  };

  const analyzeImage = async () => {
    if (!imageFile) return;
    setLoading(true);
    setError('');
    try {
      const formData = new FormData();
      formData.append('image', imageFile);
      const endpoint =
        analysisType === 'comprehensive'
          ? '/diagnosis/comprehensive'
          : analysisType === 'phenotype'
          ? '/diagnosis/phenotype'
          : '/diagnosis/skin';
      const res = await fetch(`/api/v1${endpoint}`, {
        method: 'POST',
        body: formData,
        credentials: 'include',
      });
      const data = await res.json();
      if (data.success) {
        setResult(data.analysis);
        setProducts(data.recommended_products || []);
      } else {
        setError(data.error || 'Analysis failed. Please try again.');
      }
    } catch {
      setError('Failed to analyse. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const SeverityBadge = ({ severity }: { severity: string }) => {
    const colors: Record<string, string> = {
      mild: 'bg-green-100 text-green-700',
      moderate: 'bg-amber-100 text-amber-700',
      severe: 'bg-red-100 text-red-700',
    };
    return (
      <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${colors[severity] || 'bg-gray-100 text-gray-700'}`}>
        {severity}
      </span>
    );
  };

  return (
    <div className="min-h-screen bg-ivory">
      <VaidyaBanner
        title="Skin Wisdom"
        subtitle="Upload a clear facial photo and receive a personalised Ayurvedic skin analysis."
      />

      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10 space-y-8">
        {/* Disclaimer */}
        <AIDisclaimer />

        {/* Analysis mode selector */}
        <div className="bg-white border border-border rounded-card p-5">
          <p className="font-sans text-sm font-semibold text-charcoal mb-3">Analysis Mode</p>
          <div className="grid grid-cols-3 gap-3">
            {ANALYSIS_MODES.map((mode) => (
              <button
                key={mode.id}
                onClick={() => setAnalysisType(mode.id)}
                className={[
                  'p-3 rounded-xl border-2 text-left transition-all',
                  analysisType === mode.id
                    ? 'border-forest bg-forest/5'
                    : 'border-border hover:border-forest/40',
                ].join(' ')}
              >
                <p className="font-sans font-semibold text-charcoal text-sm">{mode.label}</p>
                <p className="font-sans text-xs text-muted mt-0.5">{mode.desc}</p>
              </button>
            ))}
          </div>
        </div>

        {/* Upload */}
        <div className="bg-white border border-border rounded-card p-6">
          <h2 className="font-sans font-semibold text-charcoal mb-5">Upload Your Photo</h2>
          <UploadArea
            accept="image/*"
            maxSize={10 * 1024 * 1024}
            label="Upload a clear, well-lit facial photo"
            onUpload={(file) => handleUpload(file)}
          />

          {imageFile && !result && (
            <button
              onClick={analyzeImage}
              disabled={loading}
              className="mt-5 w-full py-3 bg-forest text-ivory font-sans font-medium rounded-xl hover:bg-forest/90 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 transition-colors"
            >
              {loading ? (
                <>
                  <Loader2 size={18} className="animate-spin" />
                  Analysing your skin...
                </>
              ) : (
                'Analyse My Skin'
              )}
            </button>
          )}

          {error && (
            <div className="mt-4 flex items-center gap-2 p-3 bg-red-50 text-red-600 rounded-xl text-sm">
              <AlertCircle size={16} className="flex-shrink-0" />
              {error}
            </div>
          )}
        </div>

        {/* Results */}
        {result && (
          <div className="space-y-5">
            {/* Score card */}
            {result.skin_health_score !== undefined && (
              <div className="bg-white border border-border rounded-card p-6 flex items-center gap-6">
                <div className="relative w-20 h-20 flex-shrink-0">
                  <svg className="w-20 h-20 -rotate-90" viewBox="0 0 80 80">
                    <circle cx="40" cy="40" r="34" stroke="#E8E0D4" strokeWidth="6" fill="none" />
                    <circle
                      cx="40" cy="40" r="34"
                      stroke={result.skin_health_score >= 70 ? '#2D5016' : result.skin_health_score >= 50 ? '#C4832A' : '#EF4444'}
                      strokeWidth="6" fill="none"
                      strokeDasharray={`${result.skin_health_score * 2.136} 213.6`}
                      strokeLinecap="round"
                    />
                  </svg>
                  <div className="absolute inset-0 flex items-center justify-center">
                    <span className="font-sans font-bold text-xl text-charcoal">{result.skin_health_score}</span>
                  </div>
                </div>
                <div>
                  <p className="font-sans font-semibold text-charcoal">
                    {result.skin_health_score >= 70 ? 'Healthy Skin' : result.skin_health_score >= 50 ? 'Fair Condition' : 'Needs Attention'}
                  </p>
                  {result.skin_type && (
                    <p className="font-sans text-sm text-muted mt-1">Skin type: {result.skin_type}</p>
                  )}
                </div>
              </div>
            )}

            {/* Detected concerns */}
            {result.detected_concerns?.length > 0 && (
              <div className="bg-white border border-border rounded-card p-6">
                <h3 className="font-sans font-semibold text-charcoal mb-4">Detected Concerns</h3>
                <div className="space-y-3">
                  {result.detected_concerns.map((concern: any, i: number) => (
                    <div key={i} className="p-3 bg-ivory border-l-4 border-l-saffron rounded-xl">
                      <div className="flex items-center justify-between mb-1">
                        <span className="font-sans font-medium text-charcoal text-sm">{concern.condition}</span>
                        {concern.severity && <SeverityBadge severity={concern.severity} />}
                      </div>
                      {concern.ayurvedic_herbs?.length > 0 && (
                        <p className="font-sans text-xs text-forest mt-1">
                          Herbs: {concern.ayurvedic_herbs.join(', ')}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Recommendations */}
            {result.recommendations?.immediate?.length > 0 && (
              <div className="bg-white border border-border rounded-card p-6">
                <h3 className="font-sans font-semibold text-charcoal mb-4">Recommendations</h3>
                <ul className="space-y-2">
                  {result.recommendations.immediate.map((rec: string, i: number) => (
                    <li key={i} className="flex items-start gap-2 text-sm text-charcoal">
                      <CheckCircle size={14} className="text-forest mt-0.5 flex-shrink-0" />
                      {rec}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Dermatologist flag */}
            {result.see_dermatologist && (
              <div className="flex gap-3 p-4 bg-red-50 border border-red-200 rounded-xl">
                <AlertCircle size={18} className="text-red-500 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="font-sans font-semibold text-red-800 text-sm">
                    Dermatologist Consultation Recommended
                  </p>
                  <p className="font-sans text-sm text-red-700 mt-1">
                    Based on this reading, we recommend consulting a qualified dermatologist.
                  </p>
                </div>
              </div>
            )}

            {/* Product recommendations */}
            {products.length > 0 && (
              <div className="bg-white border border-border rounded-card p-6">
                <h3 className="font-sans font-semibold text-charcoal mb-4">Saroni Recommendations</h3>
                <div className="space-y-3">
                  {products.map((product: any) => (
                    <div
                      key={product.id}
                      className="flex items-center justify-between p-3 bg-ivory rounded-xl"
                    >
                      <div>
                        <Link
                          href={`/products/${product.slug}`}
                          className="font-sans font-medium text-charcoal hover:text-forest text-sm transition-colors"
                        >
                          {product.name}
                        </Link>
                        <p className="font-sans text-xs text-muted mt-0.5">
                          ₹{product.price}
                          {product.mrp && (
                            <span className="line-through ml-1 opacity-50">₹{product.mrp}</span>
                          )}
                        </p>
                      </div>
                      <button
                        onClick={() => addItem(product)}
                        className="p-2 bg-forest text-ivory rounded-xl hover:bg-forest/90 transition-colors"
                      >
                        <ShoppingBag size={15} />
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
  );
}
