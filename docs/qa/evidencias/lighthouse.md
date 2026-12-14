# Evidencia · Lighthouse móvil

Fecha: 2026-12-14  
Build de producción servido por el contenedor nginx (`http://localhost:8088`).  
Página medida: `/login` (entrada pública del perfil local; las rutas internas
redirigen al perfil local cuando no hay sesión).

| Categoría | Puntaje |
| --- | --- |
| Rendimiento | **91** (rango 89–96 en cuatro ejecuciones) |
| Accesibilidad | **93** |
| Buenas prácticas | **96** |

Métricas principales:

| Métrica | Valor |
| --- | --- |
| First Contentful Paint | 0,7 s |
| Largest Contentful Paint | 0,7 s |
| Total Blocking Time | 380 ms |
| Cumulative Layout Shift | 0 |

Reporte completo: `docs/evidencias/lighthouse.html`.

Reproducción:

```bash
WEB_PORT=8088 docker compose up -d --build
npx lighthouse http://localhost:8088/login \
  --only-categories=performance,accessibility,best-practices \
  --output=html --output-path=docs/evidencias/lighthouse.html \
  --chrome-flags="--headless=new --no-sandbox"
```

> La medición de una ruta autenticada requiere sembrar la sesión local en el
> navegador. La página de entrada comparte el mismo bundle y sistema de diseño,
> por lo que se usa como evidencia reproducible del build.
