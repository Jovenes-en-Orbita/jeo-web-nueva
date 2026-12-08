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
  const safeCategory = article.categoryName
    ? escapeHtml(article.categoryName.trim())
    : "Noticias";
  const readTime =
    article.readTimeMinutes && article.readTimeMinutes > 0
      ? `${article.readTimeMinutes} min de lectura`
      : "Lectura breve";

  const articleUrl = `${siteUrl}/noticias/${encodeURIComponent(article.slug)}`;
  const logoUrl = `${siteUrl}/logo.webp`;
  const coverUrl = resolveCoverImageUrl(article.imageUrl, siteUrl);

  const coverSection = coverUrl
    ? `
                <div style="margin: 0 0 24px 0;">
                  <a href="${articleUrl}" target="_blank" rel="noopener noreferrer" style="display: block; text-decoration: none;">
                    <img
                      src="${escapeHtml(coverUrl)}"
                      alt="${safeTitle}"
                      width="500"
                      style="display: block; width: 100%; max-height: 280px; object-fit: cover; border-radius: 6px; border: 1px solid #e5e7eb;"
                    />
                  </a>
                </div>`
    : "";

  return `<!DOCTYPE html>
<html lang="es">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${safeTitle} — Jóvenes en Órbita</title>
  </head>
  <body style="margin: 0; padding: 0; background-color: #f4f5f7; font-family: 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color: #1f2937; -webkit-font-smoothing: antialiased;">
    <!-- Preheader -->
    <div style="display: none; max-height: 0; overflow: hidden; opacity: 0; mso-hide: all;">
      ${safeSummary}
    </div>

    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color: #f4f5f7; padding: 40px 16px;">
      <tr>
        <td align="center">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="max-width: 580px; background-color: #ffffff; border: 1px solid #e5e7eb; border-radius: 8px; overflow: hidden;">
            <!-- Header -->
            <tr>
              <td style="padding: 24px 40px 20px 40px; border-bottom: 1px solid #e5e7eb;">
                <table role="presentation" cellspacing="0" cellpadding="0" border="0">
                  <tr>
                    <td valign="middle" style="padding-right: 12px;">
                      <a href="${siteUrl}" target="_blank" rel="noopener noreferrer" style="display: block; text-decoration: none;">
                        <img
                          src="${escapeHtml(logoUrl)}"
                          alt="Jóvenes en Órbita"
                          width="36"
                          height="36"
                          style="display: block; width: 36px; height: 36px; border-radius: 50%; border: 0;"
                        />
                      </a>
                    </td>
                    <td valign="middle" style="font-size: 13px; font-weight: 700; letter-spacing: 2px; text-transform: uppercase; color: #0f172a;">
                      JÓVENES EN ÓRBITA
                    </td>
                  </tr>
                </table>
              </td>
            </tr>

            <!-- Body -->
            <tr>
              <td style="padding: 36px 40px 34px 40px;">
                <p style="margin: 0 0 10px 0; font-size: 12px; font-weight: 600; letter-spacing: 0.8px; text-transform: uppercase; color: #4b5563;">
                  ${safeCategory} · ${readTime}
                </p>

                <h1 style="margin: 0 0 10px 0; font-size: 24px; line-height: 1.3; font-weight: 700; color: #111827;">
                  ${safeTitle}
                </h1>

${coverSection}
                <p style="margin: 0 0 28px 0; font-size: 15px; line-height: 1.75; color: #374151;">
                  ${safeSummary}
                </p>

                <table role="presentation" cellspacing="0" cellpadding="0" border="0">
                  <tr>
                    <td>
                      <a
                        href="${articleUrl}"
                        target="_blank"
                        rel="noopener noreferrer"
                        style="display: inline-block; background-color: #0f172a; color: #ffffff; text-decoration: none; font-size: 14px; font-weight: 600; padding: 12px 24px; border-radius: 6px;"
                      >
                        Leer noticia completa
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
                  Recibiste este correo porque estás suscrito al boletín de Jóvenes en Órbita.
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
