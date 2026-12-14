# Checklist de autoauditoría ejecutada — Estudia+ EV3

La lista fijada antes de auditar está en `docs/checklist-autoauditoria.md` y se
mantuvo sin cambios. Este archivo registra la ejecución del 2026-12-14.

## A.5.17 · Información de autenticación

- [x] No existe formulario de contraseña.
- [x] El acceso se rotula «perfil local».
- [x] No hay tokens ni claves en `localStorage`.
- **Resultado:** excluido, con justificación en la SoA.

## A.5.15 · Control de acceso

- [x] El perfil local no guarda contraseñas.
- [x] «Salir de este dispositivo» elimina la sesión (prueba automatizada).
- [x] Se documenta el riesgo de equipo compartido en el perfil.
- **Resultado:** conformidad.

## A.8.24 · Uso de criptografía

- [x] Se inspeccionó que los datos están en texto claro en `localStorage`.
- [x] Solo se usan datos ficticios.
- [x] Riesgo aceptado y documentado.
- **Resultado:** conformidad con observación.

## A.8.13 · Respaldo de la información

- [x] Exportación de respaldo JSON.
- [x] Importación válida restaura datos (prueba automatizada).
- [x] Importación inválida se rechaza sin borrar datos (prueba automatizada).
- **Resultado:** conformidad.

## A.8.8 · Gestión de vulnerabilidades técnicas

- [x] `npm audit --audit-level=high`: `found 0 vulnerabilities`.
- [x] Sin avisos altos ni críticos pendientes.
- [x] CI ejecuta lint, pruebas, build y audit.
- **Resultado:** conformidad.

## A.8.29 · Pruebas de seguridad

- [x] `npm run test:json`: 47/47 aprobadas.
- [x] Lighthouse móvil: rendimiento 91, accesibilidad 93, buenas prácticas 96.
- [x] Prueba responsiva automatizada a 360 px.
- **Resultado:** conformidad. Capturas manuales de 768/1280 quedan a cargo del autor.

## A.5.34 · Privacidad y protección de datos personales

- [x] El fetch de feriados no envía datos del estudiante.
- [x] Los datos de demostración son ficticios.
- [x] Prueba automatizada verifica que no hay contraseñas en el almacenamiento.
- [x] Inspección de red documentada en `docs/qa/evidencias/devtools.md`.
- **Resultado:** conformidad. Captura manual de DevTools pendiente del autor.

## A.8.9 · Gestión de la configuración

- [x] Dockerfile multi-etapa, nginx no root y healthchecks.
- [x] Compose separa `web` y `data`, con red interna.
- [x] `.env.example` versionado y `.env` ignorado.
- [x] `docker compose up -d --build` levanta ambos servicios `healthy`.
- [x] `/healthz` responde `ok` y `/api/feriados/2026/CL` devuelve 18 feriados.
- **Resultado:** conformidad.

## Roles y objetividad

- Auditor y auditado: Daniel Molina.
- Salvaguardas aplicadas: criterios fijados antes de ejecutar, evidencia
  reproducible, separación temporal entre construcción y auditoría, registro de
  hallazgos desfavorables y declaración explícita de uso de IA.
