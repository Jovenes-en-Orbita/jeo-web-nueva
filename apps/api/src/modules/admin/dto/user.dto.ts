import {
  IsBoolean,
  IsEmail,
  IsIn,
  IsOptional,
  IsString,
  MinLength,
} from "class-validator";
import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import type { Department, UserRole } from "@jeo/shared";

const VALID_DEPARTMENTS: Department[] = [
  "DIRECCION",
  "PERIODISMO",
  "INFORMACION",
];
const VALID_ROLES: UserRole[] = ["SUPERADMIN", "ADMIN", "EDITOR"];

export class CreateAdminUserDto {
  @ApiProperty({ example: "Lucía Fernández" })
  @IsString()
  @MinLength(2, { message: "El nombre debe tener al menos 2 caracteres." })
  name!: string;

  @ApiProperty({ example: "lucia.fernandez@jovenesenorbita.com" })
  @IsEmail({}, { message: "El correo electrónico no es válido." })
  email!: string;

  @ApiProperty({ example: "JeoPeriodismo*2026" })
  @IsString()
  @MinLength(6, { message: "La contraseña debe tener al menos 6 caracteres." })
  password!: string;

  @ApiProperty({ enum: VALID_DEPARTMENTS, example: "PERIODISMO" })
  @IsString()
  @IsIn(VALID_DEPARTMENTS, {
    message:
      "Departamento inválido. Valores permitidos: DIRECCION, PERIODISMO, INFORMACION.",
  })
  department!: Department;

  @ApiPropertyOptional({ enum: VALID_ROLES, default: "EDITOR" })
  @IsOptional()
  @IsString()
  @IsIn(VALID_ROLES, {
    message: "Rol inválido. Valores permitidos: SUPERADMIN, ADMIN, EDITOR.",
  })
  role?: UserRole;

  @ApiPropertyOptional({ default: true })
  @IsOptional()
  @IsBoolean()
  active?: boolean;
}

export class UpdateAdminUserDto {
  @ApiPropertyOptional({ example: "Lucía Fernández" })
  @IsOptional()
  @IsString()
  @MinLength(2, { message: "El nombre debe tener al menos 2 caracteres." })
  name?: string;

  @ApiPropertyOptional({ example: "lucia.fernandez@jovenesenorbita.com" })
  @IsOptional()
  @IsEmail({}, { message: "El correo electrónico no es válido." })
  email?: string;

  @ApiPropertyOptional({ example: "NuevaClave*2026" })
  @IsOptional()
  @IsString()
  @MinLength(6, { message: "La contraseña debe tener al menos 6 caracteres." })
  password?: string;

  @ApiPropertyOptional({ enum: VALID_DEPARTMENTS })
  @IsOptional()
  @IsString()
  @IsIn(VALID_DEPARTMENTS, {
    message:
      "Departamento inválido. Valores permitidos: DIRECCION, PERIODISMO, INFORMACION.",
  })
  department?: Department;

  @ApiPropertyOptional({ enum: VALID_ROLES })
  @IsOptional()
  @IsString()
  @IsIn(VALID_ROLES, {
    message: "Rol inválido. Valores permitidos: SUPERADMIN, ADMIN, EDITOR.",
  })
  role?: UserRole;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  active?: boolean;
}
