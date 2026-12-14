# Arquitectura por capas — Estudia+

```text
┌──────────────────────────────────────────────────────────────┐
│ Presentación (React + MUI)                                   │
│ pages/features · componentes · layouts · rutas diferidas     │
└───────────────┬──────────────────────────────────────────────┘
                │ hooks y contexto
┌───────────────▼──────────────────────────────────────────────┐
│ Aplicación / dominio                                         │
│ AppDataContext · planificarHoy · validaciones Zod            │
│ AuthContext (perfil local) · feedback                        │
└───────────────┬──────────────────────────────────────────────┘
                │ repositorios y servicios
┌───────────────▼──────────────────────────────────────────────┐
│ Infraestructura                                              │
│ localStorage · backup JSON · fetch de feriados · HTTP        │
└───────────────┬──────────────────────────────────────────────┘
                │ HTTP / archivos
┌───────────────▼──────────────────────────────────────────────┐
│ Despliegue                                                   │
│ nginx (estático + proxy /api/feriados) → servicio data       │
│ Docker multietapa · red interna · healthchecks               │
└──────────────────────────────────────────────────────────────┘
```

## Flujo de la pantalla Hoy

1. `TodayPage` lee `data` desde `AppDataContext`.
2. `useHolidays(year)` consulta `fetchHolidays` con estados loading/error/success.
3. `planificarHoy` recibe tareas, evaluaciones, disponibilidad y feriados.
4. La función pura devuelve el plan con minutos asignados y excedente.
5. La vista pinta el plan, el estado del feriado y la disponibilidad.
6. `updateAvailability` persiste la disponibilidad y recalcula el plan.

## Límites de confianza

- El navegador es el límite de confianza: los datos académicos son locales.
- El servicio de datos no recibe datos del estudiante.
- No hay backend de autenticación ni secretos en el frontend.
