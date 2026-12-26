# TAMV ONLINE NETWORK — Hub unificado

Lectura unificada del ecosistema TAMV a partir del perfil público de GitHub
[OsoPanda1](https://github.com/OsoPanda1): 149 repositorios reducidos a 27 proyectos,
7 federaciones, 24 subsistemas TRKI, 66 funciones con su nivel de evidencia y 2 entregas
técnicas verificadas en local.

## Rutas

| Ruta | Qué contiene |
| --- | --- |
| `/` | Portada: acta de estado, escala de evidencia, constelación de los 27 proyectos, capas de unificación y federaciones |
| `/perfil` | Análisis del perfil: métricas, dos épocas (Telegram 2020–2024 / TAMV 2025–2026), distribución, 16 repositorios destacados, hallazgos y explorador de los 149 repos |
| `/ecosistema` | Catálogo filtrable por madurez y texto, más los 6 temas de investigación abiertos y el perfil del fundador |
| `/ecosistema/[slug]` | Ficha de cada proyecto con descripción, límites declarados, verificación y fuente |
| `/federaciones` | F1–F7 en sus dos lecturas (Isabella funcional y TRKI canónica), cadena de autorización y los 24 subsistemas |
| `/isabella` | Qué es y qué no es Isabella, doble recorrido, reglas de TINA, subsistemas C.R.O.W.N., MLOps gobernado y lo que añade la entrega v1.0 |
| `/estado` | Registro versionado: 66 funciones filtrables, rúbrica 54/100, brechas, entregas técnicas y comandos de verificación |
| `/entregas` | Inventario trazable de los dos paquetes Python recibidos el 2026-12-26: URL, SHA-256, verificación reproducida en local, avisos y pendientes declarados |
| `/api/hub` | El catálogo unificado en JSON |

## Datos y procedencia

Todo el contenido sale de fuentes públicas del perfil; no hay datos inventados.

| Archivo | Origen | Corte |
| --- | --- | --- |
| `data/ecosistema.json` | `desarrollo-tamv-online-network/data/seed/hub-content.json` (27 proyectos y 6 temas) | 2026-11-23 |
| `data/federaciones.json` | `docs/isabella/heptafederacion.md` + `lib/trki/contract.ts` | 2026-12-22 |
| `data/funciones.json` | Bloque `functional-status` del README del hub (57 filas) + 9 filas de la entrega técnica v1.0 | 2026-12-26 |
| `data/entregas.json` | Entrega «TAMV ONLINE NETWORK — Entrega de código, APIs, skills, tools e infraestructura»: 2 ZIP con URL, SHA-256 y verificación reproducida | 2026-12-26 |
| `data/perfil.json` | API pública de GitHub del usuario `OsoPanda1` | 2026-12-26 |

Regla editorial del hub: **especificado ≠ implementado ≠ probado ≠ en producción**.
El nivel más alto que se atribuye es «probado local»; ninguna pieza se declara en producción.

## Estructura

- `app/` — rutas y metadatos por página
- `components/` — cabecera, pie, escala de evidencia, constelación, exploradores y tabla de funciones
- `lib/datos.ts` — carga tipada de los JSON y utilidades de la escala de evidencia
- `lib/unificacion.ts` — capas (L0–L4), contrato de evidencia y rúbrica operativa
- `data/` — los cinco conjuntos de datos unificados (incluido `entregas.json`)

## Desarrollo

```bash
pnpm install
pnpm dev
```

Verificación de tipos: `pnpm exec tsc --noEmit`.

## Notas

- Los repositorios de la era Telegram (2020–2024) se documentan sólo como antecedente; no forman parte del ecosistema unificado.
- Los paquetes Python de la entrega del 2026-12-26 se registran como evidencia (URL, SHA-256, pruebas reproducidas); su código no se porta a rutas de Next.js ni se despliega. La autenticación del paquete FastAPI es un token administrativo de demostración y no debe exponerse a Internet.
- `next.config.mjs` añade cabeceras de seguridad y una CSP en modo report-only.
- Este hub cita el estado declarado en origen; no certifica despliegue ni revisión independiente.
