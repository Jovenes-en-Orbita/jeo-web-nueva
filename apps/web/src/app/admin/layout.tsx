"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AdminAuthProvider, useAdminAuth } from "@/context/AdminAuthContext";
import {
  FiGrid,
  FiFileText,
  FiImage,
  FiMail,
  FiUsers,
  FiLogOut,
  FiExternalLink,
  FiMenu,
  FiX,
} from "react-icons/fi";

interface NavItem {
  label: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  superadminOnly?: boolean;
}

const NAV_ITEMS: NavItem[] = [
  { label: "Dashboard", href: "/admin", icon: FiGrid },
  { label: "Noticias", href: "/admin/noticias", icon: FiFileText },
  { label: "Galería", href: "/admin/galeria", icon: FiImage },
  { label: "Boletín", href: "/admin/newsletter", icon: FiMail },
  {
    label: "Usuarios y Auditoría",
    href: "/admin/usuarios",
    icon: FiUsers,
    superadminOnly: true,
  },
];

function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { user, logout, isLoading } = useAdminAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Cerrar el menú hamburguesa automáticamente al navegar
  useEffect(() => {
    setMobileMenuOpen(false);
  }, [pathname]);

  // Cerrar drawer móvil con Escape y bloquear scroll de fondo
  useEffect(() => {
    if (!mobileMenuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileMenuOpen(false);
    };
    document.addEventListener("keydown", onKeyDown);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = prevOverflow;
    };
  }, [mobileMenuOpen]);

  if (pathname === "/admin/login") {
    return <>{children}</>;
  }

  if (isLoading) {
    return (
      <div className="admin-shell min-h-screen bg-[#060a17] flex items-center justify-center p-6">
        <div className="w-full max-w-sm space-y-3 animate-pulse">
          <div className="h-4 bg-white/10 w-1/2 mx-auto" />
          <div className="h-3 bg-white/5 w-2/3 mx-auto" />
        </div>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  const isSuperAdmin = user.role === "SUPERADMIN";
  const visibleNavItems = NAV_ITEMS.filter(
    (item) => !item.superadminOnly || isSuperAdmin,
  );
  const currentSection =
    visibleNavItems.find((n) => n.href === pathname)?.label || "Panel";

  const renderSidebarContent = (isMobileDrawer = false) => (
    <div className="flex flex-col justify-between h-full">
      <div className="flex-1 overflow-y-auto admin-scroll">
        {isMobileDrawer && (
          <div className="flex items-center justify-between px-4 h-14 border-b border-white/10">
            <span className="text-xs font-bold text-slate-300 tracking-wide">
              Navegación
            </span>
            <button
              type="button"
              onClick={() => setMobileMenuOpen(false)}
              aria-label="Cerrar menú"
              className="w-10 h-10 flex items-center justify-center text-slate-300 hover:text-white hover:bg-white/5 transition-colors cursor-pointer"
            >
              <FiX className="w-5 h-5" />
            </button>
          </div>
        )}

        {/* Nav links */}
        <nav
          className="p-3 sm:p-4 space-y-1"
          aria-label="Navegación de intranet"
        >
          {visibleNavItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 px-3.5 min-h-[42px] text-xs font-semibold transition-colors duration-150 ${
                  isActive
                    ? "bg-[#d83933] text-white font-bold"
                    : "text-slate-300 hover:bg-white/5 hover:text-white"
                }`}
              >
                <Icon
                  className={`w-4 h-4 flex-shrink-0 ${
                    isActive ? "text-white" : "text-[#d83933]"
                  }`}
                />
                <span className="truncate">{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      {/* User Info & Icon-only Actions */}
      <div className="p-4 border-t border-white/10 bg-white/[0.02]">
        <div className="flex items-center justify-between gap-2 px-1">
          <span className="text-xs font-bold text-white truncate">
            {user.name}
          </span>

          <div className="flex items-center gap-1.5 flex-shrink-0">
            <Link
              href="/"
              target="_blank"
              title="Ver Web Pública"
              aria-label="Ver Web Pública"
              className="flex items-center justify-center w-9 h-9 bg-white/5 hover:bg-white/10 text-slate-300 transition-colors"
            >
              <FiExternalLink className="w-3.5 h-3.5 text-[#d83933]" />
            </Link>

            <button
              type="button"
              onClick={logout}
              title="Cerrar Sesión"
              aria-label="Cerrar Sesión"
              className="flex items-center justify-center w-9 h-9 bg-red-500/10 hover:bg-red-500/20 text-red-300 transition-colors cursor-pointer border border-red-500/25"
            >
              <FiLogOut className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="admin-shell min-h-screen bg-[#060a17] text-white flex flex-col lg:flex-row font-[var(--font-poppins)]">
      {/* Desktop Persistent Sidebar (lg+) */}
      <aside className="hidden lg:flex lg:w-64 lg:sticky lg:top-0 lg:h-screen bg-[#090e1c] border-r border-white/10 flex-col flex-shrink-0">
        {renderSidebarContent(false)}
      </aside>

      {/* Mobile & Tablet Hamburger Drawer (<lg) */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden flex"
          role="dialog"
          aria-modal="true"
          aria-label="Menú de navegación"
        >
          <button
            type="button"
            aria-label="Cerrar menú lateral"
            onClick={() => setMobileMenuOpen(false)}
            className="fixed inset-0 bg-black/70 transition-opacity duration-150 cursor-pointer"
          />
          <aside className="relative z-10 w-72 max-w-[85vw] h-full bg-[#090e1c] border-r border-white/15 shadow-2xl">
            {renderSidebarContent(true)}
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 h-14 sm:h-16 border-b border-white/10 bg-[#080d1a]/95 backdrop-blur-sm px-4 sm:px-6 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            {/* Hamburger trigger for mobile & tablet */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Abrir menú de navegación"
              aria-expanded={mobileMenuOpen}
              className="lg:hidden w-10 h-10 -ml-1 flex items-center justify-center bg-white/5 hover:bg-white/10 border border-white/10 text-slate-200 transition-colors cursor-pointer flex-shrink-0"
            >
              <FiMenu className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-2 text-xs text-slate-400 truncate">
              <span className="hidden sm:inline">Intranet</span>
              <span className="hidden sm:inline text-slate-600">/</span>
              <span className="text-white sm:text-[#ff8580] font-semibold truncate">
                {currentSection}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2.5 text-xs flex-shrink-0">
            <div className="flex items-center gap-2 bg-emerald-500/10 border border-emerald-500/25 px-2.5 sm:px-3 py-1 text-emerald-300 font-semibold">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span className="hidden sm:inline">API Conectada</span>
              <span className="sm:hidden">Online</span>
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 w-full max-w-7xl mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <AdminAuthProvider>
      <AdminShell>{children}</AdminShell>
    </AdminAuthProvider>
  );
}
