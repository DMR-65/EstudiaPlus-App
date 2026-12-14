# Evidencia · Build y división de código

Fecha: 2026-12-14  
Comando: `npm run build` (TypeScript + Vite 6, Node 22).

## Antes de la EV3

```text
dist/assets/index-DSR72Rgx.js   1.096.247 bytes   (un solo chunk)
```

## Después de la EV3

```text
dist/assets/index-0cioBufb.js       73,02 kB │ gzip: 23,19 kB
dist/assets/react-0_wvCgdE.js       39,98 kB │ gzip: 14,50 kB
dist/assets/forms-Du6TGxjQ.js      131,07 kB │ gzip: 40,32 kB
dist/assets/mui-DU3tsF8L.js        462,84 kB │ gzip: 142,28 kB
dist/assets/TodayPage-B1fPC4rq.js   13,11 kB │ gzip:  5,24 kB
dist/assets/TasksPage-*.js          13,63 kB
dist/assets/EvaluationsPage-*.js    17,42 kB
dist/assets/CalendarPage-*.js       20,84 kB
dist/assets/SubjectsPage-*.js       10,55 kB
dist/assets/ProfilePage-*.js        12,61 kB
dist/assets/DashboardPage-*.js      11,72 kB
```

- El entry principal baja de ~1,1 MB a ~73 kB.
- Cada página se carga bajo demanda con `React.lazy` + `Suspense`.
- Los vendors de React, MUI y formularios se separan para cachear mejor.
- El build termina sin advertencias de tamaño de chunk.
- Lighthouse móvil: rendimiento 91.
