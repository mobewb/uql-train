export type ThemeId =
  | 'frway' | 'management' | 'service' | 'grades' | 'couleurs' | 'tailles' | 'produits'
  | 'caisse' | 'cabines' | 'markdown' | 'layout' | 'securite' | 'accueil'

export interface Question {
  /** Identifiant stable : la progression enregistrée y est rattachée, ne jamais le réutiliser. */
  id: string
  theme: ThemeId
  prompt: string
  /** La première réponse est la bonne ; l'ordre est mélangé à l'affichage. */
  choices: [string, string, string, string]
  explanation: string
  source: string
  /** false = badge « À vérifier », exclue de l'examen blanc par défaut. */
  verified: boolean
  /** Couleur CSS de la pastille affichée avec la question. Ne doit pas trahir la réponse. */
  swatch?: string
}

export interface CardSection {
  title: string
  text?: string
  items?: string[]
  /** true : `items` est une liste numérotée. */
  ordered?: boolean
  table?: { head: string[]; rows: string[][] }
  swatches?: { code: string; name: string; hex: string }[]
  /** false = badge « À vérifier ». */
  verified: boolean
}

/** Une fiche par thème. */
export interface Theme {
  id: ThemeId
  title: string
  subtitle: string
  sections: CardSection[]
}

export interface QuestionProgress {
  /** 1 (à revoir) à 5 (acquis). */
  level: number
  /** Date (ms) à partir de laquelle la question est à revoir. */
  due: number
  seen: number
  correct: number
}
export type ProgressMap = Record<string, QuestionProgress>

export interface ExamState {
  ids: string[]
  /** Pour chaque question, l'ordre d'affichage des indices de `choices`. */
  orders: number[][]
  /** Pour chaque question, l'indice choisi dans `choices` (0 = bonne réponse). */
  answers: (number | null)[]
  current: number
  /** Temps passé avec l'examen ouvert. */
  elapsedMs: number
}

export interface ExamResult {
  date: number
  /** Sur 100, arrondi vers le bas. */
  score: number
  correct: number
  total: number
  elapsedMs: number
  byTheme: { theme: ThemeId; correct: number; total: number }[]
}

/** Tout ce qui est enregistré sur l'appareil. */
export interface AppData {
  version: 1
  progress: ProgressMap
  /** Questions signalées comme erronées, exclues de l'examen blanc. */
  flagged: string[]
  history: ExamResult[]
  exam: ExamState | null
  /** Inclure les questions « à vérifier » dans l'examen blanc. */
  includeUnverified: boolean
}
