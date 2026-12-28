import { shuffle, type Rng } from './random'
import type { ProgressMap, Question } from './types'

const DAY_MS = 24 * 60 * 60 * 1000
const MAX_LEVEL = 5
const MASTERED_LEVEL = 3
/** Délai avant révision, en jours, selon le niveau atteint. */
const DELAY_DAYS: Record<number, number> = { 1: 0, 2: 1, 3: 3, 4: 7, 5: 14 }

export function recordAnswer(map: ProgressMap, id: string, correct: boolean, now: number): ProgressMap {
  const previous = map[id] ?? { level: 1, due: now, seen: 0, correct: 0 }
  const level = correct ? Math.min(previous.level + 1, MAX_LEVEL) : 1
  return {
    ...map,
    [id]: {
      level,
      due: now + DELAY_DAYS[level]! * DAY_MS,
      seen: previous.seen + 1,
      correct: previous.correct + (correct ? 1 : 0),
    },
  }
}

/** Part des questions acquises, de 0 à 100, arrondie vers le bas : 100 veut dire toutes. */
export function mastery(questions: readonly Question[], map: ProgressMap): number {
  if (questions.length === 0) return 0
  const mastered = questions.filter((q) => (map[q.id]?.level ?? 0) >= MASTERED_LEVEL).length
  return Math.floor((mastered * 100) / questions.length)
}

export function dueCount(questions: readonly Question[], map: ProgressMap, now: number): number {
  return questions.filter((q) => {
    const progress = map[q.id]
    return progress !== undefined && progress.due <= now
  }).length
}

/** Priorité : à revoir (niveau le plus bas d'abord), puis nouvelles, puis échéance la plus proche. */
export function buildSession(
  questions: readonly Question[],
  map: ProgressMap,
  size: number,
  now: number,
  rng: Rng = Math.random,
): Question[] {
  // Mélanger avant les tris (stables) départage les ex æquo au hasard.
  const pool = shuffle(questions, rng)
  const level = (q: Question) => map[q.id]?.level ?? 0
  const due = (q: Question) => map[q.id]?.due ?? 0

  const fresh = pool.filter((q) => !map[q.id])
  const seen = pool.filter((q) => map[q.id])
  const toReview = seen.filter((q) => due(q) <= now).sort((a, b) => level(a) - level(b) || due(a) - due(b))
  const later = seen.filter((q) => due(q) > now).sort((a, b) => due(a) - due(b))

  return shuffle([...toReview, ...fresh, ...later].slice(0, Math.max(0, size)), rng)
}
