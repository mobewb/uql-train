import { Download, Trash2, Upload } from 'lucide-react'
import { useRef, useState, type ChangeEvent } from 'react'
import { plural } from '../components/format'
import { Confirm } from '../components/ui'
import { questionById } from '../content'
import { emptyData, parseData } from '../domain/storage'
import type { AppData } from '../domain/types'
import type { UpdateData } from '../useAppData'

export function SettingsScreen({ data, update }: { data: AppData; update: UpdateData }) {
  const file = useRef<HTMLInputElement>(null)
  const [imported, setImported] = useState<AppData | null>(null)
  const [erasing, setErasing] = useState(false)
  const [message, setMessage] = useState('')

  const reset = (text = '') => {
    setImported(null)
    setErasing(false)
    setMessage(text)
  }

  const exportData = () => {
    const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }))
    const link = document.createElement('a')
    link.href = url
    link.download = `uql-train-${new Date().toISOString().slice(0, 10)}.json`
    link.click()
    setTimeout(() => URL.revokeObjectURL(url), 10_000)
  }

  const readFile = async (event: ChangeEvent<HTMLInputElement>) => {
    const input = event.target
    const chosen = input.files?.[0]
    if (!chosen) return
    reset()
    try {
      setImported(parseData(await chosen.text()))
    } catch {
      setMessage('Import impossible : ce fichier n’est pas une sauvegarde UQL Train valide. Rien n’a été modifié.')
    }
    input.value = ''
  }

  const replaceWith = (next: AppData, done: string) => {
    update(() => next)
    reset(done)
  }

  return (
    <>
      <h1>Réglages</h1>

      <h2>Examen blanc</h2>
      <button
        type="button"
        role="switch"
        aria-checked={data.includeUnverified}
        className="card switch"
        onClick={() => update((d) => ({ ...d, includeUnverified: !d.includeUnverified }))}
      >
        <span className="grow">
          <strong>Inclure les questions à vérifier</strong>
          <span className="muted">Leur réponse n’est pas confirmée. S’applique au prochain examen.</span>
        </span>
        <span className="switch-track" aria-hidden />
      </button>

      <h2>Questions signalées</h2>
      {data.flagged.length === 0 ? (
        <p className="muted">Aucune. Les questions signalées sont exclues de l’examen blanc.</p>
      ) : (
        <ul className="list">
          {data.flagged.map((id) => (
            <li key={id} className="flagged">
              <span className="grow">{questionById.get(id)?.prompt ?? `Question supprimée (${id})`}</span>
              <button
                type="button"
                className="text-button"
                onClick={() => update((d) => ({ ...d, flagged: d.flagged.filter((other) => other !== id) }))}
              >
                Annuler
              </button>
            </li>
          ))}
        </ul>
      )}

      <h2>Progression</h2>
      <p className="muted">Enregistrée uniquement sur cet appareil. Exporte-la pour la garder ou la transférer.</p>
      <div className="stack">
        <button type="button" className="button secondary" onClick={exportData}>
          <Download size={18} aria-hidden /> Exporter
        </button>
        <button type="button" className="button secondary" onClick={() => file.current?.click()}>
          <Upload size={18} aria-hidden /> Importer
        </button>
        <input ref={file} type="file" accept=".json,application/json" hidden onChange={readFile} />
        {imported && (
          <Confirm
            title="Remplacer ta progression ?"
            confirmLabel="Remplacer"
            onCancel={() => reset()}
            onConfirm={() => replaceWith(imported, 'Progression importée.')}
          >
            <p>
              La sauvegarde contient {plural(Object.keys(imported.progress).length, 'question vue', 'questions vues')} et{' '}
              {plural(imported.history.length, 'examen')}. Elle remplacera tout ce qui est sur cet appareil.
            </p>
          </Confirm>
        )}
        {erasing ? (
          <Confirm
            title="Tout effacer ?"
            confirmLabel="Effacer"
            onCancel={() => reset()}
            onConfirm={() => replaceWith(emptyData, 'Progression effacée.')}
          >
            <p>Progression, historique, signalements et réglages seront perdus. Cette action est définitive.</p>
          </Confirm>
        ) : (
          <button
            type="button"
            className="button secondary danger-text"
            onClick={() => {
              reset()
              setErasing(true)
            }}
          >
            <Trash2 size={18} aria-hidden /> Tout effacer
          </button>
        )}
        <p role="status" className="status">
          {message}
        </p>
      </div>

      <h2>Installer l’application</h2>
      <details className="card">
        <summary>Sur iPhone</summary>
        <ol>
          <li>Ouvre cette page dans Safari.</li>
          <li>Touche le bouton Partager.</li>
          <li>Choisis « Sur l’écran d’accueil », puis « Ajouter ».</li>
        </ol>
        <p className="muted">
          L’application installée a sa propre progression : si tu as commencé dans Safari, exporte puis importe.
        </p>
      </details>
      <details className="card">
        <summary>Sur Android</summary>
        <ol>
          <li>Ouvre cette page dans Chrome.</li>
          <li>Touche le menu ⋮ en haut à droite.</li>
          <li>Choisis « Installer l’application » ou « Ajouter à l’écran d’accueil ».</li>
        </ol>
      </details>

      <p className="muted center legal">Application personnelle non officielle, sans lien avec Uniqlo.</p>
    </>
  )
}
