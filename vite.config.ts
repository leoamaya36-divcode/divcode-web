import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {defineConfig} from 'vite';
import {buildRobotsTxt, buildSitemapXml, normalizeBaseUrl} from './src/utils/sitemap';

function getRequestBaseUrl(
  headers: Record<string, string | string[] | undefined>,
): string {
  const envUrl = normalizeBaseUrl(process.env.APP_URL, '');
  if (envUrl) {
    return envUrl;
  }

  const forwardedHost = headers['x-forwarded-host'];
  const hostHeader = headers.host;
  const host = Array.isArray(forwardedHost)
    ? forwardedHost[0]
    : forwardedHost || (Array.isArray(hostHeader) ? hostHeader[0] : hostHeader);

  if (!host) {
    return 'http://localhost:3000';
  }

  const forwardedProto = headers['x-forwarded-proto'];
  const protoRaw = Array.isArray(forwardedProto)
    ? forwardedProto[0]
    : forwardedProto;
  const proto =
    protoRaw ||
    (host.startsWith('localhost') || host.startsWith('127.0.0.1') ? 'http' : 'https');

  return normalizeBaseUrl(`${proto}://${host}`);
}

export default defineConfig(() => {
  const indexHtmlPath = path.resolve(__dirname, 'index.html');
  const robotsTxtPath = path.resolve(__dirname, 'robots.txt');

  return {
    plugins: [
      react(),
      tailwindcss(),
      {
        name: 'automated-xml-sitemap',
        configureServer(server): void {
          server.middlewares.use((req, res, next) => {
            const requestPath = (req.url || '').split('?')[0];
            if (requestPath !== '/sitemap.xml' && requestPath !== '/robots.txt') {
              next();
              return;
            }

            try {
              const baseUrl = getRequestBaseUrl(req.headers);

              if (requestPath === '/robots.txt') {
                const templateContent = fs.existsSync(robotsTxtPath)
                  ? fs.readFileSync(robotsTxtPath, 'utf-8')
                  : undefined;
                const robotsTxt = buildRobotsTxt({baseUrl, templateContent});

                res.statusCode = 200;
                res.setHeader('Content-Type', 'text/plain; charset=utf-8');
                res.setHeader('Cache-Control', 'no-cache');
                if (req.method === 'HEAD') {
                  res.end();
                  return;
                }
                res.end(robotsTxt);
                return;
              }

              const htmlContent = fs.readFileSync(indexHtmlPath, 'utf-8');
              const stats = fs.statSync(indexHtmlPath);
              const xml = buildSitemapXml({
                htmlContent,
                baseUrl,
                lastModified: stats.mtime.toISOString(),
              });

              res.statusCode = 200;
              res.setHeader('Content-Type', 'application/xml; charset=utf-8');
              res.setHeader('Cache-Control', 'no-cache');
              if (req.method === 'HEAD') {
                res.end();
                return;
              }
              res.end(xml);
            } catch (err) {
              next(err);
            }
          });
        },
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(__dirname, 'dist');
          if (!fs.existsSync(distDir) || !fs.existsSync(indexHtmlPath)) {
            return;
          }

          const htmlContent = fs.readFileSync(indexHtmlPath, 'utf-8');
          const stats = fs.statSync(indexHtmlPath);
          const baseUrl = normalizeBaseUrl(
            process.env.APP_URL || process.env.VITE_APP_URL,
            'https://divcode.com.ar',
          );
          const xml = buildSitemapXml({
            htmlContent,
            baseUrl,
            lastModified: stats.mtime.toISOString(),
          });

          const templateContent = fs.existsSync(robotsTxtPath)
            ? fs.readFileSync(robotsTxtPath, 'utf-8')
            : undefined;
          const robotsTxt = buildRobotsTxt({baseUrl, templateContent});

          fs.writeFileSync(path.resolve(distDir, 'sitemap.xml'), xml, 'utf-8');
          fs.writeFileSync(path.resolve(distDir, 'robots.txt'), robotsTxt, 'utf-8');
        },
      },
      // Copies src/assets into dist/ so root-relative URLs like
      // "/src/assets/images/..." (e.g. generate_image output) still resolve
      // in production builds. Do not remove.
      {
        name: 'copy-unbundled-src-assets',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(__dirname, 'dist');
          const srcAssets = path.resolve(__dirname, 'src/assets');
          const distAssets = path.resolve(distDir, 'src/assets');
          if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, {recursive: true, force: true});
          }
        },
      },
    ],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
