# Motor de análisis de perfiles GitHub

## Endpoint

`GET /api/analisis-perfil?username=octocat`

Devuelve métricas de perfil y repositorios públicos, una rúbrica reproducible de 13 comprobaciones y recomendaciones ordenadas por impacto. No requiere token de GitHub.

## Controles

- Valida el nombre de usuario antes de realizar solicitudes externas.
- Consulta únicamente la API REST pública de GitHub.
- Limita la lectura a 100 repositorios por petición.
- Aplica un timeout de 8 segundos y maneja 404, rate limits y fallos de upstream.
- No devuelve tokens ni datos privados.
- Emite caché compartida de cinco minutos con revalidación posterior.
- La puntuación es explicable: cada comprobación tiene identificador, peso y criterio visible en la respuesta.

## Interpretación

La puntuación mide señales públicas de presentación, documentación, mantenimiento y descubribilidad. No es una auditoría de seguridad, calidad de código, reputación, autoría ni productividad. Las estrellas y forks se informan como métricas, no como evidencia suficiente de calidad.

## Pruebas

`pnpm test`, `pnpm typecheck` y `pnpm build`. El workflow `.github/workflows/quality.yml` ejecuta las tres compuertas en pushes y pull requests.
