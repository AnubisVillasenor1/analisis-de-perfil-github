'use client'

import { useCallback, useEffect, useState } from 'react'

type Accion = {
  id: string
  modulo: string
  etiqueta: string
  ejemplo: string
  descripcion: string
}

const ACCIONES: Accion[] = [
  { id: 'topologia:ejecutar', modulo: 'topologia', etiqueta: 'Cadena causal completa', descripcion: 'Territorio → Isabella → MD-X4 → RDM-TOS → MSR/BookPI', ejemplo: '{"señalTerritorial":"verificación local","consentimientoML":{"estado":"otorgado","titular":"Edwin Oswaldo Castillo Trejo","alcance":"verificacion_local","fecha":"2026-12-26","hash":"local"}}' },
  { id: 'contratos:crear', modulo: 'contratos', etiqueta: 'Crear contrato MD-X4', descripcion: 'Firma HMAC y política de soberanía', ejemplo: '{"nombre":"ctr-consola","productor":"Isabella","consumidor":"RDM-TOS","campos":["expediente"],"destinosPermitidos":["rdm-local"]}' },
  { id: 'contratos:validar', modulo: 'contratos', etiqueta: 'Validar último contrato', descripcion: 'Verifica huella canónica y firma', ejemplo: '{}' },
  { id: 'federacion:nodo', modulo: 'federacion', etiqueta: 'Registrar nodo federado', descripcion: 'Circuit breaker local', ejemplo: '{"id":"nodo-local","umbral":2}' },
  { id: 'federacion:transmitir', modulo: 'federacion', etiqueta: 'Transmitir con contrato', descripcion: 'Entrega determinista acotada', ejemplo: '{"payload":{"dato":"Real del Monte"}}' },
  { id: 'rdm-tos:expediente', modulo: 'rdm-tos', etiqueta: 'Crear expediente RDM-TOS', descripcion: 'Control por rol y contexto', ejemplo: '{"titulo":"Registro comunitario","territorio":"Real del Monte","contenido":"Verificación local","autor":"Edwin Oswaldo Castillo Trejo"}' },
  { id: 'rdm-tos:acceso', modulo: 'rdm-tos', etiqueta: 'Evaluar acceso', descripcion: 'Decisión fail-closed', ejemplo: '{"rol":"auditor","accion":"expedientes:leer","contexto":{"territorio":"Real del Monte"}}' },
  { id: 'isabella:invocar', modulo: 'isabella', etiqueta: 'Invocar ISA-API', descripcion: 'Aislamiento de prompt, consentimiento y heartbeat', ejemplo: '{"peticion":"verificar procedencia local","fuentes":["corpus-local"],"consentimientoML":{"estado":"otorgado","titular":"Edwin Oswaldo Castillo Trejo","alcance":"verificacion_local","fecha":"2026-12-26","hash":"local"}}' },
  { id: 'bookpi:registrar', modulo: 'bookpi', etiqueta: 'Registrar eslabón causal', descripcion: 'Grafo append-only con huella encadenada', ejemplo: '{"tipo":"decision","titulo":"Decisión local verificable","referencia":"consola"}' },
  { id: 'bookpi:integridad', modulo: 'bookpi', etiqueta: 'Verificar integridad BookPI', descripcion: 'Recalcula cadena y detecta alteraciones', ejemplo: '{}' },
  { id: 'gobernanza:gates', modulo: 'gobernanza', etiqueta: 'Release gates', descripcion: 'Bloqueo de publicación sin evidencia', ejemplo: '{}' },
  { id: 'gobernanza:permiso', modulo: 'gobernanza', etiqueta: 'Evaluar permiso', descripcion: 'Comodín y auditoría', ejemplo: '{"rol":"auditor","accion":"expedientes:leer","recurso":"rdm-tos:Real del Monte"}' },
  { id: 'capacidades:diagnostico', modulo: 'capacidades', etiqueta: 'Diagnóstico de herramientas', descripcion: 'Detecta binarios disponibles y allow-list', ejemplo: '{}' },
  { id: 'capacidades:hf', modulo: 'capacidades', etiqueta: 'Hugging Face CLI real', descripcion: 'Ejecuta hf allow-listado (version, whoami, modelos…)', ejemplo: '{"operacion":"version"}' },
  { id: 'capacidades:gh', modulo: 'capacidades', etiqueta: 'GitHub CLI real', descripcion: 'Ejecuta gh allow-listado de solo lectura', ejemplo: '{"operacion":"usuario"}' },
  { id: 'capacidades:aks', modulo: 'capacidades', etiqueta: 'Plan AKS / AI Runway', descripcion: 'Verificación de clúster y GPU sin despliegue', ejemplo: '{}' },
  { id: 'capacidades:orx', modulo: 'capacidades', etiqueta: 'Plan AutoResearch', descripcion: 'Diseño de experimento sin ejecución remota', ejemplo: '{"gpuDisponible":0}' },
  { id: 'capacidades:reporte', modulo: 'capacidades', etiqueta: 'Redactar reporte', descripcion: 'Plantilla reproducible de incidentes', ejemplo: '{"area":"nucleo","sintoma":"verificación local"}' },
  { id: 'evidencia:evaluar_afirmacion', modulo: 'evidencia', etiqueta: 'Auditar afirmación', descripcion: 'Detecta sobre-declaración de producción o titularidad', ejemplo: '{"texto":"TAMV está en producción con socios"}' },
  { id: 'adaptado:deploy_gates', modulo: 'adaptado', etiqueta: 'Gates de despliegue (corpus)', descripcion: '10 gates fail-closed del repo local', ejemplo: '{}' },
  { id: 'adaptado:gates_500', modulo: 'adaptado', etiqueta: '500 gates (corpus)', descripcion: '20 dominios × 25 controles evidence-gated', ejemplo: '{}' },
  { id: 'adaptado:transparencia', modulo: 'adaptado', etiqueta: 'Transparency Log RFC 9162', descripcion: 'Pruebas de inclusión y consistencia', ejemplo: '{"entradas":["TAMV:genesis","TAMV:corpus","TAMV:nucleo"],"indice":1}' },
  { id: 'adaptado:ledger_decision', modulo: 'adaptado', etiqueta: 'Ledger de decisiones', descripcion: 'Cadena SHA3-512 de decisiones auditables', ejemplo: '{"id":"DEC-CONSOLA-1"}' },
  { id: 'adaptado:territorio_crear', modulo: 'adaptado', etiqueta: 'Paquete territorial', descripcion: 'Hash de contenido jurisdiction/locale', ejemplo: '{"id":"terr-rdm","jurisdiction":"MX-Real del Monte"}' },
  { id: 'adaptado:rbac', modulo: 'adaptado', etiqueta: 'RBAC del corpus', descripcion: 'Matriz de roles y herencia', ejemplo: '{"rol":"SovereignOwner","permiso":"system:admin"}' },
  { id: 'adaptado:abac', modulo: 'adaptado', etiqueta: 'ABAC del corpus', descripcion: 'Aislamiento de tenant y riesgo', ejemplo: '{"subjectTenant":"A","resourceTenant":"B","role":"Operator","risk":0.9}' },
  { id: 'adaptado:constitucion', modulo: 'adaptado', etiqueta: 'Constitución y readiness', descripcion: 'Evaluación fail-closed', ejemplo: '{"input":{}}' },
  { id: 'adaptado:soberania_integridad', modulo: 'adaptado', etiqueta: 'Sobre de integridad', descripcion: 'PBKDF2-SHA384 + HMAC-SHA384', ejemplo: '{}' },
  { id: 'adaptado:aegis', modulo: 'adaptado', etiqueta: 'Motor AEGIS Python', descripcion: 'Pipeline real allow-listado, entrada acotada', ejemplo: '{"event_id":"evt-consola-0001","event_type":"api_request","actor":"edwin","source":"consola","action":"leer","resource_class":"expediente"}' },
  { id: 'adaptado:sql', modulo: 'adaptado', etiqueta: 'Catálogo SQL', descripcion: '18 migraciones reales en modo lectura', ejemplo: '{"limite":10}' },
  { id: 'adaptado:egress', modulo: 'adaptado', etiqueta: 'Política de egress', descripcion: 'Allow-list HTTPS y bloqueo de red privada', ejemplo: '{"url":"https://huggingface.co/api/models"}' },
  { id: 'adaptado:pii', modulo: 'adaptado', etiqueta: 'Redacción de PII', descripcion: 'CURP, RFC y CLABE con dígito verificador', ejemplo: '{"texto":"Entrega de expediente con RFC GOCR800101AB1"}' },
  { id: 'adaptado:verificador_sdk', modulo: 'adaptado', etiqueta: 'Verificador Agent SDK', descripcion: 'Hallazgos PASS / INCONCLUSIVE / FAIL', ejemplo: '{}' },
  { id: 'adaptado:grafo_tareas', modulo: 'adaptado', etiqueta: 'Grafo DAG de tareas', descripcion: 'Orden topológico y rechazo de ciclos', ejemplo: '{}' },
  { id: 'adaptado:contexto_presupuesto', modulo: 'adaptado', etiqueta: 'Presupuesto de contexto', descripcion: 'Estimación y compresión de conversación', ejemplo: '{"maxInputTokens":600}' },
  { id: 'adaptado:ml_gobernado', modulo: 'adaptado', etiqueta: 'ML gobernado', descripcion: 'Controles, deriva y equidad', ejemplo: '{"tipo":"supervised"}' },
  { id: 'adaptado:catalogo_api', modulo: 'adaptado', etiqueta: 'Catálogo de métodos API', descripcion: '22 métodos documentados por dominio', ejemplo: '{"limite":8}' },
  { id: 'adaptado:erasure', modulo: 'adaptado', etiqueta: 'Codificación GF256 6/9', descripcion: 'Recuperación con 3 fragmentos perdidos', ejemplo: '{"texto":"TAMV · recuperación verificable"}' },
  { id: 'adaptado:jwt', modulo: 'adaptado', etiqueta: 'JWT HS256', descripcion: 'Firma, verificación y rechazo de alteración', ejemplo: '{}' },
  { id: 'adaptado:hf_catalogo', modulo: 'adaptado', etiqueta: 'Catálogo Hugging Face', descripcion: 'Tareas y referencias verificadas sin descargas', ejemplo: '{"tarea":"text-generation"}' },
]

const GRUPOS = ['Todos', 'Núcleo TAMV', 'Corpus adaptado']

function parsear(texto: string): Record<string, any> {
  const v = JSON.parse(texto || '{}')
  if (!v || typeof v !== 'object' || Array.isArray(v)) throw new Error('El cuerpo debe ser un objeto JSON')
  return v
}

export function NucleoConsola() {
  const [seleccion, setSeleccion] = useState<Accion>(ACCIONES[0])
  const [cuerpo, setCuerpo] = useState(ACCIONES[0].ejemplo)
  const [grupo, setGrupo] = useState('Todos')
  const [filtro, setFiltro] = useState('')
  const [resultado, setResultado] = useState<any>(null)
  const [estado, setEstado] = useState<any>(null)
  const [cargando, setCargando] = useState(false)
  const [ms, setMs] = useState<number | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [archivos, setArchivos] = useState<any[]>([])
  const [codigo, setCodigo] = useState<any>(null)

  const cargarEstado = useCallback(async () => {
    try {
      const r = await fetch('/api/nucleo/estado', { cache: 'no-store' })
      setEstado(await r.json())
    } catch { /* estado efímero opcional */ }
  }, [])

  useEffect(() => {
    void cargarEstado()
    void fetch('/api/nucleo/adaptado', { cache: 'no-store' })
      .then((r) => r.json())
      .then((d) => setArchivos(Array.isArray(d.archivos) ? (d as any).archivos : []))
      .catch(() => {})
  }, [cargarEstado])

  function elegir(a: Accion) {
    setSeleccion(a)
    setCuerpo(a.ejemplo)
    setError(null)
  }

  async function ejecutar() {
    setCargando(true)
    setError(null)
    const inicio = performance.now()
    try {
      const args = parsear(cuerpo)
      const [modulo, accion] = seleccion.id.split(':')
      const r = await fetch(`/api/nucleo/${modulo}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ accion, ...args }),
      })
      const datos = await r.json()
      setResultado({ httpStatus: r.status, ...datos })
      setMs(Math.round(performance.now() - inicio))
      void cargarEstado()
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e))
      setResultado(null)
    } finally {
      setCargando(false)
    }
  }

  async function reiniciar() {
    setCargando(true)
    try {
      const r = await fetch('/api/nucleo/estado', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ accion: 'reiniciar' }),
      })
      setResultado({ httpStatus: r.status, ...(await r.json()) })
      void cargarEstado()
    } finally {
      setCargando(false)
    }
  }

  async function verCodigo(destino: string) {
    const r = await fetch('/api/nucleo/adaptado', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ accion: 'archivo', destino }),
    })
    setCodigo(await r.json())
  }

  const visibles = ACCIONES.filter((a) => {
    const grupoOk = grupo === 'Todos' || (grupo === 'Corpus adaptado' ? a.modulo === 'adaptado' : a.modulo !== 'adaptado')
    const q = filtro.trim().toLowerCase()
    return grupoOk && (!q || `${a.etiqueta} ${a.descripcion} ${a.id}`.toLowerCase().includes(q))
  })

  return (
    <div className="space-y-6">
      <div className="border border-oro/40 bg-oro/5 px-4 py-3 font-mono text-[11px] leading-relaxed text-plata">
        EJECUCIÓN LOCAL EN MEMORIA DEL PROCESO · especificado ≠ implementado ≠ probado ≠ en producción ·
        Ningún resultado de esta consola constituye despliegue, titularidad compartida ni evidencia de producción.
      </div>

      <div className="grid gap-6 lg:grid-cols-[20rem_1fr]">
        <aside className="space-y-3">
          <div>
            <label htmlFor="filtrar-acciones" className="rotulo mb-2 block">Filtrar capacidades</label>
            <input
              id="filtrar-acciones"
              type="search"
              value={filtro}
              onChange={(e) => setFiltro(e.target.value)}
              placeholder="contrato, gates, aegis…"
              className="h-10 w-full border border-linea bg-panel px-3 text-sm text-foreground placeholder:text-muted-foreground/70 focus:border-teal focus:outline-none"
            />
          </div>
          <div role="group" aria-label="Grupo de capacidades" className="flex flex-wrap gap-1.5">
            {GRUPOS.map((g) => (
              <button
                key={g}
                type="button"
                onClick={() => setGrupo(g)}
                aria-pressed={grupo === g}
                className={`border px-2 py-1 font-mono text-[10px] uppercase tracking-[0.08em] ${
                  grupo === g ? 'border-teal bg-teal/10 text-teal' : 'border-linea text-muted-foreground hover:text-foreground'
                }`}
              >
                {g}
              </button>
            ))}
          </div>
          <div className="max-h-[36rem] space-y-1 overflow-auto border border-linea bg-panel/40 p-2">
            {visibles.map((a) => (
              <button
                key={a.id}
                type="button"
                onClick={() => elegir(a)}
                aria-pressed={seleccion.id === a.id}
                className={`block w-full border px-3 py-2 text-left transition-colors ${
                  seleccion.id === a.id
                    ? 'border-teal/70 bg-teal/10 text-foreground'
                    : 'border-transparent text-plata hover:border-linea hover:bg-panel'
                }`}
              >
                <span className="block font-mono text-[12px]">{a.etiqueta}</span>
                <span className="mt-0.5 block text-[11px] text-muted-foreground">{a.descripcion}</span>
              </button>
            ))}
          </div>
        </aside>

        <section className="space-y-4">
          <div className="border border-linea bg-panel p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="rotulo text-teal">{seleccion.modulo} / {seleccion.id.split(':')[1]}</p>
                <h2 className="mt-1 text-lg font-semibold">{seleccion.etiqueta}</h2>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  disabled={cargando}
                  onClick={() => void ejecutar()}
                  className="h-9 border border-teal bg-teal/15 px-4 font-mono text-[11px] uppercase tracking-[0.12em] text-teal transition-colors hover:bg-teal/25 disabled:opacity-50"
                >
                  {cargando ? 'Ejecutando…' : 'Ejecutar'}
                </button>
                <button
                  type="button"
                  disabled={cargando}
                  onClick={() => void reiniciar()}
                  className="h-9 border border-linea-fuerte px-3 font-mono text-[11px] uppercase tracking-[0.12em] text-plata hover:text-foreground disabled:opacity-50"
                >
                  Reiniciar memoria
                </button>
              </div>
            </div>
            <label htmlFor="cuerpo-json" className="rotulo mt-4 block">Argumentos (JSON)</label>
            <textarea
              id="cuerpo-json"
              value={cuerpo}
              onChange={(e) => setCuerpo(e.target.value)}
              spellCheck={false}
              rows={6}
              className="mt-2 w-full border border-linea bg-background p-3 font-mono text-[12px] leading-relaxed text-foreground focus:border-teal focus:outline-none"
            />
            {error && <p role="alert" className="mt-2 font-mono text-[12px] text-alerta">{error}</p>}
          </div>

          <div className="border border-linea bg-panel p-4">
            <div className="flex items-center justify-between">
              <h3 className="rotulo">Resultado</h3>
              {ms !== null && <span className="font-mono text-[11px] text-muted-foreground">{ms} ms</span>}
            </div>
            <pre className="mt-3 max-h-[28rem] overflow-auto border border-linea bg-background p-3 font-mono text-[11px] leading-relaxed text-plata">
              {resultado ? JSON.stringify(resultado, null, 2) : 'Seleccione una capacidad y pulse Ejecutar.'}
            </pre>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="border border-linea bg-panel p-4">
              <h3 className="rotulo">Estado efímero</h3>
              <pre className="mt-2 max-h-60 overflow-auto font-mono text-[11px] text-muted-foreground">
                {estado ? JSON.stringify(estado, null, 2) : 'Cargando…'}
              </pre>
            </div>
            <div className="border border-linea bg-panel p-4">
              <h3 className="rotulo">Código real adaptado ({archivos.length})</h3>
              <p className="mt-2 text-[12px] leading-relaxed text-muted-foreground">
                25 módulos TypeScript, 18 migraciones SQL y 15 archivos del motor Python AEGIS,
                incorporados con procedencia y SHA-256 verificable.
              </p>
              <div className="mt-3 max-h-40 space-y-1 overflow-auto">
                {archivos.slice(0, 12).map((a) => (
                  <button
                    key={a.destino}
                    type="button"
                    onClick={() => void verCodigo(a.destino)}
                    className="block w-full truncate border-b border-linea py-1 text-left font-mono text-[11px] text-plata hover:text-teal"
                  >
                    {a.destino.replace('lib/corpus-adaptado/', '')}
                  </button>
                ))}
              </div>
              {codigo && (
                <pre className="mt-3 max-h-48 overflow-auto border border-linea bg-background p-2 font-mono text-[10px] text-plata">
                  {codigo.contenido || JSON.stringify(codigo, null, 2)}
                </pre>
              )}
            </div>
          </div>
        </section>
      </div>
    </div>
  )
}
