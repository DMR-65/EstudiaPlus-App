# Estudia+

Aplicación web local-first para organizar asignaturas, tareas, evaluaciones,
calendario y **disponibilidad de estudio**. La pantalla **Hoy** reparte los
minutos reales del día entre lo más urgente, avisa si es feriado y permite
editar la disponibilidad semanal.

Proyecto de la Evaluación 3: incluye pruebas automatizadas, auditoría ISO/IEC
27001, Docker en tres niveles, CI y evidencia reproducible.

## Requisitos

- Node.js 22.12 o superior (`nvm use` lee `.nvmrc`).
- npm.
- Docker (opcional, para el despliegue reproducible).
- Chrome o Chromium (solo para regenerar el informe PDF).

## Inicio rápido

```bash
source ~/.nvm/nvm.sh
nvm use
npm ci
npm run dev
```

Abre la URL que indica Vite (normalmente `http://localhost:5173`). La aplicación
pide un **nombre para el perfil local**; no hay contraseña ni autenticación real.
Los datos de demostración son ficticios y se guardan en el navegador.

## Scripts

```bash
npm run dev          # servidor de desarrollo
npm run build        # typecheck + build de producción
npm run preview      # vista previa del build
npm run lint         # ESLint
npm run typecheck    # TypeScript sin emitir
npm test             # Vitest en modo watch
npm run test:run     # Vitest una vez
npm run test:json    # Vitest + docs/qa/ejecucion.json
npm run audit        # npm audit --audit-level=high
npm run docs:annex   # docs/anexo-ev3.html, plan-pruebas.md y soa.md
npm run docs:report  # docs/informe-ev3.html y PDF con Chrome
npm run lighthouse   # Lighthouse móvil (requiere `npm run preview` en otra terminal)
```

## Funcionalidad

- **Hoy:** plan del día, minutos disponibles/planificados/libres/excedente,
  actividades ordenadas y edición de disponibilidad semanal.
- **Planificador puro:** prioriza vencidas, luego fecha y prioridad; no supera
  la disponibilidad; informa el excedente; no asigna estudio en feriados.
- **Feriados:** fetch configurable con estados de carga, error y reintento; caché
  en memoria; servicio de datos en Docker.
- **Minutos estimados:** validados con Zod en tareas y evaluaciones.
- **Perfil local:** sin contraseña; salida explícita del dispositivo.
- **Respaldo:** exportación e importación JSON validada con comprobaciones de estructura y migración; migración de
  datos v1 a v2.
- **CRUD** de asignaturas, tareas y evaluaciones; calendario mensual, semanal y
  agenda; promedio y estadísticas.
- **Responsive:** barra inferior en móvil y agenda por defecto en pantallas
  pequeñas.
- **Rendimiento:** rutas diferidas con `React.lazy`; bundle inicial reducido.

## Estructura

```text
src/
  app/          rutas, tema y composición
  components/   comunes, layout, navegación inferior y feedback
  data/         datos ficticios iniciales (4° Medio)
  features/     auth, app-data, planner, today, holidays, tareas, etc.
  services/     almacenamiento, respaldo, HTTP y feriados
  test/         setup y utilidades de pruebas
  types/        tipos y enums del dominio
  utils/        fechas, constantes y lógica académica
docs/           informe, anexo, SoA, plan de pruebas y evidencias
docker/data/    servicio de datos de feriados
scripts/        generadores de anexo e informe
```

## Configuración

Copia `.env.example` a `.env` si necesitas cambiar la fuente de feriados:

```bash
VITE_HOLIDAYS_API_URL=/api/feriados
```

- En desarrollo y Docker se usa el proxy `/api/feriados`.
- Sin proxy, apunta a `https://date.nager.at/api/v3/PublicHolidays`.
- El servicio de datos sirve años precargados en `public/data/feriados/`.

## Docker en tres niveles

### Nivel 1 · imagen estática

```bash
docker build -t estudia-plus-web:ev3 .
docker run --rm -p 8088:8080 estudia-plus-web:ev3
```

Build multietapa Node 22 + nginx sin privilegios, escuchando en `8080`.

### Nivel 2 · aplicación + datos

```bash
docker compose up -d --build
```

El compose crea la red interna `estudia-plus_internal`, el servicio `data` con
los feriados (sin publicar su puerto) y `web` con nginx.

### Nivel 3 · proxy y endurecimiento

Incluido en `compose.yaml` y `nginx.conf`:

- nginx proxya `/api/feriados/` hacia `data:8090`.
- `read_only`, `cap_drop: ALL`, `no-new-privileges` y healthchecks.
- Cabeceras CSP, `X-Frame-Options`, `Referrer-Policy` y `Permissions-Policy`.
- `WEB_PORT` permite cambiar el puerto del host:

```bash
WEB_PORT=8088 docker compose up -d
curl -fsS http://localhost:8088/healthz
curl -fsS http://localhost:8088/api/feriados/2026/CL
```

Evidencia: `docs/qa/evidencias/docker.md`.

## Calidad y seguridad

```bash
npm run lint
npm run typecheck
npm run test:run
npm run build
npm run audit
```

- **47 pruebas** automatizadas en 14 archivos.
- `npm audit`: **0 vulnerabilidades**.
- Lighthouse móvil sobre el build: rendimiento **91**, accesibilidad **93**,
  buenas prácticas **96**.
- CI en `.github/workflows/ci.yml`: lint, typecheck, pruebas, build, audit,
  anexo, artefactos y validación de Docker.

## Documentación de la entrega

- `docs/informe-ev3.pdf`: informe de auditabilidad.
- `docs/informe-ev3.html`: misma versión en HTML.
- `docs/anexo-ev3.html`: anexo autogenerado y autocontenido.
- `docs/qa/plan-pruebas.json` y `docs/plan-pruebas.md`: 17 casos fijados antes
  de ejecutar.
- `docs/qa/soa.json` y `docs/soa.md`: 8 controles ISO/IEC 27001:2022.
- `docs/checklist-autoauditoria.md`: lista de verificación.
- `docs/decisiones.md`: ADR de alcance y seguridad.
- `docs/diagrama-capas.md`: arquitectura por capas.
- `docs/qa/ejecucion.json`: resultados de Vitest.
- `docs/qa/evidencias/`: audit, Docker, Lighthouse, responsive y DevTools.

## Persistencia y privacidad

Se guarda en `localStorage`:

- `estudia-plus:data:v1`: perfil, asignaturas, tareas, evaluaciones y
  disponibilidad (versión de datos 2).
- `estudia-plus:session:v1`: nombre visible y fecha de entrada.

No se guardan contraseñas ni tokens. La aplicación no envía datos académicos a
un servidor: el único fetch externo consulta feriados públicos de Chile sin
datos del estudiante. Ver A.5.34 en `docs/soa.md`.

## Alcance y limitaciones

- Sin autenticación real, backend multiusuario ni sincronización en la nube.
- Los datos son ficticios; con datos reales se requeriría cifrado y control de
  acceso.
- La prueba de usabilidad con tres personas y las capturas manuales de 768/1280
  px deben completarlas el autor; no se simulan en el repositorio.
- Los commits y capturas de pantalla forman parte de la entrega del estudiante.

## Uso de IA

Se utilizó asistencia de IA para revisar el enunciado, proponer arquitectura y
generar borradores de código y documentación. El autor revisó, ejecutó y validó
cada cambio con lint, typecheck, pruebas, build, Docker y Lighthouse.
