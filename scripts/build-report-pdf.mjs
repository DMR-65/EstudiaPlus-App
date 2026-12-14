import { readFile, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

const root = process.cwd();
const readJson = async (path) => JSON.parse(await readFile(join(root, path), 'utf8'));

const escapeHtml = (value) =>
  String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');

const esc = (value) => escapeHtml(value).replaceAll('\n', '<br />');

const plan = await readJson('docs/qa/plan-pruebas.json');
const soa = await readJson('docs/qa/soa.json');
const execution = existsSync(join(root, 'docs/qa/ejecucion.json'))
  ? await readJson('docs/qa/ejecucion.json')
  : null;

const totalTests = execution?.numTotalTests ?? 0;
const passedTests = execution?.numPassedTests ?? 0;
const failedTests = execution?.numFailedTests ?? 0;

const resultLabel = {
  conformidad: 'Conformidad',
  'conformidad con observación': 'Conformidad con observación',
  excluido: 'Excluido',
  pendiente: 'Pendiente',
};

const soaRows = soa.controles
  .map(
    (control) => `
      <tr>
        <td><strong>${esc(control.codigo)}</strong><br />${esc(control.titulo)}</td>
        <td>${control.aplica ? 'Sí' : 'No'}</td>
        <td>${esc(control.justificacion)}</td>
        <td>${esc(control.observacion ?? '')}</td>
        <td>${esc(resultLabel[control.resultado] ?? control.resultado)}</td>
      </tr>`,
  )
  .join('');

const testRows = plan.casos
  .map(
    (test) => `
      <tr>
        <td>${esc(test.id)}</td>
        <td>${esc(test.titulo)}</td>
        <td>${esc(test.tipo)}</td>
        <td>${esc(test.control)}</td>
        <td>${test.automatizada ? 'Automatizada' : 'Manual'}</td>
      </tr>`,
  )
  .join('');

const html = `<!doctype html>
<html lang="es">
<head>
<meta charset="utf-8" />
<title>Informe EV3 · Estudia+ · Daniel Molina</title>
<style>
  @page { size: A4; margin: 20mm 18mm; }
  * { box-sizing: border-box; }
  body { margin: 0; font-family: "Segoe UI", -apple-system, BlinkMacSystemFont, Roboto, Arial, sans-serif; color: #0f172a; line-height: 1.55; font-size: 10.5pt; }
  h1, h2, h3 { line-height: 1.2; letter-spacing: -0.01em; }
  h1 { font-size: 28pt; margin: 0 0 10px; }
  h2 { font-size: 16pt; margin: 26px 0 10px; padding-bottom: 6px; border-bottom: 2px solid #dbeafe; break-after: avoid; }
  h3 { font-size: 12pt; margin: 16px 0 6px; }
  p { margin: 6px 0 10px; }
  ul, ol { margin: 6px 0 12px; padding-left: 20px; }
  li { margin: 3px 0; }
  .cover { min-height: 245mm; display: flex; flex-direction: column; justify-content: center; background: linear-gradient(135deg, #1e3a8a, #2563eb); color: #fff; padding: 20mm; border-radius: 10px; page-break-after: always; }
  .cover p { color: rgba(255,255,255,0.84); font-size: 12pt; margin: 4px 0; }
  .cover .overline { text-transform: uppercase; letter-spacing: .16em; font-size: 8.5pt; }
  .cover .meta { margin-top: 22px; font-size: 10pt; }
  .meta span { display: inline-block; border: 1px solid rgba(255,255,255,0.34); border-radius: 999px; padding: 3px 11px; margin: 4px 6px 0 0; }
  .kpis { display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px; margin: 14px 0 18px; }
  .kpi { border: 1px solid #e2e8f0; border-radius: 8px; padding: 10px; background: #f8fafc; }
  .kpi strong { display: block; font-size: 18pt; color: #1d4ed8; line-height: 1.1; }
  .kpi span { font-size: 8pt; color: #475569; }
  table { width: 100%; border-collapse: collapse; margin: 10px 0 18px; font-size: 8.5pt; }
  th, td { border: 1px solid #e2e8f0; padding: 5px 7px; vertical-align: top; text-align: left; }
  th { background: #eff6ff; color: #1e3a8a; }
  code { background: #f1f5f9; border-radius: 4px; padding: 1px 4px; font-size: 8.5pt; }
  .note { background: #eff6ff; border-left: 4px solid #2563eb; padding: 9px 13px; border-radius: 0 8px 8px 0; break-inside: avoid; }
  .warn { background: #fffbeb; border-left: 4px solid #d97706; padding: 9px 13px; border-radius: 0 8px 8px 0; }
  .muted { color: #64748b; font-size: 8.5pt; }
  .toc li { margin: 2px 0; }
  .page-break { page-break-before: always; }
  .avoid { break-inside: avoid; }
  footer { margin-top: 20px; border-top: 1px solid #e2e8f0; padding-top: 8px; color: #64748b; font-size: 8pt; }
</style>
</head>
<body>
  <section class="cover">
    <p class="overline">Evaluación 3 · Calidad y seguridad de software</p>
    <h1>Informe de auditabilidad<br />Estudia+ EV3</h1>
    <p>Verificación de requisitos, pruebas, controles ISO/IEC 27001:2022 y despliegue Docker.</p>
    <div class="meta">
      <p><strong>Autor:</strong> Daniel Molina</p>
      <p><strong>Entrega:</strong> EV3</p>
      <p><strong>Fecha:</strong> ${esc(soa.fechaEjecucion ?? soa.fechaFijacion)}</p>
      <p><strong>Proyecto:</strong> Estudia+ · React + Vite + MUI</p>
    </div>
  </section>

  <h2>Índice</h2>
  <ol class="toc">
    <li>Resumen ejecutivo</li>
    <li>Introducción y alcance</li>
    <li>Metodología de auditoría</li>
    <li>Cambios implementados en la entrega</li>
    <li>Resultados de pruebas</li>
    <li>Evaluación de controles ISO 27001</li>
    <li>Despliegue y configuración segura</li>
    <li>Hallazgos, limitaciones y recomendaciones</li>
    <li>Conclusiones</li>
    <li>Referencias y anexos</li>
  </ol>

  <h2>1. Resumen ejecutivo</h2>
  <p>Estudia+ es una aplicación web local-first para organizar el trabajo académico
  de estudiantes de enseñanza media y superior. La EV3 convierte la pantalla de
  inicio en «Hoy», agrega un planificador que reparte minutos reales entre tareas
  y evaluaciones, integra feriados con Fetch, incorpora navegación inferior móvil,
  divide el bundle por rutas y añade respaldo JSON validado.</p>
  <div class="kpis">
    <div class="kpi"><strong>${passedTests}/${totalTests}</strong><span>Pruebas aprobadas</span></div>
    <div class="kpi"><strong>0</strong><span>Vulnerabilidades altas/críticas</span></div>
    <div class="kpi"><strong>91</strong><span>Lighthouse rendimiento</span></div>
    <div class="kpi"><strong>${soa.controles.length}</strong><span>Controles evaluados</span></div>
  </div>
  <p class="note">La entrega cumple los requisitos funcionales y no funcionales del
  enunciado EV3 dentro del alcance declarado. Los riesgos residuales están
  aceptados y documentados; las tareas que requieren participación humana
  (prueba de usabilidad con tres personas, capturas manuales y commits) no se
  simulan.</p>

  <h2>2. Introducción y alcance</h2>
  <p>El objetivo de la EV3 es demostrar que el proyecto puede auditarse: requisitos
  verificables, pruebas suficientes, controles de seguridad justificados,
  despliegue reproducible y evidencia trazable. El alcance incluye el frontend
  React, el build servido por nginx y el servicio interno de datos de feriados.</p>
  <p><strong>Dentro del alcance:</strong> pantalla Hoy; planificador puro;
  disponibilidad semanal; minutos estimados; feriados remotos; estados de carga,
  error y vacío; navegación móvil; agenda por defecto; respaldo; Docker en tres
  niveles; CI; documentación de pruebas y SoA.</p>
  <p><strong>Fuera del alcance:</strong> autenticación real, backend multiusuario,
  sincronización en la nube, notificaciones push y datos personales reales.</p>

  <h2>3. Metodología de auditoría</h2>
  <ol>
    <li><strong>Fijación de criterios:</strong> se definieron ${plan.casos.length} casos y
    ${soa.controles.length} controles antes de ejecutar, en JSON versionado.</li>
    <li><strong>Revisión documental:</strong> enunciado EV3, README, decisiones y
    arquitectura por capas.</li>
    <li><strong>Inspección técnica:</strong> código, dependencias, configuración de
    Docker, nginx y CI.</li>
    <li><strong>Ejecución:</strong> lint, typecheck, pruebas, build, audit, Docker y
    Lighthouse móvil.</li>
    <li><strong>Registro:</strong> resultados en \`docs/qa/ejecucion.json\`, capturas y
    anexo autogenerado.</li>
  </ol>
  <p>Se siguieron las orientaciones de ISO 19011:2018 para auditoría de sistemas
  de gestión, adaptadas a un proyecto académico. La objetividad se refuerza con
  criterios previos, evidencia reproducible y registro de hallazgos desfavorables,
  aunque el auditor y el autor son la misma persona.</p>

  <h2>4. Cambios implementados en la entrega</h2>
  <ul>
    <li><strong>Pantalla Hoy:</strong> saludo, plan del día, minutos disponibles,
    planificados, libres y excedente; edición de disponibilidad semanal.</li>
    <li><strong>Planificador puro:</strong> ordena vencidas, luego por fecha y
    prioridad; reparte minutos sin superar la disponibilidad; informa el excedente;
    no asigna estudio en feriados.</li>
    <li><strong>Feriados:</strong> \`fetch\` configurable, estados loading/success/error,
    reintento y caché en memoria; Docker sirve los feriados desde un contenedor
    interno.</li>
    <li><strong>Minutos estimados:</strong> campos validados con Zod en tareas y
    evaluaciones, con pruebas de casos inválidos.</li>
    <li><strong>Responsive:</strong> barra inferior móvil, agenda por defecto en
    pantallas pequeñas y padding para no tapar contenido.</li>
    <li><strong>Rendimiento:</strong> rutas diferidas con React.lazy; el bundle
    principal baja de 1.096.247 bytes a ~73 kB, los vendors se separan en chunks y cada página se carga bajo demanda.</li>
    <li><strong>Respaldo:</strong> exportación/importación JSON validada y migración
    de datos versión 1 a versión 2.</li>
    <li><strong>Perfil local:</strong> se elimina la contraseña simulada; se pide solo
    un nombre visible y se advierte que no es autenticación real.</li>
    <li><strong>Dependencias:</strong> Node 22, Vite 6, Vitest 5, React Router 7,
    Zod 4, React Hook Form 7 y resolvers 7; \`npm audit\` en 0.</li>
    <li><strong>Entrega reproducible:</strong> Dockerfile multietapa, compose con
    web/data, healthchecks, CI y generadores de anexo e informe.</li>
  </ul>

  <h2>5. Resultados de pruebas</h2>
  <p>Se ejecutó \`npm run test:json\` con Node 22. Resultado:
  <strong>${passedTests} de ${totalTests} pruebas aprobadas</strong> y
  ${failedTests} fallidas. El reporte máquina está en
  <code>docs/qa/ejecucion.json</code>.</p>
  <table>
    <thead><tr><th>ID</th><th>Caso</th><th>Tipo</th><th>Control</th><th>Modo</th></tr></thead>
    <tbody>${testRows}</tbody>
  </table>
  <h3>Pruebas destacadas</h3>
  <ul>
    <li>Cinco escenarios del planificador más casos de feriado, sin disponibilidad y
    actividades completadas.</li>
    <li>Validación de minutos enteros entre 1 y 1440 y disponibilidad de siete días.</li>
    <li>Servicio de feriados con 401, 500 y fallo de red.</li>
    <li>Respaldo válido, migración v1→v2 y archivo corrupto sin pérdida de datos.</li>
    <li>Prueba responsiva a 360 px con barra inferior y agenda por defecto.</li>
    <li>Perfil local sin contraseña y limpieza de sesión al salir.</li>
  </ul>
  <h3>Lighthouse móvil</h3>
  <p>Rendimiento <strong>91</strong> (mediana de 3 ejecuciones), accesibilidad <strong>93</strong> y buenas
  prácticas <strong>96</strong> sobre el build de producción servido por nginx.
  FCP y LCP 0,7 s; TBT 380 ms; CLS 0. Reporte en
  <code>docs/evidencias/lighthouse.html</code>.</p>

  <h2>6. Evaluación de controles ISO 27001</h2>
  <table>
    <thead><tr><th>Control</th><th>Aplica</th><th>Justificación</th><th>Observación</th><th>Resultado</th></tr></thead>
    <tbody>${soaRows}</tbody>
  </table>
  <p class="warn">A.5.17 se excluye porque no existe autenticación real. Declararlo
  aplicable sería un control ficticio; en su lugar se documenta el perfil local y
  el riesgo de acceso físico. A.8.24 queda en conformidad con observación: los
  datos ficticios se guardan en texto claro y se acepta el riesgo para la demo.</p>

  <h2>7. Despliegue y configuración segura</h2>
  <p>El despliegue usa tres niveles:</p>
  <ol>
    <li><strong>Nivel 1:</strong> imagen estática multietapa con Node 22 y nginx sin
    privilegios.</li>
    <li><strong>Nivel 2:</strong> \`compose.yaml\` agrega el servicio \`data\` con los
    feriados, sin publicar su puerto al host.</li>
    <li><strong>Nivel 3:</strong> nginx proxya \`/api/feriados/\`, healthchecks,
    \`read_only\`, \`cap_drop: ALL\`, \`no-new-privileges\` y cabeceras de seguridad
    (CSP, X-Frame-Options, Referrer-Policy, Permissions-Policy).</li>
  </ol>
  <p>Validación local: \`docker compose up -d --build\`; ambos servicios quedaron
  \`healthy\`; \`/healthz\` respondió \`ok\`; \`/api/feriados/2026/CL\` devolvió los 18
  feriados de Chile 2026. Ver \`docs/qa/evidencias/docker.md\`.</p>
  <p>La configuración se documenta en \`.env.example\`; \`.env\` está ignorado. No hay
  secretos en el repositorio ni en la imagen.</p>

  <h2>8. Hallazgos, limitaciones y recomendaciones</h2>
  <table>
    <thead><tr><th>Hallazgo</th><th>Riesgo</th><th>Tratamiento</th><th>Estado</th></tr></thead>
    <tbody>
      <tr><td>Datos académicos ficticios en localStorage sin cifrar.</td><td>Bajo en demo</td><td>Aceptar y documentar; con datos reales usar cifrado o backend con control de acceso.</td><td>Cerrado con observación</td></tr>
      <tr><td>Perfil local sin autenticación.</td><td>Medio en equipo compartido</td><td>Salida explícita, aviso de almacenamiento local y datos ficticios.</td><td>Mitigado</td></tr>
      <tr><td>Dependencia externa de feriados.</td><td>Bajo</td><td>Estados de error, reintento y plan local sin feriados.</td><td>Mitigado</td></tr>
      <tr><td>Prueba de usabilidad y capturas 768/1280 pendientes.</td><td>Bajo</td><td>Completar con tres participantes y adjuntar evidencia antes de entregar.</td><td>Pendiente del autor</td></tr>
    </tbody>
  </table>
  <h3>Recomendaciones</h3>
  <ul>
    <li>Migrar a un backend con autenticación real si se usarán datos personales.</li>
    <li>Cifrar el almacenamiento local o usar IndexedDB con una clave derivada.</li>
    <li>Agregar monitoreo de disponibilidad del servicio de feriados.</li>
    <li>Mantener la auditoría de dependencias y la rotación de versiones en CI.</li>
  </ul>

  <h2>9. Conclusiones</h2>
  <p>La EV3 deja a Estudia+ en un estado verificable: los requisitos centrales
  están implementados, las pruebas cubren los escenarios críticos, los controles
  de seguridad están justificados y el despliegue es reproducible. La decisión más
  importante fue reducir alcance con criterio: priorizar Hoy y el planificador,
  retirar la autenticación simulada y los gráficos, y convertir el login en un
  perfil local honesto. Esa reducción disminuye la superficie de ataque y mejora
  la claridad del producto.</p>
  <p>El proyecto no está libre de riesgos: el almacenamiento local en texto claro
  y el perfil sin autenticación son aceptables solo para datos ficticios. Con
  datos reales, la arquitectura debería incorporar backend, control de acceso y
  cifrado. La autoauditoría es honesta sobre esa limitación y no declara controles
  que no existen.</p>

  <h2>10. Referencias y anexos</h2>
  <ul>
    <li>ISO/IEC 27001:2022, Anexo A.</li>
    <li>ISO 19011:2018, directrices para auditorías de sistemas de gestión.</li>
    <li>COBIT 2019, objetivos BAI02, BAI03, BAI06, BAI07 y MEA02.</li>
    <li>OWASP Top 10 y OWASP ASVS como referencia de verificación.</li>
    <li><code>docs/anexo-ev3.html</code>: anexo de evidencia autogenerado.</li>
    <li><code>docs/qa/plan-pruebas.json</code> y <code>docs/qa/soa.json</code>: criterios fijados.</li>
    <li><code>docs/qa/ejecucion.json</code>: resultados de Vitest.</li>
    <li><code>docs/qa/evidencias/</code>: audit, Docker, Lighthouse, responsive y DevTools.</li>
    <li><code>docs/decisiones.md</code>: ADR de alcance y seguridad.</li>
  </ul>

  <h2>Declaración de uso de IA</h2>
  <p>Se usó asistencia de IA para revisar el enunciado, proponer arquitectura,
  redactar borradores de código y documentación. El autor ejecutó y validó cada
  cambio con lint, typecheck, pruebas, build, Docker y Lighthouse, y asume la
  responsabilidad del contenido final.</p>

  <footer>Informe generado por <code>npm run docs:report</code> · Estudia+ EV3 · ${new Date().toISOString().slice(0, 10)}</footer>
</body>
</html>
`;

const htmlPath = join(root, 'docs/informe-ev3.html');
await writeFile(htmlPath, html, 'utf8');

const chromeCandidates = [
  process.env.CHROME_PATH,
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/Applications/Chromium.app/Contents/MacOS/Chromium',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
  '/usr/bin/chromium-browser',
].filter(Boolean);

const chrome = chromeCandidates.find((candidate) => existsSync(candidate));

if (!chrome) {
  console.warn(
    'No se encontró Chrome/Chromium. El HTML quedó en docs/informe-ev3.html; ' +
      'abre ese archivo y usa «Imprimir → Guardar como PDF» para generar docs/informe-ev3.pdf.',
  );
  process.exit(0);
}

const pdfPath = join(root, 'docs/informe-ev3.pdf');
execFileSync(
  chrome,
  [
    '--headless=new',
    '--disable-gpu',
    '--no-sandbox',
    '--no-pdf-header-footer',
    `--print-to-pdf=${pdfPath}`,
    pathToFileURL(htmlPath).href,
  ],
  { stdio: 'inherit' },
);

console.log('Generados docs/informe-ev3.html y docs/informe-ev3.pdf.');
