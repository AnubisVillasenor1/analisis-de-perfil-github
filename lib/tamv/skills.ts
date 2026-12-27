import { appendEvento, digest, enTransaccion } from './core'
import { HttpError } from './errores'
import { texto } from './validacion'

export interface SkillCatalogo {
  version: string
  description: string
  network: boolean
  effects: boolean
  permission: string
  model_used: false
}

export const SKILLS: Record<string, SkillCatalogo> = {
  echo: {
    version: '1.0.0',
    description: 'Devuelve el texto recibido sin cambios',
    network: false,
    effects: false,
    permission: 'isabella.skill:execute',
    model_used: false,
  },
  extractive_summary: {
    version: '1.0.0',
    description: 'Devuelve hasta las tres primeras oraciones (máximo 1800 caracteres)',
    network: false,
    effects: false,
    permission: 'isabella.skill:execute',
    model_used: false,
  },
  keywords: {
    version: '1.0.0',
    description: 'Extrae hasta 12 tokens frecuentes de cuatro o más caracteres',
    network: false,
    effects: false,
    permission: 'isabella.skill:execute',
    model_used: false,
  },
}

function resumenExtractivo(input: string): string {
  return input
    .trim()
    .split(/(?<=[.!?])\s+/)
    .slice(0, 3)
    .join(' ')
    .slice(0, 1800)
}

function palabrasClave(input: string): string {
  const palabras = input.toLowerCase().match(/[\p{L}\p{N}_]{4,}/gu) ?? []
  const conteo = new Map<string, number>()
  for (const palabra of palabras) conteo.set(palabra, (conteo.get(palabra) ?? 0) + 1)
  return [...conteo.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 12)
    .map(([palabra]) => palabra)
    .join(', ')
}

export function ejecutarSkill(datos: Record<string, unknown>) {
  const subject = texto(datos, 'subject', 1, 128)
  const skill = texto(datos, 'skill', 1, 64)
  const input = texto(datos, 'text', 1, 12000)
  if (!Object.prototype.hasOwnProperty.call(SKILLS, skill)) {
    throw new HttpError(404, 'Skill desconocida')
  }

  let output: string
  if (skill === 'echo') output = input
  else if (skill === 'extractive_summary') output = resumenExtractivo(input)
  else output = palabrasClave(input)

  const audit_id = enTransaccion((db) =>
    appendEvento(db, 'isabella.skill.executed', {
      subject,
      skill,
      input_hash: digest(input),
    }),
  )

  return { status: 'completed', skill, output, audit_id, model_used: false }
}
