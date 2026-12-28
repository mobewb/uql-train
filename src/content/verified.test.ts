import { describe, expect, it } from 'vitest'
import type { ThemeId } from '../domain/types'
import { verifiedQuestions, verifiedThemes } from './verified'

const themeIds: ThemeId[] = ['frway', 'management', 'service', 'grades', 'couleurs', 'tailles', 'produits']

describe('contenu vérifié', () => {
  it('a des identifiants uniques', () => {
    const ids = verifiedQuestions.map((q) => q.id)
    expect(new Set(ids).size).toBe(ids.length)
  })

  it('propose 4 choix distincts et non vides', () => {
    for (const q of verifiedQuestions) {
      const choices = new Set(q.choices.map((c) => c.trim().toLowerCase()))
      expect(choices.size, q.id).toBe(4)
      expect(choices.has(''), q.id).toBe(false)
    }
  })

  it('a une fiche et au moins 15 questions par thème', () => {
    expect(verifiedThemes.map((t) => t.id)).toEqual(themeIds)
    for (const id of themeIds) {
      expect(verifiedQuestions.filter((q) => q.theme === id).length, id).toBeGreaterThanOrEqual(15)
    }
    expect(verifiedQuestions.every((q) => themeIds.includes(q.theme))).toBe(true)
  })

  it('liste les 23 principes de management, avec une question pour chacun', () => {
    const items = verifiedThemes.find((t) => t.id === 'management')?.sections[0]?.items ?? []
    expect(new Set(items).size).toBe(23)
    const ids = verifiedQuestions.map((q) => q.id)
    for (let n = 1; n <= 23; n++) expect(ids).toContain(`management-${String(n).padStart(2, '0')}`)
  })

  it('ne contient que du contenu vérifié, expliqué et sourcé', () => {
    for (const q of verifiedQuestions) {
      expect(q.verified, q.id).toBe(true)
      expect(q.explanation && q.source, q.id).toBeTruthy()
    }
    expect(verifiedThemes.flatMap((t) => t.sections).every((s) => s.verified)).toBe(true)
  })

  it('ne pose aucune question sur les retours', () => {
    for (const q of verifiedQuestions) {
      const text = [q.prompt, ...q.choices, q.explanation].join(' ')
      expect(text, q.id).not.toMatch(/retour|échange|rembours|30\s*jours/i)
    }
  })

  it('ne propose jamais deux choix de même nom de couleur', () => {
    const swatches = verifiedThemes.flatMap((t) => t.sections).flatMap((s) => s.swatches ?? [])
    const nameByCode = new Map(swatches.map((s) => [s.code, s.name]))
    for (const q of verifiedQuestions.filter((q) => q.theme === 'couleurs')) {
      const names = q.choices.map((c) => nameByCode.get(c) ?? c)
      expect(new Set(names).size, q.id).toBe(4)
    }
  })

  it('ne rend pas la bonne réponse reconnaissable à sa longueur', () => {
    const longest = verifiedQuestions.filter(({ choices: [answer, ...others] }) =>
      others.every((c) => c.length < answer.length),
    )
    expect(longest.length / verifiedQuestions.length).toBeLessThan(0.4)
  })
})
