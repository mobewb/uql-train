import { useSyncExternalStore } from 'react'

function subscribe(onChange: () => void) {
  window.addEventListener('hashchange', onChange)
  return () => window.removeEventListener('hashchange', onChange)
}

/** Adresse courante après le #, découpée : `#/fiches/couleurs` donne ['fiches', 'couleurs']. */
export function useRoute(): string[] {
  const hash = useSyncExternalStore(subscribe, () => window.location.hash)
  return hash.replace(/^#\/?/, '').split('/')
}

export function navigate(path: string) {
  window.location.hash = `/${path}`
}

/** Change d'écran sans laisser l'écran courant dans l'historique du navigateur. */
export function redirect(path: string) {
  window.location.replace(`#/${path}`)
}
