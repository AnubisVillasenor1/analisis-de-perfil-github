'use client'

import { useState } from 'react'

type AuditResult = {
  generatedAt: string
  evidenceBoundary: string
  profile: {
    login: string
    name: string | null
    bio: string | null
    htmlUrl: string
    createdAt: string | null
    accountAgeDays: number | null
    followers: number
    following: number
    publicRepositoriesReported: number
    publicGistsReported: number
  }
  metrics: {
    repositoriesAnalyzed: number
    ownedNonForkNonArchivedRepositories: number
    starsAcrossAnalyzedRepositories: number
    forksAcrossAnalyzedRepositories: number
    openIssuesReportedAcrossAnalyzedRepositories: number
    languages: string[]
    topics: string[]
    lastPushAt: string | null
    daysSinceLastPush: number | null
  }
  score: {
    value: number
    scale: number
    passedChecks: number
    totalChecks: number
    checks: Array<{ id: string; label: string; passed: boolean; weight: number; advice: string }>
  }
  recommendations: Array<{ id: string; label: string; advice: string; impact: number }>
}

const PRESETS = ['AnubisVillasenor1', 'OsoPanda1']

function number(value: number) {
  return new Intl.NumberFormat('es-MX').format(value)
}

function date(value: string | null) {
  return value ? new Intl.DateTimeFormat('es-MX', { dateStyle: 'medium', timeZone: 'UTC' }).format(new Date(value)) : 'Sin datos'
}

export function AnalizadorPerfilGithub() {
  const [username, setUsername] = useState('AnubisVillasenor1')
  const [result, setResult] = useState<AuditResult | null>(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function analyze(value = username) {
    const login = value.trim()
    if (!/^[a-z\d](?:[a-z\d-]{0,37}[a-z\d])?$/i.test(login)) {
      setError('El nombre de usuario no cumple el formato público de GitHub.')
      setResult(null)
      return
    }
    setLoading(true)
    setError('')
    setResult(null)
    try {
      const response = await fetch('/api/analisis-perfil?username=' + encodeURIComponent(login), {
        headers: { Accept: 'application/json' },
        cache: 'no-store',
      })
      const payload = await response.json()
      if (!response.ok) throw new Error(typeof payload.error === 'string' ? payload.error : 'No se pudo completar el análisis.')
      setResult(payload as AuditResult)
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Error de red al consultar GitHub.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <section className="border-b border-linea bg-panel/40" aria-labelledby="auditoria-live-title">
      <div className="mx-auto max-w-6xl px-5 py-12 sm:px-8">
        <div className="grid gap-8 lg:grid-cols-[0.82fr_1.18fr]">
          <div>
            <p className="rotulo text-teal">Motor en vivo · API pública</p>
            <h2 id="auditoria-live-title" className="mt-3 text-3xl font-semibold tracking-tight text-balance">
              Auditoría ejecutable de perfiles
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-plata">
              Consulta datos públicos actuales y aplica una rúbrica reproducible de 13 controles. No usa credenciales ni modifica el perfil analizado.
            </p>
            <form
              className="mt-6"
              onSubmit={(event) => {
                event.preventDefault()
                void analyze()
              }}
            >
              <label htmlFor="github-audit-username" className="rotulo mb-2 block">Usuario de GitHub</label>
              <div className="flex gap-2">
                <input
                  id="github-audit-username"
                  autoComplete="off"
                  spellCheck={false}
                  maxLength={39}
                  value={username}
                  onChange={(event) => setUsername(event.target.value)}
                  className="h-11 min-w-0 flex-1 border border-linea bg-background px-3 font-mono text-sm outline-none focus:border-teal"
                  placeholder="octocat"
                />
                <button
                  type="submit"
                  disabled={loading}
                  className="h-11 border border-teal bg-teal px-4 font-mono text-xs font-semibold uppercase tracking-wider text-primary-foreground transition-opacity hover:opacity-85 disabled:cursor-wait disabled:opacity-50"
                >
                  {loading ? 'Consultando…' : 'Analizar'}
                </button>
              </div>
            </form>
            <div className="mt-3 flex flex-wrap gap-2" aria-label="Perfiles de acceso rápido">
              {PRESETS.map((login) => (
                <button
                  key={login}
                  type="button"
                  onClick={() => {
                    setUsername(login)
                    void analyze(login)
                  }}
                  disabled={loading}
                  className="border border-linea px-3 py-2 font-mono text-[11px] text-plata hover:border-teal hover:text-teal disabled:opacity-50"
                >
                  @{login}
                </button>
              ))}
            </div>
            {error && (
              <div role="alert" className="mt-5 border border-red-500/40 bg-red-950/20 p-4 text-sm leading-relaxed text-red-200">
                <p className="font-semibold">No se completó el análisis</p>
                <p className="mt-1">{error}</p>
                <button type="button" onClick={() => void analyze()} className="mt-3 underline underline-offset-4">Reintentar</button>
              </div>
            )}
            {!result && !error && (
              <p className="mt-5 border-l-2 border-linea-fuerte pl-3 text-xs leading-relaxed text-muted-foreground">
                El resultado se obtiene al consultar la API. Las cifras estáticas del resto de esta página no se sustituyen automáticamente.
              </p>
            )}
          </div>

          <div className="min-w-0">
            {loading && (
              <div role="status" className="flex min-h-64 items-center justify-center border border-linea bg-background p-8 text-center">
                <div>
                  <div className="mx-auto mb-4 h-8 w-8 animate-spin rounded-full border-2 border-linea border-t-teal" />
                  <p className="font-mono text-xs uppercase tracking-wider text-plata">Consultando datos públicos de GitHub</p>
                  <p className="mt-2 text-xs text-muted-foreground">La solicitud tiene un límite de tiempo.</p>
                </div>
              </div>
            )}
            {result && !loading && (
              <div className="border border-linea bg-background">
                <div className="flex flex-col gap-5 border-b border-linea p-5 sm:flex-row sm:items-center sm:justify-between">
                  <div className="min-w-0">
                    <p className="font-mono text-[11px] uppercase tracking-wider text-teal">Informe calculado</p>
                    <h3 className="mt-2 truncate text-xl font-semibold">{result.profile.name || result.profile.login}</h3>
                    <a href={result.profile.htmlUrl} target="_blank" rel="noreferrer" className="mt-1 inline-block font-mono text-xs text-plata underline decoration-linea-fuerte underline-offset-4 hover:text-teal">
                      @{result.profile.login} ↗
                    </a>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="relative grid h-20 w-20 shrink-0 place-items-center rounded-full border-4 border-linea" aria-label={'Puntuación ' + result.score.value + ' de 100'}>
                      <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full -rotate-90" aria-hidden="true">
                        <circle cx="50" cy="50" r="44" fill="none" stroke="currentColor" strokeOpacity=".12" strokeWidth="7" />
                        <circle cx="50" cy="50" r="44" fill="none" stroke="currentColor" className="text-teal" strokeWidth="7" strokeDasharray={2 * Math.PI * 44} strokeDashoffset={2 * Math.PI * 44 * (1 - result.score.value / 100)} strokeLinecap="round" />
                      </svg>
                      <span className="font-mono text-xl font-semibold">{result.score.value}</span>
                    </div>
                    <div>
                      <p className="font-mono text-xs uppercase tracking-wider text-plata">Índice público</p>
                      <p className="mt-1 text-xs text-muted-foreground">{result.score.passedChecks}/{result.score.totalChecks} controles cumplidos</p>
                    </div>
                  </div>
                </div>

                <dl className="grid grid-cols-2 border-b border-linea sm:grid-cols-4">
                  {[
                    ['Repositorios propios', result.metrics.ownedNonForkNonArchivedRepositories],
                    ['Estrellas observadas', result.metrics.starsAcrossAnalyzedRepositories],
                    ['Seguidores', result.profile.followers],
                    ['Issues abiertos', result.metrics.openIssuesReportedAcrossAnalyzedRepositories],
                  ].map(([label, value]) => (
                    <div key={label} className="border-b border-r border-linea p-4 last:border-r-0 sm:border-b-0">
                      <dt className="text-xs text-muted-foreground">{label}</dt>
                      <dd className="mt-2 font-mono text-2xl">{number(Number(value))}</dd>
                    </div>
                  ))}
                </dl>

                <div className="grid gap-5 p-5 sm:grid-cols-2">
                  <div>
                    <p className="rotulo">Señales técnicas</p>
                    <p className="mt-2 text-sm text-plata">Lenguajes: {result.metrics.languages.length ? result.metrics.languages.join(', ') : 'Sin datos'}</p>
                    <p className="mt-2 text-sm text-plata">Último push: {date(result.metrics.lastPushAt)}</p>
                    <p className="mt-2 text-sm text-plata">Cuenta creada: {date(result.profile.createdAt)}</p>
                  </div>
                  <div>
                    <p className="rotulo">Controles prioritarios</p>
                    <ul className="mt-2 space-y-3">
                      {result.recommendations.slice(0, 3).map((item) => (
                        <li key={item.id} className="border-l-2 border-linea-fuerte pl-3">
                          <p className="text-sm font-medium">{item.label}</p>
                          <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{item.advice}</p>
                        </li>
                      ))}
                      {result.recommendations.length === 0 && <li className="text-sm text-teal">Todos los controles de esta rúbrica se cumplen.</li>}
                    </ul>
                  </div>
                </div>

                <details className="border-t border-linea">
                  <summary className="cursor-pointer px-5 py-4 font-mono text-xs uppercase tracking-wider text-plata hover:text-teal">
                    Ver los 13 controles
                  </summary>
                  <ul className="divide-y divide-linea px-5 pb-3">
                    {result.score.checks.map((check) => (
                      <li key={check.id} className="flex gap-3 py-3">
                        <span className={check.passed ? 'text-teal' : 'text-muted-foreground'} aria-label={check.passed ? 'Cumplido' : 'Pendiente'}>{check.passed ? 'PASS' : 'PEND'}</span>
                        <div className="min-w-0 flex-1">
                          <p className="text-sm">{check.label}</p>
                          {!check.passed && <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{check.advice}</p>}
                        </div>
                        <span className="font-mono text-xs text-muted-foreground">{check.weight} pt</span>
                      </li>
                    ))}
                  </ul>
                </details>
                <p className="border-t border-linea px-5 py-4 text-xs leading-relaxed text-muted-foreground">
                  Fuente: {result.profile.publicRepositoriesReported} repositorios declarados por GitHub; {result.metrics.repositoriesAnalyzed} analizados en esta consulta. Generado {date(result.generatedAt)}. {result.evidenceBoundary}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}
