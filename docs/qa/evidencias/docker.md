# Evidencia · Docker en tres niveles

Fecha: 2026-12-14  
Entorno: macOS, Docker 29.1.3 (Rancher Desktop), Node 22.24.0.

## Nivel 1 · Imagen estática

```bash
docker build -t estudia-plus-web:ev3 .
docker run --rm -p 8088:8080 estudia-plus-web:ev3
```

La imagen usa una etapa Node 22 para compilar y una etapa
`nginxinc/nginx-unprivileged:1.27-alpine` para servir. No ejecuta como root y
escucha en el puerto 8080.

## Nivel 2 · Aplicación + servicio de datos

```bash
docker compose up -d --build
```

`compose.yaml` declara `web` y `data` en la red interna `estudia-plus_internal`.
El servicio `data` no publica puertos al host; solo nginx lo alcanza por
`http://data:8090`.

## Nivel 3 · Proxy, salud y endurecimiento

Salida real de la validación local:

```text
NAME                  IMAGE                     STATUS                    PORTS
estudia-plus-data-1   estudia-plus-data:ev3     Up (healthy)              8090/tcp
estudia-plus-web-1    estudia-plus-web:ev3      Up (healthy)              0.0.0.0:8088->8080/tcp
```

```bash
curl -fsS http://localhost:8088/healthz
# ok

curl -fsS http://localhost:8088/api/feriados/2026/CL | head -c 120
# [
#   { "date": "2026-01-01", "name": "New Year's Day", "localName": "Año Nuevo" },
#   { "date": "2026-04-03", "name": "Good Friday", "localName": "Viernes Santo" }
```

Cabeceras de seguridad observadas en la respuesta:

```text
HTTP/1.1 200 OK
Server: nginx
Cache-Control: no-cache
X-Content-Type-Options: nosniff
X-Frame-Options: DENY
Referrer-Policy: no-referrer
Permissions-Policy: camera=(), microphone=(), geolocation=()
Content-Security-Policy: default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; ...
```

Controles de configuración aplicados:

- nginx sin privilegios (usuario 101) y sin versión expuesta.
- `read_only: true`, `cap_drop: ALL` y `no-new-privileges` en ambos servicios.
- Healthchecks en imagen y compose.
- Contraseñas y secretos: no existen; no hay variables sensibles.
- `.dockerignore` excluye `node_modules`, `dist`, `.git`, `docs` y `.env`.

## Nota de puerto

El puerto interno del contenedor es siempre `8080`. Para evitar conflictos
locales, compose permite `WEB_PORT`:

```bash
WEB_PORT=8088 docker compose up -d
```

En CI no se define `WEB_PORT`, por lo que se publica `8080:8080`.
