# Evidencia · Inspección de red y almacenamiento

Fecha: 2026-12-14

## Qué revisar

1. Abrir DevTools → Network y recargar la aplicación.
2. Confirmar que las solicitudes del bundle salen del mismo origen y que la
   única consulta externa es `/api/feriados/AAAA/CL` (o `date.nager.at` si se
   usa la API pública directa).
3. Abrir DevTools → Application → Local Storage.
4. Revisar `estudia-plus:data:v1` y `estudia-plus:session:v1`.

## Resultado esperado y verificado por pruebas

- No existe ningún campo `password` ni `token`.
- La sesión guarda solo `user` (nombre visible) y `loggedInAt`.
- Los datos guardados son asignaturas, tareas, evaluaciones, disponibilidad y
  perfil de demostración.
- La consulta de feriados no incluye datos del estudiante: solo el año y el
  código de país `CL`.
- `src/features/auth/auth.test.tsx` comprueba que el almacenamiento serializado
  no contiene `password` ni `contraseña`.

## Captura manual pendiente del autor

Adjuntar captura de Network y de Application → Local Storage del build de
producción. No se deben publicar datos personales reales: usar los datos
ficticios de la demo.
