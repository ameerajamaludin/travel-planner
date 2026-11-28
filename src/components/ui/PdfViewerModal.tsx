'use client';

import React from 'react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { FileText, X, Download, ShieldCheck } from 'lucide-react';
import { getCachedDocumentBlob } from '@/lib/offline/automatic-cacher';
import { createClient } from '@/lib/supabase/client';
import { APP_NAME } from '@/lib/constants/branding';

interface PdfViewerModalProps {
  documentId: string;
  ownerId?: string;
  filename: string;
  objectPath?: string;
  onClose: () => void;
}

export const PdfViewerModal: React.FC<PdfViewerModalProps> = ({
  documentId,
  ownerId,
  filename,
  onClose,
}) => {
  const [loading, setLoading] = React.useState(true);
  const [objectUrl, setObjectUrl] = React.useState<string | null>(null);
  const [isCached, setIsCached] = React.useState(false);
  const [errorMsg, setErrorMsg] = React.useState<string | null>(null);

  React.useEffect(() => {
    let createdUrl: string | null = null;

    async function loadPdf() {
      try {
        setLoading(true);
        setErrorMsg(null);

        let effectiveOwnerId = ownerId;
        if (!effectiveOwnerId) {
          try {
            const supabase = createClient();
            const { data: { user } } = await supabase.auth.getUser();
            if (user) {
              effectiveOwnerId = user.id;
            }
          } catch {
            // Fallback
          }
        }

        // Retrieve binary Blob from local IndexedDB cache
        const blob = await getCachedDocumentBlob(documentId, effectiveOwnerId);

        if (blob) {
          createdUrl = URL.createObjectURL(blob);
          setObjectUrl(createdUrl);
          setIsCached(true);
        } else {
          setErrorMsg('Document not available offline. Reconnect to internet to view or cache this PDF.');
        }
      } catch (err: unknown) {
        setErrorMsg(err instanceof Error ? err.message : 'Failed to load PDF viewer');
      } finally {
        setLoading(false);
      }
    }

    loadPdf();

    return () => {
      if (createdUrl) {
        URL.revokeObjectURL(createdUrl);
      }
    };
  }, [documentId, ownerId]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-ink/60 backdrop-blur-sm">
      <Card variant="surface" className="w-full max-w-3xl h-[85vh] flex flex-col p-4 relative shadow-2xl border-lilac">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-lilac/40">
          <div className="flex items-center space-x-2 truncate">
            <FileText size={20} className="text-primary flex-shrink-0" />
            <span className="font-bold text-sm text-ink truncate">{filename}</span>
            {isCached && (
              <span className="hidden sm:inline-flex items-center text-[10px] font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full">
                <ShieldCheck size={12} className="mr-1" /> Cached Offline
              </span>
            )}
          </div>

          <button
            onClick={onClose}
            className="p-1 text-ink/60 hover:text-ink hover:bg-lilac/30 rounded-lg transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        {/* Content Viewer Body */}
        <div className="flex-1 my-3 bg-frosted rounded-xl overflow-hidden relative flex items-center justify-center border border-lilac/40">
          {loading ? (
            <LoadingSpinner label="Loading in-app PDF document..." />
          ) : errorMsg ? (
            <div className="p-6 text-center space-y-3">
              <p className="text-xs font-semibold text-red-500">{errorMsg}</p>
              <Button size="sm" variant="outline" onClick={onClose}>
                Close
              </Button>
            </div>
          ) : objectUrl ? (
            <iframe
              src={objectUrl}
              title={filename}
              className="w-full h-full border-none rounded-xl"
            />
          ) : null}
        </div>

        {/* Footer controls */}
        <div className="pt-2 flex justify-between items-center text-xs text-ink/60 border-t border-lilac/30">
          <span>In-App PDF Viewer • {APP_NAME}</span>
          {objectUrl && (
            <a href={objectUrl} download={filename} target="_blank" rel="noreferrer">
              <Button size="sm" variant="ghost">
                <Download size={14} className="mr-1" /> Download Copy
              </Button>
            </a>
          )}
        </div>
      </Card>
    </div>
  );
};
