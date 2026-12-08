/**
 * Departamentos operativos de Jóvenes en Órbita.
 */
export type Department = "DIRECCION" | "PERIODISMO" | "INFORMACION";

/**
 * Roles de acceso en la intranet.
 */
export type UserRole = "SUPERADMIN" | "ADMIN" | "EDITOR";

/**
 * DTO para inicio de sesión de administradores.
 */
export interface LoginDto {
  email: string;
  password: string;
}

/**
 * Datos del usuario de la intranet.
 */
export interface AdminUser {
  id: string;
  email: string;
  name: string;
  role: UserRole | string;
  department?: Department | string | null;
  active?: boolean;
  lastLoginAt?: string | null;
  createdAt: string;
}

/**
 * Usuario con métricas de actividad para auditoría de Dirección.
 */
export interface AdminUserWithStats extends AdminUser {
  activityCount: number;
  updatedAt: string;
}

/**
 * Respuesta de autenticación con token JWT.
 */
export interface AuthResponse {
  accessToken: string;
  user: AdminUser;
}
