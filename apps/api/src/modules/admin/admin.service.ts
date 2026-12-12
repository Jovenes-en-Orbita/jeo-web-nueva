import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { Prisma } from "@prisma/client";
import * as bcrypt from "bcrypt";
import { PrismaService } from "../../prisma/prisma.service";
import { AuditService, type AuditActor } from "../audit/audit.service";
import type {
  AdminDashboardStats,
  AdminUserWithStats,
  PaginatedAuditLogsResponse,
} from "@jeo/shared";
import type { CreateAdminUserDto, UpdateAdminUserDto } from "./dto/user.dto";

@Injectable()
export class AdminService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly auditService: AuditService,
  ) {}

  async getDashboardStats(): Promise<AdminDashboardStats> {
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    const [
      totalArticles,
      totalSubscribers,
      inactiveSubscribers,
      pendingApplications,
      totalConstellations,
      totalGalleryImages,
      totalUsers,
      activeUsers,
      recentAuditLogsCount,
    ] = await Promise.all([
      this.prisma.newsArticle.count(),
      this.prisma.newsletterSubscriber.count({ where: { active: true } }),
      this.prisma.newsletterSubscriber.count({ where: { active: false } }),
      this.prisma.applicationSubmission.count({ where: { status: "PENDING" } }),
      this.prisma.constellation.count(),
      this.prisma.galleryImage.count(),
      this.prisma.user.count(),
      this.prisma.user.count({ where: { active: true } }),
      this.prisma.auditLog.count({
        where: { createdAt: { gte: sevenDaysAgo } },
      }),
    ]);

    return {
      totalArticles,
      totalSubscribers,
      inactiveSubscribers,
      pendingApplications,
      totalConstellations,
      totalGalleryImages,
      totalUsers,
      activeUsers,
      recentAuditLogsCount,
      serverStatus: "online",
      uptimeSeconds: Math.floor(process.uptime()),
    };
  }

  /**
   * Lista los usuarios de la intranet con conteo de actividades auditadas.
   */
  async listUsers(params?: {
    department?: string;
    search?: string;
    active?: string;
  }): Promise<AdminUserWithStats[]> {
    const where: Prisma.UserWhereInput = {};

    if (params?.department?.trim() && params.department !== "ALL") {
      where.department = params.department.trim().toUpperCase();
    }

    if (params?.active === "true") {
      where.active = true;
    } else if (params?.active === "false") {
      where.active = false;
    }

    if (params?.search?.trim()) {
      const term = params.search.trim();
      where.OR = [
        { name: { contains: term, mode: "insensitive" } },
        { email: { contains: term, mode: "insensitive" } },
      ];
    }

    const users = await this.prisma.user.findMany({
      where,
      orderBy: [{ department: "asc" }, { createdAt: "desc" }],
      include: {
        _count: {
          select: { auditLogs: true },
        },
      },
    });

    return users.map((u) => ({
      id: u.id,
      email: u.email,
      name: u.name,
      role: u.role,
      department: u.department,
      active: u.active,
      lastLoginAt: u.lastLoginAt ? u.lastLoginAt.toISOString() : null,
      createdAt: u.createdAt.toISOString(),
      updatedAt: u.updatedAt.toISOString(),
      activityCount: u._count.auditLogs,
    }));
  }

  /**
   * Crea un nuevo usuario asignado a un departamento.
   */
  async createUser(
    dto: CreateAdminUserDto,
    actor: AuditActor,
  ): Promise<AdminUserWithStats> {
    const cleanEmail = dto.email.trim().toLowerCase();

    const existing = await this.prisma.user.findUnique({
      where: { email: cleanEmail },
    });

    if (existing) {
      throw new ConflictException(
        "Ya existe un usuario registrado con ese correo electrónico.",
      );
    }

    const passwordHash = await bcrypt.hash(dto.password, 10);
    const role =
      dto.role || (dto.department === "DIRECCION" ? "SUPERADMIN" : "EDITOR");

    const created = await this.prisma.user.create({
      data: {
        name: dto.name.trim(),
        email: cleanEmail,
        passwordHash,
        department: dto.department,
        role,
        active: dto.active ?? true,
      },
      include: {
        _count: {
          select: { auditLogs: true },
        },
      },
    });

    await this.auditService.log({
      actor,
      action: "CREATE",
      section: "USERS",
      entityType: "User",
      entityId: created.id,
      summary: `Creó al usuario ${created.name} (${created.department})`,
      metadata: {
        email: created.email,
        department: created.department,
        role: created.role,
      },
    });

    return {
      id: created.id,
      email: created.email,
      name: created.name,
      role: created.role,
      department: created.department,
      active: created.active,
      lastLoginAt: null,
      createdAt: created.createdAt.toISOString(),
      updatedAt: created.updatedAt.toISOString(),
      activityCount: created._count.auditLogs,
    };
  }

  /**
   * Modifica los datos, departamento, rol o estado de un usuario.
   */
  async updateUser(
    id: string,
    dto: UpdateAdminUserDto,
    actor: AuditActor,
  ): Promise<AdminUserWithStats> {
    const existing = await this.prisma.user.findUnique({ where: { id } });
    if (!existing) {
      throw new NotFoundException("Usuario no encontrado.");
    }

    if (actor.id === id) {
      if (dto.active === false) {
        throw new BadRequestException(
          "No puedes desactivar tu propia cuenta de Dirección.",
        );
      }
      if (dto.role && dto.role !== "SUPERADMIN") {
        throw new BadRequestException(
          "No puedes reducir tu propio rol de SUPERADMIN.",
        );
      }
    }

    const data: Prisma.UserUpdateInput = {};

    if (dto.name !== undefined) data.name = dto.name.trim();
    if (dto.email !== undefined) {
      const cleanEmail = dto.email.trim().toLowerCase();
      if (cleanEmail !== existing.email) {
        const conflict = await this.prisma.user.findUnique({
          where: { email: cleanEmail },
        });
        if (conflict) {
          throw new ConflictException(
            "Ya existe otro usuario con ese correo electrónico.",
          );
        }
      }
      data.email = cleanEmail;
    }
    if (dto.department !== undefined) data.department = dto.department;
    if (dto.role !== undefined) data.role = dto.role;
    if (dto.active !== undefined) data.active = dto.active;
    if (dto.password && dto.password.trim().length > 0) {
      data.passwordHash = await bcrypt.hash(dto.password, 10);
    }

    const updated = await this.prisma.user.update({
      where: { id },
      data,
      include: {
        _count: {
          select: { auditLogs: true },
        },
      },
    });

    await this.auditService.log({
      actor,
      action: "UPDATE",
      section: "USERS",
      entityType: "User",
      entityId: updated.id,
      summary: `Actualizó el perfil de ${updated.name} (${updated.department ?? "Sin depto"})`,
      metadata: {
        email: updated.email,
        department: updated.department,
        role: updated.role,
        active: updated.active,
        passwordChanged: Boolean(dto.password),
      },
    });

    return {
      id: updated.id,
      email: updated.email,
      name: updated.name,
      role: updated.role,
      department: updated.department,
      active: updated.active,
      lastLoginAt: updated.lastLoginAt
        ? updated.lastLoginAt.toISOString()
        : null,
      createdAt: updated.createdAt.toISOString(),
      updatedAt: updated.updatedAt.toISOString(),
      activityCount: updated._count.auditLogs,
    };
  }

  /**
   * Elimina un usuario de departamento (conservando sus registros de auditoría históricos).
   */
  async deleteUser(
    id: string,
    actor: AuditActor,
  ): Promise<{ success: boolean; message: string }> {
    if (actor.id === id) {
      throw new BadRequestException("No puedes eliminar tu propia cuenta.");
    }

    const existing = await this.prisma.user.findUnique({ where: { id } });
    if (!existing) {
      throw new NotFoundException("Usuario no encontrado.");
    }

    if (existing.role === "SUPERADMIN") {
      const superadminCount = await this.prisma.user.count({
        where: { role: "SUPERADMIN", active: true },
      });
      if (superadminCount <= 1) {
        throw new BadRequestException(
          "Debe existir al menos un usuario SUPERADMIN activo.",
        );
      }
    }

    await this.prisma.user.delete({ where: { id } });

    await this.auditService.log({
      actor,
      action: "DELETE",
      section: "USERS",
      entityType: "User",
      entityId: id,
      summary: `Eliminó al usuario ${existing.name} (${existing.email})`,
      metadata: {
        deletedEmail: existing.email,
        deletedDepartment: existing.department,
      },
    });

    return {
      success: true,
      message: "Usuario eliminado correctamente.",
    };
  }

  /**
   * Obtiene la bitácora paginada de auditoría filtrable por usuario, departamento y sección.
   */
  async getAuditLogs(query: {
    userId?: string;
    department?: string;
    section?: string;
    action?: string;
    search?: string;
    page?: number;
    limit?: number;
  }): Promise<PaginatedAuditLogsResponse> {
    return this.auditService.findLogs(query);
  }
}
