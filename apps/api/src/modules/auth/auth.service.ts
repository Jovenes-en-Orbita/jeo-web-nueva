import { Injectable, UnauthorizedException } from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import { PrismaService } from "../../prisma/prisma.service";
import { AuditService } from "../audit/audit.service";
import { LoginDto } from "./dto/login.dto";
import { AuthResponse, AdminUser } from "@jeo/shared";
import * as bcrypt from "bcrypt";

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
    private readonly auditService: AuditService,
  ) {}

  async login(dto: LoginDto): Promise<AuthResponse> {
    const user = await this.prisma.user.findUnique({
      where: { email: dto.email.toLowerCase().trim() },
    });

    if (!user) {
      throw new UnauthorizedException("Credenciales inválidas");
    }

    if (user.active === false) {
      throw new UnauthorizedException(
        "Tu cuenta se encuentra desactivada. Contacta a Dirección JEO.",
      );
    }

    const isPasswordValid = await bcrypt.compare(
      dto.password,
      user.passwordHash,
    );
    if (!isPasswordValid) {
      throw new UnauthorizedException("Credenciales inválidas");
    }

    const now = new Date();
    await this.prisma.user
      .update({
        where: { id: user.id },
        data: { lastLoginAt: now },
      })
      .catch(() => undefined);

    const payload = {
      sub: user.id,
      email: user.email,
      role: user.role,
      department: user.department,
    };

    const accessToken = this.jwtService.sign(payload);

    const adminUser: AdminUser = {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      department: user.department,
      active: user.active,
      lastLoginAt: now.toISOString(),
      createdAt: user.createdAt.toISOString(),
    };

    await this.auditService.log({
      actor: {
        id: user.id,
        name: user.name,
        email: user.email,
        department: user.department,
      },
      action: "LOGIN",
      section: "AUTH",
      entityType: "User",
      entityId: user.id,
      summary: `${user.name} inició sesión en la intranet`,
    });

    return {
      accessToken,
      user: adminUser,
    };
  }

  async getMe(userId: string): Promise<AdminUser> {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user || user.active === false) {
      throw new UnauthorizedException("Usuario no encontrado o desactivado");
    }

    return {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      department: user.department,
      active: user.active,
      lastLoginAt: user.lastLoginAt ? user.lastLoginAt.toISOString() : null,
      createdAt: user.createdAt.toISOString(),
    };
  }
}
