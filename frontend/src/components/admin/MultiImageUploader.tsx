'use client';

import { useState, useRef, useCallback, useEffect } from 'react';
import {
  Image as ImageIcon,
  Upload,
  X,
  Trash2,
  GripVertical,
  Star,
  Loader2,
  CheckCircle,
  AlertCircle,
  Plus
} from 'lucide-react';

export interface ProductImage {
  id: string;
  url: string;
  alt?: string | null;
  sortOrder: number;
  isPrimary?: boolean;
}

interface UploadingImage {
  id: string;
  file: File;
  preview: string;
  progress: number;
  status: 'pending' | 'uploading' | 'success' | 'error';
  error?: string;
}

interface MultiImageUploaderProps {
  productId: string;
  productName: string;
  images: ProductImage[];
  onImagesChange: (images: ProductImage[]) => void;
  maxImages?: number;
}

export default function MultiImageUploader({
  productId,
  productName,
  images,
  onImagesChange,
  maxImages = 5
}: MultiImageUploaderProps) {
  const [uploadingImages, setUploadingImages] = useState<UploadingImage[]>([]);
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);
  const [dragOverIndex, setDragOverIndex] = useState<number | null>(null);
  const [isDraggingFile, setIsDraggingFile] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Use ref to track latest images (fixes stale closure issue with concurrent uploads)
  const imagesRef = useRef<ProductImage[]>(images);
  useEffect(() => {
    imagesRef.current = images;
  }, [images]);

  const totalImages = images.length + uploadingImages.filter(u => u.status !== 'error').length;
  const canAddMore = totalImages < maxImages;

  // Handle file selection
  const handleFileSelect = useCallback((files: FileList | null) => {
    if (!files || files.length === 0) return;

    const remainingSlots = maxImages - totalImages;
    const filesToUpload = Array.from(files).slice(0, remainingSlots);

    const newUploads: UploadingImage[] = filesToUpload.map((file, index) => ({
      id: `upload-${Date.now()}-${index}`,
      file,
      preview: URL.createObjectURL(file),
      progress: 0,
      status: 'pending' as const
    }));

    setUploadingImages(prev => [...prev, ...newUploads]);

    // Start uploading each file
    newUploads.forEach(upload => {
      uploadFile(upload);
    });
  }, [totalImages, maxImages]);

  // Upload single file
  const uploadFile = async (upload: UploadingImage) => {
    setUploadingImages(prev =>
      prev.map(u => u.id === upload.id ? { ...u, status: 'uploading' as const, progress: 10 } : u)
    );

    let progressInterval: ReturnType<typeof setInterval> | undefined;

    try {
      const token = localStorage.getItem('adminToken');
      const formData = new FormData();
      formData.append('image', upload.file);
      formData.append('alt', productName);

      // Simulate progress
      progressInterval = setInterval(() => {
        setUploadingImages(prev =>
          prev.map(u => u.id === upload.id && u.progress < 90 ? { ...u, progress: u.progress + 10 } : u)
        );
      }, 200);

      const res = await fetch(`/api/v1/admin/products/${productId}/images`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        body: formData
      });

      const data = await res.json().catch(() => null);

      if (!res.ok || !data?.success || !data.image) {
        throw new Error(data?.message || 'Image upload failed');
      }

      setUploadingImages(prev =>
        prev.map(u => u.id === upload.id ? { ...u, status: 'success' as const, progress: 100 } : u)
      );

      // Add after a brief success state so the completion is visible.
      setTimeout(() => {
        onImagesChange([...imagesRef.current, data.image]);
        setUploadingImages(prev => prev.filter(u => u.id !== upload.id));
        URL.revokeObjectURL(upload.preview);
      }, 500);
    } catch (error) {
      setUploadingImages(prev =>
        prev.map(u => u.id === upload.id
          ? {
              ...u,
              status: 'error' as const,
              error: error instanceof Error ? error.message : 'Failed to upload',
            }
          : u)
      );
    } finally {
      if (progressInterval) clearInterval(progressInterval);
    }
  };

  // Retry failed upload
  const retryUpload = (uploadId: string) => {
    const upload = uploadingImages.find(u => u.id === uploadId);
    if (upload) {
      uploadFile({ ...upload, status: 'pending', progress: 0, error: undefined });
    }
  };

  // Remove uploading image
  const removeUploadingImage = (uploadId: string) => {
    const upload = uploadingImages.find(u => u.id === uploadId);
    if (upload) {
      URL.revokeObjectURL(upload.preview);
    }
    setUploadingImages(prev => prev.filter(u => u.id !== uploadId));
  };

  // Delete existing image
  const handleDeleteImage = async (imageId: string) => {
    try {
      const token = localStorage.getItem('adminToken');
      await fetch(`/api/v1/admin/products/${productId}/images/${imageId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      });
      onImagesChange(images.filter(img => img.id !== imageId));
    } catch (error) {
      console.error('Delete error:', error);
    }
  };

  // Set primary image
  const handleSetPrimary = async (imageId: string) => {
    try {
      const token = localStorage.getItem('adminToken');
      await fetch(`/api/v1/admin/products/${productId}/images/${imageId}/primary`, {
        method: 'PUT',
        headers: { Authorization: `Bearer ${token}` }
      });

      // Update local state
      const updatedImages = images.map(img => ({
        ...img,
        isPrimary: img.id === imageId
      }));
      onImagesChange(updatedImages);
    } catch (error) {
      console.error('Set primary error:', error);
    }
  };

  // Drag and drop for reordering
  const handleDragStart = (index: number) => {
    setDraggedIndex(index);
  };

  const handleDragOver = (e: React.DragEvent, index: number) => {
    e.preventDefault();
    if (draggedIndex !== null && draggedIndex !== index) {
      setDragOverIndex(index);
    }
  };

  const handleDragEnd = async () => {
    if (draggedIndex !== null && dragOverIndex !== null && draggedIndex !== dragOverIndex) {
      const newImages = [...images];
      const [draggedImage] = newImages.splice(draggedIndex, 1);
      newImages.splice(dragOverIndex, 0, draggedImage);

      // Update sortOrder
      const reorderedImages = newImages.map((img, index) => ({
        ...img,
        sortOrder: index
      }));

      onImagesChange(reorderedImages);

      // Save order to backend
      try {
        const token = localStorage.getItem('adminToken');
        await fetch(`/api/v1/admin/products/${productId}/images/reorder`, {
          method: 'PUT',
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            imageIds: reorderedImages.map(img => img.id)
          })
        });
      } catch (error) {
        console.error('Reorder error:', error);
      }
    }

    setDraggedIndex(null);
    setDragOverIndex(null);
  };

  // File drag and drop
  const handleFileDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    if (canAddMore) {
      setIsDraggingFile(true);
    }
  };

  const handleFileDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDraggingFile(false);
  };

  const handleFileDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDraggingFile(false);
    if (canAddMore) {
      handleFileSelect(e.dataTransfer.files);
    }
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="font-semibold text-gray-900">Product Images</h3>
          <p className="text-sm text-gray-500">
            {images.length} of {maxImages} images • Drag to reorder • First image is main
          </p>
        </div>
      </div>

      {/* Image Grid */}
      <div className="space-y-3">
        {/* Existing Images */}
        {images.length > 0 && (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
            {images.map((image, index) => (
              <div
                key={image.id}
                draggable
                onDragStart={() => handleDragStart(index)}
                onDragOver={(e) => handleDragOver(e, index)}
                onDragEnd={handleDragEnd}
                className={`
                  relative group aspect-square rounded-xl overflow-hidden border-2 cursor-move
                  ${draggedIndex === index ? 'opacity-50' : ''}
                  ${dragOverIndex === index ? 'border-emerald-500 border-dashed' : 'border-gray-200'}
                  ${index === 0 || image.isPrimary ? 'ring-2 ring-emerald-500 ring-offset-2' : ''}
                  transition-all duration-200
                `}
              >
                <img
                  src={image.url}
                  alt={image.alt || productName}
                  className="w-full h-full object-cover"
                />

                {/* Primary Badge */}
                {(index === 0 || image.isPrimary) && (
                  <div className="absolute top-2 left-2 bg-emerald-500 text-white text-xs px-2 py-0.5 rounded-full flex items-center gap-1">
                    <Star className="w-3 h-3 fill-current" />
                    Main
                  </div>
                )}

                {/* Sort Order Badge */}
                <div className="absolute bottom-2 left-2 bg-black/60 text-white text-xs px-2 py-0.5 rounded-full">
                  {index + 1}
                </div>

                {/* Hover Overlay */}
                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/40 transition-colors flex items-center justify-center gap-2 opacity-0 group-hover:opacity-100">
                  {/* Drag Handle */}
                  <div className="p-2 bg-white/90 rounded-lg cursor-grab active:cursor-grabbing">
                    <GripVertical className="w-4 h-4 text-gray-600" />
                  </div>

                  {/* Set as Primary */}
                  {index !== 0 && !image.isPrimary && (
                    <button
                      onClick={() => handleSetPrimary(image.id)}
                      className="p-2 bg-white/90 rounded-lg hover:bg-emerald-100 transition-colors"
                      title="Set as main image"
                    >
                      <Star className="w-4 h-4 text-emerald-600" />
                    </button>
                  )}

                  {/* Delete */}
                  <button
                    onClick={() => handleDeleteImage(image.id)}
                    className="p-2 bg-white/90 rounded-lg hover:bg-red-100 transition-colors"
                    title="Delete image"
                  >
                    <Trash2 className="w-4 h-4 text-red-600" />
                  </button>
                </div>
              </div>
            ))}

            {/* Uploading Images */}
            {uploadingImages.map(upload => (
              <div
                key={upload.id}
                className="relative aspect-square rounded-xl overflow-hidden border-2 border-gray-200"
              >
                <img
                  src={upload.preview}
                  alt="Uploading"
                  className="w-full h-full object-cover"
                />

                {/* Upload Overlay */}
                <div className="absolute inset-0 bg-black/50 flex flex-col items-center justify-center">
                  {upload.status === 'uploading' && (
                    <>
                      <Loader2 className="w-8 h-8 text-white animate-spin mb-2" />
                      <div className="w-3/4 bg-white/30 rounded-full h-1.5">
                        <div
                          className="bg-white h-full rounded-full transition-all duration-300"
                          style={{ width: `${upload.progress}%` }}
                        />
                      </div>
                      <span className="text-white text-xs mt-1">{upload.progress}%</span>
                    </>
                  )}

                  {upload.status === 'success' && (
                    <CheckCircle className="w-10 h-10 text-emerald-400" />
                  )}

                  {upload.status === 'error' && (
                    <div className="text-center p-2">
                      <AlertCircle className="w-8 h-8 text-red-400 mx-auto mb-1" />
                      <p className="text-white text-xs mb-2">{upload.error}</p>
                      <div className="flex gap-1">
                        <button
                          onClick={() => retryUpload(upload.id)}
                          className="px-2 py-1 bg-white/20 text-white text-xs rounded hover:bg-white/30"
                        >
                          Retry
                        </button>
                        <button
                          onClick={() => removeUploadingImage(upload.id)}
                          className="px-2 py-1 bg-red-500/50 text-white text-xs rounded hover:bg-red-500/70"
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  )}

                  {upload.status === 'pending' && (
                    <div className="text-white text-sm">Waiting...</div>
                  )}
                </div>
              </div>
            ))}

            {/* Add More Button (inline) */}
            {canAddMore && images.length > 0 && (
              <button
                onClick={() => fileInputRef.current?.click()}
                className="aspect-square rounded-xl border-2 border-dashed border-gray-300 hover:border-emerald-500 flex flex-col items-center justify-center gap-2 transition-colors group"
              >
                <Plus className="w-8 h-8 text-gray-400 group-hover:text-emerald-500" />
                <span className="text-xs text-gray-500 group-hover:text-emerald-600">Add More</span>
              </button>
            )}
          </div>
        )}

        {/* Empty State / Drop Zone */}
        {images.length === 0 && uploadingImages.length === 0 && (
          <div
            onDragOver={handleFileDragOver}
            onDragLeave={handleFileDragLeave}
            onDrop={handleFileDrop}
            onClick={() => fileInputRef.current?.click()}
            className={`
              border-2 border-dashed rounded-2xl p-8 text-center transition-all cursor-pointer min-h-[200px] flex items-center justify-center
              ${isDraggingFile ? 'border-emerald-500 bg-emerald-50' : 'border-gray-300 hover:border-emerald-400 hover:bg-gray-50'}
            `}
          >
            <div className="max-w-sm mx-auto">
              <div className="w-16 h-16 mx-auto mb-4 bg-gray-100 rounded-full flex items-center justify-center text-3xl">
                📷
              </div>
              <h4 className="font-medium text-gray-900 mb-1">
                Drag & drop product images
              </h4>
              <p className="text-sm text-gray-500 mb-4">
                or click anywhere here to browse. Upload up to {maxImages} images (PNG, JPG, WebP)
              </p>
              <span className="inline-flex items-center gap-2 px-6 py-3 bg-emerald-600 text-white rounded-xl hover:bg-emerald-700 transition-colors font-medium">
                + Select Images
              </span>
            </div>
          </div>
        )}

        {/* Large Drop Zone (when has images) */}
        {images.length > 0 && canAddMore && (
          <div
            onDragOver={handleFileDragOver}
            onDragLeave={handleFileDragLeave}
            onDrop={handleFileDrop}
            className={`
              border-2 border-dashed rounded-xl p-4 text-center transition-all
              ${isDraggingFile ? 'border-emerald-500 bg-emerald-50' : 'border-gray-200 hover:border-emerald-400'}
            `}
          >
            <div className="flex items-center justify-center gap-3 text-sm text-gray-500">
              <Upload className="w-5 h-5" />
              <span>Drop images here or</span>
              <button
                onClick={() => fileInputRef.current?.click()}
                className="text-emerald-600 hover:text-emerald-700 font-medium"
              >
                browse files
              </button>
              <span className="text-gray-400">
                ({maxImages - totalImages} slots remaining)
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Hidden File Input */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        multiple
        onChange={(e) => handleFileSelect(e.target.files)}
        className="hidden"
      />

      {/* Tips */}
      <div className="bg-amber-50 border border-amber-200 rounded-xl p-3">
        <p className="text-sm text-amber-800">
          <strong>Tips:</strong> First image is shown as the main product image.
          Recommended size: 800x800px or larger. Max file size: 5MB per image.
        </p>
      </div>
    </div>
  );
}
