'use client';

import { useRef, useState, useCallback } from 'react';
import { Upload } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface UploadAreaProps {
  accept?: string;
  maxSize?: number; // bytes, default 10MB
  onUpload: (file: File, preview: string) => void;
  label?: string;
}

export function UploadArea({
  accept = 'image/*',
  maxSize = 10 * 1024 * 1024,
  onUpload,
  label = 'Upload a photo or drag it here',
}: UploadAreaProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [progress, setProgress] = useState<number | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const processFile = useCallback((file: File) => {
    setError(null);
    if (file.size > maxSize) {
      setError(`File too large. Max size is ${Math.round(maxSize / 1024 / 1024)} MB.`);
      return;
    }

    // Simulate upload progress
    setProgress(0);
    const reader = new FileReader();
    reader.onloadend = () => {
      const dataUrl = reader.result as string;
      setPreview(dataUrl);
      // Animate progress to 100
      let p = 0;
      const interval = setInterval(() => {
        p += Math.random() * 30 + 10;
        if (p >= 100) {
          p = 100;
          clearInterval(interval);
          setTimeout(() => setProgress(null), 400);
          onUpload(file, dataUrl);
        }
        setProgress(Math.min(p, 100));
      }, 80);
    };
    reader.readAsDataURL(file);
  }, [maxSize, onUpload]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) processFile(file);
  };

  const handleDrop = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) processFile(file);
  }, [processFile]);

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => setIsDragging(false);

  const handleReset = () => {
    setPreview(null);
    setProgress(null);
    setError(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  return (
    <div className="space-y-3">
      <div
        role="button"
        tabIndex={0}
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onClick={() => !preview && fileInputRef.current?.click()}
        onKeyDown={(e) => { if ((e.key === 'Enter' || e.key === ' ') && !preview) fileInputRef.current?.click(); }}
        className={[
          'relative w-full rounded-card border-2 border-dashed transition-all duration-200 cursor-pointer overflow-hidden',
          isDragging
            ? 'border-gold bg-gold/5'
            : preview
              ? 'border-border cursor-default'
              : 'border-border hover:border-forest hover:bg-forest-muted/5',
        ].join(' ')}
      >
        <AnimatePresence mode="wait">
          {preview ? (
            <motion.div
              key="preview"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="relative"
            >
              <img
                src={preview}
                alt="Uploaded preview"
                className="w-full max-h-72 object-cover rounded-card"
              />
              {/* Reset overlay */}
              <button
                onClick={(e) => { e.stopPropagation(); handleReset(); }}
                className="absolute top-3 right-3 px-3 py-1.5 bg-white/90 hover:bg-white text-charcoal text-xs font-sans font-medium rounded-lg shadow-sm transition-colors"
              >
                Change
              </button>
            </motion.div>
          ) : (
            <motion.div
              key="empty"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex flex-col items-center justify-center py-14 px-6 text-center"
            >
              <div className="w-14 h-14 rounded-full bg-forest-muted/15 flex items-center justify-center mb-4">
                <Upload size={24} className="text-forest" />
              </div>
              <p className="font-sans font-medium text-charcoal text-sm mb-1">{label}</p>
              <p className="font-sans text-xs text-muted">
                {accept.includes('image') ? 'PNG, JPG, WebP' : accept} &middot; max {Math.round(maxSize / 1024 / 1024)} MB
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Gold progress bar */}
      <AnimatePresence>
        {progress !== null && (
          <motion.div
            initial={{ opacity: 0, scaleX: 0 }}
            animate={{ opacity: 1, scaleX: 1 }}
            exit={{ opacity: 0 }}
            className="h-1 bg-border rounded-full overflow-hidden origin-left"
          >
            <motion.div
              className="h-full bg-gold rounded-full"
              animate={{ width: `${progress}%` }}
              transition={{ ease: 'linear' }}
            />
          </motion.div>
        )}
      </AnimatePresence>

      {error && (
        <p className="font-sans text-xs text-destructive">{error}</p>
      )}

      <input
        ref={fileInputRef}
        type="file"
        accept={accept}
        onChange={handleFileChange}
        className="hidden"
        aria-label={label}
      />
    </div>
  );
}
