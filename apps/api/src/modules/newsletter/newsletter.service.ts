import {
  Injectable,
  ConflictException,
  NotFoundException,
  Logger,
} from "@nestjs/common";
import { PrismaService } from "../../prisma/prisma.service";
import { AuditService, type AuditActor } from "../audit/audit.service";
import { MailService } from "../mail/mail.service";
import type { NewsNotificationArticle } from "../mail/news-notification.template";
import { SubscribeNewsletterDto } from "./dto/subscribe-newsletter.dto";
import { NewsletterBroadcastDto } from "./dto/newsletter-broadcast.dto";
import type { NewsletterSubscriberResponse } from "@jeo/shared";

@Injectable()
export class NewsletterService {
  private readonly logger = new Logger(NewsletterService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly mailService: MailService,
    private readonly auditService: AuditService,
  ) {}

  /**
   * Suscribe un correo al boletín semanal y envía confirmación.
   */
  async subscribe(
    dto: SubscribeNewsletterDto,
  ): Promise<NewsletterSubscriberResponse> {
    const cleanEmail = dto.email.trim().toLowerCase();

    // Check if email already exists
    const existing = await this.prisma.newsletterSubscriber.findUnique({
      where: { email: cleanEmail },
    });

    if (existing) {
      if (existing.active) {
        throw new ConflictException(
          "Este correo electrónico ya se encuentra suscrito a Órbita Semanal.",
        );
      }

      // Reactivate subscriber if inactive
      const reactivated = await this.prisma.newsletterSubscriber.update({
        where: { email: cleanEmail },
        data: { active: true },
      });

      await this.mailService.sendNewsletterWelcome(cleanEmail);

      return {
        id: reactivated.id,
        email: reactivated.email,
        active: reactivated.active,
        createdAt: reactivated.createdAt.toISOString(),
        message:
          "¡Tu suscripción a Órbita Semanal ha sido reactivada con éxito!",
      };
    }

    // Create new subscriber in PostgreSQL
    const subscriber = await this.prisma.newsletterSubscriber.create({
      data: {
        email: cleanEmail,
        active: true,
      },
    });

    // Send confirmation email asynchronously
    this.mailService.sendNewsletterWelcome(cleanEmail).catch((err) => {
      this.logger.error(
        `Error sending welcome email in background: ${err.message}`,
      );
    });

    return {
      id: subscriber.id,
      email: subscriber.email,
      active: subscriber.active,
      createdAt: subscriber.createdAt.toISOString(),
      message:
        "¡Te has suscrito con éxito a Órbita Semanal! Revisa tu bandeja de entrada.",
    };
  }

  /**
   * Obtiene todos los suscriptores (para administración y auditoría).
   */
  async findAll() {
    const subscribers = await this.prisma.newsletterSubscriber.findMany({
      orderBy: { createdAt: "desc" },
    });

    return subscribers.map((s) => ({
      id: s.id,
      email: s.email,
      active: s.active,
      createdAt: s.createdAt.toISOString(),
      updatedAt: s.updatedAt.toISOString(),
    }));
  }

  /**
   * Actualiza el estado (activo/inactivo) de un suscriptor.
   */
  async updateStatus(id: string, active: boolean, actor?: AuditActor) {
    const existing = await this.prisma.newsletterSubscriber.findUnique({
      where: { id },
    });

    if (!existing) {
      throw new NotFoundException("Suscriptor no encontrado");
    }

    const updated = await this.prisma.newsletterSubscriber.update({
      where: { id },
      data: { active },
    });

    await this.auditService.log({
      actor,
      action: "TOGGLE_STATUS",
      section: "NEWSLETTER",
      entityType: "NewsletterSubscriber",
      entityId: updated.id,
      summary: `${active ? "Activó" : "Desactivó"} al suscriptor ${updated.email}`,
      metadata: { email: updated.email, active },
    });

    return {
      id: updated.id,
      email: updated.email,
      active: updated.active,
      createdAt: updated.createdAt.toISOString(),
      updatedAt: updated.updatedAt.toISOString(),
    };
  }

  /**
   * Elimina un suscriptor.
   */
  async delete(id: string, actor?: AuditActor) {
    const existing = await this.prisma.newsletterSubscriber.findUnique({
      where: { id },
    });

    if (!existing) {
      throw new NotFoundException("Suscriptor no encontrado");
    }

    await this.prisma.newsletterSubscriber.delete({
      where: { id },
    });

    await this.auditService.log({
      actor,
      action: "DELETE",
      section: "NEWSLETTER",
      entityType: "NewsletterSubscriber",
      entityId: id,
      summary: `Eliminó al suscriptor ${existing.email} del boletín`,
      metadata: { email: existing.email },
    });

    return { success: true, message: "Suscriptor eliminado correctamente" };
  }

  /**
   * Envía una campaña de correo masivo a todos los suscriptores activos vía Resend.
   */
  async broadcastCampaign(dto: NewsletterBroadcastDto, actor?: AuditActor) {
    const activeSubscribers = await this.prisma.newsletterSubscriber.findMany({
      where: { active: true },
    });

    if (activeSubscribers.length === 0) {
      return {
        sentCount: 0,
        errors: 0,
        message: "No hay suscriptores activos para enviar la campaña",
      };
    }

    const emails = activeSubscribers.map((s) => s.email);
    const result = await this.mailService.sendBroadcastEmail(
      emails,
      dto.subject,
      dto.title,
      dto.content,
    );

    await this.auditService.log({
      actor,
      action: "BROADCAST",
      section: "NEWSLETTER",
      entityType: "NewsletterBroadcast",
      summary: `Emitió campaña "${dto.subject}" a ${result.sentCount} suscriptores`,
      metadata: {
        subject: dto.subject,
        sentCount: result.sentCount,
        errors: result.errors,
        totalRecipients: emails.length,
      },
    });

    return {
      sentCount: result.sentCount,
      errors: result.errors,
      totalRecipients: emails.length,
      message: `Campaña enviada a ${result.sentCount} suscriptores con éxito.`,
    };
  }

  /**
   * Notifica por correo a todos los suscriptores activos cuando se publica una nueva noticia.
   */
  async notifyNewArticle(article: NewsNotificationArticle) {
    const activeSubscribers = await this.prisma.newsletterSubscriber.findMany({
      where: { active: true },
    });

    if (activeSubscribers.length === 0) {
      return {
        sentCount: 0,
        errors: 0,
        totalRecipients: 0,
      };
    }

    const emails = activeSubscribers.map((s) => s.email);
    const result = await this.mailService.sendNewsNotificationEmail(
      emails,
      article,
    );

    this.logger.log(
      `🛰️ News notification for "${article.slug}": sent=${result.sentCount}, errors=${result.errors}, total=${emails.length}`,
    );

    return {
      sentCount: result.sentCount,
      errors: result.errors,
      totalRecipients: emails.length,
    };
  }
}
