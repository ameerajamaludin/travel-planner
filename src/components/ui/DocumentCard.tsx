import React from 'react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { DropdownMenu, type DropdownMenuItem } from '@/components/ui/DropdownMenu';
import { FileText, Image as ImageIcon, Check, MoreVertical } from 'lucide-react';

export interface DocumentCardProps {
  id: string;
  filename: string;
  category?: string;
  fileSize?: string | number;
  mimeType?: string;
  updatedAt?: string;
  isAvailableOffline?: boolean;
  onView?: (id: string) => void;
  onMenuClick?: (e: React.MouseEvent, id: string) => void;
  isMenuOpen?: boolean;
  onToggleMenu?: (e: React.MouseEvent, id: string) => void;
  onCloseMenu?: () => void;
  menuItems?: DropdownMenuItem[];
  className?: string;
}

function formatBytes(bytes?: string | number): string {
  if (typeof bytes === 'string') return bytes;
  if (!bytes || bytes === 0) return '240 KB';
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

/**
 * Reusable DocumentCard primitive.
 * Used across Offline Travel Hub, Bookings Wallet, and Ticket viewers.
 */
export const DocumentCard: React.FC<DocumentCardProps> = ({
  id,
  filename,
  category,
  fileSize,
  mimeType,
  updatedAt,
  isAvailableOffline = true,
  onView,
  onMenuClick,
  isMenuOpen = false,
  onToggleMenu,
  onCloseMenu,
  menuItems,
  className = '',
}) => {
  const isImage = mimeType?.startsWith('image/') || /\.(png|jpg|jpeg|webp)$/i.test(filename);
  const formattedSize = formatBytes(fileSize);
  const fileExt = mimeType?.split('/')[1]?.toUpperCase() || (filename.split('.').pop()?.toUpperCase() ?? 'PDF');
  const triggerRef = React.useRef<HTMLButtonElement>(null);

  const handleClick = () => {
    if (onView) {
      onView(id);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if ((e.key === 'Enter' || e.key === ' ') && onView) {
      e.preventDefault();
      onView(id);
    }
  };

  const handleMenuClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (onToggleMenu) {
      onToggleMenu(e, id);
    } else if (onMenuClick) {
      onMenuClick(e, id);
    }
  };

  const hasMenuTrigger = Boolean(onToggleMenu || onMenuClick);

  return (
    <Card
      variant="surface"
      onClick={handleClick}
      onKeyDown={handleKeyDown}
      tabIndex={onView ? 0 : undefined}
      role={onView ? 'button' : undefined}
      className={`p-4 rounded-2xl border-lilac/60 flex items-center justify-between hover:border-primary/50 transition-all cursor-pointer focus:outline-none focus:ring-2 focus:ring-primary/50 relative ${className}`}
    >
      <div className="flex items-center space-x-3 min-w-0 flex-1">
        {/* File Type Icon */}
        <div className="w-10 h-10 rounded-xl bg-frosted flex items-center justify-center text-primary flex-shrink-0 border border-lilac/40">
          {isImage ? <ImageIcon size={20} /> : <FileText size={20} />}
        </div>

        {/* Details Stack */}
        <div className="min-w-0 space-y-0.5 flex-1">
          {category && (
            <span className="text-[10px] font-extrabold text-primary tracking-wider uppercase block">
              {category}
            </span>
          )}
          <h4 className="text-xs font-bold text-ink truncate" title={filename}>
            {filename}
          </h4>
          <p className="text-[11px] font-medium text-ink/60 truncate">
            {fileExt} · {formattedSize} {updatedAt ? `· Updated ${updatedAt}` : ''}
          </p>
          {isAvailableOffline && (
            <p className="text-[11px] font-bold text-emerald-700 flex items-center space-x-1">
              <Check size={12} className="text-emerald-600" />
              <span>Available offline</span>
            </p>
          )}
        </div>
      </div>

      {/* Separate Three-dot Menu Trigger & Anchored Dropdown Menu */}
      {hasMenuTrigger && (
        <div className="relative flex-shrink-0 ml-2" onClick={(e) => e.stopPropagation()}>
          <Button
            ref={triggerRef}
            size="sm"
            variant="ghost"
            onClick={handleMenuClick}
            aria-label={`Options for ${filename}`}
            aria-expanded={isMenuOpen}
            aria-haspopup="true"
            className={`p-2 text-ink/60 hover:text-ink ${isMenuOpen ? 'bg-lilac/30 text-ink' : ''}`}
          >
            <MoreVertical size={16} />
          </Button>

          {menuItems && onCloseMenu && (
            <DropdownMenu
              isOpen={isMenuOpen}
              onClose={onCloseMenu}
              items={menuItems}
              triggerRef={triggerRef}
            />
          )}
        </div>
      )}
    </Card>
  );
};
