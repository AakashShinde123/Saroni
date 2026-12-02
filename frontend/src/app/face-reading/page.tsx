'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import Cookies from 'js-cookie';
import {
  Camera, Loader2, RefreshCw, CheckCircle, AlertCircle,
  Scan, ArrowLeft, Activity, Leaf, Sparkles, Download,
} from 'lucide-react';
import { VaidyaBanner, UploadArea, AIDisclaimer } from '@/components/ai';

type AnalysisType = 'complete' | 'skin' | 'ayurveda' | 'tcm' | 'phenotype';

const ANALYSIS_TABS = [
  { id: 'overview', label: 'Overview', icon: Activity },
  { id: 'ayurveda', label: 'Ayurveda', icon: Leaf },
  { id: 'skin', label: 'Skin Health', icon: Sparkles },
  { id: 'recommendations', label: 'Recommendations', icon: CheckCircle },
];

const ANALYSIS_TYPES: { id: AnalysisType; label: string }[] = [
  { id: 'complete', label: 'Complete' },
  { id: 'skin', label: 'Skin' },
  { id: 'ayurveda', label: 'Ayurveda' },
  { id: 'tcm', label: 'TCM' },
  { id: 'phenotype', label: 'Phenotype' },
];

export default function FaceReadingPage() {
  const [mode, setMode] = useState<'upload' | 'camera'>('upload');
  const [analysisType, setAnalysisType] = useState<AnalysisType>('complete');
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [uploadedPreview, setUploadedPreview] = useState<string | null>(null);
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [cameraActive, setCameraActive] = useState(false);
  const [validationResult, setValidationResult] = useState<any>(null);
  const [analysisResult, setAnalysisResult] = useState<any>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [disclaimerAccepted, setDisclaimerAccepted] = useState(false);
  const [disclaimerChecked, setDisclaimerChecked] = useState(false);
  const [activeTab, setActiveTab] = useState('overview');

  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  useEffect(() => {
    return () => stopCamera();
  }, []);

  const stopCamera = () => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    setCameraActive(false);
  };

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user', width: { ideal: 1280 }, height: { ideal: 720 } },
      });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        streamRef.current = stream;
        setCameraActive(true);
        setError(null);
      }
    } catch {
      setError('Camera access denied. Please enable camera permissions or use photo upload.');
    }
  };

  const capturePhoto = useCallback(() => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      canvas.getContext('2d')?.drawImage(video, 0, 0);
      const dataUrl = canvas.toDataURL('image/jpeg', 0.9);
      setCapturedImage(dataUrl);
      stopCamera();
      validateImage(dataUrl);
    }
  }, []);

  const validateImage = async (imageData: string) => {
    try {
      const res = await fetch('/api/v1/face-reading/validate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ image: imageData.split(',')[1] }),
      });
      const data = await res.json();
      setValidationResult(data.validation);
    } catch {
      // Validation is non-critical; continue silently
    }
  };

  const handleUpload = (file: File, preview: string) => {
    setUploadedFile(file);
    setUploadedPreview(preview);
    setValidationResult(null);
    validateImage(preview);
  };

  const performAnalysis = async () => {
    const imageData = mode === 'camera' ? capturedImage : uploadedPreview;
    if (!imageData) return;
    setIsAnalyzing(true);
    setError(null);
    try {
      const endpoint =
        analysisType === 'complete' ? '/face-reading/analyze' : `/face-reading/${analysisType}`;
      const res = await fetch(`/api/v1${endpoint}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${Cookies.get('accessToken') || ''}`,
        },
        body: JSON.stringify({ image: imageData.split(',')[1] }),
      });
      const data = await res.json();
      if (data.success) setAnalysisResult(data);
      else setError(data.error || data.message || 'Analysis failed. Please try again.');
    } catch {
      setError('Failed to perform analysis. Please try again.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const resetAll = () => {
    setUploadedFile(null);
    setUploadedPreview(null);
    setCapturedImage(null);
    setValidationResult(null);
    setAnalysisResult(null);
    setError(null);
    setCameraActive(false);
  };

  const activeImage = mode === 'camera' ? capturedImage : uploadedPreview;

  // ── Disclaimer gate ──────────────────────────────────────────────────────
  if (!disclaimerAccepted) {
    return (
      <div className="min-h-screen bg-ivory flex items-center justify-center p-4">
        <div className="bg-white border border-border rounded-card shadow-card-hover max-w-lg w-full p-8">
          <div className="text-center mb-6">
            <div className="w-14 h-14 bg-amber-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <AlertCircle className="text-amber-600" size={28} />
            </div>
            <h2 className="font-serif text-2xl text-charcoal">Before We Begin</h2>
          </div>
          <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 mb-6 text-sm text-charcoal max-h-56 overflow-y-auto space-y-2 leading-relaxed">
            <p><strong>IMPORTANT:</strong> This AI-powered face reading is for informational and wellness purposes only.</p>
            <p>It is not a medical diagnosis. The analysis draws on Ayurveda, TCM, physiognomy, and modern skin metrics.</p>
            <p>Results should not replace professional medical advice. Always consult qualified healthcare providers for medical concerns.</p>
            <p>By proceeding, you acknowledge that Saroni is not liable for decisions made based on this analysis.</p>
          </div>
          <label className="flex items-center gap-3 mb-6 cursor-pointer">
            <input
              type="checkbox"
              checked={disclaimerChecked}
              onChange={(e) => setDisclaimerChecked(e.target.checked)}
              className="w-5 h-5 accent-forest rounded"
            />
            <span className="font-sans text-sm text-charcoal">I understand and accept these terms</span>
          </label>
          <button
            onClick={() => setDisclaimerAccepted(true)}
            disabled={!disclaimerChecked}
            className="w-full py-3 bg-forest text-ivory font-sans font-medium rounded-xl hover:bg-forest/90 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
          >
            Continue to Face Reading
          </button>
        </div>
      </div>
    );
  }

  // ── Results view ─────────────────────────────────────────────────────────
  if (analysisResult) {
    const score =
      analysisResult.synthesis?.summary?.overallHealthScore ||
      analysisResult.analyses?.skinMetrics?.globalScore ||
      75;

    return (
      <div className="min-h-screen bg-ivory">
        <VaidyaBanner title="Your Facial Wellness Reading" />

        <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10">
          <div className="flex items-center justify-between mb-6">
            <button
              onClick={resetAll}
              className="flex items-center gap-2 font-sans text-sm text-muted hover:text-forest transition-colors"
            >
              <ArrowLeft size={16} /> New Analysis
            </button>
            <button className="flex items-center gap-2 px-4 py-2 bg-forest text-ivory rounded-xl text-sm font-medium hover:bg-forest/90 transition-colors">
              <Download size={16} /> Download Report
            </button>
          </div>

          <div className="bg-white border border-border rounded-card shadow-card overflow-hidden">
            {/* Score banner */}
            <div className="bg-forest px-8 py-8 flex items-center justify-between">
              <div>
                <h2 className="font-serif text-2xl text-ivory mb-1">Analysis Complete</h2>
                <p className="font-sans text-sm text-ivory/70">
                  Multi-methodology wellness reading
                </p>
              </div>
              <div className="text-center">
                <div className="w-20 h-20 rounded-full bg-ivory/20 flex items-center justify-center">
                  <span className="font-serif text-3xl text-ivory">{score}</span>
                </div>
                <p className="font-sans text-xs text-ivory/70 mt-2">Overall Score</p>
              </div>
            </div>

            {/* Tabs */}
            <div className="flex overflow-x-auto border-b border-border">
              {ANALYSIS_TABS.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={[
                    'flex items-center gap-2 px-6 py-4 font-sans font-medium text-sm whitespace-nowrap border-b-2 transition-colors',
                    activeTab === tab.id
                      ? 'border-forest text-forest'
                      : 'border-transparent text-muted hover:text-charcoal',
                  ].join(' ')}
                >
                  <tab.icon size={16} />
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Tab content */}
            <div className="p-6 space-y-4">
              {activeTab === 'overview' && (
                <>
                  {analysisResult.synthesis?.summary?.primaryFindings?.length > 0 && (
                    <div>
                      <p className="font-sans text-xs font-semibold text-stone uppercase tracking-wider mb-3">
                        Primary Findings
                      </p>
                      <div className="grid md:grid-cols-2 gap-3">
                        {analysisResult.synthesis.summary.primaryFindings.map(
                          (finding: string, i: number) => (
                            <div
                              key={i}
                              className="flex items-center gap-3 p-4 bg-ivory border-l-4 border-l-forest rounded-xl"
                            >
                              <CheckCircle size={16} className="text-forest flex-shrink-0" />
                              <span className="font-sans text-sm text-charcoal">{finding}</span>
                            </div>
                          )
                        )}
                      </div>
                    </div>
                  )}
                  {analysisResult.synthesis?.summary?.topConcerns?.length > 0 && (
                    <div>
                      <p className="font-sans text-xs font-semibold text-stone uppercase tracking-wider mb-3 mt-5">
                        Areas of Attention
                      </p>
                      {analysisResult.synthesis.summary.topConcerns.map((c: string, i: number) => (
                        <div
                          key={i}
                          className="flex items-center gap-3 p-4 bg-amber-50 border-l-4 border-l-saffron rounded-xl mb-2"
                        >
                          <AlertCircle size={16} className="text-saffron flex-shrink-0" />
                          <span className="font-sans text-sm text-charcoal">{c}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </>
              )}

              {activeTab === 'ayurveda' && analysisResult.analyses?.ayurveda && (
                <div className="space-y-4">
                  <div className="bg-forest/5 border-l-4 border-l-forest rounded-xl p-6">
                    <p className="font-sans text-xs font-semibold text-stone uppercase tracking-wider mb-4">
                      Dosha Assessment
                    </p>
                    <div className="flex items-center gap-4">
                      <div className="w-16 h-16 rounded-full bg-forest flex items-center justify-center text-ivory font-serif text-2xl">
                        {(analysisResult.analyses.ayurveda.doshaAssessment?.primary || 'V').charAt(0)}
                      </div>
                      <div>
                        <p className="font-sans font-semibold text-charcoal">
                          {analysisResult.analyses.ayurveda.doshaAssessment?.primary || 'Vata'}
                        </p>
                        <p className="font-sans text-sm text-muted">Primary Dosha</p>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'skin' && analysisResult.analyses?.skinMetrics && (
                <div className="text-center py-8">
                  <div className="inline-flex items-center justify-center w-28 h-28 rounded-full bg-forest/10 border-4 border-forest">
                    <div>
                      <span className="font-serif text-3xl text-forest">
                        {analysisResult.analyses.skinMetrics.globalScore || 0}
                      </span>
                      <p className="font-sans text-xs text-muted mt-0.5">Skin Score</p>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'recommendations' && (
                <div className="space-y-4">
                  {analysisResult.productSuggestions?.map((cat: any, i: number) => (
                    <div key={i} className="bg-ivory border-l-4 border-l-forest rounded-xl p-4">
                      <h4 className="font-sans font-semibold text-forest text-sm mb-2">{cat.category}</h4>
                      <ul className="space-y-1">
                        {cat.products.map((p: string, j: number) => (
                          <li key={j} className="flex items-center gap-2 font-sans text-sm text-charcoal">
                            <CheckCircle size={13} className="text-forest flex-shrink-0" />
                            {p}
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Disclaimer on every result */}
          <div className="mt-6">
            <AIDisclaimer />
          </div>
        </div>
      </div>
    );
  }

  // ── Upload / scanner view ────────────────────────────────────────────────
  return (
    <div className="min-h-screen bg-ivory">
      <VaidyaBanner
        title="Facial Wellness Reading"
        subtitle="A holistic reading combining Ayurveda, TCM, and modern skin analysis."
      />

      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10 space-y-8">
        {/* Mode toggle */}
        <div className="flex justify-center">
          <div className="inline-flex bg-white border border-border rounded-full p-1 shadow-soft">
            {(['upload', 'camera'] as const).map((m) => (
              <button
                key={m}
                onClick={() => { setMode(m); resetAll(); }}
                className={[
                  'px-6 py-2.5 rounded-full font-sans font-medium text-sm transition-all capitalize flex items-center gap-2',
                  mode === m ? 'bg-forest text-ivory shadow-sm' : 'text-muted hover:text-charcoal',
                ].join(' ')}
              >
                {m === 'camera' && <Camera size={16} />}
                {m === 'upload' && <Sparkles size={16} />}
                {m === 'upload' ? 'Upload Photo' : 'Use Camera'}
              </button>
            ))}
          </div>
        </div>

        {/* Upload / Camera panel */}
        <div className="bg-white border border-border rounded-card p-6 space-y-5">
          {mode === 'upload' ? (
            <UploadArea
              accept="image/*"
              maxSize={10 * 1024 * 1024}
              label="Upload a clear, well-lit facial photo"
              onUpload={handleUpload}
            />
          ) : (
            <div className="rounded-2xl overflow-hidden bg-gray-900 aspect-[4/3] relative">
              {!cameraActive && !capturedImage && (
                <div className="absolute inset-0 flex flex-col items-center justify-center text-ivory gap-4">
                  <Camera size={48} className="opacity-40" />
                  <button
                    onClick={startCamera}
                    className="px-8 py-3 bg-forest text-ivory rounded-full font-medium hover:bg-forest/90 transition-colors"
                  >
                    Start Camera
                  </button>
                </div>
              )}
              {cameraActive && (
                <video ref={videoRef} autoPlay playsInline muted className="w-full h-full object-cover" />
              )}
              {capturedImage && (
                <img src={capturedImage} alt="Captured" className="w-full h-full object-cover" />
              )}
              <canvas ref={canvasRef} className="hidden" />
            </div>
          )}

          {/* Validation badge */}
          {validationResult && activeImage && (
            <div className={[
              'flex items-center gap-2 p-3 rounded-xl text-sm font-sans',
              validationResult.isAcceptable ? 'bg-green-50 text-green-700' : 'bg-amber-50 text-amber-700',
            ].join(' ')}>
              {validationResult.isAcceptable
                ? <CheckCircle size={16} />
                : <AlertCircle size={16} />}
              Image quality: {validationResult.qualityScore}/100
            </div>
          )}

          {/* Analysis type selector */}
          <div>
            <p className="font-sans text-xs font-semibold text-stone uppercase tracking-wider mb-2">
              Analysis Type
            </p>
            <div className="grid grid-cols-5 gap-2">
              {ANALYSIS_TYPES.map((t) => (
                <button
                  key={t.id}
                  onClick={() => setAnalysisType(t.id)}
                  className={[
                    'py-2 rounded-xl border-2 text-xs font-sans font-medium transition-all',
                    analysisType === t.id
                      ? 'border-forest bg-forest/5 text-forest'
                      : 'border-border text-muted hover:border-forest/40',
                  ].join(' ')}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          {/* Action buttons */}
          {error && (
            <div className="flex items-center gap-2 p-3 bg-red-50 text-red-600 rounded-xl text-sm">
              <AlertCircle size={16} className="flex-shrink-0" />
              {error}
            </div>
          )}

          <div className="flex gap-3">
            {mode === 'camera' && cameraActive && !capturedImage && (
              <button
                onClick={capturePhoto}
                className="flex-1 flex items-center justify-center gap-2 py-3 bg-forest text-ivory rounded-xl font-medium hover:bg-forest/90 transition-colors"
              >
                <Camera size={18} /> Capture
              </button>
            )}

            {activeImage && (
              <>
                <button
                  onClick={resetAll}
                  className="px-5 py-3 bg-ivory border border-border text-charcoal rounded-xl flex items-center gap-2 hover:border-forest transition-colors font-sans text-sm"
                >
                  <RefreshCw size={16} /> Retake
                </button>
                <button
                  onClick={performAnalysis}
                  disabled={isAnalyzing}
                  className="flex-1 flex items-center justify-center gap-2 py-3 bg-forest text-ivory rounded-xl font-medium hover:bg-forest/90 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  {isAnalyzing ? (
                    <><Loader2 size={18} className="animate-spin" /> Analysing...</>
                  ) : (
                    <><Scan size={18} /> Analyse Face</>
                  )}
                </button>
              </>
            )}
          </div>
        </div>

        {/* Feature tiles */}
        <div className="grid md:grid-cols-3 gap-4">
          {[
            { icon: Leaf, title: 'Ayurvedic Face Mapping', desc: 'Dosha analysis and organ health from ancient Ayurvedic principles', color: 'bg-forest/10 text-forest' },
            { icon: Activity, title: 'TCM Face Reading', desc: 'Five element balance and organ meridians from Traditional Chinese Medicine', color: 'bg-saffron/10 text-saffron' },
            { icon: Sparkles, title: 'Advanced Skin Metrics', desc: 'Clinical-grade skin analysis with detailed metrics and recommendations', color: 'bg-amber-100 text-amber-600' },
          ].map((tile) => (
            <div key={tile.title} className="bg-white border border-border rounded-card p-5 text-center">
              <div className={`w-11 h-11 rounded-full ${tile.color} flex items-center justify-center mx-auto mb-3`}>
                <tile.icon size={20} />
              </div>
              <p className="font-sans font-semibold text-charcoal text-sm mb-1">{tile.title}</p>
              <p className="font-sans text-xs text-muted leading-relaxed">{tile.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
