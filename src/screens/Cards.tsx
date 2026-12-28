import { ChevronRight, Play } from 'lucide-react'
import { navigate } from '../components/route'
import { BackButton, ThemeIcon, UnverifiedBadge } from '../components/ui'
import { questions, themes } from '../content'
import type { CardSection, Theme } from '../domain/types'

export function CardsScreen() {
  return (
    <>
      <h1>Fiches</h1>
      <ul className="list">
        {themes.map((theme) => (
          <li key={theme.id}>
            <button type="button" className="row" onClick={() => navigate(`fiches/${theme.id}`)}>
              <ThemeIcon id={theme.id} />
              <span className="grow">
                <span className="row-title">{theme.title}</span>
                <span className="muted">{theme.subtitle}</span>
                {theme.sections.every((s) => !s.verified) && <UnverifiedBadge />}
              </span>
              <ChevronRight size={18} aria-hidden className="chevron" />
            </button>
          </li>
        ))}
      </ul>
    </>
  )
}

export function ThemeScreen({ theme }: { theme: Theme }) {
  const trainable = questions.some((q) => q.theme === theme.id)
  return (
    <>
      <BackButton label="Fiches" onClick={() => navigate('fiches')} />
      <h1>{theme.title}</h1>
      <p className="muted lead">{theme.subtitle}</p>
      {theme.sections.map((section, i) => (
        <Section key={i} section={section} />
      ))}
      {trainable && (
        <button type="button" className="button primary big" onClick={() => navigate(`entrainement/${theme.id}`)}>
          <Play size={20} aria-hidden /> S’entraîner sur ce thème
        </button>
      )}
    </>
  )
}

function Section({ section }: { section: CardSection }) {
  const { title, text, items, ordered, table, swatches, verified } = section
  const List = ordered ? 'ol' : 'ul'
  return (
    <section className="sheet">
      <div className="sheet-title">
        <h2>{title}</h2>
        {!verified && <UnverifiedBadge />}
      </div>
      {text && <p className="sheet-text">{text}</p>}
      {items && (
        <List>
          {items.map((item, i) => (
            <li key={i}>{item}</li>
          ))}
        </List>
      )}
      {table && (
        <div className="table-scroll" tabIndex={0} role="region" aria-label={`Tableau : ${title}`}>
          <table>
            <thead>
              <tr>
                {table.head.map((cell, i) => (
                  <th key={i} scope="col">{cell}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {table.rows.map((row, i) => (
                <tr key={i}>
                  {row.map((cell, j) => (
                    <td key={j}>{cell}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {swatches && (
        <ul className="swatches">
          {swatches.map((s) => (
            <li key={s.code}>
              <span className="swatch" style={{ background: s.hex }} aria-hidden />
              <strong>{s.code}</strong>
              <span>{s.name}</span>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
