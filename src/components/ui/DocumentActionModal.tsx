import React from 'react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Edit2, Tag, RefreshCw, Trash2, X, AlertCircle, Check } from 'lucide-react';
import { offlineCacheDB, type CachedBookingDocument } from '@/lib/offline/dexie-cache-db';
import { createClient } from '@/lib/supabase/client';
import { MAX_FILE_SIZE_BYTES, MAX_TRIP_STORAGE_BYTES } from '@/lib/constants/storage';
import type { DocumentCategory } from './DocumentInlineUploadForm';

export type ActionModalView = 'rename' | 'category' | 'replace' | 'delete';

export interface DocumentActionModalProps {
  document: CachedBookingDocument | null;
  isOpen: boolean;
  onClose: () => void;
  tripId: string;
  initialView?: ActionModalView;
  onMutationSuccess?: () => void;
}

const CATEGORIES: DocumentCategory[] = ['Flights', 'Accommodation', 'Bookings', 'Pass'];

export const DocumentActionModal: React.FC<DocumentActionModalProps> = ({
  document: doc,
  isOpen,
  onClose,
  tripId,
  initialView = 'rename',
  onMutationSuccess,
}) => {
  const [view, setView] = React.useState<ActionModalView>(initialView);
  const [renameText, setRenameText] = React.useState('');
  const [selectedCat, setSelectedCat] = React.useState<DocumentCategory>('Bookings');
  const [replacementFile, setReplacementFile] = React.useState<File | null>(null);
  const [replaceError, setReplaceError] = React.useState<string | null>(null);
  const [isProcessing, setIsProcessing] = React.useState(false);
  const [actionError, setActionError] = React.useState<string | null>(null);

  const isOnline = typeof window !== 'undefined' ? navigator.onLine : true;

  React.useEffect(() => {
    if (doc && isOpen) {
      setView(initialView);
      setRenameText(doc.filename);
      setReplaceError(null);
      setActionError(null);
      setIsProcessing(false);
      setReplacementFile(null);
    }
  }, [doc, isOpen, initialView]);

  if (!isOpen || !doc) return null;

  const handleView = () => {
    if (doc.blob) {
      const url = URL.createObjectURL(doc.blob);
      window.open(url, '_blank');
    } else {
      window.open(`/api/v1/trips/${tripId}/documents/${doc.id}/download`, '_blank');
    }
    onClose();
  };

  const handleRename = async () => {
    if (!renameText.trim() || !isOnline) return;
    setIsProcessing(true);
    setActionError(null);

    try {
      const newName = renameText.trim();

      const existing = await offlineCacheDB.cachedDocuments.get(doc.id);
      if (existing) {
        await offlineCacheDB.cachedDocuments.put({
          ...existing,
          filename: newName,
          cachedAt: new Date().toISOString(),
        });
      }

      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        await supabase
          .from('booking_documents')
          .update({ filename: newName, updated_at: new Date().toISOString() })
          .eq('id', doc.id)
          .eq('owner_id', user.id);
      }

      if (onMutationSuccess) onMutationSuccess();
      onClose();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to rename document.';
      setActionError(msg);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleChangeCategory = async () => {
    if (!isOnline) return;
    setIsProcessing(true);
    setActionError(null);

    try {
      const cleanName = doc.filename.replace(/^\[(Flights|Accommodation|Bookings|Pass)\]\s*/i, '');
      const newPrefixedName = `[${selectedCat}] ${cleanName}`;

      const existing = await offlineCacheDB.cachedDocuments.get(doc.id);
      if (existing) {
        await offlineCacheDB.cachedDocuments.put({
          ...existing,
          filename: newPrefixedName,
          cachedAt: new Date().toISOString(),
        });
      }

      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        await supabase
          .from('booking_documents')
          .update({ filename: newPrefixedName, updated_at: new Date().toISOString() })
          .eq('id', doc.id)
          .eq('owner_id', user.id);
      }

      if (onMutationSuccess) onMutationSuccess();
      onClose();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to change category.';
      setActionError(msg);
    } finally {
      setIsProcessing(false);
    }
  };
  const handleReplaceFile = async () => {
    if (!replacementFile || !isOnline) return;

    if (replacementFile.size > MAX_FILE_SIZE_BYTES) {
      setReplaceError('Replacement file exceeds 5 MB limit.');
      return;
    }

    try {
      const allDocs = await offlineCacheDB.cachedDocuments.where('tripId').equals(tripId).toArray();
      const currentTotal = allDocs.reduce((acc, d) => acc + (d.sizeBytes || 0), 0);
      const netTotal = currentTotal - (doc.sizeBytes || 0) + replacementFile.size;

      if (netTotal > MAX_TRIP_STORAGE_BYTES) {
        setReplaceError('Trip 20 MB storage limit exceeded.');
        return;
      }
    } catch {}

    setIsProcessing(true);
    setReplaceError(null);

    try {
      const blob = new Blob([await replacementFile.arrayBuffer()], { type: replacementFile.type || 'application/pdf' });
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();

      let newStoragePath = doc.objectPath;

      if (user) {
        newStoragePath = `${user.id}/${tripId}/${doc.id}_${replacementFile.name}`;
        // Upload new file first; keep original until replacement succeeds
        const { error: uploadErr } = await supabase.storage
          .from('booking-documents')
          .upload(newStoragePath, blob, { upsert: true });

        if (uploadErr) throw new Error(uploadErr.message);

        // Update DB table record
        await supabase
          .from('booking_documents')
          .update({
            filename: replacementFile.name,
            object_path: newStoragePath,
            size_bytes: replacementFile.size,
            mime: replacementFile.type || 'application/pdf',
            updated_at: new Date().toISOString(),
          })
          .eq('id', doc.id)
          .eq('owner_id', user.id);
      }

      // Update local cache ONLY AFTER cloud replacement succeeds
      await offlineCacheDB.cachedDocuments.put({
        ...doc,
        filename: replacementFile.name,
        objectPath: newStoragePath,
        sizeBytes: replacementFile.size,
        mime: replacementFile.type || 'application/pdf',
        blob,
        cachedAt: new Date().toISOString(),
      });

      if (onMutationSuccess) onMutationSuccess();
      onClose();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Replacement failed. Original file preserved.';
      setReplaceError(msg);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleDelete = async () => {
    if (!isOnline) return;
    setIsProcessing(true);
    setActionError(null);

    try {
      // 1. Delete from Dexie local cache
      await offlineCacheDB.cachedDocuments.delete(doc.id);

      // 2. Delete from cloud storage & DB
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        if (doc.objectPath) {
          await supabase.storage.from('booking-documents').remove([doc.objectPath]);
        }
        await supabase.from('booking_documents').delete().eq('id', doc.id).eq('owner_id', user.id);
      }

      if (onMutationSuccess) onMutationSuccess();
      onClose();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to delete document.';
      setActionError(msg);
    } finally {
      setIsProcessing(false);
    }
  };

  const getTitle = () => {
    switch (view) {
      case 'rename': return 'Rename Document';
      case 'category': return 'Change Category';
      case 'replace': return 'Replace File';
      case 'delete': return 'Delete Document';
      default: return doc.filename;
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 animate-in fade-in">
      <Card variant="surface" className="w-full max-w-sm p-5 space-y-4 rounded-3xl shadow-xl border-lilac">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-lilac/40 pb-2.5">
          <h3 className="text-sm font-extrabold text-ink truncate max-w-[220px]" title={doc.filename}>
            {getTitle()}
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="p-1 text-ink/40 hover:text-ink rounded-full hover:bg-lilac/30 transition-colors"
          >
            <X size={16} />
          </button>
        </div>

        {/* Offline Warning */}
        {!isOnline && (
          <div className="p-2.5 bg-amber-50 border border-amber-200 rounded-xl text-xs font-semibold text-amber-800 flex items-center space-x-2">
            <AlertCircle size={16} className="flex-shrink-0 text-amber-600" />
            <span>You're offline. Reconnect to internet to perform mutations.</span>
          </div>
        )}

        {actionError && (
          <div className="p-2.5 bg-rose-50 border border-rose-200 rounded-xl text-xs font-semibold text-rose-700">
            {actionError}
          </div>
        )}

        {/* View: Rename */}
        {view === 'rename' && (
          <div className="space-y-3">
            <label className="text-xs font-bold text-ink">New Document Name</label>
            <Input
              value={renameText}
              onChange={(e) => setRenameText(e.target.value)}
              className="text-xs font-semibold"
            />
            <div className="flex justify-end space-x-2 pt-2">
              <Button size="sm" variant="ghost" onClick={onClose}>
                Cancel
              </Button>
              <Button size="sm" isLoading={isProcessing} onClick={handleRename} leadingIcon={<Check size={16} />}>
                Save Rename
              </Button>
            </div>
          </div>
        )}

        {/* View 3: Change Category */}
        {view === 'category' && (
          <div className="space-y-3">
            <label className="text-xs font-bold text-ink">Select Category</label>
            <select
              value={selectedCat}
              onChange={(e) => setSelectedCat(e.target.value as DocumentCategory)}
              className="w-full p-2.5 text-xs font-bold bg-surface border border-lilac/80 rounded-xl text-ink cursor-pointer"
            >
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
            <div className="flex justify-end space-x-2 pt-2">
              <Button size="sm" variant="ghost" onClick={onClose}>
                Cancel
              </Button>
              <Button size="sm" isLoading={isProcessing} onClick={handleChangeCategory} leadingIcon={<Check size={16} />}>
                Save Category
              </Button>
            </div>
          </div>
        )}

        {/* View 4: Replace File */}
        {view === 'replace' && (
          <div className="space-y-3">
            <label className="text-xs font-bold text-ink">Choose Replacement File</label>
            {replaceError && (
              <p className="text-xs font-semibold text-rose-600 bg-rose-50 p-2 rounded-xl">{replaceError}</p>
            )}
            <input
              type="file"
              accept=".pdf,.png,.jpg,.jpeg"
              onChange={(e) => setReplacementFile(e.target.files?.[0] || null)}
              className="text-xs font-medium text-ink w-full"
            />
            {replacementFile && (
              <p className="text-[11px] font-semibold text-primary">Selected: {replacementFile.name}</p>
            )}
            <div className="flex justify-end space-x-2 pt-2">
              <Button size="sm" variant="ghost" onClick={onClose}>
                Cancel
              </Button>
              <Button
                size="sm"
                isLoading={isProcessing}
                onClick={handleReplaceFile}
                disabled={!replacementFile}
                leadingIcon={<Check size={16} />}
              >
                Confirm Replace
              </Button>
            </div>
          </div>
        )}

        {/* View 5: Delete Confirmation */}
        {view === 'delete' && (
          <div className="space-y-3 text-center">
            <div className="w-12 h-12 mx-auto rounded-full bg-rose-100 text-rose-600 flex items-center justify-center">
              <AlertCircle size={24} />
            </div>
            <div>
              <h4 className="text-sm font-extrabold text-ink">Delete this document?</h4>
              <p className="text-xs text-ink/70 mt-1">This action cannot be undone. The document will be removed.</p>
            </div>
            <div className="flex justify-center space-x-2 pt-2">
              <Button size="sm" variant="ghost" onClick={onClose}>
                Cancel
              </Button>
              <Button size="sm" variant="danger" isLoading={isProcessing} onClick={handleDelete}>
                Delete
              </Button>
            </div>
          </div>
        )}
      </Card>
    </div>
  );
};