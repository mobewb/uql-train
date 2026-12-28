import { ChevronLeft, ChevronRight, LayoutGrid, Pause, Timer } from 'lucide-react'
import { useEffect, useState } from 'react'
import { formatDuration, plural } from '../components/format'
import { Choices, QuestionHead } from '../components/question'
import { navigate, redirect } from '../components/route'
import { Confirm } from '../components/ui'
import { questionById, themes } from '../content'
import { gradeExam } from '../domain/exam'
import { recordAnswer } from '../domain/progress'
import type { AppData, ExamState } from '../domain/types'
import type { UpdateData } from '../useAppData'
import type { FinishedExam } from './ExamResult'

interface Props {
  exam: ExamState
  update: UpdateData
  onFinish: (finished: FinishedExam) => void
}

export function ExamRunner({ exam, update, onFinish }: Props) {
  const [panel, setPanel] = useState<'grid' | 'finish' | null>(null)

  // Après une mise à jour de l'application, des questions peuvent avoir disparu : on les saute.
  const playable = exam.ids.flatMap((id, i) => (questionById.has(id) ? [i] : []))
  const position = Math.max(0, playable.findIndex((i) => i >= exam.current))
  const index = playable[position]
  const question = index === undefined ? undefined : questionById.get(exam.ids[index] ?? '')

  const change = (part: (exam: ExamState) => Partial<ExamState>) =>
    update((d) => (d.exam ? { ...d, exam: { ...d.exam, ...part(d.exam) } } : d))

  // Le chronomètre n'avance que lorsque l'examen est visible.
  useEffect(() => {
    let last = Date.now()
    const tick = setInterval(() => {
      const now = Date.now()
      const spent = Math.max(0, Math.min(now - last, 2000))
      last = now
      if (document.visibilityState === 'visible')
        update((d) => (d.exam ? { ...d, exam: { ...d.exam, elapsedMs: d.exam.elapsedMs + spent } } : d))
    }, 1000)
    return () => clearInterval(tick)
  }, [update])

  useEffect(() => {
    window.scrollTo(0, 0)
    document.querySelector<HTMLElement>('h1')?.focus({ preventScroll: true })
  }, [index])

  if (index === undefined || !question)
    return (
      <>
        <h1 tabIndex={-1}>Examen indisponible</h1>
        <p>Les questions de cet examen n’existent plus.</p>
        <button type="button" className="button primary big" onClick={() => redirect('examen')}>
          Retour
        </button>
      </>
    )

  const unanswered = playable.filter((i) => exam.answers[i] == null)
  const goTo = (target: number | undefined) => {
    if (target !== undefined) change(() => ({ current: target }))
    setPanel(null)
  }

  const finish = () => {
    const now = Date.now()
    const result = gradeExam(exam, (id) => questionById.get(id), now)
    update((d) => ({ ...d, exam: null, history: [...d.history, result], progress: withAnswers(d, exam, now) }))
    onFinish({ exam, result })
    redirect('examen/resultat')
  }
  const askFinish = () => (unanswered.length > 0 ? setPanel('finish') : finish())

  return (
    <>
      <header className="run-header">
        <button type="button" className="icon-button" onClick={() => navigate('examen')} aria-label="Mettre en pause">
          <Pause size={20} aria-hidden />
        </button>
        <span className="grow count">
          Question {position + 1} / {playable.length}
        </span>
        <span className="muted count timer">
          <Timer size={16} aria-hidden /> <span className="sr-only">Temps passé : </span>
          {formatDuration(exam.elapsedMs)}
        </span>
        <button
          type="button"
          className="icon-button"
          aria-label="Voir toutes les questions"
          aria-expanded={panel === 'grid'}
          onClick={() => setPanel(panel === 'grid' ? null : 'grid')}
        >
          <LayoutGrid size={20} aria-hidden />
        </button>
      </header>

      {panel === 'grid' && (
        <div className="card">
          <p className="muted">
            {plural(playable.length - unanswered.length, 'réponse')} sur {playable.length}. Les cases pleines ont une réponse.
          </p>
          <div className="grid">
            {playable.map((i, n) => {
              const answered = exam.answers[i] != null
              return (
                <button
                  key={i}
                  type="button"
                  className={answered ? 'answered' : ''}
                  aria-current={i === index ? 'step' : undefined}
                  aria-label={`Question ${n + 1}, ${answered ? 'répondue' : 'sans réponse'}`}
                  onClick={() => goTo(i)}
                >
                  {n + 1}
                </button>
              )
            })}
          </div>
          <button type="button" className="button secondary big" onClick={askFinish}>
            Terminer l’examen
          </button>
        </div>
      )}

      {panel === 'finish' && (
        <Confirm
          title={`${plural(unanswered.length, 'question')} sans réponse`}
          confirmLabel="Terminer"
          cancelLabel="Y répondre"
          onCancel={() => goTo(unanswered[0])}
          onConfirm={finish}
        >
          <p>Une question sans réponse compte comme fausse.</p>
        </Confirm>
      )}

      <QuestionHead question={question} themeTitle={themes.find((t) => t.id === question.theme)?.title ?? ''} />
      <Choices
        question={question}
        order={exam.orders[index] ?? [0, 1, 2, 3]}
        selected={exam.answers[index] ?? null}
        onSelect={(choice) => change((e) => ({ answers: e.answers.map((a, i) => (i === index ? choice : a)) }))}
      />

      <div className="action-bar">
        <div className="action-inner">
          <button type="button" className="button secondary" disabled={position === 0} onClick={() => goTo(playable[position - 1])}>
            <ChevronLeft size={18} aria-hidden /> Précédent
          </button>
          {position === playable.length - 1 ? (
            <button type="button" className="button primary" onClick={askFinish}>
              Terminer
            </button>
          ) : (
            <button type="button" className="button primary" onClick={() => goTo(playable[position + 1])}>
              Suivant <ChevronRight size={18} aria-hidden />
            </button>
          )}
        </div>
      </div>
    </>
  )
}

/** Progression mise à jour avec les réponses données pendant l'examen. */
function withAnswers(data: AppData, exam: ExamState, now: number) {
  return exam.ids.reduce((progress, id, i) => {
    const answer = exam.answers[i]
    return answer == null || !questionById.has(id) ? progress : recordAnswer(progress, id, answer === 0, now)
  }, data.progress)
}
