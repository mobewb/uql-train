import { useCallback, useEffect, useRef, useState } from 'react'
import { loadData, saveData } from './domain/storage'
import type { AppData } from './domain/types'

export type UpdateData = (change: (data: AppData) => AppData) => void

function canStore(): boolean {
  try {
    const key = 'uql-train-essai'
    localStorage.setItem(key, '1')
    localStorage.removeItem(key)
    return true
  } catch {
    return false
  }
}

/** Données de l'appareil : chaque modification est enregistrée aussitôt. */
export function useAppData() {
  const [data, setData] = useState(loadData)
  const [storageAvailable] = useState(canStore)
  const latest = useRef(data)

  const update = useCallback<UpdateData>((change) => {
    latest.current = change(latest.current)
    setData(latest.current)
    saveData(latest.current)
  }, [])

  // Un autre onglet a modifié les données : on les relit pour ne pas les écraser.
  useEffect(() => {
    const reload = (event: StorageEvent) => {
      if (event.key !== 'uql-train' && event.key !== null) return
      latest.current = loadData()
      setData(latest.current)
    }
    window.addEventListener('storage', reload)
    return () => window.removeEventListener('storage', reload)
  }, [])

  return { data, update, storageAvailable }
}
