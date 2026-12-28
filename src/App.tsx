import { BookOpen, ClipboardCheck, House, Settings } from 'lucide-react'
import { useEffect, useState } from 'react'
import { navigate, useRoute } from './components/route'
import { themes } from './content'
import { CardsScreen, ThemeScreen } from './screens/Cards'
import { ExamHome } from './screens/ExamHome'
import { ExamResultScreen, type FinishedExam } from './screens/ExamResult'
import { ExamRunner } from './screens/ExamRunner'
import { Home } from './screens/Home'
import { SettingsScreen } from './screens/Settings'
import { Training } from './screens/Training'
import { useAppData } from './useAppData'

const tabs = [
  { path: '', label: 'Accueil', Icon: House },
  { path: 'fiches', label: 'Fiches', Icon: BookOpen },
  { path: 'examen', label: 'Examen', Icon: ClipboardCheck },
  { path: 'reglages', label: 'Réglages', Icon: Settings },
]

export function App() {
  const { data, update, storageAvailable } = useAppData()
  const [page = '', detail] = useRoute()
  // Copie complète du dernier examen, gardée en mémoire pour en afficher la correction.
  const [finished, setFinished] = useState<FinishedExam | null>(null)
  const theme = themes.find((t) => t.id === detail)

  // Accolades nécessaires : scrollTo renvoie une promesse dans les navigateurs récents.
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [page, detail])

  const training = page === 'entrainement'
  const runningExam = page === 'examen' && detail === 'en-cours' ? data.exam : null

  let screen
  if (training) screen = <Training key={detail} theme={theme} data={data} update={update} />
  else if (runningExam) screen = <ExamRunner exam={runningExam} update={update} onFinish={setFinished} />
  else if (page === 'examen' && detail === 'resultat' && finished)
    screen = <ExamResultScreen finished={finished} data={data} update={update} />
  else if (page === 'examen') screen = <ExamHome data={data} update={update} />
  else if (page === 'fiches') screen = theme ? <ThemeScreen theme={theme} /> : <CardsScreen />
  else if (page === 'reglages') screen = <SettingsScreen data={data} update={update} />
  else screen = <Home data={data} />

  const showTabs = !training && !runningExam
  return (
    <>
      <main className={showTabs ? 'with-tabs' : 'full'}>
        {!storageAvailable && (
          <p className="notice" role="alert">
            Ce navigateur bloque l’enregistrement : la progression sera perdue à la fermeture.
          </p>
        )}
        {screen}
      </main>
      {showTabs && (
        <nav className="tabs" aria-label="Navigation principale">
          <div className="tabs-inner">
            {tabs.map(({ path, label, Icon }) => (
              <button
                key={path}
                type="button"
                aria-current={page === path ? 'page' : undefined}
                onClick={() => navigate(path)}
              >
                <Icon size={22} strokeWidth={1.75} aria-hidden />
                {label}
              </button>
            ))}
          </div>
        </nav>
      )}
    </>
  )
}
