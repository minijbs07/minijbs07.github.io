# Javier Barbero — portfolio

Portfolio de Javier Barbero. Desarrollado con React, Vite, GSAP y Lenis; publicado como sitio estático en GitHub Pages.

## Desarrollo

```bash
npm install
npm run dev
```

`npm run build` genera `dist/` y copia el resultado a la raíz del repositorio, que es la carpeta publicada por GitHub Pages. El código fuente está en `web/src/`, y las imágenes en `web/public/images/`.

La web usa la fuente del sistema en dispositivos Apple y Lucide para los iconos SVG. Respeta la preferencia de movimiento reducido. El editor de contenido del pie de página guarda cambios solo en el navegador; para publicarlos hay que exportar los datos, sustituir `web/src/data.json` y volver a compilar.
