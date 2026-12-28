/** Renvoie un nombre dans [0, 1[, comme Math.random. Injectable pour les tests. */
export type Rng = () => number

/** Mélange de Fisher-Yates, sans modifier l'entrée. */
export function shuffle<T>(items: readonly T[], rng: Rng = Math.random): T[] {
  const result = [...items]
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1))
    const swapped = result[i]!
    result[i] = result[j]!
    result[j] = swapped
  }
  return result
}
