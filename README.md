# DIVCODE — Sitio Web Corporativo

Sitio web bilingüe (`ES` / `EN`) de **DIVCODE** desarrollado sobre Vite, HTML5, CSS3, Bootstrap 5.3 y D3.js.

## Cómo abrir y ejecutar en Visual Studio Code

1. Abrí la carpeta del proyecto en **Visual Studio Code** (`Archivo > Abrir carpeta...`).
2. Si VS Code sugiere instalar las extensiones recomendadas, hacé clic en **Instalar** (`.vscode/extensions.json`).
3. Abrí la terminal integrada (`Ctrl + Ñ` o `Terminal > Nuevo terminal`) e instalá las dependencias una sola vez:
   ```bash
   npm install
   ```
4. Iniciá el servidor de desarrollo local (también podés usar `Ctrl + Shift + B` desde VS Code):
   ```bash
   npm run dev
   ```
5. Abrí `http://localhost:3000` en tu navegador.

## Comandos útiles

- `npm run dev` — Inicia el servidor local de desarrollo en el puerto `3000`.
- `npm run build` — Genera el build optimizado en `dist/` junto con `sitemap.xml` y `robots.txt`.
- `npm run preview` — Previsualiza localmente el resultado de `dist/`.
- `npm run lint` — Verifica tipos con TypeScript (`tsc --noEmit`).

## Dónde editar cada parte del sitio

- **`index.html`**: Estructura HTML completa, contenido de secciones, número de WhatsApp (`WHATSAPP_NUMBER`), ID de Google Analytics (`DIVCODE_GA4_ID`), diccionario de idiomas `TRANSLATIONS` (`es` y `en`), gráfico de crecimiento con D3.js y datos estructurados JSON-LD.
- **`index.css`**: Paleta de colores (`:root`), tipografía, estilos de secciones, animaciones al hacer scroll y efectos del botón flotante de WhatsApp (`.wa-floating-btn`).
- **`public/assets/aistudio/`**: Logo oficial y portada principal del Hero.
- **`src/assets/images/`**: Miniaturas de soluciones web y retratos de clientes en testimonios.
- **`robots.txt` y `src/utils/sitemap.ts`**: Reglas de rastreo y generación automática de `sitemap.xml`.
