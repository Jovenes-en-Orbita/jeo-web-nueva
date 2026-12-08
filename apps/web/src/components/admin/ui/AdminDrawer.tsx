"use client";

import React, { useEffect } from "react";
import { FiX } from "react-icons/fi";

interface AdminDrawerProps {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
  maxWidthClass?: string;
}

/**
 * Panel deslizable mobile-first (100% en móvil, panel derecho en tablet/desktop)
 * para creación/edición y vistas de detalle de auditoría.
 */
export function AdminDrawer({
  open,
  onClose,
  title,
  description,
  children,
  footer,
  maxWidthClass = "max-w-lg",
}: AdminDrawerProps) {
  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", handleKeyDown);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = prevOverflow;
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      {/* Backdrop */}
      <button
        type="button"
        aria-label="Cerrar panel"
        onClick={onClose}
        className="fixed inset-0 bg-black/70 transition-opacity duration-150 cursor-pointer"
      />

      {/* Drawer Panel */}
      <div
        className={`relative z-10 w-full ${maxWidthClass} h-full bg-[#090e1c] border-l border-white/15 flex flex-col shadow-2xl`}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 px-5 py-4 border-b border-white/10 bg-[#0d162a]">
          <div className="min-w-0">
            <h2 className="text-base sm:text-lg font-bold text-white font-[var(--font-montserrat)] truncate">
              {title}
            </h2>
            {description && (
              <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                {description}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar"
            className="flex-shrink-0 w-10 h-10 flex items-center justify-center bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white border border-white/10 transition-colors cursor-pointer"
          >
            <FiX className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto admin-scroll p-5">
          {children}
        </div>

        {/* Optional Footer */}
        {footer && (
          <div className="px-5 py-4 border-t border-white/10 bg-[#0d162a] flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-2.5">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
}
