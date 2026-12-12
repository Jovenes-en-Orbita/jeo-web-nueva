import { Injectable, Logger } from "@nestjs/common";
import { Prisma } from "@prisma/client";
import { PrismaService } from "../../prisma/prisma.service";
import type { AuditLogItem, PaginatedAuditLogsResponse } from "@jeo/shared";

export interface AuditActor {
  id?: string;
  name?: string;
  email?: string;
  department?: string | null;
}

export interface RecordAuditParams {
  actor?: AuditActor | null;
  action:
    "CREATE" | "UPDATE" | "DELETE" | "LOGIN" | "BROADCAST" | "TOGGLE_STATUS";
  section: "NEWS" | "GALLERY" | "NEWSLETTER" | "USERS" | "AUTH";
  entityType?: string;
  entityId?: string;
  summary: string;
  metadata?: Record<string, unknown>;
}

export interface AuditLogQuery {
  userId?: string;
  department?: string;
  section?: string;
  action?: string;
  search?: string;
  page?: number;
  limit?: number;
}

@Injectable()
export class AuditService {
  private readonly logger = new Logger(AuditService.name);

  constructor(private readonly prisma: PrismaService) {}

  /**
   * Registra una acción en la bitácora de auditoría sin interrumpir el flujo principal.
   */
  async log(params: RecordAuditParams): Promise<void> {
    try {
      await this.prisma.auditLog.create({
        data: {
          userId: params.actor?.id ?? null,
          userName: params.actor?.name || "Sistema",
          userEmail: params.actor?.email || "sistema@jovenesenorbita.com",
          department: params.actor?.department ?? null,
          action: params.action,
          section: params.section,
          entityType: params.entityType ?? null,
          entityId: params.entityId ?? null,
          summary: params.summary,
          metadata: params.metadata
            ? (params.metadata as Prisma.InputJsonValue)
            : Prisma.JsonNull,
        },
      });
    } catch (error) {
      this.logger.warn(
        `No se pudo registrar el evento de auditoría (${params.section}/${params.action}): ${
          error instanceof Error ? error.message : String(error)
        }`,
      );
    }
  }

  /**
   * Consulta paginada de eventos de auditoría filtrable por usuario, departamento, sección y texto.
   */
  async findLogs(query: AuditLogQuery): Promise<PaginatedAuditLogsResponse> {
    const page = Math.max(1, Number(query.page) || 1);
    const limit = Math.min(100, Math.max(1, Number(query.limit) || 25));
    const skip = (page - 1) * limit;

    const where: Prisma.AuditLogWhereInput = {};

    if (query.userId?.trim()) {
      where.userId = query.userId.trim();
    }
    if (query.department?.trim() && query.department !== "ALL") {
      where.department = query.department.trim().toUpperCase();
    }
    if (query.section?.trim() && query.section !== "ALL") {
      where.section = query.section.trim().toUpperCase();
    }
    if (query.action?.trim() && query.action !== "ALL") {
      where.action = query.action.trim().toUpperCase();
    }
    if (query.search?.trim()) {
      const term = query.search.trim();
      where.OR = [
        { summary: { contains: term, mode: "insensitive" } },
        { userName: { contains: term, mode: "insensitive" } },
        { userEmail: { contains: term, mode: "insensitive" } },
      ];
    }

    const [items, total] = await Promise.all([
      this.prisma.auditLog.findMany({
        where,
        orderBy: { createdAt: "desc" },
        skip,
        take: limit,
      }),
      this.prisma.auditLog.count({ where }),
    ]);

    const data: AuditLogItem[] = items.map((item) => ({
      id: item.id,
      userId: item.userId,
      userName: item.userName,
      userEmail: item.userEmail,
      department: item.department,
      action: item.action,
      section: item.section,
      entityType: item.entityType,
      entityId: item.entityId,
      summary: item.summary,
      metadata:
        item.metadata && typeof item.metadata === "object"
          ? (item.metadata as Record<string, unknown>)
          : null,
      createdAt: item.createdAt.toISOString(),
    }));

    return {
      data,
      total,
      page,
      limit,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    };
  }
}
