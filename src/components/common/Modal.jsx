import { useEffect, useCallback } from 'react';
import { FiX } from 'react-icons/fi';

/**
 * Reusable Modal Component
 * 
 * Features:
 * - Centered with max-width constraint
 * - Backdrop blur effect
 * - Close on ESC key
 * - Close on backdrop click
 * - Fade-in animation
 */
export default function Modal({
    isOpen,
    onClose,
    title,
    children,
    footer,
    maxWidth = 'var(--modal-max-width)',
    showCloseButton = true,
}) {
    // Handle ESC key
    const handleKeyDown = useCallback((e) => {
        if (e.key === 'Escape') {
            onClose();
        }
    }, [onClose]);

    useEffect(() => {
        if (isOpen) {
            document.addEventListener('keydown', handleKeyDown);
            document.body.style.overflow = 'hidden';
        }

        return () => {
            document.removeEventListener('keydown', handleKeyDown);
            document.body.style.overflow = '';
        };
    }, [isOpen, handleKeyDown]);

    if (!isOpen) return null;

    // Handle backdrop click
    const handleBackdropClick = (e) => {
        if (e.target === e.currentTarget) {
            onClose();
        }
    };

    return (
        <div className="modal-backdrop" onClick={handleBackdropClick}>
            <div
                className="modal-container glass-panel"
                style={{ maxWidth }}
                onClick={(e) => e.stopPropagation()}
            >
                {/* Header */}
                <div className="modal-header">
                    <h3 className="modal-title">{title}</h3>
                    {showCloseButton && (
                        <button
                            className="modal-close"
                            onClick={onClose}
                            aria-label="Close modal"
                        >
                            <FiX size={20} />
                        </button>
                    )}
                </div>

                {/* Body */}
                <div className="modal-body">
                    {children}
                </div>

                {/* Footer */}
                {footer && (
                    <div className="modal-footer">
                        {footer}
                    </div>
                )}
            </div>
        </div>
    );
}
