# Evidencia · Comportamiento responsivo

Fecha: 2026-12-14

## Automatizado

`src/features/app/AppShell.responsive.test.tsx` configura `window.innerWidth` en
360 px, renderiza `/calendario` y verifica:

- La navegación inferior «Navegación móvil» está presente.
- Contiene Hoy, Tareas, Calendario y Perfil.
- La vista de agenda está seleccionada (`aria-pressed="true"`).
- El título «Agenda académica» se muestra.

Resultado: **aprobado** dentro de `npm run test:run`.

## Verificación manual pendiente del autor

Completar con capturas propias antes de entregar (el informe no debe inventar
mediciones):

- [ ] 360 px: Hoy, Tareas, Calendario y Perfil sin scroll horizontal del body.
- [ ] 768 px: sidebar temporal, contenido a ancho completo y sin desbordes.
- [ ] 1280 px: sidebar permanente y panel de escritorio.
- [ ] La barra inferior no tapa el último elemento (padding inferior).
- [ ] El calendario abre en agenda en móvil y en mes en escritorio.

Medición sugerida en DevTools:

```js
document.documentElement.scrollWidth <= window.innerWidth
```

Debe devolver `true` en cada vista y ancho.
