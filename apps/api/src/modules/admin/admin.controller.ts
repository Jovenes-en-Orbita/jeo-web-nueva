import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  Request,
  UseGuards,
} from "@nestjs/common";
import {
  ApiBearerAuth,
  ApiOperation,
  ApiQuery,
  ApiResponse,
  ApiTags,
} from "@nestjs/swagger";
import { AdminService } from "./admin.service";
import { JwtAuthGuard } from "../auth/jwt-auth.guard";
import { RolesGuard } from "../auth/roles.guard";
import { Roles } from "../auth/roles.decorator";
import { CreateAdminUserDto, UpdateAdminUserDto } from "./dto/user.dto";
import type {
  AdminDashboardStats,
  AdminUserWithStats,
  PaginatedAuditLogsResponse,
} from "@jeo/shared";

@ApiTags("admin")
@Controller("admin")
export class AdminController {
  constructor(private readonly adminService: AdminService) {}

  @Get("dashboard-stats")
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({
    summary: "Obtener estadísticas y métricas del dashboard administrativo",
  })
  @ApiResponse({ status: 200, description: "Estadísticas del dashboard" })
  async getDashboardStats(): Promise<AdminDashboardStats> {
    return this.adminService.getDashboardStats();
  }

  // ══════════════════════════════════════════════════════════════════════════
  // ── Gestión de Usuarios por Departamento (Dirección JEO) ──
  // ══════════════════════════════════════════════════════════════════════════

  @Get("users")
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles("SUPERADMIN")
  @ApiBearerAuth()
  @ApiOperation({
    summary: "Listar usuarios de departamentos con conteo de actividad",
  })
  @ApiQuery({ name: "department", required: false })
  @ApiQuery({ name: "search", required: false })
  @ApiQuery({ name: "active", required: false })
  async listUsers(
    @Query("department") department?: string,
    @Query("search") search?: string,
    @Query("active") active?: string,
  ): Promise<AdminUserWithStats[]> {
    return this.adminService.listUsers({ department, search, active });
  }

  @Post("users")
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles("SUPERADMIN")
  @ApiBearerAuth()
  @ApiOperation({ summary: "Crear un usuario en un departamento (Dirección)" })
  @ApiResponse({ status: 201, description: "Usuario creado correctamente" })
  async createUser(
    @Body() dto: CreateAdminUserDto,
    @Request() req: any,
  ): Promise<AdminUserWithStats> {
    return this.adminService.createUser(dto, req.user);
  }

  @Patch("users/:id")
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles("SUPERADMIN")
  @ApiBearerAuth()
  @ApiOperation({
    summary: "Modificar un usuario de departamento (Dirección)",
  })
  async updateUser(
    @Param("id") id: string,
    @Body() dto: UpdateAdminUserDto,
    @Request() req: any,
  ): Promise<AdminUserWithStats> {
    return this.adminService.updateUser(id, dto, req.user);
  }

  @Delete("users/:id")
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles("SUPERADMIN")
  @ApiBearerAuth()
  @ApiOperation({ summary: "Eliminar un usuario de departamento (Dirección)" })
  async deleteUser(@Param("id") id: string, @Request() req: any) {
    return this.adminService.deleteUser(id, req.user);
  }

  // ══════════════════════════════════════════════════════════════════════════
  // ── Auditoría y Monitoreo de Actividades ──
  // ══════════════════════════════════════════════════════════════════════════

  @Get("audit-logs")
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({
    summary:
      "Consultar registros de actividad por departamento, usuario o sección",
  })
  @ApiQuery({ name: "userId", required: false })
  @ApiQuery({ name: "department", required: false })
  @ApiQuery({ name: "section", required: false })
  @ApiQuery({ name: "action", required: false })
  @ApiQuery({ name: "search", required: false })
  @ApiQuery({ name: "page", required: false, type: Number })
  @ApiQuery({ name: "limit", required: false, type: Number })
  async getAuditLogs(
    @Query("userId") userId?: string,
    @Query("department") department?: string,
    @Query("section") section?: string,
    @Query("action") action?: string,
    @Query("search") search?: string,
    @Query("page") page?: number,
    @Query("limit") limit?: number,
  ): Promise<PaginatedAuditLogsResponse> {
    return this.adminService.getAuditLogs({
      userId,
      department,
      section,
      action,
      search,
      page,
      limit,
    });
  }
}
