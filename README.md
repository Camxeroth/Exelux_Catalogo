# EXELUX STORE — El lujo está en ti

Catálogo web estático (HTML, CSS y JavaScript) para **EXELUX STORE**.
Diseño negro + dorado, mobile-first, con filtros por categoría, ficha de producto,
carrusel de fotos/video y compra coordinada por WhatsApp.

## Enlace publicado

**https://exelux-store.vercel.app/**

Proyecto de Vercel: `exelux-store` (cuenta `camxeroth`).

## Estructura

- `site/` — sitio listo para publicar.
  - `index.html` — página principal.
  - `assets/data.js` — catálogo, precios, tallas, colores y enlaces de contacto.
  - `assets/app.js` — filtros, modal, carrusel, selección de talla/color y WhatsApp.
  - `assets/styles.css` — diseño y responsive.
  - `assets/img/` — imágenes AVIF/WebP responsive, logo, posters y favicons.
  - `assets/video/` — videos MP4 comprimidos (se cargan solo al reproducir).
  - `og-cover.jpg` — imagen para compartir en redes.
- `_tools/` — scripts de optimización de imágenes/videos y generación del OG (no se publican).
- Carpetas originales de fotos y videos: `camisetas a 20/`, `camisetas de 25/`, `chompas de 30/`, `pantalon ledawer 25/`, `buso galleta a 8/`, `busos de navidad a 10/`, `busos galleta a 10/`, `chaqueta 25/`, `chompa tipo hoodie 15/`, `corte sirena 15/`, `jeans baggy15/`, `jeans cargo 15/`, `sueteres con boton 12/`, `wailer 15/` y `logo/`.
- `_backups/calentador-2026-12-09/` — respaldo de las fotos y el video originales del Pantalón Ledawer.

## Datos de contacto

Están centralizados en `site/assets/data.js`:

```js
whatsapp: '593982179707',
email: 'exeluxstores@gmail.com',
```

Usa el WhatsApp en formato internacional sin espacios ni símbolos. El número
mostrado en el sitio se formatea automáticamente. Para cambiar el correo,
actualiza `email` y los enlaces `mailto:` de `site/index.html`.

## Probar en local

Desde la carpeta `site/`:

```bash
python -m http.server 4173
```

Luego abre `http://localhost:4173/`.

## Volver a publicar

Desde la carpeta `site/`:

```bash
npx vercel deploy --prod --yes --project exelux-store
```

## Notas del catálogo

- El catálogo tiene **27 productos**: 10 camisetas ($8–$20), 6 oversize ($25),
  3 busos y suéteres ($10–$15), 2 chompas jeans ($30), 1 chaqueta ($25) y
  5 pantalones ($15–$25).
- El **Pantalón Ledawer** es el calentador: 4 fotos, 1 video, tallas S/M/L y
  precio $25. La carpeta de origen es `pantalon ledawer 25/`.
- Los 10 productos nuevos salieron de sus carpetas originales: `buso galleta a 8`
  (camiseta térmica waffle), `busos galleta a 10` (térmica manga larga),
  `busos de navidad a 10` (buso de Navidad unisex de talla única), `chompa tipo
  hoodie 15`, `sueteres con boton 12`, `chaqueta 25`, `corte sirena 15`,
  `jeans baggy15`, `jeans cargo 15` y `wailer 15`. Cada carpeta se cargó como una
  pieza; las tallas se tomaron del `.txt` o de su nombre.
- Las fotos nuevas se optimizaron a 480/960 en AVIF y WebP, sin recortes, y se
  mantienen las originales sin modificar.
- Las carpetas originales no tenían exactamente la estructura de variantes
  solicitada; algunas fotos se reutilizaron/recortaron y los tonos acid-wash se
  asignaron de la forma más fiel posible. Conviene revisar especialmente
  Brillosa Blanca/Negra, Camuflada y Crema.
- Los videos se comprimieron a H.264 sin audio. El video de Ledawer se mantiene
  vertical a 576×1022; los videos anteriores se rotaron a 576×1024.
- Peso total del sitio: ~24 MB (antes ~89 MB). La carga inicial típica es
  menor a ~0,8 MB gracias a AVIF/WebP responsive, lazy-load y `preload="none"`
  en videos.

## Redes

- Instagram: https://www.instagram.com/exelux_store/
- TikTok: https://www.tiktok.com/@exelux.store
- WhatsApp: https://wa.me/593982179707
- Correo: exeluxstores@gmail.com
