# sorteos-web · Lecherazos

Frontend de Lecherazos: sorteos con ganador verificable, pago por Yape o Plin y panel de administración.
React 19 + Vite, sin framework de estilos. Contrato con el backend: `docs/CONTRATO-V2.md` del repo `sorteos-api`.

## Correr en local

```bash
npm install
npm run dev          # http://localhost:5173; /api y /uploads se pasan a http://localhost:8080
```

Para apuntar a otro backend en desarrollo: `VITE_BACKEND=http://otra-maquina:8080 npm run dev`.

```bash
npm test             # pruebas (algoritmo de verificación con vector fijo compartido con el backend)
npm run lint
npm run build
```

## Producción

La imagen Docker (nginx) sirve la SPA y hace de proxy de `/api/` y `/uploads/` hacia `api:8080`: una sola puerta y el mismo origen, sin CORS.
`VITE_API_ORIGIN` solo hace falta si la API vive en otro dominio. El despliegue completo está en `DESPLIEGUE.md` del repo `sorteos-api`.

## Lenguaje visual «Señal»

- Vacío casi negro, una sola señal (`--senal`, verde bioluminiscente) para las acciones, ámbar para «esperando» y la iridiscencia solo para lo tuyo y para el ganador.
- Unbounded (títulos y cifras), Geist (texto) y Geist Mono (códigos y etiquetas). Las fuentes van incluidas en el proyecto (`@fontsource`), sin depender de Google Fonts.
- Los estados llevan siempre texto y punto, nunca solo color. Con `prefers-reduced-motion` se apagan las animaciones.

## Piezas clave

| Archivo | Qué hace |
|---|---|
| `src/components/Cumulo.jsx` | El tablero como cúmulo de estrellas (espiral áurea en canvas). Dos capas, lupa táctil, búsqueda rápida del punto tocado. Aguanta 100 000 números. |
| `src/components/HojaPago.jsx` | Pago de uno o varios números con un solo Yape: datos para copiar, QR, código y foto del voucher. |
| `src/lib/verificacion.js` | Algoritmo `lecherazos-v1` y verificación de la firma BLS del faro drand, en el navegador. |
| `src/pages/Verificar.jsx` | Comprueba el resultado sin confiar en nuestro servidor. |
| `src/pages/admin/AdminPagos.jsx` | Bandeja de pagos con atajos de teclado (J/K, Enter, L). |
