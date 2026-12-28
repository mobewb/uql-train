import { describe, expect, it } from 'vitest'
import { createExam, gradeExam } from './exam'
import type { ExamState, Question, ThemeId } from './types'

const make = (theme: ThemeId, count: number): Question[] =>
  Array.from({ length: count }, (_, i) => ({
    id: `${theme}-${i}`, theme, prompt: '', choices: ['a', 'b', 'c', 'd'], explanation: '', source: '', verified: true,
  }))
const finder = (pool: Question[]) => (id: string) => pool.find((q) => q.id === id)
const countByTheme = (exam: ExamState) => {
  const counts: Record<string, number> = {}
  for (const id of exam.ids) {
    const theme = id.split('-')[0]!
    counts[theme] = (counts[theme] ?? 0) + 1
  }
  return counts
}

describe('createExam', () => {
  it('répartit les questions à parts égales entre les thèmes', () => {
    const pool = [...make('frway', 50), ...make('caisse', 10), ...make('tailles', 10)]
    expect(countByTheme(createExam(pool, 30))).toEqual({ frway: 10, caisse: 10, tailles: 10 })
    expect(Object.values(countByTheme(createExam(pool, 20))).sort()).toEqual([6, 7, 7])
  })

  it('complète avec les autres thèmes quand l’un est épuisé', () => {
    const pool = [...make('frway', 50), ...make('caisse', 2), ...make('tailles', 50)]
    expect(countByTheme(createExam(pool, 20))).toEqual({ frway: 9, caisse: 2, tailles: 9 })
  })

  it('prend tout, sans doublon, si le pool est trop petit', () => {
    const pool = make('frway', 3)
    const exam = createExam([...pool, ...pool], 100)
    expect([...exam.ids].sort()).toEqual(['frway-0', 'frway-1', 'frway-2'])
    expect(createExam([], 100).ids).toEqual([])
  })

  it('mélange les choix question par question et part sans réponse', () => {
    const exam = createExam(make('frway', 50), 50)
    for (const order of exam.orders) expect([...order].sort()).toEqual([0, 1, 2, 3])
    expect(new Set(exam.orders.map(String)).size).toBeGreaterThan(1)
    expect(exam.answers).toEqual(Array(50).fill(null))
  })
})

describe('gradeExam', () => {
  const answered = (pool: Question[], answers: (number | null)[]): ExamState => ({
    ids: pool.map((q) => q.id), orders: pool.map(() => [0, 1, 2, 3]), answers, current: 0, elapsedMs: 42,
  })

  it('arrondit le score vers le bas', () => {
    const pool = make('frway', 1000)
    const score = (good: number) =>
      gradeExam(answered(pool, pool.map((_, i) => (i < good ? 0 : 1))), finder(pool), 0).score
    expect(score(799)).toBe(79)
    expect(score(800)).toBe(80)
  })

  it('compte faux une question sans réponse et détaille par thème', () => {
    const pool = [...make('frway', 2), ...make('caisse', 2)]
    expect(gradeExam(answered(pool, [0, null, 0, 3]), finder(pool), 7)).toEqual({
      date: 7, score: 50, correct: 2, total: 4, elapsedMs: 42,
      byTheme: [{ theme: 'frway', correct: 1, total: 2 }, { theme: 'caisse', correct: 1, total: 2 }],
    })
  })

  it('ignore les questions introuvables', () => {
    const pool = make('frway', 3)
    const exam = answered(pool, [0, 0, 1])
    expect(gradeExam(exam, finder(pool.slice(1)), 0)).toMatchObject({ score: 50, correct: 1, total: 2 })
    expect(gradeExam(exam, () => undefined, 0)).toMatchObject({ score: 0, total: 0, byTheme: [] })
  })
})
