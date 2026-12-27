# TAMV ONLINE NETWORK — Hub unificado

Propiedad exclusiva de **Edwin Oswaldo Castillo Trejo** (conocido como **Anubis Villaseñor**).
Ninguna otra persona figura como propietaria, socia, copropietaria, cofundadora ni con titularidad
similar sobre este proyecto, su código, su documentación o sus activos.

Lectura unificada del ecosistema TAMV a partir de los perfiles públicos de GitHub
[OsoPanda1](https://github.com/OsoPanda1) (149 repositorios) y
[AnubisVillasenor1](https://github.com/AnubisVillasenor1) (14 repositorios), el inventario literal
proporcionado por el titular y el corpus local de archivos y documentos de soporte.

## Rutas

| Ruta | Qué contiene |
| --- | --- |
| `/` | Portada: acta de estado, escala de evidencia, constelación de los 27 proyectos, capas de unificación y federaciones |
| `/perfil` | Análisis de ambos perfiles del mismo titular: identidad, métricas, dos épocas, 14 repos de AnubisVillasenor1, hallazgos y explorador de los 149 repos de OsoPanda1 |
| `/ecosistema` | Catálogo filtrable por madurez y texto, más los 6 temas de investigación abiertos y el titular exclusivo |
| `/ecosistema/[slug]` | Ficha de cada proyecto con descripción, límites declarados, verificación y fuente |
| `/federaciones` | F1–F7 en sus dos lecturas (Isabella funcional y TRKI canónica), cadena de autorización y los 24 subsistemas |
| `/isabella` | Qué es y qué no es Isabella, doble recorrido, reglas de TINA, subsistemas C.R.O.W.N. y MLOps gobernado |
| `/inventario` | Inventario literal completo (10 repos confirmados, 11 módulos, archivos, ramas, herramientas), dependencias explícitas, especificaciones funcionales A–F y plan de unificación en 4 fases con faltantes `NO CONSTA EN LA FUENTE` |
| `/corpus` | Corpus local completo (763 elementos) indexado por categoría, tipo y búsqueda; documentos, SQL y parches de soporte |
| `/estado` | Registro versionado: 57 funciones filtrables, rúbrica 54/100, brechas y comandos de verificación |
| `/nucleo` | Consola ejecutable del núcleo funcional: 11 módulos propios y 15 capacidades adaptadas del corpus real |
| `/api/hub` | El catálogo unificado en JSON, incluyendo titularidad, inventario, perfiles y totales del corpus local |
| `/api/nucleo` | Inventario JSON de módulos ejecutables, topología causal y estado efímero |
| `/api/nucleo/[modulo]` | GET/POST sobre `contratos`, `federacion`, `rdm-tos`, `isabella`, `bookpi`, `gobernanza`, `topologia`, `capacidades`, `estado`, `evidencia`, `adaptado` |
| `/api/corpus` | Índice del corpus local de 763 elementos con filtro |

## Datos y procedencia

Todo el contenido sale de fuentes públicas, del inventario literal del titular y del corpus local;
no se inventan esquemas, código interno ni despliegues.

| Archivo | Origen | Corte |
| --- | --- | --- |
| `data/ecosistema.json` | `desarrollo-tamv-online-network/data/seed/hub-content.json` (27 proyectos y 6 temas) | 2026-11-23 |
| `data/federaciones.json` | `docs/isabella/heptafederacion.md` + `lib/trki/contract.ts` | 2026-12-22 |
| `data/funciones.json` | Bloque `functional-status` del README del hub (57 filas) + 9 filas de la entrega técnica v1.0 | 2026-12-26 |
| `data/entregas.json` | Entrega «TAMV ONLINE NETWORK — Entrega de código, APIs, skills, tools e infraestructura»: 2 ZIP con URL, SHA-256 y verificación reproducida | 2026-12-26 |
| `data/perfil.json` | API pública de GitHub del usuario `OsoPanda1` | 2026-12-26 |
| `data/anubis.json` | API pública de GitHub del usuario `AnubisVillasenor1` | 2026-12-26 |
| `data/inventario.json` | Inventario literal, especificación funcional y plan de unificación proporcionados por el titular | 2026-12-26 |
| `data/local.json` | Inventario de 763 archivos y carpetas locales de soporte en `C:\Users\tamvo\Downloads` | 2026-12-26 |
| `data/corpus-adaptado.json` | Manifiesto con procedencia y SHA-256 de 58 archivos funcionales incorporados del corpus local | 2026-12-26 |

Regla editorial del hub: **especificado ≠ implementado ≠ probado ≠ en producción**.
El nivel más alto que se atribuye es «probado local»; ninguna pieza se declara en producción.
Cuando un dato no aparece en la fuente se marca literalmente como `NO CONSTA EN LA FUENTE`.

## Núcleo funcional ejecutable

El hub incorpora un núcleo propio (`lib/nucleo/*.mjs`) con estado efímero en memoria del proceso
y 58 archivos reales del corpus local (`lib/corpus-adaptado/`), verificados por
`data/corpus-adaptado.json` (origen, destino y SHA-256 de cada copia):

- **Núcleo propio (10 módulos):** protocolo canónico y firma HMAC-SHA256; contratos MD-X4 con
  validación fail-closed y política de soberanía; federación con reintentos y circuit breaker;
  RDM-TOS con control por rol/contexto, expedientes, alertas y dinámica económica; ISA-API con
  aislamiento de prompt, consentimiento ML, HITL y heartbeat firmado; MSR/BookPI con plantilla BPI,
  grafo causal encadenado e integridad; `createPermitGovernance` y release gates; cadena causal
  Territorio → Isabella → MD-X4 → RDM-TOS → MSR/BookPI; adaptadores allow-list de herramientas
  y skills; y contrato de evidencia.
- **Corpus adaptado (25 módulos ejecutables):** deployment gates fail-closed, matriz de 500 gates
  evidence-gated, paquetes territoriales, SHA-256, Transparency Log RFC 9162 con pruebas de
  inclusión y consistencia, ledger encadenado SHA3-512, divulgación L0–L4, evaluación
  constitucional, RBAC, ABAC, payload canónico BlockPI, escala M0–M5, sobre PBKDF2-SHA384 +
  HMAC-SHA384, pipeline Python AEGIS (allow-list `latam_aegis.run_pipeline`, 8 KB máximo),
  catálogo de 18 migraciones SQL en modo lectura, política de egress, redacción de PII mexicana,
  verificador Agent SDK, grafo DAG de tareas, presupuesto de contexto, ML gobernado, catálogo de
  métodos API, codificación de borrado GF256 6/9, JWT HS256/RS256 y catálogo de Hugging Face Hub.

La regla `especificado ≠ implementado ≠ probado ≠ en producción` se aplica también al código:
los módulos adaptados acreditan **M2 implementado-local** y, con `pnpm test`, **M3 probado-local**.
Ninguno se declara M4 operado ni M5 auditado, y no se atribuyen despliegues productivos de
repositorios externos. El sobre de integridad heredado conserva la atribución canónica del paquete
de origen como metadato histórico, sin conferir titularidad a terceras personas.

## Estructura

- `app/` — rutas, metadatos y endpoints `/api/*`
- `components/` — cabecera, pie, escala de evidencia, constelación, exploradores, tabla de funciones, consola del núcleo
- `lib/datos.ts`, `lib/tipos.ts`, `lib/unificacion.ts` — carga tipada, contratos y rúbrica documental
- `lib/nucleo/` — módulos funcionales ejecutables y declaraciones `.d.mts`
- `lib/corpus-adaptado/` — 25 TypeScript, 15 Python y 18 SQL incorporados con procedencia
- `scripts/tamv.mjs` — CLI funcional (`pnpm tamv <comando>`)
- `scripts/sincronizar-corpus.py` — regenera las copias y el manifiesto SHA-256
- `tests/` — 24 pruebas `node --test` sobre el núcleo, CLI reales y el corpus adaptado
- `data/` — los ocho conjuntos de datos unificados

## Desarrollo

```bash
pnpm install
pnpm dev
```

| Comando | Qué hace |
| --- | --- |
| `pnpm typecheck` | `tsc --noEmit` |
| `pnpm test` | 24 pruebas del núcleo, allow-list reales y del corpus adaptado |
| `pnpm build` | Compilación de producción de Next.js |
| `pnpm verificar` | Auditoría de datasets y detección de mojibake |
| `pnpm capacidades` | Diagnóstico de herramientas y allow-list |
| `pnpm corpus:sync` | Re-sincroniza el corpus adaptado y su manifiesto |
| `pnpm tamv <comando>` | CLI: `ayuda`, `topologia`, `contrato`, `gates`, `adaptado`, `ejecutar`, `aegis`, `sql`, `gates500`, `transparencia`, `rbac`, `abac`, `constitucion`, `territorio`, `soberania`, `egress`, `pii`, `erasure`, `jwt`, `verificador_sdk`, `grafo_tareas`, `contexto_presupuesto`, `ml_gobernado`, `catalogo_api`, `hf_catalogo`, `capacidades`, `verificar`, `reporte`, `aks`, `orx`, `grillado`, `corpus`, `hf`, `gh`, `opencode` |

## Notas

- Los repositorios de la era Telegram (2020–2024) se documentan sólo como antecedente; no forman parte del ecosistema unificado.
- El corpus local original no se modifica; el hub trabaja sobre copias verificadas en `lib/corpus-adaptado/`.
- `next.config.mjs` añade cabeceras de seguridad y una CSP en modo report-only.
- Este hub cita el estado declarado en origen; no certifica despliegue ni revisión independiente.


## Isabella Native ML / TPG — integración de gobernanza

La especificación de integración y el esquema de manifiestos TPG se encuentran en:

- `docs/architecture/TAMV-Isabella-NativeML-Master-v1.0.md` — arquitectura, contrato ML, F1–F7, consentimiento, MLOps, BookPI, criptografía y gates de release.
- `schemas/tpg-dataset-manifest.schema.json` — contrato JSON Schema 2020-12 para procedencia de datasets.
- `lib/corpus-adaptado/python/latam_aegis/native_ml_governance.py` — compuertas fail-closed, comprobación local de evidencia de consentimiento y cadena local SHA3-512.
- `lib/corpus-adaptado/python/tests/test_native_ml_governance.py` — pruebas con la biblioteca estándar de Python.
- `.github/workflows/native-ml-governance.yml` — CI dedicado a esas pruebas.

Estas utilidades complementan `lib/corpus-adaptado/ts/governed-ml.ts`, `lib/tamv/consentimiento.ts`, `lib/tamv/gobernanza.ts`, `lib/tamv/bookpi.ts` y `lib/nucleo/isabella.mjs`; no duplican ni reemplazan sus registros y contratos.

**Límites:** el esquema valida estructura, no consentimiento real ni firmas. La cadena SHA3-512 nueva es un verificador local en memoria, no un ledger durable o distribuido. La autorización Python no consulta automáticamente el registro de identidad, políticas o consentimiento. No declarar producción sin CI aprobada, persistencia durable, integración autoritativa, claves verificadas y despliegue comprobado.

Pruebas Python locales:

```bash
PYTHONPATH=lib/corpus-adaptado/python python -m unittest discover -s lib/corpus-adaptado/python/tests -p "test_*.py" -v
```
