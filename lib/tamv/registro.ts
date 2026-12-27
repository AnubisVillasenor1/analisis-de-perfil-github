import type { CatalogoBackend, EndpointNucleo, PiezaNucleo } from './tipos'

/**
 * Fuente única de lo que el núcleo expone y de lo que sigue pendiente.
 * Sin imports de Node: la usan tanto el servidor como la página /nucleo.
 */

export const BACKENDS_SONIC: CatalogoBackend[] = [
  {
    id: 'transformers',
    modeloPorDefecto: 'facebook/musicgen-small',
    duracionMaximaS: 300,
    estado: 'pendiente_runtime_externo',
    requisitos: ['Python con torch y transformers', 'Pesos de MusicGen (no incluidos)', 'CPU o GPU'],
    nota: 'Adaptador MusicgenForConditionalGeneration; el original limita a 1500 tokens (~30 s a 50 tokens/s).',
  },
  {
    id: 'diffusers',
    modeloPorDefecto: 'stabilityai/stable-audio-open-1.0',
    duracionMaximaS: 47,
    estado: 'pendiente_runtime_externo',
    requisitos: ['Python con torch y diffusers', 'Pesos de Stable Audio Open', 'CPU o GPU'],
    nota: 'StableAudioPipeline; el adaptador original rechaza duraciones mayores de 47 s.',
  },
  {
    id: 'audiocraft',
    modeloPorDefecto: 'facebook/musicgen-small',
    duracionMaximaS: 300,
    estado: 'pendiente_runtime_externo',
    requisitos: ['Python con audiocraft', 'Pesos de MusicGen', 'CPU o GPU'],
    nota: 'MusicGen.get_pretrained; la duración se fija en generation_params.',
  },
  {
    id: 'stabletools',
    modeloPorDefecto: 'stabilityai/stable-audio-open-1.0',
    duracionMaximaS: 47,
    estado: 'pendiente_runtime_externo',
    requisitos: ['Python con stable-audio-tools', 'Pesos de Stable Audio Open', 'CPU o GPU'],
    nota: 'generate_diffusion_cond con el sample_size del config; máximo 47 s.',
  },
  {
    id: 'magenta',
    modeloPorDefecto: null,
    duracionMaximaS: 300,
    estado: 'no_implementado',
    requisitos: ['Sesión de streaming dedicada (Magenta RealTime)'],
    nota: 'Registrado en el catálogo original; su adaptador offline no existe y no se simula generación.',
  },
]

export const PIEZAS: PiezaNucleo[] = [
  {
    id: 'mdx4',
    nombre: 'MD-X4 · catálogo de rutas',
    queHace:
      'Expone los seis dominios del núcleo (governance, rdm, isabella, tools, bookpi, consent) y los mapea a su ficha y su prefijo de API.',
    limite:
      'No es un orquestador federado ni un registro de servicios: federation_runtime sigue en not_implemented.',
    proyecto: 'md-x4-md-x5',
    rutaApi: '/api/tamv/v1/mdx4/routes',
    estado: 'parcial',
    evidencia: 2,
    evidenciaNota: 'GET comprobado en servidor local; el alcance es de catálogo.',
  },
  {
    id: 'crown',
    nombre: 'CROWN · evaluación de políticas',
    queHace:
      'Evalúa cuatro políticas sobre rol, recurso y acción, y deja un evento governance.evaluated en el ledger.',
    limite:
      'Advisory only: no bloquea mutaciones y el rol es un dato de la petición, no un rol verificado.',
    proyecto: 'isabella-villasenor-ai',
    rutaApi: '/api/tamv/v1/governance',
    estado: 'parcial',
    evidencia: 2,
    evidenciaNota: 'DENIED y PERMITTED comprobados en local; sin enforcement.',
  },
  {
    id: 'rdm',
    nombre: 'RDM-TOS · expedientes',
    queHace:
      'Alta, listado y consulta de expedientes con título, responsable y payload JSON en la base de TAMV_DB.',
    limite: 'Sin control de acceso por expediente ni separación entre inquilinos.',
    proyecto: 'rdm-digital-hub',
    rutaApi: '/api/tamv/v1/rdm/records',
    estado: 'operativo',
    evidencia: 2,
    evidenciaNota: 'Alta 201, consulta y listado comprobados por HTTP en local.',
  },
  {
    id: 'consentimiento',
    nombre: 'Consentimiento',
    queHace:
      'Registra o revoca (subject, purpose) con versión y evento consent.changed encadenado al ledger.',
    limite:
      'Registro de demostración: no es vinculante ni se comprueba antes de otras operaciones.',
    proyecto: 'rdm-digital-hub',
    rutaApi: '/api/tamv/v1/consents',
    estado: 'operativo',
    evidencia: 2,
    evidenciaNota: 'UPSERT y consulta comprobados por HTTP en local.',
  },
  {
    id: 'isabella',
    nombre: 'Isabella · skills deterministas',
    queHace:
      'Ejecuta echo, extractive_summary y keywords sin red ni modelo; cada ejecución deja evento con hash de la entrada.',
    limite: 'Sin LLM, RAG ni memoria: model_used es siempre false.',
    proyecto: 'isabella-villasenor-ai',
    rutaApi: '/api/tamv/v1/isabella',
    estado: 'operativo',
    evidencia: 2,
    evidenciaNota: 'Las tres skills comprobadas por HTTP en local.',
  },
  {
    id: 'tools',
    nombre: 'Herramientas locales',
    queHace: 'Ejecuta sha256, word_count y json_validate sin red ni efectos secundarios.',
    limite: 'Registro cerrado de tres herramientas.',
    proyecto: 'tamv-os',
    rutaApi: '/api/tamv/v1/tools',
    estado: 'operativo',
    evidencia: 2,
    evidenciaNota: 'Las tres herramientas comprobadas por HTTP en local.',
  },
  {
    id: 'bookpi',
    nombre: 'BookPI · ledger local',
    queHace:
      'Encadena cada evento con SHA-256 sobre la entrada anterior y verifica la integridad de toda la cadena.',
    limite:
      'Sin anclaje externo, firma ni inmutabilidad frente a quien administra la base.',
    proyecto: 'bookpi',
    rutaApi: '/api/tamv/v1/bookpi',
    estado: 'operativo',
    evidencia: 2,
    evidenciaNota: 'verify valid=true y detección de alteración comprobados en local.',
  },
  {
    id: 'latido',
    nombre: 'LATIDO-G · métricas',
    queHace: 'Cuenta expedientes, eventos del ledger, consentimientos, solicitudes y activos sonic.',
    limite: 'Contadores de base de datos; sin trazas ni telemetría distribuida.',
    proyecto: 'tamv-os',
    rutaApi: '/api/tamv/v1/latido/metrics',
    estado: 'operativo',
    evidencia: 2,
    evidenciaNota: 'metrics_type: database_counts_only comprobado en local.',
  },
  {
    id: 'sonic',
    nombre: 'Sonic · orquestación de motores',
    queHace:
      'Registra los cinco motores del paquete original, valida solicitudes, encola peticiones bloqueadas y convierte audio aportado a WAV PCM 16 con metadatos y SHA-256.',
    limite:
      'La generación con modelos sigue pendiente: el hub no ejecuta torch ni carga pesos. Magenta no tiene adaptador. La ingesta no genera audio.',
    proyecto: 'kaos-audio-3d',
    rutaApi: '/api/tamv/v1/sonic',
    estado: 'parcial',
    evidencia: 2,
    evidenciaNota:
      'Validación, bloqueo de solicitudes e ingesta WAV/JSON comprobados en local; generación sin ejecutar.',
  },
]

export const ENDPOINTS_API: EndpointNucleo[] = [
  { metodo: 'GET', ruta: '/health', auth: false, descripcion: 'Estado del proceso y configuración presente.' },
  { metodo: 'GET', ruta: '/estado', auth: false, descripcion: 'Agregado público de sólo lectura: piezas, conteos y verificación del ledger.' },
  { metodo: 'GET', ruta: '/openapi', auth: false, descripcion: 'Contrato OpenAPI 3.1 de esta API.' },
  { metodo: 'GET', ruta: '/v1/mdx4/routes', auth: true, descripcion: 'Catálogo de dominios y mapeo a fichas del hub.' },
  { metodo: 'GET', ruta: '/v1/governance/policies', auth: true, descripcion: 'Políticas CROWN registradas.' },
  { metodo: 'POST', ruta: '/v1/governance/evaluate', auth: true, descripcion: 'Evaluación estática de una decisión (informativa).' },
  { metodo: 'POST', ruta: '/v1/consents', auth: true, descripcion: 'Registrar o revocar consentimiento.' },
  { metodo: 'GET', ruta: '/v1/consents/{subject}', auth: true, descripcion: 'Consentimientos de un sujeto.' },
  { metodo: 'GET', ruta: '/v1/rdm/records', auth: true, descripcion: 'Listar expedientes (limit 1–100).' },
  { metodo: 'POST', ruta: '/v1/rdm/records', auth: true, descripcion: 'Crear expediente (201).' },
  { metodo: 'GET', ruta: '/v1/rdm/records/{id}', auth: true, descripcion: 'Consultar un expediente.' },
  { metodo: 'GET', ruta: '/v1/isabella/skills', auth: true, descripcion: 'Catálogo de skills deterministas.' },
  { metodo: 'POST', ruta: '/v1/isabella/execute', auth: true, descripcion: 'Ejecutar echo, extractive_summary o keywords.' },
  { metodo: 'GET', ruta: '/v1/tools', auth: true, descripcion: 'Catálogo de herramientas locales.' },
  { metodo: 'POST', ruta: '/v1/tools/execute', auth: true, descripcion: 'Ejecutar sha256, word_count o json_validate.' },
  { metodo: 'GET', ruta: '/v1/bookpi/entries', auth: true, descripcion: 'Entradas del ledger (limit 1–500).' },
  { metodo: 'GET', ruta: '/v1/bookpi/verify', auth: true, descripcion: 'Verificar la cadena SHA-256 completa.' },
  { metodo: 'GET', ruta: '/v1/latido/metrics', auth: true, descripcion: 'Contadores de la base.' },
  { metodo: 'GET', ruta: '/v1/sonic/backends', auth: true, descripcion: 'Catálogo de motores y su estado.' },
  { metodo: 'GET', ruta: '/v1/sonic/jobs', auth: true, descripcion: 'Solicitudes de generación registradas.' },
  { metodo: 'POST', ruta: '/v1/sonic/jobs', auth: true, descripcion: 'Validar y registrar una solicitud; queda bloqueada (202).' },
  { metodo: 'GET', ruta: '/v1/sonic/jobs/{id}', auth: true, descripcion: 'Consultar una solicitud.' },
  { metodo: 'GET', ruta: '/v1/sonic/assets', auth: true, descripcion: 'Activos de audio aportados (metadatos).' },
  { metodo: 'POST', ruta: '/v1/sonic/assets', auth: true, descripcion: 'Ingerir un WAV real: recorte, normalización, PCM 16, SHA-256 y metadatos.' },
  { metodo: 'GET', ruta: '/v1/sonic/assets/{id}', auth: true, descripcion: 'Metadatos del activo; ?formato=wav devuelve el binario.' },
]

export const PENDIENTES_NUCLEO: string[] = [
  'Generación de audio con modelos: transformers, diffusers, audiocraft y stabletools requieren un runtime Python con torch, dependencias y pesos que este hub no ejecuta.',
  'Magenta RealTime: adaptador de streaming no implementado; las solicitudes se registran bloqueadas.',
  'Runtime cognitivo real de Isabella (LLM, RAG, memoria): no existe en este núcleo; las skills son deterministas.',
  'Autenticación multiusuario, roles verificados y scopes (OIDC/JWT): sólo hay un token administrativo único.',
  'Enforcement de CROWN sobre cada mutación: la evaluación es informativa y no bloquea escrituras.',
  'PostgreSQL con RLS y migraciones: el adaptador actual es SQLite sobre TAMV_DB.',
  'Anclaje externo, firma y árbol de Merkle del ledger BookPI.',
  'Heptafederación, HAAL, Hyper Core Turbo, runtimes duales y MD-X4 como orquestador federado.',
  'Observabilidad distribuida y trazas (OpenTelemetry) en LATIDO-G: sólo hay contadores de base.',
  'Persistencia duradera en despliegue: en Vercel el sistema de archivos es efímero y no se comparte entre instancias; TAMV_DB necesita un volumen persistente o migrar a PostgreSQL.',
]

export const NOTA_PERSISTENCIA =
  'SQLite local vía TAMV_DB (node:sqlite). Sin TAMV_DB las rutas protegidas responden 503 y el estado queda sin configurar: el núcleo falla cerrado.'

export const NOTA_AUTH =
  'Token administrativo único (Authorization: Bearer). Es el mismo esquema de demostración del paquete original: no es identidad multiusuario y no debe exponerse a Internet.'

export const NOTA_SONIC =
  'El contrato ejecutable (validación, recorte, normalización, PCM 16, SHA-256 y metadatos JSON) sí opera sobre audio aportado. La generación con modelos no se simula: queda marcada como pendiente.'

export const NOTA_PORTE =
  'Porte en TypeScript de TAMV_ENTERPRISE_DELIVERY 1.0.0 y tamv_sonic_engine 0.1.0. Mismas tablas, políticas, skills, herramientas y contrato WAV; lo no ejecutable se conserva como pendiente.'
