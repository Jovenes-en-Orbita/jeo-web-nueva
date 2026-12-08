import type {
  ArticleStatus,
  CreateArticleReferenceDto,
  UpdateArticleReferenceDto,
} from "./news";
import type { Department, UserRole } from "./auth";

/**
 * Métricas generales para el dashboard de la intranet.
 */
export interface AdminDashboardStats {
  totalArticles: number;
  totalSubscribers: number;
  inactiveSubscribers?: number;
  pendingApplications: number;
  totalConstellations: number;
  totalGalleryImages: number;
  totalUsers?: number;
  activeUsers?: number;
  recentAuditLogsCount?: number;
  serverStatus: "online" | "degraded" | "offline";
  uptimeSeconds: number;
}

/**
 * DTO para actualizar una noticia existente.
 */
export interface UpdateNewsDto {
  title?: string;
  summary?: string;
  imageUrl?: string;
  date?: string;
  readTimeMinutes?: number;
  slug?: string;
  content?: string;
  author?: string;
  tags?: string[];
  coverImageCaption?: string;
  status?: ArticleStatus;
  categoryIds?: string[];
  categories?: string[];
  addCategoryIds?: string[];
  removeCategoryIds?: string[];
  references?: UpdateArticleReferenceDto[];
  addReferences?: CreateArticleReferenceDto[];
  updateReferences?: UpdateArticleReferenceDto[];
  removeReferenceIds?: string[];
}

/**
 * DTO para crear una constelación.
 */
export interface CreateConstellationDto {
  name: string;
  latinName?: string;
  season?: string;
  hemisphere?: string;
  description?: string;
  brightestStar?: string;
  funFact?: string;
  starsCount?: number;
  bestMonth?: string;
  imageUrl?: string;
  slug: string;
}

/**
 * DTO para actualizar una constelación.
 */
export interface UpdateConstellationDto extends Partial<CreateConstellationDto> {}

/**
 * DTO para actualizar datos de un planeta.
 */
export interface UpdatePlanetDto {
  name?: string;
  description?: string;
  imageUrl?: string;
  order?: number;
}

/**
 * DTO para actualizar datos de una luna.
 */
export interface UpdateMoonDto {
  name?: string;
  description?: string;
  imageUrl?: string;
  order?: number;
  planetId?: string;
}

/**
 * DTO para crear una colección de galería.
 */
export interface CreateGalleryCollectionDto {
  id?: string;
  title: string;
  slug?: string;
  description: string;
  category?: string;
  tags?: string[];
  featured?: boolean;
  rotationFrequency?: string;
}

/**
 * DTO para actualizar una colección de galería.
 */
export interface UpdateGalleryCollectionDto {
  title?: string;
  slug?: string;
  description?: string;
  category?: string;
  tags?: string[];
  featured?: boolean;
  rotationFrequency?: string;
}

/**
 * DTO para agregar una imagen a la galería.
 */
export interface CreateGalleryImageDto {
  collectionId?: string | null;
  alt: string;
  caption?: string;
  url?: string;
  featured?: boolean;
  order?: number;
  tags?: string[];
  photographer?: string;
  telescope?: string;
  camera?: string;
  exposureTime?: string;
  location?: string;
  capturedAt?: string;
  creditUrl?: string;
}

/**
 * DTO para actualizar una imagen de la galería.
 */
export interface UpdateGalleryImageDto {
  collectionId?: string | null;
  alt?: string;
  caption?: string;
  url?: string;
  featured?: boolean;
  order?: number;
  status?: "LINKED" | "PENDING" | "IGNORED";
  tags?: string[];
  photographer?: string;
  telescope?: string;
  camera?: string;
  exposureTime?: string;
  location?: string;
  capturedAt?: string;
  creditUrl?: string;
}

/**
 * DTO para actualizar un stat de la home.
 */
export interface UpdateStatDto {
  value?: string;
  label?: string;
  order?: number;
}

/**
 * DTO para enviar una campaña masiva de newsletter vía Resend.
 */
export interface NewsletterBroadcastDto {
  subject: string;
  title: string;
  content: string; // Markdown or HTML
}

/**
 * DTO para actualizar el estado de una postulación.
 */
export interface UpdateApplicationStatusDto {
  status: "PENDING" | "REVIEWED" | "ACCEPTED" | "REJECTED";
}

/**
 * Suscriptor del boletín informativo (auditoría).
 */
export interface NewsletterSubscriberItem {
  id: string;
  email: string;
  active: boolean;
  createdAt: string;
  updatedAt?: string;
}

/**
 * DTO para crear un usuario de departamento.
 */
export interface CreateAdminUserDto {
  name: string;
  email: string;
  password: string;
  department: Department;
  role?: UserRole;
  active?: boolean;
}

/**
 * DTO para modificar un usuario de departamento.
 */
export interface UpdateAdminUserDto {
  name?: string;
  email?: string;
  password?: string;
  department?: Department;
  role?: UserRole;
  active?: boolean;
}

/**
 * Registro de auditoría de actividad en la intranet.
 */
export interface AuditLogItem {
  id: string;
  userId?: string | null;
  userName: string;
  userEmail: string;
  department?: Department | string | null;
  action:
    | "CREATE"
    | "UPDATE"
    | "DELETE"
    | "LOGIN"
    | "BROADCAST"
    | "TOGGLE_STATUS"
    | string;
  section: "NEWS" | "GALLERY" | "NEWSLETTER" | "USERS" | "AUTH" | string;
  entityType?: string | null;
  entityId?: string | null;
  summary: string;
  metadata?: Record<string, unknown> | null;
  createdAt: string;
}

/**
 * Respuesta paginada de registros de auditoría.
 */
export interface PaginatedAuditLogsResponse {
  data: AuditLogItem[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}
