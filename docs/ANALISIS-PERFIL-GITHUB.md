# Motor de análisis de perfiles GitHub

## Interfaz web

La página `/perfil` incorpora un analizador interactivo que consulta el endpoint y presenta:
- puntuación reproducible de 0 a 100 y cantidad de controles cumplidos;
- métricas públicas de repositorios, estrellas, issues, seguidores y lenguajes;
- recomendaciones ordenadas por impacto;
- detalle de los 13 controles y la fecha de generación;
- estados de carga, errores y reintento explícito.

Los accesos rápidos `AnubisVillasenor1` y `OsoPanda1` son conveniencias de la interfaz; se puede introducir cualquier usuario público válido.

## Endpoint

`GET /api/analisis-perfil?username=octocat`

Devuelve métricas de perfil y repositorios públicos, una rúbrica reproducible de 13 comprobaciones y recomendaciones ordenadas por impacto. No requiere token de GitHub.

## Controles y límites

- Valida el nombre de usuario antes de realizar solicitudes externas.
- Consulta únicamente la API REST pública de GitHub.
- Limita la lectura a 100 repositorios por petición.
- Aplica un timeout de 8 segundos y maneja perfiles inexistentes, rate limits y fallos de upstream.
- No devuelve tokens ni datos privados y no modifica el perfil.
- Emite caché compartida de cinco minutos con revalidación posterior para respuestas correctas.
- La puntuación es explicable: cada comprobación tiene identificador, peso y criterio visible en la respuesta.
- La interfaz no persiste un historial de consultas ni almacena resultados en una base de datos.

## Interpretación de la puntuación

La puntuación mide señales públicas de presentación, documentación, mantenimiento y descubribilidad. No es una auditoría de seguridad, calidad de código, reputación, autoría ni productividad. Las estrellas y forks se informan como métricas, no como evidencia suficiente de calidad. Los repositorios analizados pueden incluir forks y archivados en algunos totales agregados; el conteo de proyectos propios excluye esos casos.

## Verificación

El workflow `.github/workflows/quality.yml` ejecuta:

```bash
pnpm test
pnpm typecheck
pnpm build
```

Las pruebas de integración del adaptador AEGIS requieren Python 3.12 y sus dependencias. Los comandos `gh` instalados en CI no implican que el runner tenga una sesión autenticada; la prueba de identidad sólo se ejecuta si la autenticación está disponible.

No declarar el build o despliegue como exitoso hasta que el workflow correspondiente finalice con resultado satisfactorio.
