import { CircleCheck, CircleX } from 'lucide-react'
import { formatDuration, plural } from '../components/format'
import { Correction } from '../components/question'
import { redirect } from '../components/route'
import { Bar } from '../components/ui'
import { questionById, themes } from '../content'
import { PASS_MARK } from '../domain/exam'
import type { AppData, ExamResult, ExamState } from '../domain/types'
import type { UpdateData } from '../useAppData'
import { Scope } from './ExamHome'

export interface FinishedExam {
  exam: ExamState
  result: ExamResult
}

export function ExamResultScreen({ finished, data, update }: { finished: FinishedExam; data: AppData; update: UpdateData }) {
  const { exam, result } = finished
  const passed = result.score >= PASS_MARK
  const asked = exam.ids.flatMap((id, i) => {
    const question = questionById.get(id)
    return question ? [{ question, answer: exam.answers[i] ?? null }] : []
  })
  const errors = asked.filter(({ answer }) => answer !== 0)

  return (
    <>
      <h1>Résultat</h1>
      <div className="card result">
        <span className="score">
          {result.score}
          <small> / 100</small>
        </span>
        <strong className={`verdict ${passed ? 'ok' : 'ko'}`}>
          {passed ? <CircleCheck size={20} aria-hidden /> : <CircleX size={20} aria-hidden />}
          {passed ? 'Réussi' : 'Non réussi'}
        </strong>
        <Bar value={result.score} mark={PASS_MARK} label="Score" />
        <span className="muted">
          {plural(result.correct, 'bonne réponse', 'bonnes réponses')} sur {result.total}, en {formatDuration(result.elapsedMs)}.
          Seuil : {PASS_MARK}.
        </span>
      </div>

      <button type="button" className="button primary big" onClick={() => redirect('examen')}>
        Terminé
      </button>

      <h2>Par thème</h2>
      <ul className="list">
        {themes.map(({ id, title }) => {
          const score = result.byTheme.find((t) => t.theme === id)
          if (!score) return null
          return (
            <li key={id} className="theme-score">
              <span className="row-title">
                <span>{title}</span>
                <span className="muted">
                  {score.correct} / {score.total}
                </span>
              </span>
              <Bar value={Math.round((score.correct / score.total) * 100)} label={title} />
            </li>
          )
        })}
      </ul>

      <Scope pool={asked.map(({ question }) => question)} />

      {errors.length > 0 && (
        <>
          <h2>{plural(errors.length, 'erreur')} à revoir</h2>
          <p className="muted">Cette correction reste disponible jusqu’à la fermeture de l’application.</p>
          <ul className="corrections">
            {errors.map(({ question, answer }) => (
              <Correction
                key={question.id}
                question={question}
                answer={answer}
                themeTitle={themes.find((t) => t.id === question.theme)?.title ?? ''}
                flagged={data.flagged}
                update={update}
              />
            ))}
          </ul>
        </>
      )}
    </>
  )
}
