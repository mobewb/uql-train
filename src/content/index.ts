import type { Question, Theme, ThemeId } from '../domain/types'
import { unverifiedQuestions, unverifiedThemes } from './unverified'
import { verifiedQuestions, verifiedThemes } from './verified'

// Un thème présent dans les deux fichiers donne une seule fiche, avec le titre de la version vérifiée.
const merged = new Map<ThemeId, Theme>()
for (const theme of [...verifiedThemes, ...unverifiedThemes]) {
  const known = merged.get(theme.id)
  merged.set(theme.id, known ? { ...known, sections: [...known.sections, ...theme.sections] } : theme)
}

export const themes: Theme[] = [...merged.values()]
export const questions: Question[] = [...verifiedQuestions, ...unverifiedQuestions]
export const questionById = new Map(questions.map((q) => [q.id, q]))
