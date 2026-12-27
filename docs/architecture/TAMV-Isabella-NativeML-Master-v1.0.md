# TAMV Isabella Native ML — Integración maestra v1.0

**Repositorio destino:** `AnubisVillasenor1/analisis-de-perfil-github`  
**Estado:** documentación y utilidades de gobernanza incorporadas en esta rama; fusión y producción dependen de revisión y CI.

## 1. Propósito

Integrar la especificación Native ML de Isabella con el hub TAMV existente, reutilizando el núcleo local, el corpus adaptado, la gobernanza, el consentimiento, el ledger y los módulos ML que ya están en el repositorio. Este documento es una capa de integración, no una afirmación de que todos los subsistemas están conectados o desplegados.

Invariante de estado: **SPECIFIED ≠ IMPLEMENTED ≠ TESTED ≠ DEPLOYED ≠ PRODUCTION**. Un contrato, una huella o un test aislado no acredita operación productiva.

## 2. Componentes existentes reutilizados

- `lib/corpus-adaptado/ts/governed-ml.ts`: contratos y utilidades ML gobernadas.
- `lib/tamv/consentimiento.ts`: persistencia local de concesiones de consentimiento y evento de auditoría.
- `lib/nucleo/isabella.mjs`: aislamiento de prompt, consentimiento ML, HITL, límites de entrada y procedencia de herramientas.
- `lib/tamv/gobernanza.ts`: decisión de política; actualmente devuelve `enforcement: advisory_only` y `role_verified: false`, por lo que no debe tratarse como autorización de producción.
- `lib/tamv/bookpi.ts`: lectura y verificación de la cadena local de ledger.
- `lib/corpus-adaptado/python/latam_aegis/`: runtime Python AEGIS y adaptadores ML existentes.
- `data/corpus-adaptado.json`: manifiesto de procedencia de archivos adaptados.

No se crea un segundo registro de modelos ni se reemplazan los módulos anteriores. Las nuevas primitivas Python son controles locales complementarios; para operaciones de producción deben conectarse con los almacenes autoritativos de identidad, consentimiento, políticas y BookPI.

## 3. Arquitectura funcional

1. **API y transporte:** validación de entradas, límites, autenticación, manejo de errores y rate limits.
2. **Identidad y consentimiento:** verificar identidad real, propósito, alcance, vigencia, revocación y digest del dataset.
3. **CROWN/gobernanza:** aplicar la política autoritativa; la ausencia de evidencia equivale a denegación.
4. **AEGIS/seguridad:** aislar contenido externo, aplicar allow-lists y detener ante fallos de controles.
5. **Native ML:** tareas acotadas como clasificación tabular, evaluación, explicabilidad, anomalías y drift; no sustituye un modelo generativo de lenguaje.
6. **Memoria/conocimiento:** ACL, ámbito de tenant, propósito, procedencia, retención y purga.
7. **BookPI:** eventos canónicos verificables y persistencia durable; una cadena en memoria no es un ledger distribuido.
8. **MLOps:** dataset/modelo versionado, métricas, evaluación independiente, firma, revisión, promoción y rollback.
9. **Operación:** CI, migraciones, secretos, telemetría, respaldo y prueba de restauración.

## 4. Taxonomía canónica F1–F7

- **F1:** identidad y acceso.
- **F2:** política y gobernanza.
- **F3:** cómputo y seguridad.
- **F4:** conocimiento y memoria.
- **F5:** Isabella y cognición.
- **F6:** economía y red.
- **F7:** aplicaciones y evidencia.

Los IDs son dominios lógicos. No reasignarlos a una segunda taxonomía incompatible; conservar cualquier clasificación alternativa como alias descriptivo con procedencia.

## 5. Contrato de Native ML

Operaciones objetivo: `fit`, `predict`, `explain`, `evaluate`, `monitor`, `register_model` y `rollback`. Cada implementación debe validar modelo, versión, tenant, dataset, procedencia, autorización y estado de promoción.

Estados MLOps recomendados: `DRAFT → TRAINED → EVALUATED → SIGNED → STAGED → CANARY/SHADOW → APPROVED → PRODUCTION → DEPRECATED`. Sólo se permiten transiciones expresamente implementadas. No se permite promoción automática ante drift crítico, evidencia ausente o firma inválida.

El catálogo `governed-ml.ts` declara tipos y controles; no demuestra por sí solo que haya entrenamiento, inferencia, fairness o federated learning conectados a un proveedor real.

## 6. TPG — TAMV Provenance Genome

El esquema `schemas/tpg-dataset-manifest.schema.json` define el contrato estructural del manifiesto de dataset. JSON Schema no verifica por sí solo que el origen exista, que el digest coincida con los bytes, que la firma sea auténtica o que el consentimiento exista en el registro autoritativo.

- Verificar el digest contra el contenido canónico real.
- Validar URI absoluta, fecha UTC y coherencia del algoritmo con la longitud del digest.
- Si `consent.status = verified`, exigir referencia, verificador y digest de evidencia.
- Consentimiento `unknown`, ausente, vencido o revocado implica denegar entrenamiento.
- Verificar que consentimiento, dataset, ámbito territorial y propósito coincidan exactamente.
- `TAMV-SOVEREIGN-OWNED` no es un identificador SPDX estándar; requiere licencia propia documentada.
- Verificar firmas en código con claves de confianza; no confiar en que el esquema sólo valide la forma.

## 7. Consentimiento y privacidad

No se deben entrenar automáticamente modelos con conversaciones, perfiles ni memoria personal. La autenticación del servicio no equivale a consentimiento. La concesión debe ser activa, no revocada, vigente y limitada al dataset/digest, propósito y ámbito autorizados. Aplicar minimización, retención, control de acceso, separación de tenants y purga verificable.

El validador Python incorporado valida evidencia local de manifiesto, pero no consulta la base de datos de consentimiento de forma autónoma. Antes de producción, el llamador debe consultar el registro autoritativo y comprobar revocaciones y permisos.

## 8. BookPI y criptografía

- Encadenar secuencia, hash previo, evento canónico y digest.
- SHA-256 produce 32 bytes hexadecimales; SHA3-512 produce 64 bytes hexadecimales. No mezclar longitudes.
- Fijar todos los campos canónicos antes de calcular hash.
- Verificar firmas sobre el contenido canónico completo con biblioteca auditada.
- Persistir secuencia y hash previo de forma durable; RAM no sobrevive reinicios.
- CRC detecta ciertos errores accidentales, no sustituye una firma.
- Una cadena local de hash no prueba consenso distribuido, inmutabilidad absoluta ni identidad del autor.
- No implementar criptografía propia. Considerar estándares NIST ML-KEM (FIPS 203), ML-DSA (FIPS 204) y SLH-DSA (FIPS 205) únicamente mediante bibliotecas y perfiles compatibles y auditados.

## 9. API y contrato de integración

Las rutas públicas deben verificarse contra el árbol de código. No anunciar rutas nuevas como disponibles sólo porque aparecen en un diseño. Los endpoints de análisis de perfiles GitHub deben permanecer separados de las rutas de gobernanza y no elevar reputación, autoría o seguridad a partir de métricas heurísticas.

El analizador de perfiles GitHub evalúa señales públicas de presentación y mantenimiento; no certifica calidad, seguridad, autoría ni reputación. Los límites de consulta y los errores de API deben seguir explícitos.

## 10. CI y release gates

- Tests, typecheck y build del hub.
- Tests Python puros de gobernanza, consentimiento y cadena de eventos.
- Rechazo de digest alterado, manifiesto mal formado, consentimiento desconocido, vencido o revocado.
- Rechazo de controles de identidad/política/evidencia/seguridad ausentes o falsos.
- Verificación de alteraciones y reordenamiento de eventos.
- Validación real de migraciones, persistencia tras reinicio, rotación/revocación de claves, aislamiento de tenant y rollback antes de producción.
- Adjuntar evidencia de CI y deployment al commit exacto.

## 11. Límites de esta entrega

Esta rama añade la especificación, un esquema JSON y primitivas Python con pruebas. No aplica migraciones, no crea secretos, no conecta una base de datos externa, no despliega Vercel y no convierte un ledger local en distribuido. Los resultados reales de CI deben consultarse antes de declarar pruebas aprobadas.
