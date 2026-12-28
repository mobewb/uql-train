import { describe, expect, it } from 'vitest'
import type { ThemeId } from '../domain/types'
import { unverifiedQuestions as questions, unverifiedThemes as themes } from './unverified'

const expectedCounts: Partial<Record<ThemeId, number>> = {
  caisse: 8, cabines: 8, markdown: 8, layout: 8, securite: 8, accueil: 8, tailles: 7, couleurs: 4,
}

describe('contenu à vérifier', () => {
  it('a des ids uniques et préfixés par thème', () => {
    expect(new Set(questions.map((q) => q.id)).size).toBe(questions.length)
    for (const q of questions) {
      const prefix = q.theme === 'tailles' || q.theme === 'couleurs' ? `${q.theme}-av-` : `${q.theme}-`
      expect(q.id.startsWith(prefix), q.id).toBe(true)
    }
  })

  it('propose 4 choix distincts, une explication et une source', () => {
    for (const q of questions) {
      expect(new Set(q.choices.map((c) => c.trim().toLowerCase())).size, q.id).toBe(4)
      expect(q.explanation.trim(), q.id).not.toBe('')
      expect(q.source.trim(), q.id).not.toBe('')
    }
  })

  it('a le nombre de questions prévu par thème', () => {
    const counts: Partial<Record<ThemeId, number>> = {}
    for (const q of questions) counts[q.theme] = (counts[q.theme] ?? 0) + 1
    expect(counts).toEqual(expectedCounts)
  })

  it('a une fiche par thème, avec une section à compléter', () => {
    expect(themes.map((t) => t.id).sort()).toEqual(Object.keys(expectedCounts).sort())
    for (const t of themes) {
      expect(t.sections.some((s) => s.title === 'À compléter avec tes notes'), t.id).toBe(true)
    }
  })

  it('est entièrement marqué comme non vérifié', () => {
    expect(questions.every((q) => q.verified === false)).toBe(true)
    expect(themes.every((t) => t.sections.every((s) => s.verified === false))).toBe(true)
  })

  it('ne parle ni de retours ni d’échanges', () => {
    const forbidden = /\bretour(s|n\w*)?\b|échang|rembours/i
    for (const q of questions) expect(JSON.stringify(q), q.id).not.toMatch(forbidden)
    for (const t of themes) expect(JSON.stringify(t), t.id).not.toMatch(forbidden)
  })

  it('ne trahit pas la bonne réponse par sa longueur', () => {
    const longest = questions.filter(({ choices: [good, ...others] }) =>
      others.every((other) => good.length > other.length),
    )
    expect(longest.length / questions.length).toBeLessThan(0.4)
  })
})
