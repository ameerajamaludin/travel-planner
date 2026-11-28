import React from 'react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { FormActions } from '@/components/ui/FormActions';
import { UploadCloud, X, FileText, Check, AlertCircle, Plane, Building, Ticket, CreditCard, RotateCw } from 'lucide-react';
import { offlineCacheDB, type CachedBookingDocument } from '@/lib/offline/dexie-cache-db';
import { createClient } from '@/lib/supabase/client';

export type DocumentCategory = 'Flights' | 'Accommodation' | 'Bookings' | 'Pass';

export async function computeFileSha256(file: Blob | File): Promise<string> {
  try {
    const buffer = await file.arrayBuffer();
    const hashBuffer = await crypto.subtle.digest('SHA-256', buffer);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map((b) => b.toString(16).padStart(2, '0')).join('');
  } catch {
    return `${file.size}-${file.type}-${'name' in file ? (file as File).name : 'blob'}`;
  }
}

export interface DocumentInlineUploadFormProps {
  tripId: string;
  defaultCategory?: DocumentCategory | 'All';
  currentTripStorageBytes?: number;
  onCancel: () => void;
  onUploadSuccess?: () => void;
}

import {
  MAX_FILE_SIZE_BYTES,
  MAX_TRIP_STORAGE_BYTES,
  MAX_TRIP_STORAGE_MB,
  ALLOWED_DOCUMENT_EXTENSIONS,
} from '@/lib/constants/storage';

interface FileItem {
  id: string;
  docId?: string;
  file: File;
  category: DocumentCategory;
  contentHash?: string;
  error?: string;
  status?: 'idle' | 'uploading' | 'success' | 'failed';
  cloudStatus?: 'idle' | 'success' | 'failed';
  cacheStatus?: 'idle' | 'success' | 'failed';
  failureReason?: string;
}

function validateFile(file: File, currentUsageBytes: number): string | null {
  const ext = '.' + file.name.split('.').pop()?.toLowerCase();
  const mime = file.type.toLowerCase();

  if (!ALLOWED_DOCUMENT_EXTENSIONS.includes(ext) && !mime.includes('pdf') && !mime.includes('image')) {
    return 'Invalid format. Allowed: PDF, PNG, JPG, JPEG.';
  }

  if (file.size > MAX_FILE_SIZE_BYTES) {
    return 'File exceeds 5 MB limit.';
  }

  if (currentUsageBytes + file.size > MAX_TRIP_STORAGE_BYTES) {
    return 'Trip 20 MB storage limit exceeded.';
  }

  return null;
}

function formatBytes(bytes: number): string {
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

const CATEGORY_OPTIONS: { id: DocumentCategory; label: string; icon: React.ElementType }[] = [
  { id: 'Flights', label: 'Flights', icon: Plane },
  { id: 'Accommodation', label: 'Accommodation', icon: Building },
  { id: 'Bookings', label: 'Bookings', icon: Ticket },
  { id: 'Pass', label: 'Pass', icon: CreditCard },
];
export const DocumentInlineUploadForm: React.FC<DocumentInlineUploadFormProps> = ({
  tripId,
  defaultCategory = 'Flights',
  currentTripStorageBytes = 0,
  onCancel,
  onUploadSuccess,
}) => {
  const formRef = React.useRef<HTMLDivElement>(null);
  const initialCat: DocumentCategory = defaultCategory === 'All' ? 'Flights' : defaultCategory;

  const [selectedCategory, setSelectedCategory] = React.useState<DocumentCategory>(initialCat);
  const [files, setFiles] = React.useState<FileItem[]>([]);
  const [isDragging, setIsDragging] = React.useState(false);
  const [isUploading, setIsUploading] = React.useState(false);
  const [uploadError, setUploadError] = React.useState<string | null>(null);

  const isOnline = typeof window !== 'undefined' ? navigator.onLine : true;

  // Auto-scroll to and focus inline form on mount
  React.useEffect(() => {
    if (formRef.current) {
      formRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
      formRef.current.focus({ preventScroll: true });
    }
  }, []);

  const handleAddFiles = async (incomingFiles: FileList | File[]) => {
    let runningUsage = currentTripStorageBytes + files.reduce((acc, f) => acc + (f.error ? 0 : f.file.size), 0);

    const existingHashes = new Set<string>();
    try {
      const existingDocs = await offlineCacheDB.cachedDocuments.where('tripId').equals(tripId).toArray();
      for (const d of existingDocs) {
        if (d.contentHash) {
          existingHashes.add(d.contentHash);
        } else if (d.blob) {
          const h = await computeFileSha256(d.blob);
          existingHashes.add(h);
        }
      }
    } catch {}

    files.forEach((f) => {
      if (f.contentHash && !f.error) existingHashes.add(f.contentHash);
    });

    const newItems: FileItem[] = [];
    const incomingArray = Array.from(incomingFiles);

    for (const file of incomingArray) {
      const contentHash = await computeFileSha256(file);
      let err = validateFile(file, runningUsage);

      if (!err && existingHashes.has(contentHash)) {
        err = 'This file has already been added.';
      }

      if (!err) {
        runningUsage += file.size;
        existingHashes.add(contentHash);
      }

      newItems.push({
        id: Math.random().toString(36).substring(2, 9),
        file,
        category: selectedCategory,
        contentHash,
        error: err || undefined,
      });
    }

    setFiles((prev) => [...prev, ...newItems]);
  };
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files?.length) {
      handleAddFiles(e.dataTransfer.files);
    }
  };

  const handleRemoveFile = (id: string) => {
    setFiles((prev) => prev.filter((f) => f.id !== id));
  };

  const processItemUpload = async (item: FileItem, ownerId: string): Promise<FileItem> => {
    const docId = item.docId || `doc-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;
    const prefixedName = item.file.name.toLowerCase().includes(item.category.toLowerCase())
      ? item.file.name
      : `[${item.category}] ${item.file.name}`;

    let nextCacheStatus = item.cacheStatus || 'idle';
    let nextCloudStatus = item.cloudStatus || 'idle';
    let failureMsg: string | undefined = undefined;

    if (nextCacheStatus !== 'success') {
      try {
        const blob = new Blob([await item.file.arrayBuffer()], { type: item.file.type || 'application/pdf' });
        const docRecord: CachedBookingDocument = {
          id: docId,
          tripId,
          ownerId,
          bookingId: null,
          filename: prefixedName,
          objectPath: `uploads/${docId}_${item.file.name}`,
          sizeBytes: item.file.size,
          mime: item.file.type || 'application/pdf',
          blob,
          cachedAt: new Date().toISOString(),
          contentHash: item.contentHash,
        };
        await offlineCacheDB.cachedDocuments.put(docRecord);
        nextCacheStatus = 'success';
      } catch (err: unknown) {
        nextCacheStatus = 'failed';
        failureMsg = err instanceof Error ? err.message : 'Offline cache failed';
      }
    }

    if (nextCloudStatus !== 'success' && isOnline) {
      try {
        const supabase = createClient();
        const { data: { user } } = await supabase.auth.getUser();
        if (user) {
          const blob = new Blob([await item.file.arrayBuffer()], { type: item.file.type || 'application/pdf' });
          const storagePath = `${user.id}/${tripId}/${docId}_${item.file.name}`;

          const { error: storageErr } = await supabase.storage
            .from('booking-documents')
            .upload(storagePath, blob, { upsert: true });

          if (storageErr) throw storageErr;

          await supabase.from('booking_documents').upsert({
            id: docId,
            trip_id: tripId,
            owner_id: user.id,
            filename: prefixedName,
            object_path: storagePath,
            size_bytes: item.file.size,
            mime: item.file.type || 'application/pdf',
            content_hash: item.contentHash,
            updated_at: new Date().toISOString(),
          });

          nextCloudStatus = 'success';
        }
      } catch (err: unknown) {
        nextCloudStatus = 'failed';
        failureMsg = err instanceof Error ? err.message : 'Cloud upload failed';
      }
    }

    const isSuccess = nextCacheStatus === 'success' && (!isOnline || nextCloudStatus === 'success');

    return {
      ...item,
      docId,
      cacheStatus: nextCacheStatus,
      cloudStatus: nextCloudStatus,
      status: isSuccess ? 'success' : 'failed',
      failureReason: isSuccess ? undefined : failureMsg || 'Upload failed',
    };
  };
  const handleUploadValidFiles = async () => {
    const itemsToProcess = files.filter((f) => !f.error && f.status !== 'success');
    if (itemsToProcess.length === 0) {
      setUploadError('No valid files selected for upload.');
      return;
    }

    setIsUploading(true);
    setUploadError(null);

    try {
      let ownerId = 'local-user';
      try {
        const cachedTrip = await offlineCacheDB.cachedTrips.get(tripId);
        if (cachedTrip?.ownerId) ownerId = cachedTrip.ownerId;
      } catch {}

      const updatedFiles = [...files];
      let anySuccess = false;

      for (const item of itemsToProcess) {
        const result = await processItemUpload(item, ownerId);
        const idx = updatedFiles.findIndex((f) => f.id === item.id);
        if (idx !== -1) updatedFiles[idx] = result;
        if (result.status === 'success') anySuccess = true;
      }

      setFiles(updatedFiles);

      if (anySuccess && onUploadSuccess) {
        onUploadSuccess();
      }

      const allDone = updatedFiles.filter((f) => !f.error).every((f) => f.status === 'success');
      if (allDone) {
        onCancel();
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to process file uploads.';
      setUploadError(msg);
    } finally {
      setIsUploading(false);
    }
  };

  const handleRetrySingleItem = async (itemId: string) => {
    const item = files.find((f) => f.id === itemId);
    if (!item || isUploading) return;

    setIsUploading(true);
    setUploadError(null);

    try {
      let ownerId = 'local-user';
      try {
        const cachedTrip = await offlineCacheDB.cachedTrips.get(tripId);
        if (cachedTrip?.ownerId) ownerId = cachedTrip.ownerId;
      } catch {}

      const result = await processItemUpload(item, ownerId);
      setFiles((prev) => prev.map((f) => (f.id === itemId ? result : f)));

      if (result.status === 'success' && onUploadSuccess) {
        onUploadSuccess();
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Retry failed.';
      setUploadError(msg);
    } finally {
      setIsUploading(false);
    }
  };
  const validFiles = files.filter((f) => !f.error);
  const invalidFilesCount = files.length - validFiles.length;
  const totalValidBytes = validFiles.reduce((acc, f) => acc + f.file.size, 0);
  const totalUsageBytes = currentTripStorageBytes + totalValidBytes;
  const availableMB = Math.max(0, Math.round((MAX_TRIP_STORAGE_BYTES - totalUsageBytes) / (1024 * 1024)));

  const SelectedCategoryIcon = CATEGORY_OPTIONS.find((c) => c.id === selectedCategory)?.icon || Plane;

  return (
    <Card
      variant="surface"
      ref={formRef}
      tabIndex={-1}
      className="space-y-4 rounded-2xl border border-lilac/60 bg-surface p-4 shadow-sm animate-in fade-in focus:outline-none"
    >
      {/* Form Header */}
      <div className="flex items-start justify-between">
        <div>
          <h3 className="text-base font-semibold text-ink">Upload Files</h3>
          <p className="text-xs text-ink/60 font-normal mt-0.5">
            Add documents for online and offline access.
          </p>
        </div>
        <button
          type="button"
          onClick={onCancel}
          disabled={isUploading}
          aria-label="Close form"
          className="p-2 min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-ink/50 hover:text-ink hover:bg-lilac/30 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          title="Close form"
        >
          <X size={18} />
        </button>
      </div>

      {uploadError && (
        <div role="alert" className="p-3 rounded-xl border border-rose-200 bg-rose-50 text-xs font-normal text-rose-800 flex items-center space-x-2">
          <AlertCircle size={16} className="text-rose-600 flex-shrink-0" />
          <span>{uploadError}</span>
        </div>
      )}

      {/* Category Selector */}
      <div>
        <label className="block text-sm font-medium text-ink mb-2">Category *</label>
        <div className="relative">
          <div className="absolute left-3 top-3 text-primary pointer-events-none">
            <SelectedCategoryIcon size={18} />
          </div>
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value as DocumentCategory)}
            disabled={isUploading}
            className="w-full h-[44px] pl-10 pr-8 rounded-xl border border-lilac/60 bg-surface text-sm font-normal text-ink focus:outline-none focus:ring-2 focus:ring-primary cursor-pointer disabled:opacity-50"
          >
            {CATEGORY_OPTIONS.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.label}
              </option>
            ))}
          </select>
        </div>
      </div>
      {/* Dropzone Box or File Queue */}
      {files.length > 0 ? (
        <div className="space-y-3">
          <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
            {files.map((item) => {
              const isFailed = item.status === 'failed';
              const isSuccess = item.status === 'success';
              const isValidationError = Boolean(item.error);

              return (
                <div
                  key={item.id}
                  className={`p-3 rounded-2xl border flex items-start justify-between text-xs transition-all ${
                    isValidationError || isFailed
                      ? 'bg-rose-50/80 border-rose-300'
                      : 'bg-surface border-lilac/60'
                  }`}
                >
                  <div className="flex items-start space-x-3 min-w-0 flex-1">
                    <div className="pt-0.5 flex-shrink-0">
                      {isValidationError || isFailed ? (
                        <AlertCircle size={18} className="text-rose-500" />
                      ) : (
                        <FileText size={18} className="text-primary" />
                      )}
                    </div>
                    <div className="min-w-0 flex-1 space-y-0.5">
                      <p className="font-bold text-ink truncate">{item.file.name}</p>
                      <p className="text-[11px] font-medium text-ink/60">{formatBytes(item.file.size)}</p>
                      {isValidationError ? (
                        <p className="text-[11px] font-medium text-rose-600">{item.error}</p>
                      ) : isFailed ? (
                        <p className="text-[11px] font-medium text-rose-600">{item.failureReason || 'Upload failed'}</p>
                      ) : isSuccess ? (
                        <p className="text-[11px] font-semibold text-emerald-600">Uploaded successfully</p>
                      ) : (
                        <p className="text-[11px] font-semibold text-emerald-600">Ready to upload</p>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center space-x-1.5 flex-shrink-0 ml-2 pt-0.5">
                    {isSuccess && (
                      <div className="text-emerald-600 p-0.5">
                        <Check size={16} />
                      </div>
                    )}

                    {isFailed && !isValidationError && (
                      <Button
                        size="sm"
                        variant="outline"
                        disabled={!isOnline || isUploading}
                        onClick={() => handleRetrySingleItem(item.id)}
                        leadingIcon={<RotateCw size={12} />}
                        className="px-2 py-1 h-7 text-[11px]"
                      >
                        Retry
                      </Button>
                    )}

                    <button
                      type="button"
                      onClick={() => handleRemoveFile(item.id)}
                      className="p-1 text-rose-400 hover:text-rose-600 transition-colors"
                      title="Remove file"
                    >
                      <X size={16} />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Add More Files Button */}
          <label htmlFor="inline-file-upload-input" className="block cursor-pointer">
            <div className="border border-dashed border-primary/60 bg-lilac/10 hover:bg-lilac/20 rounded-2xl p-3 text-center transition-all">
              <span className="text-xs font-bold text-primary">+ Add more files</span>
            </div>
          </label>
        </div>
      ) : (
        /* Empty Dropzone Box */
        <div
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          className={`border-2 border-dashed rounded-2xl p-8 text-center transition-all cursor-pointer ${
            isDragging ? 'border-primary bg-lilac/20' : 'border-primary/40 hover:border-primary bg-lilac/10'
          }`}
          onClick={() => document.getElementById('inline-file-upload-input')?.click()}
        >
          <UploadCloud size={36} className="mx-auto text-primary mb-2" />
          <p className="text-xs font-bold text-primary">Click to upload or drag and drop</p>
          <p className="text-[11px] font-medium text-ink/60 mt-1">PDF, PNG, JPG, JPEG</p>
          <p className="text-[11px] font-medium text-ink/60 mt-0.5">Maximum 5 MB per file</p>
        </div>
      )}
      {/* Hidden File Input */}
      <input
        type="file"
        multiple
        accept=".pdf,.png,.jpg,.jpeg,application/pdf,image/png,image/jpeg"
        onChange={(e) => e.target.files && handleAddFiles(e.target.files)}
        className="hidden"
        id="inline-file-upload-input"
      />

      {/* Storage Summary Bar */}
      <div className="text-xs font-medium text-ink/70">
        {files.length > 0 ? (
          <div className="space-y-0.5">
            {invalidFilesCount > 0 && (
              <p className="text-xs font-normal text-ink/60">
                Invalid files will not be uploaded. You can continue with valid files.
              </p>
            )}
            <p className="text-xs font-semibold text-ink">
              {validFiles.length} valid {validFiles.length === 1 ? 'file' : 'files'} selected ({formatBytes(totalValidBytes)})
            </p>
          </div>
        ) : (
          <span>Available trip storage: {availableMB} MB of {MAX_TRIP_STORAGE_MB} MB</span>
        )}
      </div>

      {/* FormActions Component Baseline */}
      <FormActions>
        <Button type="button" variant="ghost" size="sm" onClick={onCancel} disabled={isUploading}>
          Cancel
        </Button>
        <Button
          type="button"
          size="sm"
          isLoading={isUploading}
          loadingLabel="Uploading..."
          onClick={handleUploadValidFiles}
          disabled={validFiles.length === 0 || isUploading}
          leadingIcon={<Check size={16} />}
        >
          {validFiles.length > 0
            ? `Upload ${validFiles.length} valid ${validFiles.length === 1 ? 'file' : 'files'}`
            : 'Upload Files'}
        </Button>
      </FormActions>
    </Card>
  );
};