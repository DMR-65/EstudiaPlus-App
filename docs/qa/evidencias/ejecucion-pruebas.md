# Evidencia · Ejecución de pruebas

Fecha: 2026-12-14  
Comando: `npm run test:json`  
Resultado: **47 de 47 pruebas aprobadas**, 28 archivos de prueba.

El reporte legible por máquina queda en `docs/qa/ejecucion.json` y se publica
como artefacto de CI junto con el anexo.

## Cobertura funcional de la entrega

| Área | Archivo | Estado |
| --- | --- | --- |
| Planificador (5 escenarios + casos límite) | `src/features/planner/planner.test.ts` | Aprobado |
| Validación de minutos y disponibilidad | `src/features/planner/plannerSchema.test.ts` | Aprobado |
| Pantalla Hoy: carga, error, feriado y disponibilidad | `src/features/today/TodayPage.test.tsx` | Aprobado |
| Servicio de feriados: éxito, 401, 500 y red | `src/services/holidays.service.test.ts` | Aprobado |
| Respaldo: exportar, importar y migrar v1 | `src/services/backup.service.test.ts` | Aprobado |
| Navegación inferior y agenda a 360 px | `src/features/app/AppShell.responsive.test.tsx` | Aprobado |
| Perfil local sin contraseña | `src/features/auth/auth.test.tsx` | Aprobado |
| Regresión de asignaturas, tareas, evaluaciones, calendario y perfil | `src/features/**/*.test.tsx` | Aprobado |
| Lógica académica y navegación | `src/utils/academic.test.ts`, `src/components/layout/navigation.test.tsx` | Aprobado |

## Ajuste de entorno

Vitest 5 se ejecuta con Node 22, `maxWorkers: 2` y `testTimeout: 120000` para
evitar falsos negativos por contención de CPU al renderizar MUI y cargar rutas
diferidas en paralelo.

## Auditoría de dependencias

```text
> npm audit --audit-level=high
found 0 vulnerabilities
```

Salida completa en `docs/qa/evidencias/npm-audit.txt`.
