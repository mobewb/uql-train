import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { emptyData, loadData, parseData, saveData } from './storage'
import type { AppData } from './types'

const full: AppData = {
  version: 1,
  progress: { q1: { level: 2, due: 1000, seen: 3, correct: 2 } },
  flagged: ['q2'],
  history: [
    { date: 1000, score: 50, correct: 1, total: 2, elapsedMs: 12.5, byTheme: [{ theme: 'caisse', correct: 1, total: 2 }] },
  ],
  exam: { ids: ['q1', 'q2'], orders: [[3, 1, 0, 2], [0, 1, 2, 3]], answers: [null, 2], current: 1, elapsedMs: 5 },
  includeUnverified: true,
}

describe('parseData', () => {
  it('relit une sauvegarde complète ou vide', () => {
    expect(parseData(JSON.stringify(full))).toEqual(full)
    expect(parseData(JSON.stringify(emptyData))).toEqual(emptyData)
  })

  it.each(['', '{', 'null', '[]', '"texte"', '{}'])('refuse un fichier qui n’est pas une sauvegarde : %s', (json) => {
    expect(() => parseData(json)).toThrow('Sauvegarde invalide')
  })

  const result = full.history[0]!
  const exam = full.exam!
  it.each<[string, object]>([
    ['version inconnue', { version: 2 }],
    ['progress en tableau', { progress: [] }],
    ['progression nulle', { progress: { q1: null } }],
    ['niveau 0', { progress: { q1: { ...full.progress.q1, level: 0 } } }],
    ['niveau 6', { progress: { q1: { ...full.progress.q1, level: 6 } } }],
    ['échéance en texte', { progress: { q1: { ...full.progress.q1, due: 'demain' } } }],
    ['signalements non textuels', { flagged: [1] }],
    ['historique absent', { history: undefined }],
    ['date impossible', { history: [{ ...result, date: 1e300 }] }],
    ['score supérieur à 100', { history: [{ ...result, score: 101 }] }],
    ['thème inconnu', { history: [{ ...result, byTheme: [{ theme: 'toString', correct: 0, total: 1 }] }] }],
    ['examen absent', { exam: undefined }],
    ['réponses manquantes', { exam: { ...exam, answers: [null] } }],
    ['réponse hors choix', { exam: { ...exam, answers: [null, 4] } }],
    ['ordre incomplet', { exam: { ...exam, orders: [[0, 1, 2, 3], [0, 0, 1, 2]] } }],
    ['question courante hors examen', { exam: { ...exam, current: 2 } }],
    ['option non booléenne', { includeUnverified: 'oui' }],
  ])('refuse : %s', (_, change) => {
    expect(() => parseData(JSON.stringify({ ...full, ...change }))).toThrow('Sauvegarde invalide')
  })
})

describe('loadData et saveData', () => {
  let store: Map<string, string>

  beforeEach(() => {
    store = new Map()
    vi.stubGlobal('localStorage', {
      getItem: (key: string) => store.get(key) ?? null,
      setItem: (key: string, value: string) => void store.set(key, value),
      removeItem: (key: string) => void store.delete(key),
    })
    vi.spyOn(console, 'error').mockImplementation(() => {})
  })
  afterEach(() => {
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
  })

  it('retrouve ce qui a été enregistré', () => {
    expect(loadData()).toEqual(emptyData)
    saveData(full)
    expect([...store.keys()]).toEqual(['uql-train'])
    expect(loadData()).toEqual(full)
  })

  it('garde une copie unique d’une sauvegarde illisible, même après un nouvel enregistrement', () => {
    store.set('uql-train', '{abîmé')
    expect(loadData()).toEqual(emptyData)
    expect(loadData()).toEqual(emptyData)
    saveData(full)
    expect([...store].filter(([key]) => key !== 'uql-train').map(([, value]) => value)).toEqual(['{abîmé'])
    expect(loadData()).toEqual(full)
  })

  it('ne plante pas si le stockage est bloqué', () => {
    const blocked = () => {
      throw new Error('bloqué')
    }
    vi.stubGlobal('localStorage', { getItem: blocked, setItem: blocked, removeItem: blocked })
    expect(loadData()).toEqual(emptyData)
    expect(() => saveData(full)).not.toThrow()
  })
})
