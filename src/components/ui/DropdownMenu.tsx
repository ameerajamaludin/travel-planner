import React from 'react';

export interface DropdownMenuItem {
  id: string;
  label: string;
  icon?: React.ReactNode;
  variant?: 'default' | 'danger';
  disabled?: boolean;
  disabledTooltip?: string;
  onClick: () => void;
}

export interface DropdownMenuProps {
  isOpen: boolean;
  onClose: () => void;
  items: DropdownMenuItem[];
  triggerRef?: React.RefObject<HTMLElement | null>;
  className?: string;
  align?: 'left' | 'right';
}

/**
 * Shared Anchored DropdownMenu component.
 * Provides accessible keyboard dismissal (Escape), click-outside dismissal,
 * right/left alignment, and structured dividers for destructive actions.
 */
export const DropdownMenu: React.FC<DropdownMenuProps> = ({
  isOpen,
  onClose,
  items,
  triggerRef,
  className = '',
  align = 'right',
}) => {
  const menuRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onClose();
      }
    };

    const handleClickOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      if (
        menuRef.current &&
        !menuRef.current.contains(target) &&
        (!triggerRef?.current || !triggerRef.current.contains(target))
      ) {
        onClose();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen, onClose, triggerRef]);

  if (!isOpen) return null;

  const defaultItems = items.filter((item) => item.variant !== 'danger');
  const dangerItems = items.filter((item) => item.variant === 'danger');

  const alignStyles = align === 'right' ? 'right-0' : 'left-0';

  return (
    <div
      ref={menuRef}
      role="menu"
      tabIndex={-1}
      className={`absolute ${alignStyles} top-full mt-1.5 z-50 w-48 sm:w-52 bg-surface rounded-2xl shadow-xl border border-lilac/60 p-1.5 space-y-0.5 animate-in fade-in slide-in-from-top-2 duration-150 ${className}`}
      onClick={(e) => e.stopPropagation()}
    >
      {defaultItems.map((item) => (
        <button
          key={item.id}
          type="button"
          role="menuitem"
          disabled={item.disabled}
          title={item.disabled ? item.disabledTooltip : undefined}
          onClick={() => {
            if (item.disabled) return;
            item.onClick();
            onClose();
          }}
          className={`w-full px-3 py-2 rounded-xl text-xs font-bold flex items-center space-x-2.5 transition-colors text-left ${
            item.disabled
              ? 'text-ink/40 cursor-not-allowed bg-transparent'
              : 'text-ink hover:bg-frosted active:bg-lilac/30'
          }`}
        >
          {item.icon && <span className="flex-shrink-0 text-primary">{item.icon}</span>}
          <span className="truncate">{item.label}</span>
        </button>
      ))}

      {dangerItems.length > 0 && (
        <>
          <div className="border-t border-lilac/40 my-1" />
          {dangerItems.map((item) => (
            <button
              key={item.id}
              type="button"
              role="menuitem"
              disabled={item.disabled}
              title={item.disabled ? item.disabledTooltip : undefined}
              onClick={() => {
                if (item.disabled) return;
                item.onClick();
                onClose();
              }}
              className={`w-full px-3 py-2 rounded-xl text-xs font-bold flex items-center space-x-2.5 transition-colors text-left ${
                item.disabled
                  ? 'text-ink/40 cursor-not-allowed bg-transparent'
                  : 'text-rose-600 hover:bg-rose-50/80 active:bg-rose-100'
              }`}
            >
              {item.icon && <span className="flex-shrink-0 text-rose-500">{item.icon}</span>}
              <span className="truncate">{item.label}</span>
            </button>
          ))}
        </>
      )}
    </div>
  );
};
