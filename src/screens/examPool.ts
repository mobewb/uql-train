import { questions, themes } from '../content'
import type { AppData, Question } from '../domain/types'

/** Questions admises à l'examen blanc : ni signalées, ni à vérifier (sauf réglage contraire). */
export function examPool(data: AppData): Question[] {
  return questions.filter((q) => !data.flagged.includes(q.id) && (q.verified || data.includeUnverified))
}

/** Titres des thèmes présents dans ces questions, et des thèmes absents. */
export function coverage(pool: Question[]) {
  const ids = new Set(pool.map((q) => q.theme))
  return {
    covered: themes.filter((t) => ids.has(t.id)).map((t) => t.title),
    missing: themes.filter((t) => !ids.has(t.id)).map((t) => t.title),
  }
}
