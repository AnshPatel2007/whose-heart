import { useState } from 'react'
import { draw, type Drawing } from './circulation.ts'
import { ALMOST, CARDS, EXAMPLE, MIRROR, YOU } from './owners.ts'
import { findCodes, laterVisit, tally, toCode, type Kind } from './session.ts'
import { Title } from './Steps.tsx'

const cardOf = (kind: Kind) => kind === 'almost' ? ALMOST : CARDS[kind]

/** Invented, and always labeled that way on screen. */
function madeUpClass(): string {
  const firsts: [Drawing, number][] = [[EXAMPLE.trout, 7], [EXAMPLE.grasshopper, 4], [YOU, 4], [EXAMPLE.newborn, 3], [EXAMPLE.crab, 2], [EXAMPLE.galen, 2], [MIRROR, 1], [draw('right>lungs lungs>right right>body body>right'), 1]]
  const list = firsts.flatMap(([d, n]) => Array.from({ length: n }, () => d)), codes: string[] = []
  list.forEach((first, i) => {
    const again = i % 6 === 5 ? EXAMPLE.trout : i % 11 === 7 ? MIRROR : YOU
    codes.push(toCode({ version: 1, later: false, pair: 500 + i, first, again, stairsTries: 1 + i * 5 % 8, newbornTries: 1 + i % 3, shown: i % 9 === 0 }))
    if (i % 2 === 0) codes.push(toCode(laterVisit(500 + i, i % 8 === 2 ? EXAMPLE.trout : YOU)))
  })
  return codes.join('\n')
}

export function Teacher() {
  const [text, setText] = useState(''), [shown, setShown] = useState<{ text: string; example: boolean } | null>(null)
  const { visits, unread } = findCodes(shown?.text ?? ''), t = tally(visits), most = Math.max(1, ...t.rows.flatMap(r => [r.first, r.again, r.later]))
  const common = t.rows.find(r => r.first && r.kind !== 'you' && r.kind !== 'mirror')
  const cell = (n: number, kind: string) => <td><span className={'bar ' + kind} style={{ width: n / most * 100 + '%' }} aria-hidden="true" /><b>{n}</b></td>
  return <main className="page paper">
    <div className="page-head"><Title sub="Paste your students’ codes to see the hearts they drew.">For teachers</Title></div>
    <div className="columns">
      <section className="stack">
        <h2>Before you teach circulation</h2>
        <ol className="numbered">
          <li>Share the link and give students about ten minutes. Nobody needs an account.</li>
          <li>At the end, each student gets a code. Collect the codes however you like.</li>
          <li>Paste them below. Then plan the lesson around the hearts you see.</li>
          <li>Two days later, send the <a href="#two-days">two-day link</a> and paste those codes too.</li>
        </ol>
        <label className="field">Student codes<textarea rows={6} spellCheck={false} value={text} placeholder="One per line, or a whole email" onChange={e => setText(e.target.value)} /></label>
        <div className="row"><button type="button" className="primary" disabled={!text.trim()} onClick={() => setShown({ text, example: false })}>Show the class</button>
          <button type="button" className="secondary" onClick={() => { const made = madeUpClass(); setText(made); setShown({ text: made, example: true }) }}>Try a made-up class</button></div>
        <p className="small">Codes are read on this device and never uploaded. They hold no names, so a code can’t tell you who a student is.</p>
      </section>
      <section className="stack" aria-live="polite">
        {!shown ? <div className="empty"><p>The class will show up here.</p></div> : <>
          {shown.example && <p className="stamp">Made-up example, not real students</p>}
          {t.students + t.laterCount === 0 ? <p className="note">No codes found. A code looks like 7K3Q-9XPA-2MTR.</p> : <>
            {t.students > 0 && <h2>{t.right.first} of {t.students} drew a human heart at first. From memory at the end, {t.right.again} of {t.drewAgain} did.</h2>}
            {t.startedWrong > 0 && <p>Of the {t.startedWrong} who started with something else, {t.fixed} drew it right from memory.</p>}
            {t.laterCount > 0 && <p>Two days later, {t.right.later} of {t.laterCount} drew a human heart. {t.linked} of those codes {t.linked === 1 ? 'matches' : 'match'} a first visit.</p>}
            <table className="class"><thead><tr><th scope="col">Heart</th><th scope="col">First</th><th scope="col">From memory</th><th scope="col">Two days later</th></tr></thead>
              <tbody>{t.rows.map(r => <tr key={r.kind}><th scope="row">{cardOf(r.kind).name}</th>{cell(r.first, 'first')}{cell(r.again, 'again')}{cell(r.later, 'later')}</tr>)}</tbody></table>
            {common && <div className="ask"><p>The most common other heart was <strong>{cardOf(common.kind).name}</strong> ({common.first}). A question to open with:</p><p><strong>{cardOf(common.kind).ask}</strong></p></div>}
          </>}
          {unread.length > 0 && <p className="note">Couldn’t read {unread.length === 1 ? 'this code' : 'these codes'}: {unread.join(', ')}. Check for a typo.</p>}
        </>}
      </section>
    </div>
  </main>
}
