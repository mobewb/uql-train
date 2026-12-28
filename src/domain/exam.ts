import { shuffle, type Rng } from './random'
import type { ExamResult, ExamState, Question, ThemeId } from './types'

/** Seuil de réussite, sur 100. */
export const PASS_MARK = 80

/** Tire les questions à parts égales entre les thèmes ; les thèmes épuisés sont complétés par les autres. */
export function createExam(pool: readonly Question[], size: number, rng: Rng = Math.random): ExamState {
  const unique = new Map(pool.map((q) => [q.id, q]))
  const byTheme = new Map<ThemeId, Question[]>()
  // Le mélange rend aussi aléatoire l'ordre des thèmes, donc ceux qui reçoivent le reste de la division.
  for (const question of shuffle([...unique.values()], rng)) {
    byTheme.set(question.theme, [...(byTheme.get(question.theme) ?? []), question])
  }

  const target = Math.min(size, unique.size)
  const picked: Question[] = []
  for (let round = 0; picked.length < target; round++) {
    for (const questions of byTheme.values()) {
      const question = questions[round]
      if (question && picked.length < target) picked.push(question)
    }
  }

  const selected = shuffle(picked, rng)
  return {
    ids: selected.map((q) => q.id),
    orders: selected.map((q) => shuffle([...q.choices.keys()], rng)),
    answers: selected.map(() => null),
    current: 0,
    elapsedMs: 0,
  }
}

export function gradeExam(
  exam: ExamState,
  find: (id: string) => Question | undefined,
  date: number,
): ExamResult {
  const byTheme = new Map<ThemeId, { theme: ThemeId; correct: number; total: number }>()
  let correct = 0
  let total = 0

  exam.ids.forEach((id, index) => {
    const question = find(id)
    if (!question) return
    const point = exam.answers[index] === 0 ? 1 : 0
    const entry = byTheme.get(question.theme) ?? { theme: question.theme, correct: 0, total: 0 }
    entry.correct += point
    entry.total += 1
    byTheme.set(question.theme, entry)
    correct += point
    total += 1
  })

  return {
    date,
    score: total === 0 ? 0 : Math.floor((correct * 100) / total),
    correct,
    total,
    elapsedMs: exam.elapsedMs,
    byTheme: [...byTheme.values()],
  }
}
