export interface BuildSitemapOptions {
  htmlContent: string;
  baseUrl: string;
  lastModified?: string;
}

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export function normalizeBaseUrl(rawUrl: string | undefined, fallbackUrl = 'https://divcode.com.ar'): string {
  const candidate = (rawUrl || '').trim();
  if (!candidate || candidate === 'MY_APP_URL' || !/^https?:\/\//i.test(candidate)) {
    return fallbackUrl.replace(/\/+$/, '');
  }
  return candidate.replace(/\/+$/, '');
}

export function extractSectionIdsFromHtml(htmlContent: string): string[] {
  const sectionPattern = /<section\b[^>]*\bid=["']([^"']+)["'][^>]*>/gi;
  const seen = new Set<string>();
  const sectionIds: string[] = [];

  let match: RegExpExecArray | null;
  while ((match = sectionPattern.exec(htmlContent)) !== null) {
    const id = (match[1] || '').trim();
    if (id && !seen.has(id)) {
      seen.add(id);
      sectionIds.push(id);
    }
  }

  return sectionIds;
}

export function buildSitemapXml({
  htmlContent: _htmlContent,
  baseUrl,
  lastModified,
}: BuildSitemapOptions): string {
  const cleanBaseUrl = normalizeBaseUrl(baseUrl);
  const lastModDate = (lastModified || new Date().toISOString()).slice(0, 10);
  const spanishUrl = `${cleanBaseUrl}/`;
  const englishUrl = `${cleanBaseUrl}/?lang=en`;

  const hreflangLinks = [
    `    <xhtml:link rel="alternate" hreflang="es" href="${escapeXml(spanishUrl)}" />`,
    `    <xhtml:link rel="alternate" hreflang="es-AR" href="${escapeXml(spanishUrl)}" />`,
    `    <xhtml:link rel="alternate" hreflang="en" href="${escapeXml(englishUrl)}" />`,
    `    <xhtml:link rel="alternate" hreflang="x-default" href="${escapeXml(spanishUrl)}" />`,
  ].join('\n');

  const imageEntries = [
    {
      loc: `${cleanBaseUrl}/assets/aistudio/divcode-portada_db6c2a52.webp`,
      title: 'DIVCODE - Desarrollo Web y Marketing Digital en Mendoza',
    },
    {
      loc: `${cleanBaseUrl}/assets/aistudio/divcode-logo_41ca1d5f.png`,
      title: 'Logo oficial de DIVCODE Agencia Digital',
    },
  ]
    .map(
      (img) => `    <image:image>
      <image:loc>${escapeXml(img.loc)}</image:loc>
      <image:title>${escapeXml(img.title)}</image:title>
    </image:image>`,
    )
    .join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset
  xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
  xmlns:xhtml="http://www.w3.org/1999/xhtml"
  xmlns:image="http://www.google.com/schemas/sitemap-image/1.1"
>
  <url>
    <loc>${escapeXml(spanishUrl)}</loc>
    <lastmod>${escapeXml(lastModDate)}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>1.0</priority>
${hreflangLinks}
${imageEntries}
  </url>
  <url>
    <loc>${escapeXml(englishUrl)}</loc>
    <lastmod>${escapeXml(lastModDate)}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.9</priority>
${hreflangLinks}
  </url>
</urlset>
`;
}

export interface BuildRobotsTxtOptions {
  baseUrl: string;
  templateContent?: string;
}

export function buildRobotsTxt({
  baseUrl,
  templateContent,
}: BuildRobotsTxtOptions): string {
  const cleanBaseUrl = normalizeBaseUrl(baseUrl);
  const sitemapLine = `Sitemap: ${cleanBaseUrl}/sitemap.xml`;

  if (templateContent && templateContent.trim().length > 0) {
    if (/^Sitemap:\s*.*$/im.test(templateContent)) {
      return `${templateContent.replace(/^Sitemap:\s*.*$/im, sitemapLine).trimEnd()}\n`;
    }
    return `${templateContent.trimEnd()}\n\n${sitemapLine}\n`;
  }

  return `# Configuración de rastreo para motores de búsqueda - DIVCODE
User-agent: *
Allow: /
Allow: /sitemap.xml
Allow: /assets/
Allow: /src/assets/

# Rutas internas excluidas del rastreo
Disallow: /.aistudio/
Disallow: /node_modules/

# Sitemap XML automatizado
${sitemapLine}
`;
}
