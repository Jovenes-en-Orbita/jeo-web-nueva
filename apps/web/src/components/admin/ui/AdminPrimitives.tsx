"use client";

import React from "react";
import { FiSearch, FiX, FiChevronLeft, FiChevronRight } from "react-icons/fi";
import type { BadgeVariant } from "./department-meta";

/* ── Badge ── */
const BADGE_CLASSES: Record<BadgeVariant, string> = {
  brand: "bg-[#d83933]/15 text-[#ff8580] border-[#d83933]/35",
  success: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
  warning: "bg-amber-500/15 text-amber-300 border-amber-500/30",
  danger: "bg-red-500/15 text-red-300 border-red-500/30",
  info: "bg-sky-500/15 text-sky-300 border-sky-500/30",
  neutral: "bg-white/5 text-slate-300 border-white/15",
};

export function AdminBadge({
  children,
  variant = "neutral",
  className = "",
}: {
  children: React.ReactNode;
  variant?: BadgeVariant;
  className?: string;
}) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 text-[11px] font-semibold border whitespace-nowrap ${BADGE_CLASSES[variant]} ${className}`}
    >
      {children}
    </span>
  );
}

/* ── Button ── */
type ButtonVariant = "primary" | "secondary" | "ghost" | "danger";
type ButtonSize = "sm" | "md" | "icon";

const BUTTON_VARIANTS: Record<ButtonVariant, string> = {
  primary:
    "bg-[#d83933] hover:bg-[#b92b26] text-white border border-[#d83933] font-semibold",
  secondary:
    "bg-white/5 hover:bg-white/10 text-slate-200 border border-white/15 font-semibold",
  ghost:
    "bg-transparent hover:bg-white/5 text-slate-300 hover:text-white border border-transparent font-medium",
  danger:
    "bg-red-500/10 hover:bg-red-500/20 text-red-300 border border-red-500/30 font-semibold",
};

const BUTTON_SIZES: Record<ButtonSize, string> = {
  sm: "min-h-[36px] px-3 py-1.5 text-xs gap-1.5",
  md: "min-h-[40px] px-4 py-2 text-xs gap-2",
  icon: "w-10 h-10 p-0 justify-center",
};

export interface AdminButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
}

export function AdminButton({
  variant = "secondary",
  size = "md",
  loading = false,
  disabled,
  className = "",
  children,
  type = "button",
  ...rest
}: AdminButtonProps) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={`inline-flex items-center justify-center transition-colors duration-150 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${BUTTON_VARIANTS[variant]} ${BUTTON_SIZES[size]} ${className}`}
      {...rest}
    >
      {children}
    </button>
  );
}

/* ── Page Header (sin eyebrow kicker redundante) ── */
export function AdminPageHeader({
  title,
  description,
  actions,
}: {
  title: string;
  description?: string;
  actions?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between pb-5 border-b border-white/10">
      <div className="min-w-0">
        <h1 className="text-xl sm:text-2xl font-bold text-white font-[var(--font-montserrat)] leading-tight">
          {title}
        </h1>
        {description && (
          <p className="text-xs sm:text-sm text-slate-400 mt-1.5 max-w-2xl leading-relaxed">
            {description}
          </p>
        )}
      </div>
      {actions && (
        <div className="flex flex-wrap items-center gap-2 flex-shrink-0">
          {actions}
        </div>
      )}
    </div>
  );
}

/* ── Stat Card ── */
export function AdminStatCard({
  label,
  value,
  hint,
  icon,
  tone = "neutral",
}: {
  label: string;
  value: string | number;
  hint?: string;
  icon?: React.ReactNode;
  tone?: "neutral" | "brand" | "success" | "info" | "warning";
}) {
  const iconTone: Record<string, string> = {
    neutral: "text-slate-300 bg-white/5 border-white/10",
    brand: "text-[#ff8580] bg-[#d83933]/10 border-[#d83933]/25",
    success: "text-emerald-300 bg-emerald-500/10 border-emerald-500/25",
    info: "text-sky-300 bg-sky-500/10 border-sky-500/25",
    warning: "text-amber-300 bg-amber-500/10 border-amber-500/25",
  };

  return (
    <div className="bg-[#0d162a] border border-white/10 p-4 flex items-start justify-between gap-3">
      <div className="min-w-0">
        <p className="text-[11px] font-semibold text-slate-400 truncate">
          {label}
        </p>
        <p className="text-2xl sm:text-[1.65rem] font-bold text-white font-[var(--font-montserrat)] admin-tabular mt-1 leading-none">
          {value}
        </p>
        {hint && (
          <p className="text-[11px] text-slate-400 mt-2 truncate">{hint}</p>
        )}
      </div>
      {icon && (
        <div
          className={`w-9 h-9 flex-shrink-0 flex items-center justify-center border ${iconTone[tone]}`}
        >
          {icon}
        </div>
      )}
    </div>
  );
}

/* ── Search Input ── */
export function AdminSearchInput({
  value,
  onChange,
  placeholder = "Buscar...",
  className = "",
}: {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
}) {
  return (
    <div className={`relative ${className}`}>
      <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
      <input
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full min-h-[40px] bg-[#0d162a] border border-white/15 pl-9 pr-9 py-2 text-xs text-white placeholder:text-slate-400 focus:border-[#d83933] outline-none transition-colors"
      />
      {value && (
        <button
          type="button"
          onClick={() => onChange("")}
          aria-label="Limpiar búsqueda"
          className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-white cursor-pointer"
        >
          <FiX className="w-3.5 h-3.5" />
        </button>
      )}
    </div>
  );
}

/* ── Filter Pills (Mobile scrollable) ── */
export function AdminFilterPills<T extends string>({
  options,
  value,
  onChange,
}: {
  options: Array<{ value: T; label: string; count?: number }>;
  value: T;
  onChange: (value: T) => void;
}) {
  return (
    <div
      className="flex items-center gap-1.5 overflow-x-auto admin-scroll pb-1 -mb-1"
      role="tablist"
    >
      {options.map((opt) => {
        const active = opt.value === value;
        return (
          <button
            key={opt.value}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(opt.value)}
            className={`min-h-[36px] px-3 py-1.5 text-xs font-semibold border whitespace-nowrap transition-colors cursor-pointer flex items-center gap-1.5 ${
              active
                ? "bg-[#d83933] text-white border-[#d83933]"
                : "bg-[#0d162a] text-slate-300 border-white/10 hover:bg-white/5 hover:text-white"
            }`}
          >
            <span>{opt.label}</span>
            {opt.count !== undefined && (
              <span
                className={`text-[10px] px-1.5 py-0.25 admin-tabular ${
                  active
                    ? "bg-black/25 text-white"
                    : "bg-white/5 text-slate-400"
                }`}
              >
                {opt.count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}

/* ── Skeleton Loader ── */
export function AdminSkeletonRows({ rows = 5 }: { rows?: number }) {
  return (
    <div className="bg-[#0d162a] border border-white/10 divide-y divide-white/10">
      {Array.from({ length: rows }).map((_, i) => (
        <div
          key={i}
          className="p-4 flex items-center justify-between gap-4 animate-pulse"
        >
          <div className="space-y-2 flex-1 min-w-0">
            <div className="h-3.5 bg-white/10 w-2/5 max-w-[240px]" />
            <div className="h-2.5 bg-white/5 w-3/5 max-w-[340px]" />
          </div>
          <div className="h-6 w-16 bg-white/10 flex-shrink-0" />
        </div>
      ))}
    </div>
  );
}

/* ── Empty State ── */
export function AdminEmptyState({
  icon,
  title,
  description,
  action,
}: {
  icon?: React.ReactNode;
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="bg-[#0d162a] border border-white/10 px-6 py-12 text-center flex flex-col items-center">
      {icon && (
        <div className="w-11 h-11 flex items-center justify-center bg-white/5 border border-white/10 text-slate-300 mb-3">
          {icon}
        </div>
      )}
      <h3 className="text-sm font-bold text-white font-[var(--font-montserrat)]">
        {title}
      </h3>
      <p className="text-xs text-slate-400 mt-1.5 max-w-md leading-relaxed">
        {description}
      </p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

/* ── Pagination ── */
export function AdminPagination({
  page,
  totalPages,
  total,
  onPageChange,
}: {
  page: number;
  totalPages: number;
  total: number;
  onPageChange: (nextPage: number) => void;
}) {
  if (totalPages <= 1) return null;

  return (
    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pt-3 border-t border-white/10 text-xs text-slate-400">
      <span className="admin-tabular">
        Página <strong className="text-white">{page}</strong> de{" "}
        <strong className="text-white">{totalPages}</strong> · {total} registros
      </span>
      <div className="flex items-center gap-2">
        <AdminButton
          size="sm"
          variant="secondary"
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
        >
          <FiChevronLeft className="w-3.5 h-3.5" />
          <span>Anterior</span>
        </AdminButton>
        <AdminButton
          size="sm"
          variant="secondary"
          disabled={page >= totalPages}
          onClick={() => onPageChange(page + 1)}
        >
          <span>Siguiente</span>
          <FiChevronRight className="w-3.5 h-3.5" />
        </AdminButton>
      </div>
    </div>
  );
}
