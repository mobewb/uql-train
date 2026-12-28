import { describe, expect, it } from 'vitest'
import { buildSession, dueCount, mastery, recordAnswer } from './progress'
import type { ProgressMap, Question } from './types'

const DAY = 86_400_000
const NOW = 1_000 * DAY

const question = (id: string): Question => ({
  id, theme: 'frway', prompt: id, choices: ['a', 'b', 'c', 'd'], explanation: '', source: '', verified: true,
})
const at = (level: number, due: number) => ({ level, due, seen: 1, correct: 1 })
const ids = (questions: Question[]) => questions.map((q) => q.id).sort()

describe('recordAnswer', () => {
  it('espace les révisions à chaque bonne réponse, jusqu’au niveau 5', () => {
    let map: ProgressMap = {}
    const steps: number[][] = []
    for (let i = 0; i < 5; i++) {
      map = recordAnswer(map, 'q', true, NOW)
      steps.push([map.q!.level, (map.q!.due - NOW) / DAY])
    }
    expect(steps).toEqual([[2, 1], [3, 3], [4, 7], [5, 14], [5, 14]])
    expect(map.q).toMatchObject({ seen: 5, correct: 5 })
  })

  it('ramène au niveau 1, à revoir tout de suite, après une erreur', () => {
    const map = recordAnswer({ q: { level: 4, due: 0, seen: 3, correct: 3 } }, 'q', false, NOW)
    expect(map.q).toEqual({ level: 1, due: NOW, seen: 4, correct: 3 })
    expect(recordAnswer({}, 'neuve', false, NOW).neuve).toEqual({ level: 1, due: NOW, seen: 1, correct: 0 })
  })

  it('ne modifie pas la progression reçue', () => {
    const before = { q: at(2, 0), autre: at(3, 0) }
    const copy = structuredClone(before)
    const after = recordAnswer(before, 'q', true, NOW)
    expect(before).toEqual(copy)
    expect(after.autre).toEqual(before.autre)
  })
})

describe('mastery', () => {
  it('donne la part des questions de niveau 3 ou plus, sans annoncer 100 trop tôt', () => {
    const three = ['a', 'b', 'c'].map(question)
    expect(mastery(three, { a: at(3, 0), b: at(5, 0), c: at(2, 0) })).toBe(66)
    expect(mastery(three, { a: at(3, 0), b: at(5, 0), c: at(4, 0) })).toBe(100)
    expect(mastery([], {})).toBe(0)
  })
})

describe('dueCount', () => {
  it('compte les questions déjà vues et arrivées à échéance', () => {
    const map = { a: at(2, NOW), b: at(2, NOW + 1), horsListe: at(1, 0) }
    expect(dueCount(['a', 'b', 'neuve'].map(question), map, NOW)).toBe(1)
  })
})

describe('buildSession', () => {
  const pool = ['tard', 'tot', 'neuve', 'niveau3', 'niveau1'].map(question)
  const map = {
    tard: at(5, NOW + 9 * DAY),
    tot: at(2, NOW + DAY),
    niveau3: at(3, NOW - 9 * DAY),
    niveau1: at(1, NOW),
  }

  it.each([
    [1, ['niveau1']],
    [2, ['niveau1', 'niveau3']],
    [3, ['niveau1', 'niveau3', 'neuve']],
    [4, ['niveau1', 'niveau3', 'neuve', 'tot']],
    [10, ['niveau1', 'niveau3', 'neuve', 'tot', 'tard']],
  ])('retient les plus prioritaires pour une taille de %i', (size, expected) => {
    expect(ids(buildSession(pool, map, size, NOW))).toEqual([...expected].sort())
  })

  it('mélange l’ordre d’affichage', () => {
    const first = buildSession(pool, map, 5, NOW, () => 0).map((q) => q.id)
    const second = buildSession(pool, map, 5, NOW, () => 0.99).map((q) => q.id)
    expect(first).not.toEqual(second)
  })
})
