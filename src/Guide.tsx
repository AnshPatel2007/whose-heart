import { useState } from 'react'
import type { Drawing, Part } from './circulation.ts'
import { CARDS, EXAMPLE, HEARTS, cardFor, identify, unlocks, type HeartId, type OwnerId } from './owners.ts'
import { Board, Silhouette, VesselList, useDrawing } from './Board.tsx'
import { From, Go, Legend, OwnerText, Split, Title, askHint, atHome, hasGills } from './Steps.tsx'
import { Icon, Modal } from './ui.tsx'

export function Guide({ found }: { found: HeartId[] }) {
  const [open, setOpen] = useState<HeartId | null>(null)
  return <main className="page night">
    <div className="page-head"><Title sub={found.length === HEARTS.length ? 'You’ve met all ten hearts.' : `You’ve met ${found.length} of ${HEARTS.length} hearts. The rest are riddles.`}>Field guide</Title></div>
    <ul className="guide">{HEARTS.map(h => {
      const met = found.includes(h)
      return <li key={h} data-met={met || undefined}>
        {met ? <button type="button" onClick={() => setOpen(h)}><span className="art"><Silhouette of={h} /></span><span className="tag">{CARDS[h].name}</span></button>
          : <a href={'#build/' + h}><span className="art unknown" aria-hidden="true">?</span><span className="riddle">{CARDS[h].riddle}</span><span className="build">Build it<Icon name="next" size={17} /></span></a>}
      </li>
    })}</ul>
    {open && <HeartCard id={open} close={() => setOpen(null)} />}
  </main>
}
function HeartCard({ id, close }: { id: HeartId; close: () => void }) {
  const home = atHome(id, EXAMPLE[id]), card = CARDS[id]
  return <Modal title={card.name} close={close}>
    <div className="card-board night"><Silhouette of={id} /><Board label={card.says} drawing={EXAMPLE[id]} run={home.run} walls={home.walls} gills={hasGills(id)} /></div>
    <p><strong>{card.says}</strong> {card.about}</p>
    <From sources={card.sources} />
    <a className="quiet" href={'#build/' + id}>Build it again</a>
  </Modal>
}

export function Riddle({ id, found, meet }: { id: HeartId; found: HeartId[]; meet: (o: OwnerId) => void }) {
  const pen = useDrawing(0), [from, setFrom] = useState<Part | null>(null), [seen, setSeen] = useState<Drawing | null>(null)
  if (seen === null) return <Split head={<Title sub="Build the heart that fits.">{CARDS[id].riddle}</Title>}
    board={<Board label={'Drawing board. ' + CARDS[id].riddle} drawing={pen.drawing} change={pen.change} waiting={setFrom} />}
    hint={askHint(from, pen.drawing)}>
    <h2>Whose heart fits the riddle?</h2>
    <p>Gills count as lungs. If you build a different heart, it still goes in your field guide.</p>
    <VesselList pen={pen} />
    <Go><button type="button" className="primary" disabled={!pen.drawing} onClick={() => { setSeen(pen.drawing); meet(unlocks(pen.drawing)) }}><Icon name="play" />Start the heart</button></Go>
    <a className="quiet" href="#guide">Back to the field guide</a>
  </Split>
  const m = identify(seen), hit = unlocks(seen) === id, home = atHome(m.owner, seen)
  return <Split art={m.owner} head={<Title name>{cardFor(m).name}</Title>} board={<Board label="Your drawing, running" drawing={seen} run={home.run} walls={home.walls} gills={hasGills(m.owner)} />} hint={<Legend gills={hasGills(m.owner)} />}>
    <p className="stamp" data-hit={hit || undefined}>{hit ? m.exact ? 'That’s the one' : 'Close enough' : m.owner === id ? 'So close' : 'A different heart'}</p>
    <OwnerText match={m} drawing={seen} run={home.run} />
    {!hit && <p className="ask">The riddle was: {CARDS[id].riddle}</p>}
    <Go>
      {!hit && <button type="button" className="primary" onClick={() => setSeen(null)}>Try again</button>}
      <a className={hit ? 'primary' : 'secondary'} href="#guide">{hit ? `Field guide (${found.length} of ${HEARTS.length})` : 'Field guide'}</a>
    </Go>
  </Split>
}
