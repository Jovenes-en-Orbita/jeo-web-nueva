export interface NewsNotificationArticle {
  title: string;
  summary: string;
  slug: string;
  imageUrl?: string | null;
  author?: string | null;
  readTimeMinutes?: number | null;
  categoryName?: string | null;
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function resolveCoverImageUrl(
  imageUrl: string | null | undefined,
  siteUrl: string,
): string | null {
  if (!imageUrl || !imageUrl.trim()) return null;
  const trimmed = imageUrl.trim();
  // Email clients (Gmail, Outlook) strip or fail to render SVG images
  if (/\.svg(\?.*)?$/i.test(trimmed)) return null;
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  const base = siteUrl.replace(/\/+$/, "");
  const path = trimmed.startsWith("/") ? trimmed : `/${trimmed}`;
  return `${base}${path}`;
}

export function buildNewsNotificationHtml(options: {
  article: NewsNotificationArticle;
  siteUrl?: string;
  year?: number;
}): string {
  const siteUrl = (
    options.siteUrl || "https://www.jovenesenorbita.com.ar"
  ).replace(/\/+$/, "");
  const year = options.year ?? new Date().getFullYear();
  const { article } = options;

  const safeTitle = escapeHtml(article.title);
  const safeSummary = escapeHtml(article.summary);
  const safeAuthor = escapeHtml(article.author?.trim() || "Equipo JEO");
  const safeCategory = article.categoryName
    ? escapeHtml(article.categoryName.trim())
    : "ACTUALIDAD ESPACIAL";
  const readTime =
    article.readTimeMinutes && article.readTimeMinutes > 0
      ? `${article.readTimeMinutes} MIN DE LECTURA`
      : "LECTURA BREVE";

  const articleUrl = `${siteUrl}/noticias/${encodeURIComponent(article.slug)}`;
  const coverUrl = resolveCoverImageUrl(article.imageUrl, siteUrl);

  const coverSection = coverUrl
    ? `
            <!-- Cover Image -->
            <tr>
              <td style="padding: 0 28px 20px 28px;">
                <a href="${articleUrl}" target="_blank" rel="noopener noreferrer" style="display: block; text-decoration: none;">
                  <img
                    src="${escapeHtml(coverUrl)}"
                    alt="${safeTitle}"
                    width="564"
                    style="display: block; width: 100%; max-height: 300px; object-fit: cover; border-radius: 12px; border: 1px solid #1e2d4f;"
                  />
                </a>
              </td>
            </tr>`
    : "";

  return `<!DOCTYPE html>
<html lang="es">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${safeTitle} — Jóvenes en Órbita</title>
  </head>
  <body style="margin: 0; padding: 0; background-color: #030612; font-family: 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color: #e2e8f0; -webkit-font-smoothing: antialiased;">
    <!-- Preheader -->
    <div style="display: none; max-height: 0; overflow: hidden; opacity: 0; mso-hide: all;">
      ${safeSummary}
    </div>

    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color: #030612; padding: 32px 12px;">
      <tr>
        <td align="center">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="max-width: 620px; background-color: #080e1f; border-radius: 16px; overflow: hidden; border: 1px solid #1e293b; box-shadow: 0 24px 60px rgba(0, 0, 0, 0.65);">
            <!-- Telemetry Top Bar -->
            <tr>
              <td style="background: linear-gradient(90deg, #0b132b 0%, #161b3a 50%, #0b132b 100%); padding: 12px 28px; border-bottom: 1px solid #1e293b;">
                <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
                  <tr>
                    <td style="font-family: 'Consolas', 'Courier New', monospace; font-size: 12px; letter-spacing: 1.4px; color: #38bdf8; text-transform: uppercase;">
                      ● NUEVA NOTICIA // ÓRBITA SEMANAL
                    </td>
                    <td align="right" style="font-family: 'Consolas', 'Courier New', monospace; font-size: 12px; letter-spacing: 1px; color: #94a3b8;">
                      ${readTime}
                    </td>
                  </tr>
                </table>
              </td>
            </tr>

            <!-- Header -->
            <tr>
              <td style="padding: 34px 28px 22px 28px; background: radial-gradient(circle at 50% 0%, #1d2654 0%, #080e1f 75%);">
                <div style="display: inline-block; padding: 5px 12px; border-radius: 999px; border: 1px solid rgba(56, 189, 248, 0.35); background-color: rgba(56, 189, 248, 0.08); color: #7dd3fc; font-family: 'Consolas', 'Courier New', monospace; font-size: 12px; letter-spacing: 1.3px; text-transform: uppercase; margin-bottom: 16px;">
                  ${safeCategory}
                </div>
                <h1 style="margin: 0 0 12px 0; font-size: 26px; line-height: 1.25; font-weight: 800; color: #ffffff;">
                  ${safeTitle}
                </h1>
                <p style="margin: 0; font-family: 'Consolas', 'Courier New', monospace; font-size: 12px; color: #94a3b8; letter-spacing: 0.8px; text-transform: uppercase;">
                  POR ${safeAuthor}
                </p>
              </td>
            </tr>
${coverSection}
            <!-- Brief Reading Card -->
            <tr>
              <td style="padding: 0 28px 26px 28px;">
                <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color: #0d162c; border: 1px solid #263963; border-radius: 10px;">
                  <tr>
                    <td style="padding: 22px 24px;">
                      <p style="margin: 0 0 10px 0; font-family: 'Consolas', 'Courier New', monospace; font-size: 12px; letter-spacing: 1.4px; color: #38bdf8; text-transform: uppercase;">
                        RESUMEN DE LECTURA
                      </p>
                      <p style="margin: 0; font-size: 15px; line-height: 1.7; color: #e2e8f0;">
                        ${safeSummary}
                      </p>
                    </td>
                  </tr>
                </table>
              </td>
            </tr>

            <!-- CTA Button -->
            <tr>
              <td align="center" style="padding: 2px 28px 34px 28px;">
                <a
                  href="${articleUrl}"
                  target="_blank"
                  rel="noopener noreferrer"
                  style="display: inline-block; background-color: #d83933; color: #ffffff; text-decoration: none; font-size: 13px; font-weight: 700; letter-spacing: 1.4px; text-transform: uppercase; padding: 14px 32px; border-radius: 8px; border: 1px solid #ef4444;"
                >
                  Leer noticia completa →
                </a>
              </td>
            </tr>

            <!-- Footer -->
            <tr>
              <td style="background-color: #050915; padding: 22px 28px; border-top: 1px solid #162038; text-align: center;">
                <p style="margin: 0 0 8px 0; font-size: 13px; color: #cbd5e1; line-height: 1.5;">
                  Recibiste este correo porque estás suscrito al boletín de <strong>Jóvenes en Órbita</strong>.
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
