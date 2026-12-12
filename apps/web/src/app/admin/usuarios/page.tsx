"use client";

import React, {
  useState,
  useEffect,
  useMemo,
  useCallback,
  Suspense,
} from "react";
import { useSearchParams } from "next/navigation";
import { useAdminAuth } from "@/context/AdminAuthContext";
import {
  adminGetUsers,
  adminCreateUser,
  adminUpdateUser,
  adminDeleteUser,
  adminGetAuditLogs,
} from "@/lib/api";
import type {
  AdminUserWithStats,
  AuditLogItem,
  Department,
  UserRole,
} from "@jeo/shared";
import {
  AdminPageHeader,
  AdminStatCard,
  AdminBadge,
  AdminButton,
  AdminSearchInput,
  AdminFilterPills,
  AdminSkeletonRows,
  AdminEmptyState,
  AdminDrawer,
  AdminPagination,
  DEPARTMENT_OPTIONS,
  getDepartmentMeta,
  getRoleLabel,
  getAuditActionMeta,
  getAuditSectionLabel,
  formatAdminDateTime,
} from "@/components/admin/ui";
import {
  FiUsers,
  FiUserPlus,
  FiEdit2,
  FiTrash2,
  FiActivity,
  FiCheckCircle,
  FiAlertCircle,
  FiLock,
  FiRefreshCw,
  FiFileText,
  FiDatabase,
} from "react-icons/fi";

type MainTab = "users" | "activity";

interface UserFormState {
  name: string;
  email: string;
  password: string;
  department: Department;
  role: UserRole;
  active: boolean;
}

const INITIAL_FORM: UserFormState = {
  name: "",
  email: "",
  password: "",
  department: "PERIODISMO",
  role: "EDITOR",
  active: true,
};

function AdminUsersContent() {
  const { token, user: currentUser } = useAdminAuth();
  const searchParams = useSearchParams();
  const initialTab: MainTab =
    searchParams.get("tab") === "actividad" ? "activity" : "users";

  const [activeTab, setActiveTab] = useState<MainTab>(initialTab);

  // Users state
  const [users, setUsers] = useState<AdminUserWithStats[]>([]);
  const [isLoadingUsers, setIsLoadingUsers] = useState(true);
  const [departmentFilter, setDepartmentFilter] = useState<string>("ALL");
  const [userSearch, setUserSearch] = useState("");
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  // Create / Edit Drawer state
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<AdminUserWithStats | null>(
    null,
  );
  const [form, setForm] = useState<UserFormState>(INITIAL_FORM);
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  // Per-user Activity Drawer state
  const [inspectUser, setInspectUser] = useState<AdminUserWithStats | null>(
    null,
  );
  const [userActivityLogs, setUserActivityLogs] = useState<AuditLogItem[]>([]);
  const [loadingUserActivity, setLoadingUserActivity] = useState(false);

  // Global Activity Monitor state
  const [logs, setLogs] = useState<AuditLogItem[]>([]);
  const [logsTotal, setLogsTotal] = useState(0);
  const [logsPage, setLogsPage] = useState(1);
  const [logsTotalPages, setLogsTotalPages] = useState(1);
  const [logsDept, setLogsDept] = useState("ALL");
  const [logsSection, setLogsSection] = useState("ALL");
  const [logsSearch, setLogsSearch] = useState("");
  const [isLoadingLogs, setIsLoadingLogs] = useState(false);

  const isSuperAdmin = currentUser?.role === "SUPERADMIN";

  const loadUsers = useCallback(async () => {
    if (!token || !isSuperAdmin) return;
    setIsLoadingUsers(true);
    try {
      const data = await adminGetUsers(token);
      setUsers(data);
    } catch (err: any) {
      console.error("Error loading users:", err);
      setFeedback({
        type: "error",
        text: err.message || "No se pudo cargar el listado de usuarios.",
      });
    } finally {
      setIsLoadingUsers(false);
    }
  }, [token, isSuperAdmin]);

  const loadGlobalLogs = useCallback(async () => {
    if (!token || !isSuperAdmin) return;
    setIsLoadingLogs(true);
    try {
      const res = await adminGetAuditLogs(token, {
        department: logsDept,
        section: logsSection,
        search: logsSearch,
        page: logsPage,
        limit: 20,
      });
      setLogs(res.data);
      setLogsTotal(res.total);
      setLogsTotalPages(res.totalPages);
    } catch (err) {
      console.error("Error loading audit logs:", err);
    } finally {
      setIsLoadingLogs(false);
    }
  }, [token, isSuperAdmin, logsDept, logsSection, logsSearch, logsPage]);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  useEffect(() => {
    if (activeTab === "activity") {
      loadGlobalLogs();
    }
  }, [activeTab, loadGlobalLogs]);

  // Reset pagination when filters change
  useEffect(() => {
    setLogsPage(1);
  }, [logsDept, logsSection, logsSearch]);

  const stats = useMemo(() => {
    const total = users.length;
    const periodismo = users.filter(
      (u) => u.department === "PERIODISMO",
    ).length;
    const informacion = users.filter(
      (u) => u.department === "INFORMACION",
    ).length;
    const totalActivities = users.reduce(
      (sum, u) => sum + (u.activityCount || 0),
      0,
    );
    return { total, periodismo, informacion, totalActivities };
  }, [users]);

  const filteredUsers = useMemo(() => {
    const term = userSearch.trim().toLowerCase();
    return users.filter((u) => {
      if (departmentFilter !== "ALL" && u.department !== departmentFilter) {
        return false;
      }
      if (
        term &&
        !u.name.toLowerCase().includes(term) &&
        !u.email.toLowerCase().includes(term)
      ) {
        return false;
      }
      return true;
    });
  }, [users, departmentFilter, userSearch]);

  const openCreateDrawer = () => {
    setEditingUser(null);
    setForm(INITIAL_FORM);
    setFormError(null);
    setDrawerOpen(true);
  };

  const openEditDrawer = (u: AdminUserWithStats) => {
    setEditingUser(u);
    setForm({
      name: u.name,
      email: u.email,
      password: "",
      department: (u.department as Department) || "PERIODISMO",
      role: (u.role as UserRole) || "EDITOR",
      active: u.active !== false,
    });
    setFormError(null);
    setDrawerOpen(true);
  };

  const openUserActivity = async (u: AdminUserWithStats) => {
    if (!token) return;
    setInspectUser(u);
    setLoadingUserActivity(true);
    try {
      const res = await adminGetAuditLogs(token, {
        userId: u.id,
        limit: 30,
        page: 1,
      });
      setUserActivityLogs(res.data);
    } catch (err) {
      console.error("Error loading user activity:", err);
      setUserActivityLogs([]);
    } finally {
      setLoadingUserActivity(false);
    }
  };

  const handleSaveUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;
    setFormError(null);

    if (!form.name.trim() || !form.email.trim()) {
      setFormError("Nombre y correo electrónico son obligatorios.");
      return;
    }
    if (!editingUser && form.password.trim().length < 6) {
      setFormError("La contraseña inicial debe tener al menos 6 caracteres.");
      return;
    }
    if (
      editingUser &&
      form.password.trim().length > 0 &&
      form.password.trim().length < 6
    ) {
      setFormError("La nueva contraseña debe tener al menos 6 caracteres.");
      return;
    }

    setSaving(true);
    try {
      if (editingUser) {
        await adminUpdateUser(
          editingUser.id,
          {
            name: form.name.trim(),
            email: form.email.trim(),
            department: form.department,
            role: form.role,
            active: form.active,
            ...(form.password.trim() ? { password: form.password.trim() } : {}),
          },
          token,
        );
        setFeedback({
          type: "success",
          text: `Usuario ${form.name.trim()} actualizado correctamente.`,
        });
      } else {
        await adminCreateUser(
          {
            name: form.name.trim(),
            email: form.email.trim(),
            password: form.password.trim(),
            department: form.department,
            role: form.role,
            active: form.active,
          },
          token,
        );
        setFeedback({
          type: "success",
          text: `Integrante ${form.name.trim()} creado en ${getDepartmentMeta(form.department).label}.`,
        });
      }

      setDrawerOpen(false);
      await loadUsers();
      if (activeTab === "activity") {
        await loadGlobalLogs();
      }
    } catch (err: any) {
      setFormError(err.message || "Error al guardar el usuario.");
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteUser = async (u: AdminUserWithStats) => {
    if (!token) return;
    if (
      !confirm(
        `¿Eliminar definitivamente a ${u.name} (${u.email})? Su historial de auditoría se conservará.`,
      )
    ) {
      return;
    }

    setFeedback(null);
    try {
      await adminDeleteUser(u.id, token);
      setUsers((prev) => prev.filter((item) => item.id !== u.id));
      setFeedback({
        type: "success",
        text: `Usuario ${u.name} eliminado correctamente.`,
      });
    } catch (err: any) {
      setFeedback({
        type: "error",
        text: err.message || "Error al eliminar el usuario.",
      });
    }
  };

  if (!isSuperAdmin) {
    return (
      <div className="max-w-xl mx-auto py-12">
        <AdminEmptyState
          icon={<FiLock className="w-5 h-5" />}
          title="Sección reservada para Dirección JEO"
          description="Solo el usuario Director JEO (SUPERADMIN) puede crear, modificar o eliminar integrantes de departamentos y auditar la bitácora completa."
        />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Usuarios por Departamento y Auditoría"
        description="Administra los integrantes de Periodismo e Información y monitorea las acciones que realiza cada usuario en la intranet."
        actions={
          <>
            <AdminButton
              variant="secondary"
              size="sm"
              onClick={() => {
                loadUsers();
                if (activeTab === "activity") loadGlobalLogs();
              }}
            >
              <FiRefreshCw className="w-3.5 h-3.5" />
              <span>Actualizar</span>
            </AdminButton>
            <AdminButton variant="primary" size="sm" onClick={openCreateDrawer}>
              <FiUserPlus className="w-3.5 h-3.5" />
              <span>Nuevo integrante</span>
            </AdminButton>
          </>
        }
      />

      {/* KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <AdminStatCard
          label="Total integrantes"
          value={stats.total}
          hint="Cuentas registradas"
          icon={<FiUsers className="w-4 h-4" />}
          tone="brand"
        />
        <AdminStatCard
          label="Periodismo"
          value={stats.periodismo}
          hint="Noticias y redacción"
          icon={<FiFileText className="w-4 h-4" />}
          tone="warning"
        />
        <AdminStatCard
          label="Información"
          value={stats.informacion}
          hint="Datos y galería"
          icon={<FiDatabase className="w-4 h-4" />}
          tone="info"
        />
        <AdminStatCard
          label="Acciones auditadas"
          value={stats.totalActivities}
          hint="Eventos registrados"
          icon={<FiActivity className="w-4 h-4" />}
          tone="success"
        />
      </div>

      {/* Main Tabs */}
      <AdminFilterPills<MainTab>
        value={activeTab}
        onChange={setActiveTab}
        options={[
          { value: "users", label: "Integrantes", count: stats.total },
          { value: "activity", label: "Monitor de actividad" },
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

      {/* TAB 1: Department Users */}
      {activeTab === "users" && (
        <div className="space-y-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
            <AdminSearchInput
              value={userSearch}
              onChange={setUserSearch}
              placeholder="Buscar por nombre o correo..."
              className="w-full md:w-80"
            />

            <AdminFilterPills
              value={departmentFilter}
              onChange={setDepartmentFilter}
              options={[
                { value: "ALL", label: "Todos", count: stats.total },
                {
                  value: "PERIODISMO",
                  label: "Periodismo",
                  count: stats.periodismo,
                },
                {
                  value: "INFORMACION",
                  label: "Información",
                  count: stats.informacion,
                },
                {
                  value: "DIRECCION",
                  label: "Dirección",
                  count: users.filter((u) => u.department === "DIRECCION")
                    .length,
                },
              ]}
            />
          </div>

          {isLoadingUsers ? (
            <AdminSkeletonRows rows={5} />
          ) : filteredUsers.length === 0 ? (
            <AdminEmptyState
              icon={<FiUsers className="w-5 h-5" />}
              title="No hay usuarios en esta vista"
              description="Crea cuentas individuales para cada integrante de Periodismo o Información para comenzar a auditar su actividad."
              action={
                <AdminButton
                  variant="primary"
                  size="sm"
                  onClick={openCreateDrawer}
                >
                  <FiUserPlus className="w-3.5 h-3.5" />
                  <span>Crear primer integrante</span>
                </AdminButton>
              }
            />
          ) : (
            <>
              {/* Mobile Cards (<md) */}
              <div className="md:hidden space-y-2.5">
                {filteredUsers.map((u) => {
                  const dept = getDepartmentMeta(u.department);
                  const isSelf = u.id === currentUser?.id;
                  return (
                    <div
                      key={u.id}
                      className="bg-[#0d162a] border border-white/10 p-4 space-y-3"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="text-sm font-bold text-white truncate">
                            {u.name}
                          </p>
                          <p className="text-xs text-slate-400 break-all">
                            {u.email}
                          </p>
                        </div>
                        <AdminBadge
                          variant={u.active !== false ? "success" : "danger"}
                        >
                          {u.active !== false ? "Activo" : "Inactivo"}
                        </AdminBadge>
                      </div>

                      <div className="flex flex-wrap items-center gap-1.5">
                        <AdminBadge variant={dept.badge}>
                          {dept.label}
                        </AdminBadge>
                        <AdminBadge variant="neutral">
                          {getRoleLabel(u.role)}
                        </AdminBadge>
                      </div>

                      <div className="flex items-center justify-between text-[11px] text-slate-400 admin-tabular">
                        <span>
                          Último acceso: {formatAdminDateTime(u.lastLoginAt)}
                        </span>
                        <span>{u.activityCount} eventos</span>
                      </div>

                      <div className="flex items-center gap-2 pt-2 border-t border-white/10">
                        <AdminButton
                          size="sm"
                          variant="secondary"
                          onClick={() => openUserActivity(u)}
                          className="flex-1"
                        >
                          <FiActivity className="w-3.5 h-3.5" />
                          <span>Actividad</span>
                        </AdminButton>
                        <AdminButton
                          size="icon"
                          variant="secondary"
                          onClick={() => openEditDrawer(u)}
                          title="Editar usuario"
                          aria-label={`Editar ${u.name}`}
                        >
                          <FiEdit2 className="w-3.5 h-3.5" />
                        </AdminButton>
                        <AdminButton
                          size="icon"
                          variant="danger"
                          disabled={isSelf}
                          onClick={() => handleDeleteUser(u)}
                          title={
                            isSelf
                              ? "No puedes eliminar tu propia cuenta"
                              : "Eliminar usuario"
                          }
                          aria-label={`Eliminar ${u.name}`}
                        >
                          <FiTrash2 className="w-3.5 h-3.5" />
                        </AdminButton>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Tablet & Desktop Table (md+) */}
              <div className="hidden md:block bg-[#0d162a] border border-white/10 overflow-hidden">
                <div className="overflow-x-auto admin-scroll">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-white/[0.03] border-b border-white/10 text-slate-400 uppercase tracking-wider text-[11px] font-semibold">
                      <tr>
                        <th className="px-4 py-3">Integrante</th>
                        <th className="px-4 py-3">Departamento</th>
                        <th className="px-4 py-3">Estado</th>
                        <th className="px-4 py-3">Último acceso</th>
                        <th className="px-4 py-3">Actividad</th>
                        <th className="px-4 py-3 text-right">Acciones</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/10">
                      {filteredUsers.map((u) => {
                        const dept = getDepartmentMeta(u.department);
                        const isSelf = u.id === currentUser?.id;
                        return (
                          <tr
                            key={u.id}
                            className="hover:bg-white/[0.02] transition-colors"
                          >
                            <td className="px-4 py-3.5">
                              <p className="font-semibold text-white">
                                {u.name}
                              </p>
                              <p className="text-[11px] text-slate-400">
                                {u.email} · {getRoleLabel(u.role)}
                              </p>
                            </td>
                            <td className="px-4 py-3.5">
                              <AdminBadge variant={dept.badge}>
                                {dept.label}
                              </AdminBadge>
                            </td>
                            <td className="px-4 py-3.5">
                              <AdminBadge
                                variant={
                                  u.active !== false ? "success" : "danger"
                                }
                              >
                                {u.active !== false ? "Activo" : "Inactivo"}
                              </AdminBadge>
                            </td>
                            <td className="px-4 py-3.5 text-slate-300 admin-tabular">
                              {formatAdminDateTime(u.lastLoginAt)}
                            </td>
                            <td className="px-4 py-3.5">
                              <button
                                type="button"
                                onClick={() => openUserActivity(u)}
                                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#ff8580] hover:text-white transition-colors cursor-pointer admin-tabular"
                              >
                                <FiActivity className="w-3.5 h-3.5" />
                                <span>{u.activityCount} eventos</span>
                              </button>
                            </td>
                            <td className="px-4 py-3.5 text-right">
                              <div className="inline-flex items-center gap-2">
                                <AdminButton
                                  size="sm"
                                  variant="secondary"
                                  onClick={() => openEditDrawer(u)}
                                >
                                  <FiEdit2 className="w-3.5 h-3.5" />
                                  <span>Editar</span>
                                </AdminButton>
                                <AdminButton
                                  size="icon"
                                  variant="danger"
                                  disabled={isSelf}
                                  onClick={() => handleDeleteUser(u)}
                                  title={
                                    isSelf
                                      ? "No puedes eliminar tu propia cuenta"
                                      : "Eliminar usuario"
                                  }
                                  aria-label={`Eliminar ${u.name}`}
                                >
                                  <FiTrash2 className="w-3.5 h-3.5" />
                                </AdminButton>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          )}
        </div>
      )}

      {/* TAB 2: Global Activity Monitor */}
      {activeTab === "activity" && (
        <div className="space-y-4">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <AdminSearchInput
              value={logsSearch}
              onChange={setLogsSearch}
              placeholder="Buscar por usuario, correo o acción..."
              className="w-full lg:w-80"
            />

            <div className="flex flex-col sm:flex-row sm:items-center gap-2">
              <AdminFilterPills
                value={logsDept}
                onChange={setLogsDept}
                options={[
                  { value: "ALL", label: "Todos los deptos" },
                  { value: "PERIODISMO", label: "Periodismo" },
                  { value: "INFORMACION", label: "Información" },
                  { value: "DIRECCION", label: "Dirección" },
                ]}
              />

              <select
                aria-label="Filtrar por sección"
                value={logsSection}
                onChange={(e) => setLogsSection(e.target.value)}
                className="min-h-[36px] bg-[#0d162a] border border-white/15 px-3 py-1.5 text-xs text-slate-200 outline-none focus:border-[#d83933]"
              >
                <option value="ALL">Todas las secciones</option>
                <option value="NEWS">Noticias</option>
                <option value="GALLERY">Galería</option>
                <option value="NEWSLETTER">Boletín</option>
                <option value="USERS">Usuarios</option>
                <option value="AUTH">Sesión</option>
              </select>
            </div>
          </div>

          {isLoadingLogs ? (
            <AdminSkeletonRows rows={6} />
          ) : logs.length === 0 ? (
            <AdminEmptyState
              icon={<FiActivity className="w-5 h-5" />}
              title="Sin registros para los filtros seleccionados"
              description="Las actividades de los departamentos aparecerán automáticamente al crear, editar o eliminar contenido."
            />
          ) : (
            <>
              <div className="bg-[#0d162a] border border-white/10 divide-y divide-white/10">
                {logs.map((log) => {
                  const act = getAuditActionMeta(log.action);
                  const dept = getDepartmentMeta(log.department);
                  return (
                    <div
                      key={log.id}
                      className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 hover:bg-white/[0.02] transition-colors"
                    >
                      <div className="min-w-0 space-y-1">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <AdminBadge variant={act.badge}>
                            {act.label}
                          </AdminBadge>
                          <AdminBadge variant="neutral">
                            {getAuditSectionLabel(log.section)}
                          </AdminBadge>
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

              <AdminPagination
                page={logsPage}
                totalPages={logsTotalPages}
                total={logsTotal}
                onPageChange={setLogsPage}
              />
            </>
          )}
        </div>
      )}

      {/* Create / Edit User Drawer */}
      <AdminDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        title={editingUser ? "Editar integrante" : "Nuevo integrante"}
        description={
          editingUser
            ? "Actualiza el departamento, rol, estado o restablece la contraseña del usuario."
            : "Asigna una cuenta individual a un integrante de Periodismo o Información."
        }
        footer={
          <>
            <AdminButton
              variant="secondary"
              onClick={() => setDrawerOpen(false)}
              disabled={saving}
              className="w-full sm:w-auto"
            >
              Cancelar
            </AdminButton>
            <AdminButton
              type="submit"
              form="user-department-form"
              variant="primary"
              loading={saving}
              className="w-full sm:w-auto"
            >
              {saving
                ? "Guardando..."
                : editingUser
                  ? "Guardar cambios"
                  : "Crear usuario"}
            </AdminButton>
          </>
        }
      >
        <form
          id="user-department-form"
          onSubmit={handleSaveUser}
          className="space-y-4 text-xs"
        >
          {formError && (
            <div className="p-3 bg-red-500/10 border border-red-500/30 text-red-200 flex items-center gap-2">
              <FiAlertCircle className="w-4 h-4 flex-shrink-0 text-red-400" />
              <span>{formError}</span>
            </div>
          )}

          <div>
            <label className="block text-slate-300 font-semibold mb-1.5">
              Nombre completo *
            </label>
            <input
              type="text"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="Ej. Lucía Fernández"
              className="w-full min-h-[40px] bg-[#060a17] border border-white/15 px-3.5 py-2 text-white outline-none focus:border-[#d83933]"
              required
            />
          </div>

          <div>
            <label className="block text-slate-300 font-semibold mb-1.5">
              Correo electrónico *
            </label>
            <input
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              placeholder="integrante@jovenesenorbita.com"
              className="w-full min-h-[40px] bg-[#060a17] border border-white/15 px-3.5 py-2 text-white outline-none focus:border-[#d83933]"
              required
            />
          </div>

          <div>
            <label className="block text-slate-300 font-semibold mb-1.5">
              {editingUser
                ? "Nueva contraseña (opcional)"
                : "Contraseña inicial *"}
            </label>
            <input
              type="password"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              placeholder={
                editingUser
                  ? "Dejar vacío para mantener la actual"
                  : "Mínimo 6 caracteres"
              }
              className="w-full min-h-[40px] bg-[#060a17] border border-white/15 px-3.5 py-2 text-white outline-none focus:border-[#d83933]"
              required={!editingUser}
            />
          </div>

          <div>
            <label className="block text-slate-300 font-semibold mb-1.5">
              Departamento *
            </label>
            <select
              value={form.department}
              onChange={(e) =>
                setForm({
                  ...form,
                  department: e.target.value as Department,
                })
              }
              className="w-full min-h-[40px] bg-[#060a17] border border-white/15 px-3.5 py-2 text-white outline-none focus:border-[#d83933]"
            >
              {DEPARTMENT_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
            <p className="text-[11px] text-slate-400 mt-1">
              {
                DEPARTMENT_OPTIONS.find((d) => d.value === form.department)
                  ?.description
              }
            </p>
          </div>

          <div>
            <label className="block text-slate-300 font-semibold mb-1.5">
              Nivel de acceso
            </label>
            <select
              value={form.role}
              onChange={(e) =>
                setForm({ ...form, role: e.target.value as UserRole })
              }
              className="w-full min-h-[40px] bg-[#060a17] border border-white/15 px-3.5 py-2 text-white outline-none focus:border-[#d83933]"
            >
              <option value="EDITOR">
                Integrante (Editor de departamento)
              </option>
              <option value="ADMIN">Coordinador de departamento</option>
              <option value="SUPERADMIN">Director JEO (Auditoría total)</option>
            </select>
          </div>

          <label className="flex items-center justify-between gap-3 p-3.5 bg-[#0d162a] border border-white/10 cursor-pointer">
            <div>
              <span className="block font-semibold text-white">
                Cuenta activa
              </span>
              <span className="block text-[11px] text-slate-400">
                Si se desactiva, el integrante no podrá iniciar sesión.
              </span>
            </div>
            <input
              type="checkbox"
              checked={form.active}
              onChange={(e) => setForm({ ...form, active: e.target.checked })}
              disabled={editingUser?.id === currentUser?.id}
              className="w-4 h-4 accent-[#d83933]"
            />
          </label>
        </form>
      </AdminDrawer>

      {/* Per-User Activity Inspection Drawer */}
      <AdminDrawer
        open={Boolean(inspectUser)}
        onClose={() => setInspectUser(null)}
        title={inspectUser ? `Actividad de ${inspectUser.name}` : "Actividad"}
        description={
          inspectUser
            ? `${inspectUser.email} · ${getDepartmentMeta(inspectUser.department).label}`
            : undefined
        }
        maxWidthClass="max-w-xl"
      >
        {loadingUserActivity ? (
          <AdminSkeletonRows rows={5} />
        ) : userActivityLogs.length === 0 ? (
          <AdminEmptyState
            icon={<FiActivity className="w-5 h-5" />}
            title="Sin actividad registrada"
            description="Este integrante todavía no registró acciones auditadas en la intranet."
          />
        ) : (
          <div className="border border-white/10 divide-y divide-white/10 bg-[#0d162a]">
            {userActivityLogs.map((log) => {
              const act = getAuditActionMeta(log.action);
              return (
                <div key={log.id} className="p-3.5 space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5">
                      <AdminBadge variant={act.badge}>{act.label}</AdminBadge>
                      <AdminBadge variant="neutral">
                        {getAuditSectionLabel(log.section)}
                      </AdminBadge>
                    </div>
                    <time className="text-[11px] text-slate-400 admin-tabular">
                      {formatAdminDateTime(log.createdAt)}
                    </time>
                  </div>
                  <p className="text-xs text-white leading-relaxed">
                    {log.summary}
                  </p>
                </div>
              );
            })}
          </div>
        )}
      </AdminDrawer>
    </div>
  );
}

export default function AdminUsersPage() {
  return (
    <Suspense fallback={<AdminSkeletonRows rows={6} />}>
      <AdminUsersContent />
    </Suspense>
  );
}
