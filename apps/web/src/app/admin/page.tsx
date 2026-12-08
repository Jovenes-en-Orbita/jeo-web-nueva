"use client";

import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { useAdminAuth } from "@/context/AdminAuthContext";
import { adminGetDashboardStats, adminGetAuditLogs } from "@/lib/api";
import type { AdminDashboardStats, AuditLogItem } from "@jeo/shared";
import {
  AdminPageHeader,
  AdminStatCard,
  AdminBadge,
  AdminFilterPills,
  AdminSkeletonRows,
  AdminEmptyState,
  AdminButton,
  getDepartmentMeta,
  getAuditActionMeta,
  getAuditSectionLabel,
  formatAdminDateTime,
} from "@/components/admin/ui";
import {
  FiFileText,
  FiMail,
  FiUsers,
  FiImage,
  FiActivity,
  FiArrowRight,
  FiRefreshCw,
} from "react-icons/fi";

export default function AdminDashboardPage() {
  const { token, user } = useAdminAuth();
  const [stats, setStats] = useState<AdminDashboardStats | null>(null);
  const [logs, setLogs] = useState<AuditLogItem[]>([]);
  const [departmentFilter, setDepartmentFilter] = useState<string>("ALL");
  const [isLoadingStats, setIsLoadingStats] = useState(true);
  const [isLoadingLogs, setIsLoadingLogs] = useState(true);

  const isSuperAdmin = user?.role === "SUPERADMIN";

  const loadDashboard = useCallback(async () => {
    if (!token) return;
    setIsLoadingStats(true);
    try {
      const data = await adminGetDashboardStats(token);
      setStats(data);
    } catch (err) {
      console.error("Error loading dashboard stats:", err);
    } finally {
      setIsLoadingStats(false);
    }
  }, [token]);

  const loadRecentLogs = useCallback(async () => {
    if (!token) return;
    setIsLoadingLogs(true);
    try {
      const res = await adminGetAuditLogs(token, {
        department: departmentFilter,
        limit: 8,
        page: 1,
      });
      setLogs(res.data);
    } catch (err) {
      console.error("Error loading audit logs:", err);
      setLogs([]);
    } finally {
      setIsLoadingLogs(false);
    }
  }, [token, departmentFilter]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  useEffect(() => {
    loadRecentLogs();
  }, [loadRecentLogs]);

  return (
    <div className="space-y-6 sm:space-y-8">
      <AdminPageHeader
        title={
          isSuperAdmin
            ? "Monitoreo y Auditoría General"
            : `Hola, ${user?.name || "Equipo JEO"}`
        }
        description={
          isSuperAdmin
            ? "Supervisa la actividad de los departamentos de Periodismo e Información, el crecimiento del boletín y las publicaciones recientes."
            : "Accede rápidamente a las secciones editoriales, la galería fotográfica y la actividad reciente del equipo."
        }
        actions={
          <AdminButton
            variant="secondary"
            size="sm"
            onClick={() => {
              loadDashboard();
              loadRecentLogs();
            }}
          >
            <FiRefreshCw className="w-3.5 h-3.5" />
            <span>Actualizar</span>
          </AdminButton>
        }
      />

      {/* KPI Strip: 2 cols mobile/tablet -> 4 cols desktop */}
      {isLoadingStats ? (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div
              key={i}
              className="bg-[#0d162a] border border-white/10 p-4 h-[92px] animate-pulse"
            >
              <div className="h-3 bg-white/10 w-1/2 mb-3" />
              <div className="h-6 bg-white/15 w-1/3" />
            </div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          <AdminStatCard
            label="Noticias publicadas"
            value={stats?.totalArticles ?? 0}
            hint="Sección Periodismo"
            icon={<FiFileText className="w-4 h-4" />}
            tone="warning"
          />
          <AdminStatCard
            label="Suscriptores activos"
            value={stats?.totalSubscribers ?? 0}
            hint={
              stats?.inactiveSubscribers
                ? `${stats.inactiveSubscribers} inactivos`
                : "Boletín pop-up"
            }
            icon={<FiMail className="w-4 h-4" />}
            tone="success"
          />
          <AdminStatCard
            label="Integrantes activos"
            value={stats?.activeUsers ?? 0}
            hint={`de ${stats?.totalUsers ?? 0} registrados`}
            icon={<FiUsers className="w-4 h-4" />}
            tone="brand"
          />
          <AdminStatCard
            label="Actividad (7 días)"
            value={stats?.recentAuditLogsCount ?? 0}
            hint={`${stats?.totalGalleryImages ?? 0} fotos en galería`}
            icon={<FiActivity className="w-4 h-4" />}
            tone="info"
          />
        </div>
      )}

      {/* Main Responsive Split: Activity Monitor + Section Shortcuts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Department Activity (2/3 on desktop) */}
        <section className="lg:col-span-2 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-bold text-white font-[var(--font-montserrat)]">
                Actividad reciente por departamento
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Últimas acciones registradas en noticias, galería, boletín y
                usuarios.
              </p>
            </div>
            {isSuperAdmin && (
              <Link
                href="/admin/usuarios?tab=actividad"
                className="text-xs font-semibold text-[#ff8580] hover:text-white inline-flex items-center gap-1 transition-colors self-start sm:self-auto"
              >
                <span>Ver bitácora completa</span>
                <FiArrowRight className="w-3.5 h-3.5" />
              </Link>
            )}
          </div>

          <AdminFilterPills
            value={departmentFilter}
            onChange={setDepartmentFilter}
            options={[
              { value: "ALL", label: "Todos" },
              { value: "PERIODISMO", label: "Periodismo" },
              { value: "INFORMACION", label: "Información" },
              { value: "DIRECCION", label: "Dirección" },
            ]}
          />

          {isLoadingLogs ? (
            <AdminSkeletonRows rows={5} />
          ) : logs.length === 0 ? (
            <AdminEmptyState
              icon={<FiActivity className="w-5 h-5" />}
              title="Sin actividad registrada"
              description="Cuando los integrantes de Periodismo o Información publiquen noticias, actualicen la galería o gestionen el boletín, los eventos aparecerán aquí."
            />
          ) : (
            <div className="bg-[#0d162a] border border-white/10 divide-y divide-white/10">
              {logs.map((log) => {
                const dept = getDepartmentMeta(log.department);
                const act = getAuditActionMeta(log.action);
                return (
                  <div
                    key={log.id}
                    className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 hover:bg-white/[0.02] transition-colors"
                  >
                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <AdminBadge variant={act.badge}>{act.label}</AdminBadge>
                        <AdminBadge variant="neutral">
                          {getAuditSectionLabel(log.section)}
                        </AdminBadge>
                        {log.department && (
                          <AdminBadge variant={dept.badge}>
                            {dept.label}
                          </AdminBadge>
                        )}
                      </div>
                      <p className="text-xs sm:text-sm text-white font-medium leading-snug">
                        {log.summary}
                      </p>
                      <p className="text-[11px] text-slate-400">
                        {log.userName} · {log.userEmail}
                      </p>
                    </div>
                    <time className="text-[11px] text-slate-400 admin-tabular flex-shrink-0">
                      {formatAdminDateTime(log.createdAt)}
                    </time>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Section Shortcuts (1/3 on desktop) */}
        <aside className="space-y-4">
          <h2 className="text-base font-bold text-white font-[var(--font-montserrat)]">
            Secciones de auditoría
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-3">
            <Link
              href="/admin/newsletter"
              className="bg-[#0d162a] hover:bg-[#121e38] border border-white/10 hover:border-[#d83933]/60 p-4 transition-colors group block"
            >
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <span className="text-sm font-bold text-white group-hover:text-[#ff8580] transition-colors flex items-center gap-2">
                  <FiMail className="w-4 h-4 text-[#d83933]" />
                  Auditoría de Boletín
                </span>
                <FiArrowRight className="w-4 h-4 text-slate-500 group-hover:text-white transition-transform group-hover:translate-x-0.5" />
              </div>
              <p className="text-xs text-slate-400 leading-relaxed">
                Revisa los correos suscriptos desde el pop-up, cambia su estado
                y exporta listados CSV.
              </p>
            </Link>

            {isSuperAdmin && (
              <Link
                href="/admin/usuarios"
                className="bg-[#0d162a] hover:bg-[#121e38] border border-white/10 hover:border-[#d83933]/60 p-4 transition-colors group block"
              >
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <span className="text-sm font-bold text-white group-hover:text-[#ff8580] transition-colors flex items-center gap-2">
                    <FiUsers className="w-4 h-4 text-[#d83933]" />
                    Usuarios y Departamentos
                  </span>
                  <FiArrowRight className="w-4 h-4 text-slate-500 group-hover:text-white transition-transform group-hover:translate-x-0.5" />
                </div>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Crea, edita o elimina integrantes de Periodismo e Información
                  y monitorea sus acciones.
                </p>
              </Link>
            )}

            <Link
              href="/admin/noticias"
              className="bg-[#0d162a] hover:bg-[#121e38] border border-white/10 hover:border-[#d83933]/60 p-4 transition-colors group block"
            >
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <span className="text-sm font-bold text-white group-hover:text-[#ff8580] transition-colors flex items-center gap-2">
                  <FiFileText className="w-4 h-4 text-[#d83933]" />
                  Noticias (Periodismo)
                </span>
                <FiArrowRight className="w-4 h-4 text-slate-500 group-hover:text-white transition-transform group-hover:translate-x-0.5" />
              </div>
              <p className="text-xs text-slate-400 leading-relaxed">
                Audita artículos publicados, borradores, categorías y
                referencias bibliográficas.
              </p>
            </Link>

            <Link
              href="/admin/galeria"
              className="bg-[#0d162a] hover:bg-[#121e38] border border-white/10 hover:border-[#d83933]/60 p-4 transition-colors group block"
            >
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <span className="text-sm font-bold text-white group-hover:text-[#ff8580] transition-colors flex items-center gap-2">
                  <FiImage className="w-4 h-4 text-[#d83933]" />
                  Galería (Información)
                </span>
                <FiArrowRight className="w-4 h-4 text-slate-500 group-hover:text-white transition-transform group-hover:translate-x-0.5" />
              </div>
              <p className="text-xs text-slate-400 leading-relaxed">
                Supervisa colecciones fotográficas, imágenes pendientes y
                metadatos astronómicos.
              </p>
            </Link>
          </div>
        </aside>
      </div>
    </div>
  );
}
