import type { Department } from "@jeo/shared";

export type BadgeVariant =
  "brand" | "success" | "warning" | "danger" | "info" | "neutral";

export const DEPARTMENT_OPTIONS: Array<{
  value: Department;
  label: string;
  description: string;
  badge: BadgeVariant;
}> = [
  {
    value: "PERIODISMO",
    label: "Periodismo",
    description: "Redacción, edición y publicación de noticias y boletines.",
    badge: "warning",
  },
  {
    value: "INFORMACION",
    label: "Información",
    description:
      "Curaduría de datos científicos, galería y secciones educativas.",
    badge: "info",
  },
  {
    value: "DIRECCION",
    label: "Dirección JEO",
    description:
      "Auditoría general, monitoreo de actividad y gestión de usuarios.",
    badge: "brand",
  },
];

export function getDepartmentMeta(department?: string | null): {
  label: string;
  badge: BadgeVariant;
} {
  const key = (department || "").toUpperCase();
  const match = DEPARTMENT_OPTIONS.find((d) => d.value === key);
  if (match) return { label: match.label, badge: match.badge };
  return { label: department || "Sin departamento", badge: "neutral" };
}

export function getRoleLabel(role?: string | null): string {
  switch ((role || "").toUpperCase()) {
    case "SUPERADMIN":
      return "Director JEO";
    case "ADMIN":
      return "Coordinador";
    case "EDITOR":
      return "Integrante";
    default:
      return role || "Usuario";
  }
}

export function getAuditSectionLabel(section?: string | null): string {
  switch ((section || "").toUpperCase()) {
    case "NEWS":
      return "Noticias";
    case "GALLERY":
      return "Galería";
    case "NEWSLETTER":
      return "Boletín";
    case "USERS":
      return "Usuarios";
    case "AUTH":
      return "Sesión";
    default:
      return section || "General";
  }
}

export function getAuditActionMeta(action?: string | null): {
  label: string;
  badge: BadgeVariant;
} {
  switch ((action || "").toUpperCase()) {
    case "CREATE":
      return { label: "Alta", badge: "success" };
    case "UPDATE":
      return { label: "Edición", badge: "info" };
    case "DELETE":
      return { label: "Baja", badge: "danger" };
    case "TOGGLE_STATUS":
      return { label: "Estado", badge: "warning" };
    case "BROADCAST":
      return { label: "Envío", badge: "brand" };
    case "LOGIN":
      return { label: "Acceso", badge: "neutral" };
    default:
      return { label: action || "Acción", badge: "neutral" };
  }
}

export function formatAdminDateTime(iso?: string | null): string {
  if (!iso) return "—";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleString("es-AR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function formatAdminDate(iso?: string | null): string {
  if (!iso) return "—";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString("es-AR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}
