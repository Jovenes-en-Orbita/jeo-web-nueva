export function buildNewsletterWelcomeHtml(options?: {
  siteUrl?: string;
  year?: number;
}): string {
  const siteUrl = (
    options?.siteUrl || "https://www.jovenesenorbita.com.ar"
  ).replace(/\/+$/, "");
  const year = options?.year ?? new Date().getFullYear();
  const logoUrl = `${siteUrl}/logo.webp`;

  return `<!DOCTYPE html>
<html lang="es">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>¡Bienvenido a Jóvenes en Órbita!</title>
  </head>
  <body style="margin: 0; padding: 0; background-color: #f4f5f7; font-family: 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color: #1f2937; -webkit-font-smoothing: antialiased;">
    <!-- Preheader -->
    <div style="display: none; max-height: 0; overflow: hidden; opacity: 0; mso-hide: all;">
      Gracias por suscribirte al boletín de Jóvenes en Órbita. Tu suscripción ha sido confirmada.
    </div>

    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color: #f4f5f7; padding: 40px 16px;">
      <tr>
        <td align="center">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="max-width: 580px; background-color: #ffffff; border: 1px solid #e5e7eb; border-radius: 8px; overflow: hidden;">
            <!-- Header -->
            <tr>
              <td style="padding: 28px 40px 22px 40px; border-bottom: 1px solid #e5e7eb;">
                <table role="presentation" cellspacing="0" cellpadding="0" border="0">
                  <tr>
                    <td valign="middle" style="padding-right: 14px;">
                      <a href="${siteUrl}" target="_blank" rel="noopener noreferrer" style="display: block; text-decoration: none;">
                        <img
                          src="${logoUrl}"
                          alt="Jóvenes en Órbita"
                          width="40"
                          height="40"
                          style="display: block; width: 40px; height: 40px; border-radius: 50%; border: 0;"
                        />
                      </a>
                    </td>
                    <td valign="middle">
                      <p style="margin: 0; font-size: 13px; font-weight: 700; letter-spacing: 2px; text-transform: uppercase; color: #0f172a;">
                        JÓVENES EN ÓRBITA
                      </p>
                      <p style="margin: 4px 0 0 0; font-size: 12px; color: #4b5563;">
                        Divulgación científica y espacial
                      </p>
                    </td>
                  </tr>
                </table>
              </td>
            </tr>

            <!-- Body -->
            <tr>
              <td style="padding: 36px 40px 32px 40px;">
                <h1 style="margin: 0 0 18px 0; font-size: 24px; line-height: 1.3; font-weight: 700; color: #111827;">
                  ¡Bienvenido a Jóvenes en Órbita!
                </h1>

                <p style="margin: 0 0 16px 0; font-size: 15px; line-height: 1.7; color: #374151;">
                  Te confirmamos que tu suscripción a nuestro boletín se realizó correctamente. A partir de ahora recibirás novedades y publicaciones seleccionadas por nuestro equipo.
                </p>

                <p style="margin: 0 0 24px 0; font-size: 15px; line-height: 1.7; color: #374151;">
                  En nuestras comunicaciones compartimos contenido sobre:
                </p>

                <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="margin-bottom: 28px; border-top: 1px solid #e5e7eb;">
                  <tr>
                    <td style="padding: 12px 0; border-bottom: 1px solid #e5e7eb; font-size: 14px; line-height: 1.6; color: #374151;">
                      <strong style="color: #111827;">Misiones y lanzamientos:</strong> seguimiento de los principales hitos de la exploración espacial internacional.
                    </td>
                  </tr>
                  <tr>
                    <td style="padding: 12px 0; border-bottom: 1px solid #e5e7eb; font-size: 14px; line-height: 1.6; color: #374151;">
                      <strong style="color: #111827;">Sector espacial argentino:</strong> avances científicos, desarrollos satelitales y proyectos locales.
                    </td>
                  </tr>
                </table>

                <table role="presentation" cellspacing="0" cellpadding="0" border="0">
                  <tr>
                    <td>
                      <a
                        href="${siteUrl}"
                        target="_blank"
                        rel="noopener noreferrer"
                        style="display: inline-block; background-color: #0f172a; color: #ffffff; text-decoration: none; font-size: 14px; font-weight: 600; padding: 12px 24px; border-radius: 6px;"
                      >
                        Visitar el sitio web
                      </a>
                    </td>
                  </tr>
                </table>
              </td>
            </tr>

            <!-- Footer -->
            <tr>
              <td style="background-color: #f9fafb; padding: 24px 40px; border-top: 1px solid #e5e7eb;">
                <p style="margin: 0 0 6px 0; font-size: 12px; line-height: 1.5; color: #4b5563;">
                  Recibiste este correo porque te suscribiste a las novedades de Jóvenes en Órbita.
                </p>
                <p style="margin: 0; font-size: 12px; line-height: 1.5; color: #4b5563;">
                  © ${year} Jóvenes en Órbita (JEO) · Contacto:
                  <a href="mailto:jovenesenorbita@gmail.com" style="color: #0f172a; text-decoration: underline;">jovenesenorbita@gmail.com</a>
                </p>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;
}
