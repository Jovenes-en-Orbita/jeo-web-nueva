export function buildNewsletterWelcomeHtml(options?: {
  siteUrl?: string;
  year?: number;
}): string {
  const siteUrl = options?.siteUrl || "https://jovenesenorbita.com.ar";
  const year = options?.year ?? new Date().getFullYear();

  return `<!DOCTYPE html>
<html lang="es">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Bienvenido a Órbita Semanal — Jóvenes en Órbita</title>
  </head>
  <body style="margin: 0; padding: 0; background-color: #030612; font-family: 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color: #e2e8f0; -webkit-font-smoothing: antialiased;">
    <!-- Preheader -->
    <div style="display: none; max-height: 0; overflow: hidden; opacity: 0; mso-hide: all;">
      Transmisión confirmada: ya sos parte de Órbita Semanal, el boletín de ciencia y tecnología espacial de Jóvenes en Órbita.
    </div>

    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color: #030612; padding: 32px 12px;">
      <tr>
        <td align="center">
          <!-- Main Card -->
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="max-width: 620px; background-color: #080e1f; border-radius: 16px; overflow: hidden; border: 1px solid #1e293b; box-shadow: 0 24px 60px rgba(0, 0, 0, 0.65);">
            <!-- Telemetry Top Bar -->
            <tr>
              <td style="background: linear-gradient(90deg, #0b132b 0%, #161b3a 50%, #0b132b 100%); padding: 12px 28px; border-bottom: 1px solid #1e293b;">
                <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
                  <tr>
                    <td style="font-family: 'Consolas', 'Courier New', monospace; font-size: 12px; letter-spacing: 1.4px; color: #38bdf8; text-transform: uppercase;">
                      ● ENLACE ESTABLECIDO // ÓRBITA SEMANAL
                    </td>
                    <td align="right" style="font-family: 'Consolas', 'Courier New', monospace; font-size: 12px; letter-spacing: 1px; color: #94a3b8;">
                      JEO-SYS-01
                    </td>
                  </tr>
                </table>
              </td>
            </tr>

            <!-- Hero Header -->
            <tr>
              <td style="padding: 40px 32px 30px 32px; text-align: center; background: radial-gradient(circle at 50% 0%, #1d2654 0%, #080e1f 72%);">
                <div style="display: inline-block; padding: 6px 14px; border-radius: 999px; border: 1px solid rgba(56, 189, 248, 0.35); background-color: rgba(56, 189, 248, 0.08); color: #7dd3fc; font-family: 'Consolas', 'Courier New', monospace; font-size: 12px; letter-spacing: 1.4px; text-transform: uppercase; margin-bottom: 18px;">
                  DIVULGACIÓN CIENTÍFICA &amp; ESPACIAL
                </div>
                <h1 style="margin: 0 0 10px 0; font-size: 28px; line-height: 1.2; font-weight: 800; letter-spacing: 2px; text-transform: uppercase; color: #ffffff;">
                  JÓVENES EN <span style="color: #d83933;">ÓRBITA</span>
                </h1>
                <p style="margin: 0; font-size: 14px; line-height: 1.6; color: #94a3b8;">
                  Bienvenido a bordo. Tu suscripción al boletín astronómico y espacial está activa.
                </p>
              </td>
            </tr>

            <!-- Mission Briefing Box -->
            <tr>
              <td style="padding: 0 28px 24px 28px;">
                <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color: #0d162c; border: 1px solid #263963; border-radius: 10px;">
                  <tr>
                    <td style="padding: 22px 24px;">
                      <p style="margin: 0 0 8px 0; font-family: 'Consolas', 'Courier New', monospace; font-size: 12px; letter-spacing: 1.4px; color: #f87171; text-transform: uppercase;">
                        ESTADO DE MISIÓN: SUSCRIPCIÓN CONFIRMADA
                      </p>
                      <h2 style="margin: 0 0 12px 0; font-size: 20px; color: #ffffff; font-weight: 700;">
                        ¡Despegamos juntos hacia el cosmos!
                      </h2>
                      <p style="margin: 0; font-size: 14px; line-height: 1.65; color: #cbd5e1;">
                        Cada entrega reúne lo más relevante de la exploración espacial, la astrofísica y la tecnología aeroespacial, explicado con rigor científico y lenguaje claro.
                      </p>
                    </td>
                  </tr>
                </table>
              </td>
            </tr>

            <!-- Telemetry Feature Grid -->
            <tr>
              <td style="padding: 0 28px 28px 28px;">
                <p style="margin: 0 0 14px 0; font-family: 'Consolas', 'Courier New', monospace; font-size: 12px; letter-spacing: 1.4px; color: #38bdf8; text-transform: uppercase;">
                  ¿QUÉ RECIBIRÁS EN TU RADAR?
                </p>

                <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
                  <tr>
                    <td width="50%" valign="top" style="padding: 0 6px 12px 0;">
                      <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color: #0c1428; border: 1px solid #1b2744; border-radius: 10px;">
                        <tr>
                          <td style="padding: 16px;">
                            <div style="font-family: 'Consolas', 'Courier New', monospace; font-size: 12px; color: #38bdf8; margin-bottom: 6px;">01 // MISIONES</div>
                            <div style="font-size: 14px; font-weight: 700; color: #ffffff; margin-bottom: 4px;">Lanzamientos y Sondas</div>
                            <div style="font-size: 13px; line-height: 1.55; color: #cbd5e1;">Seguimiento de Artemis, JWST, SpaceX, ESA y nuevas fronteras orbitales.</div>
                          </td>
                        </tr>
                      </table>
                    </td>
                    <td width="50%" valign="top" style="padding: 0 0 12px 6px;">
                      <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color: #0c1428; border: 1px solid #1b2744; border-radius: 10px;">
                        <tr>
                          <td style="padding: 16px;">
                            <div style="font-family: 'Consolas', 'Courier New', monospace; font-size: 12px; color: #38bdf8; margin-bottom: 6px;">02 // ECOSISTEMA</div>
                            <div style="font-size: 14px; font-weight: 700; color: #ffffff; margin-bottom: 4px;">Sector Espacial Local</div>
                            <div style="font-size: 13px; line-height: 1.55; color: #cbd5e1;">Novedades de CONAE, INVAP, satélites y talento científico argentino.</div>
                          </td>
                        </tr>
                      </table>
                    </td>
                  </tr>
                  <tr>
                    <td width="50%" valign="top" style="padding: 0 6px 0 0;">
                      <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color: #0c1428; border: 1px solid #1b2744; border-radius: 10px;">
                        <tr>
                          <td style="padding: 16px;">
                            <div style="font-family: 'Consolas', 'Courier New', monospace; font-size: 12px; color: #38bdf8; margin-bottom: 6px;">03 // EFEMÉRIDES</div>
                            <div style="font-size: 14px; font-weight: 700; color: #ffffff; margin-bottom: 4px;">Calendario Celeste</div>
                            <div style="font-size: 13px; line-height: 1.55; color: #cbd5e1;">Eclipses, lluvias de meteoros, conjunciones y tránsitos observables.</div>
                          </td>
                        </tr>
                      </table>
                    </td>
                    <td width="50%" valign="top" style="padding: 0 0 0 6px;">
                      <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color: #0c1428; border: 1px solid #1b2744; border-radius: 10px;">
                        <tr>
                          <td style="padding: 16px;">
                            <div style="font-family: 'Consolas', 'Courier New', monospace; font-size: 12px; color: #38bdf8; margin-bottom: 6px;">04 // OBSERVATORIO</div>
                            <div style="font-size: 14px; font-weight: 700; color: #ffffff; margin-bottom: 4px;">Astrofotografía</div>
                            <div style="font-size: 13px; line-height: 1.55; color: #cbd5e1;">Capturas destacadas del cielo profundo con ficha técnica y coordenadas.</div>
                          </td>
                        </tr>
                      </table>
                    </td>
                  </tr>
                </table>
              </td>
            </tr>

            <!-- CTA Button -->
            <tr>
              <td align="center" style="padding: 4px 28px 34px 28px;">
                <a
                  href="${siteUrl}"
                  target="_blank"
                  rel="noopener noreferrer"
                  style="display: inline-block; background-color: #d83933; color: #ffffff; text-decoration: none; font-size: 13px; font-weight: 700; letter-spacing: 1.4px; text-transform: uppercase; padding: 14px 32px; border-radius: 8px; border: 1px solid #ef4444;"
                >
                  Explorar el Portal JEO →
                </a>
              </td>
            </tr>

            <!-- Footer -->
            <tr>
              <td style="background-color: #050915; padding: 22px 28px; border-top: 1px solid #162038; text-align: center;">
                <p style="margin: 0 0 8px 0; font-size: 13px; color: #cbd5e1; line-height: 1.5;">
                  Sin spam. Solo ciencia, tecnología y divulgación espacial de alta calidad.
                </p>
                <p style="margin: 0 0 6px 0; font-size: 12px; color: #94a3b8;">
                  © ${year} Jóvenes en Órbita (JEO). Todos los derechos reservados.
                </p>
                <p style="margin: 0; font-size: 12px; color: #94a3b8;">
                  Contacto: <a href="mailto:jovenesenorbita@gmail.com" style="color: #38bdf8; text-decoration: none;">jovenesenorbita@gmail.com</a>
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
