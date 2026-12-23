import { useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { HEARTS, type HeartId, type OwnerId } from './owners.ts'
import { STAGES, load, save, start, type Progress } from './session.ts'
import { AgainStep, DoneStep, DrawStep, MeetStep, NewbornStep, StairsStep, TwoDays } from './Steps.tsx'
import { Guide, Riddle } from './Guide.tsx'
import { Teacher } from './Teacher.tsx'
import { About } from './About.tsx'
import { Mark } from './ui.tsx'

const here = () => location.hash.slice(1)
const STEPS = ['Draw', 'Meet', 'Stairs', 'Newborn', 'Again']

function App() {
  const [p, setP] = useState(load), [page, setPage] = useState(here)
  useEffect(() => { const f = () => { setPage(here()); scrollTo(0, 0) }; addEventListener('hashchange', f); return () => removeEventListener('hashchange', f) }, [])
  const update = (f: (old: Progress) => Progress) => setP(old => { const next = f(old); save(next); return next })
  const set = (change: Partial<Progress>) => update(old => ({ ...old, ...change }))
  const meet = (...owners: OwnerId[]) => update(old => ({ ...old, found: HEARTS.filter(h => owners.includes(h) || old.found.includes(h)) }))
  const at = STAGES.indexOf(p.stage)
  const restart = () => { update(start); location.hash = '' }

  const riddle = page.startsWith('build/') ? HEARTS.find(h => h === page.slice(6)) as HeartId | undefined : undefined
  const link = (to: string, text: string, short = text) => <a href={'#' + to} aria-current={page === to ? 'page' : undefined}><span className="long">{text}</span><span className="short">{short}</span></a>
  return <>
    <header className="top night">
      <a className="brand" href="#"><Mark /><span>Whose Heart Is This?</span></a>
      {page === '' && p.stage !== 'done' && <ol className="steps" aria-label="Your progress">{STEPS.map((name, i) => <li key={name} data-at={i < at ? 'done' : i === at ? 'now' : undefined} aria-current={i === at ? 'step' : undefined}>{name}</li>)}</ol>}
      <nav aria-label="Main">{link('guide', `Field guide ${p.found.length}/${HEARTS.length}`, 'Guide')}{link('teachers', 'For teachers', 'Teachers')}{link('about', 'About')}</nav>
    </header>
    {riddle ? <Riddle key={riddle} id={riddle} found={p.found} meet={meet} />
      : page === 'guide' ? <Guide found={p.found} />
      : page === 'teachers' ? <Teacher />
      : page === 'about' ? <About />
      : page === 'two-days' ? <TwoDays p={p} meet={meet} />
      : p.stage === 'draw' ? <DrawStep key={p.pair} p={p} set={set} meet={meet} />
      : p.stage === 'meet' ? <MeetStep p={p} set={set} />
      : p.stage === 'stairs' ? <StairsStep p={p} set={set} meet={meet} />
      : p.stage === 'newborn' ? <NewbornStep p={p} set={set} meet={meet} />
      : p.stage === 'again' ? <AgainStep p={p} set={set} meet={meet} />
      : <DoneStep p={p} restart={restart} />}
  </>
}
createRoot(document.getElementById('root')!).render(<App />)
