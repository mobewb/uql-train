import { X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Choices, Correction, Explanation, FlagButton, QuestionHead } from '../components/question'
import { navigate } from '../components/route'
import { Bar } from '../components/ui'
import { questions, themes } from '../content'
import { buildSession, recordAnswer } from '../domain/progress'
import { shuffle } from '../domain/random'
import type { AppData, Question, Theme } from '../domain/types'
import type { UpdateData } from '../useAppData'

export const SESSION_SIZE = 20

interface Step {
  question: Question
  order: number[]
  /** Question déjà ratée dans cette session : la réponse ne compte plus. */
  retry: boolean
}

interface Props {
  theme: Theme | undefined
  data: AppData
  update: UpdateData
}

const toStep = (question: Question, retry: boolean): Step => ({ question, order: shuffle([0, 1, 2, 3]), retry })
const themeTitle = (question: Question) => themes.find((t) => t.id === question.theme)?.title ?? ''

export function Training(props: Props) {
  const [round, setRound] = useState(0)
  return <Session key={round} {...props} onRestart={() => setRound(round + 1)} />
}

function Session({ theme, data, update, onRestart }: Props & { onRestart: () => void }) {
  const [steps, setSteps] = useState(() => {
    const pool = theme ? questions.filter((q) => q.theme === theme.id) : questions
    return buildSession(pool, data.progress, SESSION_SIZE, Date.now()).map((q) => toStep(q, false))
  })
  const [sessionSize] = useState(steps.length)
  const [index, setIndex] = useState(0)
  const [selected, setSelected] = useState<number | null>(null)
  const [revealed, setRevealed] = useState(false)
  const [missed, setMissed] = useState<{ question: Question; answer: number }[]>([])
  const feedback = useRef<HTMLDivElement>(null)

  // Nouvelle question : retour en haut, et le titre est lu par les lecteurs d'écran.
  useEffect(() => {
    window.scrollTo(0, 0)
    document.querySelector<HTMLElement>('h1')?.focus({ preventScroll: true })
  }, [index])

  useEffect(() => {
    if (revealed) feedback.current?.scrollIntoView({ block: 'nearest' })
  }, [revealed])

  const step = steps[index]
  if (!step)
    return (
      <>
        <h1 tabIndex={-1}>{sessionSize > 0 ? 'Session terminée' : 'Aucune question sur ce thème'}</h1>
        {sessionSize > 0 && (
          <>
            <div className="card result">
              <span className="score">
                {sessionSize - missed.length}
                <small> / {sessionSize}</small>
              </span>
              <span className="muted">du premier coup</span>
            </div>
            <button type="button" className="button primary big" onClick={onRestart}>
              Nouvelle session
            </button>
          </>
        )}
        <button type="button" className="button secondary big" onClick={() => navigate('')}>
          Retour à l’accueil
        </button>
        {missed.length > 0 && (
          <>
            <h2>À retenir</h2>
            <ul className="corrections">
              {missed.map(({ question, answer }) => (
                <Correction
                  key={question.id}
                  question={question}
                  answer={answer}
                  themeTitle={themeTitle(question)}
                  flagged={data.flagged}
                  update={update}
                />
              ))}
            </ul>
          </>
        )}
      </>
    )

  const { question, order, retry } = step
  const correct = selected === 0

  const validate = () => {
    if (selected === null) return
    setRevealed(true)
    if (!retry) {
      const now = Date.now()
      update((d) => ({ ...d, progress: recordAnswer(d.progress, question.id, correct, now) }))
      if (!correct) setMissed([...missed, { question, answer: selected }])
    }
    if (!correct) setSteps([...steps, toStep(question, true)])
  }

  const next = () => {
    setSelected(null)
    setRevealed(false)
    setIndex(index + 1)
  }

  return (
    <>
      <header className="run-header">
        <button
          type="button"
          className="icon-button"
          onClick={() => navigate(theme ? `fiches/${theme.id}` : '')}
          aria-label="Quitter la session"
        >
          <X size={22} aria-hidden />
        </button>
        <Bar value={Math.round((index / steps.length) * 100)} label="Avancement de la session" />
        <span className="muted count">
          {index + 1} / {steps.length}
        </span>
      </header>

      {retry && <p className="muted retry">Deuxième chance : cette réponse ne compte pas.</p>}
      <QuestionHead question={question} themeTitle={themeTitle(question)} />
      <Choices question={question} order={order} selected={selected} revealed={revealed} onSelect={setSelected} />

      <div aria-live="polite" ref={feedback} className="feedback-anchor">
        {revealed && (
          <div className={`card feedback ${correct ? 'right' : 'wrong'}`}>
            <strong>{correct ? 'Bonne réponse' : 'Mauvaise réponse'}</strong>
            {!correct && <p>La bonne réponse : {question.choices[0]}</p>}
            <Explanation question={question} />
            {!correct && <p className="muted">Cette question reviendra en fin de session.</p>}
          </div>
        )}
      </div>
      {revealed && <FlagButton id={question.id} flagged={data.flagged} update={update} />}

      <div className="action-bar">
        <div className="action-inner">
          <button type="button" className="button primary" disabled={selected === null} onClick={revealed ? next : validate}>
            {!revealed ? 'Valider' : index + 1 < steps.length ? 'Continuer' : 'Voir le bilan'}
          </button>
        </div>
      </div>
    </>
  )
}
