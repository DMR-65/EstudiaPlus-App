# Plan de pruebas — Estudia+ EV3

Fijado el 2026-12-14 antes de ejecutar la auditoría.
Resultados en `docs/qa/ejecucion.json` y en el anexo.

| ID | Caso | Tipo | Control | Esperado | Auto | Archivo |
| --- | --- | --- | --- | --- | --- | --- |
| TC-01 | planificarHoy reparte los minutos disponibles según prioridad y vencimiento | unitaria | A.8.29 | La actividad vencida aparece primero, la suma asignada no supera 120 min y el excedente queda informado. | Sí | `src/features/planner/planner.test.ts` |
| TC-02 | Sin disponibilidad no se asigna tiempo y todo queda como excedente | unitaria | A.8.29 | Cada actividad recibe 0 minutos, el plan queda vacío y el excedente equivale al total pendiente. | Sí | `src/features/planner/planner.test.ts` |
| TC-03 | Una actividad vencida recibe prioridad y minutos completos | unitaria | A.8.29 | La tarea vencida se planifica primero con sus 45 min; la futura recibe como máximo los 15 min restantes. | Sí | `src/features/planner/planner.test.ts` |
| TC-04 | Más minutos pendientes que disponibles genera excedente visible | unitaria | A.8.29 | Se asignan 30 min como máximo y el excedente es mayor que cero. | Sí | `src/features/planner/planner.test.ts` |
| TC-05 | En feriado el planificador no asigna estudio | unitaria | A.8.29 | isHoliday es verdadero, la disponibilidad efectiva es 0 y no hay actividades planificadas. | Sí | `src/features/planner/planner.test.ts` |
| TC-06 | El esquema Zod rechaza minutos estimados inválidos | unitaria | A.8.29 | Solo se aceptan enteros entre 1 y 1440; el resto produce un mensaje comprensible. | Sí | `src/features/planner/plannerSchema.test.ts` |
| TC-07 | Hoy muestra el plan y el feriado cuando el fetch responde | integracion | A.8.29 | Se muestran los minutos disponibles, las actividades y el feriado sin errores de consola. | Sí | `src/features/today/TodayPage.test.tsx` |
| TC-08 | Hoy muestra estado de carga mientras consulta feriados | integracion | A.8.29 | Se muestra un estado de carga comprensible y la vista no bloquea el resto del contenido. | Sí | `src/features/today/TodayPage.test.tsx` |
| TC-09 | Un error 401 o 500 de feriados se informa de forma comprensible | integracion | A.8.29 | El usuario ve un mensaje específico y puede reintentar; el plan local sigue disponible. | Sí | `src/services/holidays.service.test.ts` |
| TC-10 | La disponibilidad semanal se guarda y alimenta el plan | integracion | A.8.13 | El valor persiste en localStorage y planificarHoy lo usa como disponibilidad del día. | Sí | `src/features/today/TodayPage.test.tsx` |
| TC-11 | El respaldo exporta e importa los datos validados | integracion | A.8.13 | El respaldo válido restaura los datos; el inválido se rechaza con mensaje sin borrar la información actual. | Sí | `src/services/backup.service.test.ts` |
| TC-12 | A 360 px aparece la barra inferior y el calendario abre en agenda | responsiva / usabilidad | A.8.29 | Se muestra la navegación inferior y la vista de agenda está seleccionada por defecto. | Sí | `src/features/app/AppShell.responsive.test.tsx` |
| TC-13 | El perfil local no guarda contraseñas y el cierre limpia la sesión | seguridad | A.5.15 y A.5.34 | No existe campo de contraseña en localStorage y la sesión desaparece al salir. | Sí | `src/features/auth/auth.test.tsx` |
| TC-14 | npm audit no reporta avisos altos ni críticos | seguridad | A.8.8 | 0 avisos altos y 0 críticos; cualquier aviso restante queda aceptado con justificación. | Manual | `docs/qa/evidencias/npm-audit.txt` |
| TC-15 | Lighthouse móvil cumple los umbrales sobre el build de producción | responsiva / usabilidad | A.8.29 | Accesibilidad >= 90, Buenas prácticas >= 90 y Rendimiento >= 80. | Manual | `docs/evidencias/lighthouse.html` |
| TC-16 | DevTools no muestra secretos ni datos sensibles en red o almacenamiento | seguridad | A.8.15 y A.5.34 | No hay tokens, contraseñas ni claves; solo datos académicos ficticios y la preferencia de perfil local. | Manual | `docs/qa/evidencias/devtools.md` |
| TC-17 | Las vistas no desbordan horizontalmente a 360, 768 y 1280 px | responsiva / usabilidad | A.8.29 | Ninguna vista produce scroll horizontal del body; las tablas o calendarios usan scroll propio. | Manual | `docs/evidencias/responsive.md` |
