import { Check, Flag, X } from 'lucide-react'
import type { Question } from '../domain/types'
import type { UpdateData } from '../useAppData'
import { UnverifiedBadge } from './ui'

function Meta({ question, themeTitle }: { question: Question; themeTitle: string }) {
  return (
    <div className="question-meta">
      <span>{themeTitle}</span>
      {!question.verified && <UnverifiedBadge />}
    </div>
  )
}

function Swatch({ color }: { color: string }) {
  return <span className="question-swatch" style={{ background: color }} role="img" aria-label="Pastille de couleur" />
}

export function QuestionHead({ question, themeTitle }: { question: Question; themeTitle: string }) {
  return (
    <>
      <Meta question={question} themeTitle={themeTitle} />
      <div className="question-title">
        {question.swatch && <Swatch color={question.swatch} />}
        <h1 className="prompt" tabIndex={-1}>
          {question.prompt}
        </h1>
      </div>
    </>
  )
}

/** Les quatre réponses. La bonne n'est mise en évidence que si `revealed` est vrai. */
export function Choices(props: {
  question: Question
  order: number[]
  selected: number | null
  revealed?: boolean
  onSelect: (choice: number) => void
}) {
  const { question, order, selected, revealed = false } = props
  return (
    <div className="choices" role="group" aria-label="Réponses">
      {order.map((choice, position) => {
        const isSelected = choice === selected
        const state = !revealed ? (isSelected ? 'selected' : '') : choice === 0 ? 'right' : isSelected ? 'wrong' : 'other'
        return (
          <button
            // La position, et non l'indice, pour ne pas laisser la bonne réponse reconnaissable.
            key={position}
            type="button"
            className={`choice ${state}`}
            aria-pressed={isSelected}
            aria-disabled={revealed}
            onClick={() => !revealed && props.onSelect(choice)}
          >
            <span className="choice-mark" aria-hidden>
              {state === 'right' ? <Check size={18} /> : state === 'wrong' ? <X size={18} /> : 'ABCD'[position]}
            </span>
            <span>
              {question.choices[choice]}
              {state === 'right' && <span className="sr-only"> (bonne réponse)</span>}
              {state === 'wrong' && <span className="sr-only"> (ta réponse, incorrecte)</span>}
            </span>
          </button>
        )
      })}
    </div>
  )
}

export function FlagButton({ id, flagged, update }: { id: string; flagged: string[]; update: UpdateData }) {
  const isFlagged = flagged.includes(id)
  const toggle = () =>
    update((data) => ({
      ...data,
      flagged: isFlagged ? data.flagged.filter((other) => other !== id) : [...data.flagged, id],
    }))
  return (
    <button type="button" className="text-button" onClick={toggle}>
      <Flag size={16} aria-hidden fill={isFlagged ? 'currentColor' : 'none'} />
      {isFlagged ? 'Erreur signalée · Annuler' : 'Signaler une erreur'}
    </button>
  )
}

export function Explanation({ question }: { question: Question }) {
  return (
    <>
      <p>{question.explanation}</p>
      <p className="source">Source : {question.source}</p>
    </>
  )
}

/** Question ratée, affichée avec sa correction dans un bilan. */
export function Correction(props: {
  question: Question
  answer: number | null
  themeTitle: string
  flagged: string[]
  update: UpdateData
}) {
  const { question, answer } = props
  return (
    <li className="card correction">
      <Meta question={question} themeTitle={props.themeTitle} />
      <div className="question-title">
        {question.swatch && <Swatch color={question.swatch} />}
        <h3>{question.prompt}</h3>
      </div>
      <p className="answer wrong">
        <X size={18} aria-hidden />
        <span>
          <span className="answer-label">Ta réponse</span>
          {answer === null ? 'Aucune' : question.choices[answer]}
        </span>
      </p>
      <p className="answer right">
        <Check size={18} aria-hidden />
        <span>
          <span className="answer-label">Bonne réponse</span>
          {question.choices[0]}
        </span>
      </p>
      <Explanation question={question} />
      <FlagButton id={question.id} flagged={props.flagged} update={props.update} />
    </li>
  )
}
