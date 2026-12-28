import type { AppData, ExamResult, ExamState, ProgressMap, QuestionProgress, ThemeId } from './types'

const KEY = 'uql-train'
const BACKUP_PREFIX = 'uql-train-illisible-'
/** Au-delà, `new Date(ms)` est invalide et son formatage lève une erreur. */
const MAX_DATE = 8.64e15

export const emptyData: AppData = {
  version: 1,
  progress: {},
  flagged: [],
  history: [],
  exam: null,
  includeUnverified: false,
}

// Un Record oblige à compléter la liste si un thème est ajouté dans types.ts.
const THEME_IDS: Record<ThemeId, true> = {
  frway: true, management: true, service: true, grades: true, couleurs: true, tailles: true, produits: true,
  caisse: true, cabines: true, markdown: true, layout: true, securite: true, accueil: true,
}

function fail(path: string): never {
  throw new Error(`Sauvegarde invalide : ${path}`)
}

function asObject(value: unknown, path: string): Record<string, unknown> {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) fail(path)
  return value as Record<string, unknown>
}

function asArray(value: unknown, path: string): unknown[] {
  return Array.isArray(value) ? value : fail(path)
}

function asString(value: unknown, path: string): string {
  return typeof value === 'string' ? value : fail(path)
}

function asNumber(value: unknown, path: string, max = Number.MAX_VALUE): number {
  return typeof value === 'number' && value >= 0 && value <= max ? value : fail(path)
}

function asInteger(value: unknown, path: string, max = Number.MAX_SAFE_INTEGER): number {
  return Number.isInteger(value) ? asNumber(value, path, max) : fail(path)
}

function parseProgress(value: unknown): ProgressMap {
  const entries = Object.entries(asObject(value, 'progress')).map(([id, raw]): [string, QuestionProgress] => {
    const path = `progress.${id}`
    const item = asObject(raw, path)
    const level = asInteger(item.level, `${path}.level`, 5)
    if (level < 1) fail(`${path}.level`)
    const seen = asInteger(item.seen, `${path}.seen`)
    return [
      id,
      {
        level,
        due: asNumber(item.due, `${path}.due`, MAX_DATE),
        seen,
        correct: asInteger(item.correct, `${path}.correct`, seen),
      },
    ]
  })
  return Object.fromEntries(entries)
}

function parseResult(value: unknown, path: string): ExamResult {
  const item = asObject(value, path)
  const total = asInteger(item.total, `${path}.total`)
  return {
    date: asNumber(item.date, `${path}.date`, MAX_DATE),
    score: asInteger(item.score, `${path}.score`, 100),
    correct: asInteger(item.correct, `${path}.correct`, total),
    total,
    elapsedMs: asNumber(item.elapsedMs, `${path}.elapsedMs`),
    byTheme: asArray(item.byTheme, `${path}.byTheme`).map((raw, index) => {
      const themePath = `${path}.byTheme[${index}]`
      const entry = asObject(raw, themePath)
      const theme = asString(entry.theme, `${themePath}.theme`)
      if (!Object.hasOwn(THEME_IDS, theme)) fail(`${themePath}.theme`)
      const themeTotal = asInteger(entry.total, `${themePath}.total`)
      return {
        theme: theme as ThemeId,
        correct: asInteger(entry.correct, `${themePath}.correct`, themeTotal),
        total: themeTotal,
      }
    }),
  }
}

function parseExam(value: unknown): ExamState | null {
  if (value === null) return null
  const item = asObject(value, 'exam')
  const ids = asArray(item.ids, 'exam.ids').map((id) => asString(id, 'exam.ids'))
  if (new Set(ids).size !== ids.length) fail('exam.ids')

  const orders = asArray(item.orders, 'exam.orders').map((raw) => {
    const order = asArray(raw, 'exam.orders').map((index) => asInteger(index, 'exam.orders', 3))
    if (order.length !== 4 || new Set(order).size !== 4) fail('exam.orders')
    return order
  })
  const answers = asArray(item.answers, 'exam.answers').map((answer) =>
    answer === null ? null : asInteger(answer, 'exam.answers', 3),
  )
  if (orders.length !== ids.length) fail('exam.orders')
  if (answers.length !== ids.length) fail('exam.answers')

  return {
    ids,
    orders,
    answers,
    current: asInteger(item.current, 'exam.current', Math.max(0, ids.length - 1)),
    elapsedMs: asNumber(item.elapsedMs, 'exam.elapsedMs'),
  }
}

/** Lit une sauvegarde ou un fichier importé. Lève une erreur si la structure n'est pas conforme. */
export function parseData(json: string): AppData {
  let raw: unknown
  try {
    raw = JSON.parse(json)
  } catch {
    fail('JSON illisible')
  }
  const data = asObject(raw, 'racine')
  if (data.version !== 1) fail('version')
  if (typeof data.includeUnverified !== 'boolean') fail('includeUnverified')
  return {
    version: 1,
    progress: parseProgress(data.progress),
    flagged: [...new Set(asArray(data.flagged, 'flagged').map((id) => asString(id, 'flagged')))],
    history: asArray(data.history, 'history').map((item, index) => parseResult(item, `history[${index}]`)),
    exam: parseExam(data.exam),
    includeUnverified: data.includeUnverified as boolean,
  }
}

export function loadData(): AppData {
  try {
    const json = localStorage.getItem(KEY)
    if (json === null) return emptyData
    try {
      return parseData(json)
    } catch (error) {
      console.error(error)
      // Déplacée, et non recopiée à chaque ouverture ; l'original reste si la copie échoue.
      localStorage.setItem(BACKUP_PREFIX + Date.now(), json)
      localStorage.removeItem(KEY)
    }
  } catch (error) {
    console.error('Stockage local indisponible', error)
  }
  return emptyData
}

/** Un stockage plein ou bloqué ne doit pas interrompre l'entraînement : l'erreur est seulement journalisée. */
export function saveData(data: AppData): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(data))
  } catch (error) {
    console.error('Enregistrement impossible', error)
  }
}
