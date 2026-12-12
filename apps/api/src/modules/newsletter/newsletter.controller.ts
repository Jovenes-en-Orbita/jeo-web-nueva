import {
  Controller,
  Post,
  Get,
  Patch,
  Delete,
  Param,
  Body,
  Request,
  UseGuards,
} from "@nestjs/common";
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
} from "@nestjs/swagger";
import { Throttle } from "@nestjs/throttler";
import { IsBoolean } from "class-validator";
import { NewsletterService } from "./newsletter.service";
import { SubscribeNewsletterDto } from "./dto/subscribe-newsletter.dto";
import { NewsletterBroadcastDto } from "./dto/newsletter-broadcast.dto";
import { JwtAuthGuard } from "../auth/jwt-auth.guard";
import type { NewsletterSubscriberResponse } from "@jeo/shared";

class UpdateSubscriberStatusDto {
  @IsBoolean()
  active!: boolean;
}

@ApiTags("newsletter")
@Controller("newsletter")
export class NewsletterController {
  constructor(private readonly newsletterService: NewsletterService) {}

  @Post("subscribe")
  @Throttle({ default: { limit: 5, ttl: 60000 } })
  @ApiOperation({ summary: "Suscribir un correo al newsletter semanal" })
  @ApiResponse({ status: 201, description: "Suscripción exitosa" })
  @ApiResponse({ status: 409, description: "Correo ya suscrito" })
  async subscribe(
    @Body() subscribeNewsletterDto: SubscribeNewsletterDto,
  ): Promise<NewsletterSubscriberResponse> {
    return this.newsletterService.subscribe(subscribeNewsletterDto);
  }

  @Get("subscribers")
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: "Obtener todos los suscriptores (Admin)" })
  @ApiResponse({ status: 200, description: "Lista de suscriptores" })
  async getSubscribers() {
    return this.newsletterService.findAll();
  }

  @Patch("subscribers/:id")
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: "Activar o desactivar un suscriptor (Admin)" })
  @ApiResponse({
    status: 200,
    description: "Estado del suscriptor actualizado",
  })
  async updateSubscriberStatus(
    @Param("id") id: string,
    @Body() dto: UpdateSubscriberStatusDto,
    @Request() req: any,
  ) {
    return this.newsletterService.updateStatus(id, dto.active, req.user);
  }

  @Delete("subscribers/:id")
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: "Eliminar un suscriptor (Admin)" })
  @ApiResponse({ status: 200, description: "Suscriptor eliminado" })
  async deleteSubscriber(@Param("id") id: string, @Request() req: any) {
    return this.newsletterService.delete(id, req.user);
  }

  @Post("broadcast")
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({
    summary:
      "Enviar campaña de correo a todos los suscriptores activos (Admin)",
  })
  @ApiResponse({ status: 200, description: "Campaña enviada con éxito" })
  async broadcast(
    @Body() broadcastDto: NewsletterBroadcastDto,
    @Request() req: any,
  ) {
    return this.newsletterService.broadcastCampaign(broadcastDto, req.user);
  }
}
