import { readFile, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { join } from 'node:path';

const root = process.cwd();
const readJson = async (path) => JSON.parse(await readFile(join(root, path), 'utf8'));
const readText = async (path) => readFile(join(root, path), 'utf8');

const escapeHtml = (value) =>
  String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');

const esc = (value) => escapeHtml(value).replaceAll('\n', '<br />');

const plan = await readJson('docs/qa/plan-pruebas.json');
const soa = await readJson('docs/qa/soa.json');
const packageJson = await readJson('package.json');
const decisions = await readText('docs/decisiones.md');

let execution = null;
if (existsSync(join(root, 'docs/qa/ejecucion.json'))) {
  execution = await readJson('docs/qa/ejecucion.json');
}

const executionByFile = new Map();
for (const file of execution?.testResults ?? []) {
  const name = file.name.split('/').pop();
  executionByFile.set(name, {
    status: file.status,
    passed: file.assertionResults.filter((test) => test.status === 'passed').length,
    failed: file.assertionResults.filter((test) => test.status === 'failed').length,
  });
}

const resultClass = (result) => {
  if (result === 'conformidad') return 'ok';
  if (result === 'excluido') return 'neutral';
  if (result === 'pendiente') return 'pending';
  return 'warn';
};

const testRows = plan.casos
  .map(
    (test) => `
      <tr>
        <td>${esc(test.id)}</td>
        <td>${esc(test.titulo)}</td>
        <td>${esc(test.tipo)}</td>
        <td>${esc(test.control)}</td>
        <td>${esc(test.esperado)}</td>
        <td>${test.automatizada ? 'Sí' : 'Manual'}</td>
        <td><code>${esc(test.archivo)}</code></td>
      </tr>`,
  )
  .join('');

const soaRows = soa.controles
  .map(
    (control) => `
      <tr>
        <td><strong>${esc(control.codigo)}</strong><br />${esc(control.titulo)}</td>
        <td>${control.aplica ? 'Sí' : 'No'}</td>
        <td>${esc(control.justificacion)}</td>
        <td>${esc(control.observacion ?? '')}</td>
        <td><span class="badge ${resultClass(control.resultado)}">${esc(
          control.resultado,
        )}</span></td>
      </tr>`,
  )
  .join('');

const executionRows = [...executionByFile.entries()]
  .map(
    ([file, data]) => `
      <tr>
        <td><code>${esc(file)}</code></td>
        <td>${data.passed}</td>
        <td>${data.failed}</td>
        <td><span class="badge ${data.failed === 0 ? 'ok' : 'warn'}">${
          data.failed === 0 ? 'aprobado' : 'con fallas'
        }</span></td>
      </tr>`,
  )
  .join('');

const adrTitles = [...decisions.matchAll(/^## (ADR-[^\n]+)/gm)].map((match) => match[1]);

const totalTests = execution?.numTotalTests ?? 0;
const passedTests = execution?.numPassedTests ?? 0;
const failedTests = execution?.numFailedTests ?? 0;

const html = `<!doctype html>
<html lang="es">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>Anexo EV3 · Estudia+ · ${esc(soa.fechaEjecucion ?? soa.fechaFijacion)}</title>
<style>
  :root { color-scheme: light; }
  * { box-sizing: border-box; }
  body { margin: 0; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif; background: #f8fafc; color: #0f172a; line-height: 1.55; }
  .page { max-width: 1120px; margin: 0 auto; background: #fff; padding: 56px 64px; box-shadow: 0 0 0 1px #e2e8f0; }
  h1, h2, h3 { line-height: 1.2; letter-spacing: -0.01em; }
  h1 { font-size: 2.4rem; margin: 0 0 8px; }
  h2 { font-size: 1.45rem; margin: 40px 0 14px; padding-bottom: 8px; border-bottom: 2px solid #dbeafe; }
  h3 { font-size: 1.05rem; margin: 22px 0 8px; }
  p, li { font-size: 0.94rem; }
  .cover { background: linear-gradient(135deg, #1e3a8a, #2563eb); color: #fff; border-radius: 20px; padding: 40px; margin-bottom: 24px; }
  .cover p { color: rgba(255,255,255,0.82); margin: 6px 0; }
  .meta { display: flex; flex-wrap: wrap; gap: 10px; margin-top: 22px; }
  .meta span { background: rgba(255,255,255,0.14); border: 1px solid rgba(255,255,255,0.24); border-radius: 999px; padding: 4px 12px; font-size: 0.78rem; }
  .grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(170px, 1fr)); gap: 12px; margin: 18px 0; }
  .kpi { border: 1px solid #e2e8f0; border-radius: 12px; padding: 14px; background: #f8fafc; }
  .kpi strong { display: block; font-size: 1.5rem; color: #1d4ed8; }
  .kpi span { font-size: 0.78rem; color: #475569; }
  table { width: 100%; border-collapse: collapse; margin: 12px 0 24px; font-size: 0.82rem; }
  th, td { border: 1px solid #e2e8f0; padding: 8px 10px; vertical-align: top; text-align: left; }
  th { background: #eff6ff; color: #1e3a8a; }
  code { background: #f1f5f9; border-radius: 5px; padding: 1px 5px; font-size: 0.78rem; }
  .badge { display: inline-block; border-radius: 999px; padding: 2px 9px; font-size: 0.72rem; font-weight: 700; }
  .badge.ok { background: #dcfce7; color: #166534; }
  .badge.warn { background: #fef3c7; color: #92400e; }
  .badge.pending { background: #e2e8f0; color: #334155; }
  .badge.neutral { background: #ede9fe; color: #5b21b6; }
  .note { background: #eff6ff; border-left: 4px solid #2563eb; padding: 12px 16px; border-radius: 0 10px 10px 0; }
  .muted { color: #64748b; font-size: 0.82rem; }
  ul { padding-left: 20px; }
  footer { margin-top: 44px; padding-top: 16px; border-top: 1px solid #e2e8f0; color: #64748b; font-size: 0.78rem; }
  @media print {
    body { background: #fff; }
    .page { box-shadow: none; padding: 0; max-width: none; }
    .cover { border-radius: 0; }
    h2 { break-after: avoid; }
    table { break-inside: auto; }
    tr { break-inside: avoid; }
  }
</style>
</head>
<body>
<main class="page">
  <section class="cover">
    <p style="text-transform:uppercase;letter-spacing:.16em;font-size:.74rem;margin:0 0 10px;">Evaluación 3 · Calidad y seguridad</p>
    <h1>Anexo de evidencia · Estudia+</h1>
    <p>Plan de pruebas, declaración de aplicabilidad (SoA) y resultados de la autoauditoría.</p>
    <p>Elaborado por Daniel Molina · Entrega EV3 · ${esc(soa.fechaEjecucion ?? soa.fechaFijacion)}</p>
    <div class="meta">
      <span>${totalTests} pruebas registradas</span>
      <span>${passedTests} aprobadas</span>
      <span>${failedTests} fallidas</span>
      <span>${soa.controles.length} controles evaluados</span>
      <span>Node ${esc(packageJson.engines?.node ?? '22')}</span>
    </div>
  </section>

  <h2>1. Resumen ejecutivo</h2>
  <p>Estudia+ es una aplicación web local-first para organizar asignaturas, tareas,
  evaluaciones y disponibilidad de estudio. La entrega EV3 agrega la pantalla
  «Hoy», un planificador puro con cinco escenarios, consulta de feriados con
  estados de carga/error, navegación inferior móvil, división por rutas y un
  respaldo JSON validado.</p>
  <div class="grid">
    <div class="kpi"><strong>${passedTests}/${totalTests}</strong><span>Pruebas automatizadas aprobadas</span></div>
    <div class="kpi"><strong>0</strong><span>Vulnerabilidades altas/críticas en npm audit</span></div>
    <div class="kpi"><strong>91</strong><span>Lighthouse móvil: rendimiento</span></div>
    <div class="kpi"><strong>93</strong><span>Lighthouse móvil: accesibilidad</span></div>
    <div class="kpi"><strong>2</strong><span>Servicios Docker con healthcheck</span></div>
  </div>
  <p class="note">El alcance se fijó antes de ejecutar: los criterios, casos y controles
  están en <code>docs/qa/plan-pruebas.json</code> y <code>docs/qa/soa.json</code>.
  La auditoría se ejecutó el ${esc(soa.fechaEjecucion ?? soa.fechaFijacion)} con evidencia reproducible.</p>

  <h2>2. Alcance y criterios de auditoría</h2>
  <p><strong>Alcance:</strong> ${esc(soa.alcance)}</p>
  <p><strong>Criterios:</strong> ISO/IEC 27001:2022 Anexo A (controles seleccionados),
  requisitos funcionales y no funcionales de Estudia+, y la Definition of Done
  (lint, typecheck, pruebas, build y audit en verde).</p>
  <p><strong>Método:</strong> revisión documental, inspección de código, ejecución de
  pruebas automatizadas, auditoría de dependencias, build de producción, Docker y
  Lighthouse móvil (orientación de ISO 19011:2018).</p>

  <h2>3. Declaración de aplicabilidad (SoA)</h2>
  <table>
    <thead><tr><th>Control</th><th>Aplica</th><th>Justificación</th><th>Resultado y observación</th><th>Estado</th></tr></thead>
    <tbody>${soaRows}</tbody>
  </table>

  <h2>4. Plan de pruebas</h2>
  <p>Se fijaron ${plan.casos.length} casos con cinco tipos de prueba: unitaria,
  integración, extremo a extremo/manual, responsiva/usabilidad y seguridad.</p>
  <table>
    <thead><tr><th>ID</th><th>Caso</th><th>Tipo</th><th>Control</th><th>Resultado esperado</th><th>Auto</th><th>Archivo</th></tr></thead>
    <tbody>${testRows}</tbody>
  </table>

  <h2>5. Resultados de ejecución</h2>
  <p><strong>${passedTests} de ${totalTests} pruebas aprobadas</strong> (${failedTests} fallidas).
  Reporte generado por Vitest en <code>docs/qa/ejecucion.json</code>.</p>
  <table>
    <thead><tr><th>Archivo</th><th>Aprobadas</th><th>Fallidas</th><th>Estado</th></tr></thead>
    <tbody>${executionRows || '<tr><td colspan="4">Sin reporte de ejecución.</td></tr>'}</tbody>
  </table>
  <h3>Otras evidencias</h3>
  <ul>
    <li><code>docs/qa/evidencias/npm-audit.txt</code>: 0 vulnerabilidades.</li>
    <li><code>docs/qa/evidencias/docker.md</code>: Docker en tres niveles, healthchecks y cabeceras.</li>
    <li><code>docs/qa/evidencias/lighthouse.md</code>: rendimiento 91, accesibilidad 93, buenas prácticas 96.</li>
    <li><code>docs/evidencias/lighthouse.html</code>: reporte completo de Lighthouse.</li>
    <li><code>docs/qa/evidencias/responsive.md</code>: prueba a 360 px y verificación manual pendiente.</li>
    <li><code>docs/qa/evidencias/devtools.md</code>: inspección de red y almacenamiento.</li>
  </ul>

  <h2>6. Decisiones de alcance y seguridad</h2>
  <ul>${adrTitles.map((title) => `<li>${esc(title)}</li>`).join('')}</ul>
  <p class="muted">Detalle completo en <code>docs/decisiones.md</code>.</p>

  <h2>7. Hallazgos y plan de acción</h2>
  <table>
    <thead><tr><th>Hallazgo</th><th>Riesgo</th><th>Acción</th><th>Responsable</th><th>Estado</th></tr></thead>
    <tbody>
      <tr><td>Datos académicos ficticios en localStorage sin cifrar.</td><td>Bajo (demo)</td><td>Aceptar el riesgo; documentar que con datos reales se requiere cifrado o backend con control de acceso.</td><td>Daniel Molina</td><td>Cerrado con observación</td></tr>
      <tr><td>El perfil local no impide el acceso físico al navegador.</td><td>Medio en equipo compartido</td><td>Botón «Salir de este dispositivo», aviso de almacenamiento local y uso de datos ficticios.</td><td>Daniel Molina</td><td>Mitigado</td></tr>
      <tr><td>El servicio de feriados es un único punto de dependencia externa.</td><td>Bajo</td><td>Estados loading/error, reintento y plan local que sigue funcionando sin feriados.</td><td>Daniel Molina</td><td>Mitigado</td></tr>
    </tbody>
  </table>

  <h2>8. Independencia y limitaciones</h2>
  <p>La autoauditoría fue realizada por la misma persona que construyó el
  proyecto. Para reducir el sesgo se fijaron criterios y casos antes de ejecutar,
  se conservaron resultados desfavorables y se usó evidencia reproducible
  (comandos, reportes y salidas). No se simulan auditorías externas ni pruebas
  con usuarios que no se hayan realizado.</p>
  <p><strong>Limitaciones:</strong> la prueba de usabilidad con tres personas y las
  capturas manuales de 768/1280 px deben completarse antes de la entrega final.
  Las rutas internas requieren sembrar la sesión local para medirlas con Lighthouse.</p>

  <h2>9. Declaración de uso de IA</h2>
  <p>Se utilizó asistencia de IA para revisar el enunciado, proponer la
  arquitectura, generar borradores de código y documentación. El autor revisó,
  ejecutó y validó cada cambio con lint, typecheck, pruebas, build, Docker y
  Lighthouse; asume la responsabilidad del contenido y de las decisiones.</p>

  <footer>
    Anexo generado automáticamente por <code>npm run docs:annex</code> ·
    Estudia+ EV3 · ${new Date().toISOString().slice(0, 10)}
  </footer>
</main>
</body>
</html>
`;

await writeFile(join(root, 'docs/anexo-ev3.html'), html, 'utf8');

const planMd = `# Plan de pruebas — Estudia+ EV3

Fijado el ${plan.fechaFijacion} antes de ejecutar la auditoría.
Resultados en \`docs/qa/ejecucion.json\` y en el anexo.

| ID | Caso | Tipo | Control | Esperado | Auto | Archivo |
| --- | --- | --- | --- | --- | --- | --- |
${plan.casos
  .map(
    (test) =>
      `| ${test.id} | ${test.titulo.replaceAll('|', '\\|')} | ${test.tipo} | ${test.control} | ${test.esperado.replaceAll('|', '\\|')} | ${test.automatizada ? 'Sí' : 'Manual'} | \`${test.archivo}\` |`,
  )
  .join('\n')}
`;

const soaMd = `# Declaración de aplicabilidad (SoA) — Estudia+ EV3

Marco: ${soa.marco}.  
Alcance: ${soa.alcance}.  
Fecha de ejecución: ${soa.fechaEjecucion ?? 'pendiente'}.

| Control | Aplica | Justificación | Resultado |
| --- | --- | --- | --- |
${soa.controles
  .map(
    (control) =>
      `| **${control.codigo}** ${control.titulo} | ${control.aplica ? 'Sí' : 'No'} | ${control.justificacion.replaceAll('|', '\\|')} | ${control.resultado}${control.observacion ? `: ${control.observacion.replaceAll('|', '\\|')}` : ''} |`,
  )
  .join('\n')}
`;

await writeFile(join(root, 'docs/plan-pruebas.md'), planMd, 'utf8');
await writeFile(join(root, 'docs/soa.md'), soaMd, 'utf8');

console.log('Generados docs/anexo-ev3.html, docs/plan-pruebas.md y docs/soa.md.');
