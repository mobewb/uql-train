import { Play } from 'lucide-react'
import { useState } from 'react'
import { formatDate, formatDuration, plural } from '../components/format'
import { navigate } from '../components/route'
import { Confirm } from '../components/ui'
import { questionById } from '../content'
import { createExam, PASS_MARK } from '../domain/exam'
import type { AppData, ExamState, Question } from '../domain/types'
import type { UpdateData } from '../useAppData'
import { coverage, examPool } from './examPool'

export function ExamHome({ data, update }: { data: AppData; update: UpdateData }) {
  const pool = examPool(data)
  return (
    <>
      <h1>Examen blanc</h1>
      <p className="muted lead">
        Noté sur 100, réussi à partir de {PASS_MARK}. Le chronomètre est indicatif et la correction s’affiche à la fin.
      </p>

      {data.exam ? <PausedExam exam={data.exam} update={update} /> : <NewExam pool={pool} update={update} />}

      <Scope pool={pool} />

      {data.history.length > 0 && (
        <>
          <h2>Historique</h2>
          <ul className="list">
            {[...data.history]
              .sort((a, b) => b.date - a.date)
              .map((result, i) => (
                <li key={i} className="history">
                  <span className="grow">
                    <span className="row-title">{formatDate(result.date)}</span>
                    <span className="muted">
                      {plural(result.total, 'question')}, {formatDuration(result.elapsedMs)}
                    </span>
                  </span>
                  <span className="history-score">
                    <strong>{result.score} / 100</strong>
                    <span className={result.score >= PASS_MARK ? 'ok' : 'ko'}>
                      {result.score >= PASS_MARK ? 'Réussi' : 'Non réussi'}
                    </span>
                  </span>
                </li>
              ))}
          </ul>
        </>
      )}
    </>
  )
}

/** Rappelle ce que le score mesure réellement. */
export function Scope({ pool }: { pool: Question[] }) {
  const { covered, missing } = coverage(pool)
  const unverified = pool.filter((q) => !q.verified).length
  return (
    <div className="card scope">
      <strong>Ce que mesure le score</strong>
      <p>
        Le score ne vaut que pour les thèmes couverts par des questions vérifiées.
        {unverified > 0 &&
          ` Ici, ${plural(unverified, 'question')} sur ${pool.length} ${unverified > 1 ? 'sont' : 'est'} à vérifier : le score est moins fiable.`}
      </p>
      {covered.length > 0 && <p>Évalués : {covered.join(', ')}.</p>}
      {missing.length > 0 && <p>Non évalués : {missing.join(', ')}.</p>}
    </div>
  )
}

function NewExam({ pool, update }: { pool: Question[]; update: UpdateData }) {
  // S'il y a moins de questions que prévu, on propose le maximum disponible.
  const sizes = [...new Set([100, 20].map((size) => Math.min(size, pool.length)))].filter((size) => size > 0)

  const start = (size: number) => {
    const exam = createExam(pool, size)
    update((d) => ({ ...d, exam }))
    navigate('examen/en-cours')
  }

  if (sizes.length === 0) return <p className="notice">Aucune question disponible pour l’examen blanc.</p>
  return (
    <div className="stack">
      {sizes.map((size, i) => (
        <button key={size} type="button" className={`button big ${i === 0 ? 'primary' : 'secondary'}`} onClick={() => start(size)}>
          {i === 0 ? 'Examen complet' : 'Examen court'} : {plural(size, 'question')}
        </button>
      ))}
    </div>
  )
}

function PausedExam({ exam, update }: { exam: ExamState; update: UpdateData }) {
  const [confirming, setConfirming] = useState(false)
  const available = exam.ids.filter((id) => questionById.has(id)).length
  const answered = exam.ids.filter((id, i) => questionById.has(id) && exam.answers[i] != null).length

  if (confirming)
    return (
      <Confirm
        title="Abandonner cet examen ?"
        confirmLabel="Abandonner"
        cancelLabel="Garder"
        onCancel={() => setConfirming(false)}
        onConfirm={() => update((d) => ({ ...d, exam: null }))}
      >
        <p>Tes réponses seront perdues et aucun score ne sera enregistré.</p>
      </Confirm>
    )
  return (
    <div className="card stack">
      <div>
        <strong>Examen en pause</strong>
        <p className="muted">
          {plural(answered, 'réponse')} sur {available}, {formatDuration(exam.elapsedMs)}
        </p>
      </div>
      {available > 0 ? (
        <button type="button" className="button primary" onClick={() => navigate('examen/en-cours')}>
          <Play size={18} aria-hidden /> Reprendre
        </button>
      ) : (
        <p>Les questions de cet examen n’existent plus : il ne peut pas être repris.</p>
      )}
      <button type="button" className="button secondary" onClick={() => setConfirming(true)}>
        Abandonner
      </button>
    </div>
  )
}
