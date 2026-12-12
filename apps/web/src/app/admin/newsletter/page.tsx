"use client";

import React, { useState, useEffect, useMemo, useCallback } from "react";
import { useAdminAuth } from "@/context/AdminAuthContext";
import {
  adminGetSubscribers,
  adminUpdateSubscriberStatus,
  adminDeleteSubscriber,
  adminSendNewsletterBroadcast,
  adminGetAuditLogs,
} from "@/lib/api";
import type { NewsletterSubscriberItem, AuditLogItem } from "@jeo/shared";
import {
  AdminPageHeader,
  AdminStatCard,
  AdminBadge,
  AdminButton,
  AdminSearchInput,
  AdminFilterPills,
  AdminSkeletonRows,
  AdminEmptyState,
  getAuditActionMeta,
  getDepartmentMeta,
  formatAdminDate,
  formatAdminDateTime,
} from "@/components/admin/ui";
import {
  FiMail,
  FiSend,
  FiTrash2,
  FiDownload,
  FiCheckCircle,
  FiAlertCircle,
  FiUsers,
  FiUserCheck,
  FiUserX,
  FiClock,
  FiRefreshCw,
  FiActivity,
  FiToggleLeft,
  FiToggleRight,
} from "react-icons/fi";

type NewsletterTab = "subscribers" | "audit" | "broadcast";
type StatusFilter = "ALL" | "ACTIVE" | "INACTIVE";
type SortOrder = "newest" | "oldest" | "email";

export default function AdminNewsletterPage() {
  const { token } = useAdminAuth();
  const [activeTab, setActiveTab] = useState<NewsletterTab>("subscribers");

  // Subscribers State
  const [subscribers, setSubscribers] = useState<NewsletterSubscriberItem[]>(
    [],
  );
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("ALL");
  const [sortOrder, setSortOrder] = useState<SortOrder>("newest");
  const [nowMs, setNowMs] = useState<number>(() => Date.now());
  const [isLoading, setIsLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  // Audit logs for newsletter section
  const [auditLogs, setAuditLogs] = useState<AuditLogItem[]>([]);
  const [isLoadingAudit, setIsLoadingAudit] = useState(false);

  // Broadcast Form State
  const [subject, setSubject] = useState("");
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [sending, setSending] = useState(false);
  const [broadcastResult, setBroadcastResult] = useState<{
    success: boolean;
    msg: string;
  } | null>(null);

  const loadSubscribers = useCallback(async () => {
    if (!token) return;
    setIsLoading(true);
    try {
      const data = await adminGetSubscribers(token);
      setSubscribers(data);
      setNowMs(Date.now());
    } catch (err) {
      console.error("Error loading subscribers:", err);
      setFeedback({
        type: "error",
        text: "No se pudieron cargar los suscriptores del boletín.",
      });
    } finally {
      setIsLoading(false);
    }
  }, [token]);

  const loadNewsletterAudit = useCallback(async () => {
    if (!token) return;
    setIsLoadingAudit(true);
    try {
      const res = await adminGetAuditLogs(token, {
        section: "NEWSLETTER",
        limit: 30,
        page: 1,
      });
      setAuditLogs(res.data);
    } catch (err) {
      console.error("Error loading newsletter audit logs:", err);
    } finally {
      setIsLoadingAudit(false);
    }
  }, [token]);

  useEffect(() => {
    loadSubscribers();
  }, [loadSubscribers]);

  useEffect(() => {
    if (activeTab === "audit") {
      loadNewsletterAudit();
    }
  }, [activeTab, loadNewsletterAudit]);

  const metrics = useMemo(() => {
    const total = subscribers.length;
    const active = subscribers.filter((s) => s.active).length;
    const inactive = total - active;
    const sevenDaysAgo = nowMs - 7 * 24 * 60 * 60 * 1000;
    const recent7d = subscribers.filter(
      (s) => new Date(s.createdAt).getTime() >= sevenDaysAgo,
    ).length;
    const activeRate = total > 0 ? Math.round((active / total) * 100) : 0;
    return { total, active, inactive, recent7d, activeRate };
  }, [subscribers, nowMs]);

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    const list = subscribers.filter((s) => {
      if (statusFilter === "ACTIVE" && !s.active) return false;
      if (statusFilter === "INACTIVE" && s.active) return false;
      if (term && !s.email.toLowerCase().includes(term)) return false;
      return true;
    });

    return [...list].sort((a, b) => {
      if (sortOrder === "email") return a.email.localeCompare(b.email);
      const timeA = new Date(a.createdAt).getTime();
      const timeB = new Date(b.createdAt).getTime();
      return sortOrder === "newest" ? timeB - timeA : timeA - timeB;
    });
  }, [subscribers, search, statusFilter, sortOrder]);

  const handleToggleStatus = async (sub: NewsletterSubscriberItem) => {
    if (!token) return;
    setBusyId(sub.id);
    setFeedback(null);
    try {
      const updated = await adminUpdateSubscriberStatus(
        sub.id,
        !sub.active,
        token,
      );
      setSubscribers((prev) =>
        prev.map((item) => (item.id === sub.id ? updated : item)),
      );
      setFeedback({
        type: "success",
        text: `${sub.email} fue marcado como ${updated.active ? "activo" : "inactivo"}.`,
      });
    } catch (err: any) {
      setFeedback({
        type: "error",
        text: err.message || "Error al actualizar el estado del suscriptor.",
      });
    } finally {
      setBusyId(null);
    }
  };

  const handleDeleteSubscriber = async (id: string, email: string) => {
    if (!token) return;
    if (
      !confirm(
        `¿Eliminar definitivamente al suscriptor ${email}? Esta acción quedará registrada en auditoría.`,
      )
    ) {
      return;
    }

    setBusyId(id);
    setFeedback(null);
    try {
      await adminDeleteSubscriber(id, token);
      setSubscribers((prev) => prev.filter((item) => item.id !== id));
      setFeedback({
        type: "success",
        text: `Suscriptor ${email} eliminado correctamente.`,
      });
    } catch (err: any) {
      setFeedback({
        type: "error",
        text: err.message || "Error al eliminar el suscriptor.",
      });
    } finally {
      setBusyId(null);
    }
  };

  const handleExportCSV = () => {
    if (filtered.length === 0) return;
    const header = "ID,Email,Estado,Fecha_Suscripcion\n";
    const rows = filtered
      .map(
        (s) =>
          `"${s.id}","${s.email}","${s.active ? "Activo" : "Inactivo"}","${s.createdAt}"`,
      )
      .join("\n");
    const blob = new Blob([header + rows], {
      type: "text/csv;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `jeo_suscriptores_boletin_${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleSendBroadcast = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;
    if (!subject.trim() || !title.trim() || !content.trim()) {
      setBroadcastResult({
        success: false,
        msg: "Completa el asunto, título y cuerpo del boletín.",
      });
      return;
    }

    if (
      !confirm(
        `¿Enviar esta campaña a los ${metrics.active} suscriptores activos?`,
      )
    ) {
      return;
    }

    setSending(true);
    setBroadcastResult(null);

    try {
      const res = await adminSendNewsletterBroadcast(
        { subject, title, content },
        token,
      );
      setBroadcastResult({
        success: true,
        msg: `Campaña emitida: ${res.sentCount} correos enviados (${res.errors} errores).`,
      });
      setSubject("");
      setTitle("");
      setContent("");
    } catch (err: any) {
      setBroadcastResult({
        success: false,
        msg: err.message || "Error al emitir la campaña.",
      });
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Auditoría del Boletín Informativo"
        description="Supervisa los correos registrados desde el pop-up de suscripción, controla su estado de envío y audita las operaciones realizadas."
        actions={
          <>
            <AdminButton
              variant="secondary"
              size="sm"
              onClick={() => {
                loadSubscribers();
                if (activeTab === "audit") loadNewsletterAudit();
              }}
            >
              <FiRefreshCw className="w-3.5 h-3.5" />
              <span>Actualizar</span>
            </AdminButton>
            <AdminButton
              variant="primary"
              size="sm"
              disabled={filtered.length === 0}
              onClick={handleExportCSV}
            >
              <FiDownload className="w-3.5 h-3.5" />
              <span>Exportar CSV</span>
            </AdminButton>
          </>
        }
      />

      {/* KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <AdminStatCard
          label="Total suscriptores"
          value={metrics.total}
          hint="Base completa pop-up"
          icon={<FiUsers className="w-4 h-4" />}
          tone="info"
        />
        <AdminStatCard
          label="Activos"
          value={metrics.active}
          hint={`${metrics.activeRate}% de retención`}
          icon={<FiUserCheck className="w-4 h-4" />}
          tone="success"
        />
        <AdminStatCard
          label="Inactivos / Baja"
          value={metrics.inactive}
          hint="Excluidos de envíos"
          icon={<FiUserX className="w-4 h-4" />}
          tone="brand"
        />
        <AdminStatCard
          label="Nuevos (7 días)"
          value={metrics.recent7d}
          hint="Altas recientes"
          icon={<FiClock className="w-4 h-4" />}
          tone="warning"
        />
      </div>

      {/* Navigation Tabs */}
      <AdminFilterPills<NewsletterTab>
        value={activeTab}
        onChange={setActiveTab}
        options={[
          {
            value: "subscribers",
            label: "Suscriptores",
            count: metrics.total,
          },
          { value: "audit", label: "Historial de auditoría" },
          { value: "broadcast", label: "Emitir campaña" },
        ]}
      />

      {feedback && (
        <div
          className={`p-3.5 border text-xs flex items-center gap-2.5 ${
            feedback.type === "success"
              ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-200"
              : "bg-red-500/10 border-red-500/30 text-red-200"
          }`}
        >
          {feedback.type === "success" ? (
            <FiCheckCircle className="w-4 h-4 flex-shrink-0 text-emerald-400" />
          ) : (
            <FiAlertCircle className="w-4 h-4 flex-shrink-0 text-red-400" />
          )}
          <span>{feedback.text}</span>
        </div>
      )}

      {/* TAB 1: Subscribers Audit */}
      {activeTab === "subscribers" && (
        <div className="space-y-4">
          {/* Mobile-first Filter Toolbar */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
            <AdminSearchInput
              value={search}
              onChange={setSearch}
              placeholder="Buscar por correo electrónico..."
              className="w-full md:w-80"
            />

            <div className="flex flex-wrap items-center gap-2">
              <AdminFilterPills<StatusFilter>
                value={statusFilter}
                onChange={setStatusFilter}
                options={[
                  { value: "ALL", label: "Todos", count: metrics.total },
                  { value: "ACTIVE", label: "Activos", count: metrics.active },
                  {
                    value: "INACTIVE",
                    label: "Inactivos",
                    count: metrics.inactive,
                  },
                ]}
              />

              <select
                aria-label="Ordenar suscriptores"
                value={sortOrder}
                onChange={(e) => setSortOrder(e.target.value as SortOrder)}
                className="min-h-[36px] bg-[#0d162a] border border-white/15 px-3 py-1.5 text-xs text-slate-200 outline-none focus:border-[#d83933]"
              >
                <option value="newest">Más recientes</option>
                <option value="oldest">Más antiguos</option>
                <option value="email">Correo A–Z</option>
              </select>
            </div>
          </div>

          {isLoading ? (
            <AdminSkeletonRows rows={6} />
          ) : filtered.length === 0 ? (
            <AdminEmptyState
              icon={<FiMail className="w-5 h-5" />}
              title="No se encontraron suscriptores"
              description={
                search || statusFilter !== "ALL"
                  ? "Prueba ajustando el texto de búsqueda o el filtro de estado."
                  : "Aún no hay correos registrados desde el pop-up del boletín informativo."
              }
            />
          ) : (
            <>
              {/* Mobile Cards (<md) */}
              <div className="md:hidden space-y-2.5">
                {filtered.map((sub) => (
                  <div
                    key={sub.id}
                    className="bg-[#0d162a] border border-white/10 p-4 space-y-3"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-white break-all">
                          {sub.email}
                        </p>
                        <p className="text-[11px] text-slate-400 admin-tabular mt-1">
                          Alta: {formatAdminDate(sub.createdAt)}
                        </p>
                      </div>
                      <AdminBadge variant={sub.active ? "success" : "danger"}>
                        {sub.active ? "Activo" : "Inactivo"}
                      </AdminBadge>
                    </div>

                    <div className="flex items-center gap-2 pt-2 border-t border-white/10">
                      <AdminButton
                        size="sm"
                        variant="secondary"
                        disabled={busyId === sub.id}
                        onClick={() => handleToggleStatus(sub)}
                        className="flex-1"
                      >
                        {sub.active ? (
                          <>
                            <FiToggleLeft className="w-3.5 h-3.5" />
                            <span>Desactivar</span>
                          </>
                        ) : (
                          <>
                            <FiToggleRight className="w-3.5 h-3.5 text-emerald-400" />
                            <span>Reactivar</span>
                          </>
                        )}
                      </AdminButton>
                      <AdminButton
                        size="icon"
                        variant="danger"
                        disabled={busyId === sub.id}
                        onClick={() =>
                          handleDeleteSubscriber(sub.id, sub.email)
                        }
                        title="Eliminar suscriptor"
                        aria-label={`Eliminar ${sub.email}`}
                      >
                        <FiTrash2 className="w-3.5 h-3.5" />
                      </AdminButton>
                    </div>
                  </div>
                ))}
              </div>

              {/* Tablet & Desktop Table (md+) */}
              <div className="hidden md:block bg-[#0d162a] border border-white/10 overflow-hidden">
                <div className="overflow-x-auto admin-scroll">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-white/[0.03] border-b border-white/10 text-slate-400 uppercase tracking-wider text-[11px] font-semibold">
                      <tr>
                        <th className="px-4 py-3">Correo electrónico</th>
                        <th className="px-4 py-3">Estado</th>
                        <th className="px-4 py-3">Fecha de suscripción</th>
                        <th className="px-4 py-3 text-right">Acciones</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/10">
                      {filtered.map((sub) => (
                        <tr
                          key={sub.id}
                          className="hover:bg-white/[0.02] transition-colors"
                        >
                          <td className="px-4 py-3.5 font-semibold text-white">
                            <span className="inline-flex items-center gap-2">
                              <FiMail className="w-3.5 h-3.5 text-slate-500 flex-shrink-0" />
                              <span>{sub.email}</span>
                            </span>
                          </td>
                          <td className="px-4 py-3.5">
                            <AdminBadge
                              variant={sub.active ? "success" : "danger"}
                            >
                              {sub.active ? "Activo" : "Inactivo"}
                            </AdminBadge>
                          </td>
                          <td className="px-4 py-3.5 text-slate-300 admin-tabular">
                            {formatAdminDateTime(sub.createdAt)}
                          </td>
                          <td className="px-4 py-3.5 text-right">
                            <div className="inline-flex items-center gap-2">
                              <AdminButton
                                size="sm"
                                variant="secondary"
                                disabled={busyId === sub.id}
                                onClick={() => handleToggleStatus(sub)}
                              >
                                {sub.active ? "Desactivar" : "Reactivar"}
                              </AdminButton>
                              <AdminButton
                                size="icon"
                                variant="danger"
                                disabled={busyId === sub.id}
                                onClick={() =>
                                  handleDeleteSubscriber(sub.id, sub.email)
                                }
                                title="Eliminar suscriptor"
                                aria-label={`Eliminar ${sub.email}`}
                              >
                                <FiTrash2 className="w-3.5 h-3.5" />
                              </AdminButton>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          )}
        </div>
      )}

      {/* TAB 2: Newsletter Audit Log */}
      {activeTab === "audit" && (
        <div className="space-y-4">
          {isLoadingAudit ? (
            <AdminSkeletonRows rows={5} />
          ) : auditLogs.length === 0 ? (
            <AdminEmptyState
              icon={<FiActivity className="w-5 h-5" />}
              title="Sin movimientos auditados en Boletín"
              description="Los cambios de estado, bajas de suscriptores y campañas emitidas quedarán registrados aquí con fecha y responsable."
            />
          ) : (
            <div className="bg-[#0d162a] border border-white/10 divide-y divide-white/10">
              {auditLogs.map((log) => {
                const act = getAuditActionMeta(log.action);
                const dept = getDepartmentMeta(log.department);
                return (
                  <div
                    key={log.id}
                    className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                  >
                    <div className="space-y-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <AdminBadge variant={act.badge}>{act.label}</AdminBadge>
                        {log.department && (
                          <AdminBadge variant={dept.badge}>
                            {dept.label}
                          </AdminBadge>
                        )}
                      </div>
                      <p className="text-xs sm:text-sm text-white font-medium">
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
        </div>
      )}

      {/* TAB 3: Broadcast Composer */}
      {activeTab === "broadcast" && (
        <div className="bg-[#0d162a] border border-white/10 p-5 sm:p-6 lg:p-8 max-w-3xl">
          <div className="mb-6">
            <h2 className="text-base sm:text-lg font-bold text-white font-[var(--font-montserrat)]">
              Emisión de Boletín Masivo
            </h2>
            <p className="text-xs text-slate-400 mt-1">
              El correo se enviará únicamente a los{" "}
              <strong className="text-white admin-tabular">
                {metrics.active}
              </strong>{" "}
              suscriptores activos mediante Resend.
            </p>
          </div>

          {broadcastResult && (
            <div
              className={`mb-5 p-3.5 border flex items-center gap-2.5 text-xs ${
                broadcastResult.success
                  ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-200"
                  : "bg-red-500/10 border-red-500/30 text-red-200"
              }`}
            >
              {broadcastResult.success ? (
                <FiCheckCircle className="w-4 h-4 flex-shrink-0 text-emerald-400" />
              ) : (
                <FiAlertCircle className="w-4 h-4 flex-shrink-0 text-red-400" />
              )}
              <span>{broadcastResult.msg}</span>
            </div>
          )}

          <form onSubmit={handleSendBroadcast} className="space-y-4 text-xs">
            <div>
              <label className="block text-slate-300 font-semibold mb-1.5">
                Asunto del correo *
              </label>
              <input
                type="text"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="Ej. Órbita Semanal #42: Nuevos hallazgos lunares"
                disabled={sending}
                className="w-full min-h-[40px] bg-[#060a17] border border-white/15 px-3.5 py-2 text-white outline-none focus:border-[#d83933] transition-colors"
                required
              />
            </div>

            <div>
              <label className="block text-slate-300 font-semibold mb-1.5">
                Título del boletín *
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Ej. Novedades del cosmos y avances espaciales"
                disabled={sending}
                className="w-full min-h-[40px] bg-[#060a17] border border-white/15 px-3.5 py-2 text-white outline-none focus:border-[#d83933] transition-colors"
                required
              />
            </div>

            <div>
              <label className="block text-slate-300 font-semibold mb-1.5">
                Cuerpo del mensaje *
              </label>
              <textarea
                rows={7}
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="Escribe el contenido principal del boletín..."
                disabled={sending}
                className="w-full bg-[#060a17] border border-white/15 p-3.5 text-white outline-none focus:border-[#d83933] transition-colors"
                required
              />
            </div>

            <div className="pt-4 border-t border-white/10 flex justify-end">
              <AdminButton
                type="submit"
                variant="primary"
                loading={sending}
                disabled={metrics.active === 0}
              >
                <FiSend className="w-3.5 h-3.5" />
                <span>
                  {sending
                    ? "Enviando campaña..."
                    : `Emitir a ${metrics.active} suscriptores`}
                </span>
              </AdminButton>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
