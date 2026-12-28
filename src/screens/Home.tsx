import { BookOpen, ChevronDown, ChevronRight, Play } from 'lucide-react'
import { useState } from 'react'
import { plural } from '../components/format'
import { navigate } from '../components/route'
import { Bar, ThemeIcon } from '../components/ui'
import { questions, themes } from '../content'
import { PASS_MARK } from '../domain/exam'
import { dueCount, mastery } from '../domain/progress'
import type { AppData, ExamResult, Theme } from '../domain/types'
import { SESSION_SIZE } from './Training'

export function Home({ data }: { data: AppData }) {
  const [now] = useState(Date.now)
  const [open, setOpen] = useState<string | null>(null)
  const due = dueCount(questions, data.progress, now)
  const last = data.history.reduce<ExamResult | null>(
    (latest, result) => (!latest || result.date > latest.date ? result : latest),
    null,
  )

  return (
    <>
      <header className="home-header">
        <img src={`${import.meta.env.BASE_URL}logo.svg`} alt="" width={44} height={44} />
        <div>
          <h1>UQL Train</h1>
          <p className="muted">Objectif AP</p>
        </div>
      </header>

      <button type="button" className="button primary big" onClick={() => navigate('entrainement')}>
        <Play size={20} aria-hidden fill="currentColor" /> Session de 10 min
      </button>
      <p className="muted center">{SESSION_SIZE} questions, tous les thèmes</p>

      {data.exam && (
        <button type="button" className="card link-card" onClick={() => navigate('examen')}>
          <span className="grow">
            <strong>Examen blanc en pause</strong>
            <span className="muted">Reprendre à la question en cours</span>
          </span>
          <ChevronRight size={20} aria-hidden />
        </button>
      )}

      <div className="stats">
        <div className="card stat">
          <span className="stat-value">{due}</span>
          <span className="muted">{due > 1 ? 'questions à revoir' : 'question à revoir'}</span>
        </div>
        <div className="card stat">
          <span className="stat-value">
            {last ? last.score : '–'}
            <small> / 100</small>
          </span>
          {last && <Bar value={last.score} mark={PASS_MARK} label="Dernier examen blanc" />}
          <span className="muted">
            {last ? 'Dernier examen blanc' : 'Aucun examen blanc'}, seuil {PASS_MARK}
          </span>
        </div>
      </div>

      <h2>Thèmes</h2>
      <ul className="list">
        {themes.map((theme) => (
          <ThemeRow
            key={theme.id}
            theme={theme}
            data={data}
            open={open === theme.id}
            onToggle={() => setOpen(open === theme.id ? null : theme.id)}
          />
        ))}
      </ul>
    </>
  )
}

function ThemeRow(props: { theme: Theme; data: AppData; open: boolean; onToggle: () => void }) {
  const { theme, open } = props
  const own = questions.filter((q) => q.theme === theme.id)
  const level = mastery(own, props.data.progress)
  return (
    <li>
      <button type="button" className="row" aria-expanded={open} onClick={props.onToggle}>
        <ThemeIcon id={theme.id} />
        <span className="grow">
          <span className="row-title">
            <span>{theme.title}</span>
            {own.length > 0 && <span className="muted">{level} %</span>}
          </span>
          {own.length > 0 && <Bar value={level} label={`Niveau : ${theme.title}`} />}
        </span>
        <ChevronDown size={18} aria-hidden className={open ? 'chevron up' : 'chevron'} />
      </button>
      {open && (
        <div className="row-actions">
          <p className="muted">{plural(own.length, 'question')}</p>
          <div className="row-buttons">
            <button type="button" className="button secondary" onClick={() => navigate(`fiches/${theme.id}`)}>
              <BookOpen size={18} aria-hidden /> Fiche
            </button>
            {own.length > 0 && (
              <button type="button" className="button primary" onClick={() => navigate(`entrainement/${theme.id}`)}>
                <Play size={18} aria-hidden /> S’entraîner
              </button>
            )}
          </div>
        </div>
      )}
    </li>
  )
}
