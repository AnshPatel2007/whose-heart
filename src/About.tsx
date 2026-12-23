import { NUMBERS, REST, STAIRS } from './circulation.ts'
import { SOURCES, type SourceId } from './sources.ts'
import { Title } from './Steps.tsx'

const Ref = ({ to }: { to: SourceId }) => <a href={'#source-' + to} onClick={e => { e.preventDefault(); document.getElementById('source-' + to)?.scrollIntoView({ block: 'center' }) }}>{SOURCES[to].short}</a>

export function About() {
  const n = NUMBERS
  return <main className="page paper">
    <div className="page-head"><Title sub="How it works, where the facts come from, and what it leaves out.">About this heart</Title></div>
    <div className="columns">
      <section className="stack">
        <h2>Why it exists</h2>
        <p>In one study of 88 future teachers finishing a college biology course, 60% got the path of blood right on the written exam. When they explained their own drawings, only 25% did (<Ref to="pelaez" />). The right words were covering for the wrong picture.</p>
        <p>So this starts with the picture. Some of the wrong paths students draw are real hearts that belong to someone else. Heart to lungs to body is a trout’s. Heart to body to lungs is a crab’s. That gives you something to be curious about instead of a red X. Drawing comes before any explanation because trying first tends to help people learn (<Ref to="sinha" />). You’re asked to explain in your own words because that helped in a study on this same topic (<Ref to="chi" />).</p>

        <h2>How the hearts run</h2>
        <p>Each side of the heart adds pressure. The lungs and the body slow blood down. The lungs fill blood with oxygen and the body uses it. The app solves for the steady flow in every vessel you draw, and each vessel only lets blood through one way.</p>
        <table className="numbers"><thead><tr><th scope="col">Number</th><th scope="col">Resting</th><th scope="col">On the stairs</th></tr></thead><tbody>
          <tr><th scope="row">Resistance of the lungs (mmHg per L/min)</th><td>{REST.lungs}</td><td>{STAIRS.lungs}</td></tr>
          <tr><th scope="row">Resistance of the body</th><td>{REST.body}</td><td>{STAIRS.body}</td></tr>
          <tr><th scope="row">Oxygen a person needs (mL a minute)</th><td>{REST.need}</td><td>{STAIRS.need.toLocaleString('en-US')}</td></tr>
          <tr><th scope="row">Pressure from a thin, medium or thick wall (mmHg)</th><td colSpan={2}>{n.push.thin}, {n.push.medium}, {n.push.thick}</td></tr>
          <tr><th scope="row">Lungs flood above (mmHg)</th><td colSpan={2}>{n.lungLimit}</td></tr>
          <tr><th scope="row">Veins back up above (mmHg)</th><td colSpan={2}>{n.veinLimit}</td></tr>
          <tr><th scope="row">Blood is too stale below</th><td colSpan={2}>{n.freshLimit * 100}% full of oxygen</td></tr>
        </tbody></table>
        <p>These are round numbers in the normal range for an adult (<Ref to="resistance" />, <Ref to="output" />, <Ref to="stairs" />). The three limits are lines we chose between what a healthy heart does and what clearly fails. Trout, crabs and frogs get 1/24 of a person’s oxygen need (<Ref to="need" />). That figure covers animals with backbones, so using it for a crab is our assumption. A grasshopper’s blood isn’t asked to carry any (<Ref to="insects" />).</p>

        <h2>How we checked it</h2>
        <ul className="bullets">
          <li>There are 4,095 different drawings, and nine ways to set the walls for each. We ran all 36,855. Only 32 drawings get a person up the stairs, and every one contains the human path. The simplest two are your heart and its mirror image.</li>
          <li>We moved every number by up to 20% at random, 200 times. The human heart still worked in 129 of those versions. In 128 of the 129, nothing without the human path could climb. A heart with one pump never could.</li>
          <li>When we moved the numbers by up to 30%, other hearts climbed in 8 of the 86 versions where the human heart worked. So this shows how the idea works. It doesn’t measure anyone.</li>
          <li>We wrote a second program that finds the flow in a different way. It agrees on every drawing with every pair of walls, resting and climbing: 73,710 runs. It also caught two small mistakes in the first one, which we fixed.</li>
        </ul>

        <h2>What it leaves out</h2>
        <ul className="bullets">
          <li>Heartbeats, and valves opening and closing. The heart in the picture beats and has two chambers on each side, but the app works out steady flow and treats each side as one pump.</li>
          <li>Carbon dioxide, and the heart’s own blood supply.</li>
          <li>A ridge in a frog’s heart that keeps some of the fresh and used blood apart (<Ref to="animals" />).</li>
          <li>The spaces between tissues that blood drains through on its way back, in crabs and grasshoppers (<Ref to="animals" />).</li>
          <li>Openings between the two sides that let a little blood mix, which many newborns with switched arteries have (<Ref to="cdc" />).</li>
        </ul>
        <p className="note">This is a teaching model, not medical advice. If you have a question about a real heart, please ask a doctor.</p>
      </section>

      <section className="stack">
        <h2>Privacy</h2>
        <p>Nothing you draw or write leaves your device. The page is blocked from contacting any server, and it works with the internet off. Your progress is saved in this browser until you choose Start over.</p>

        <h2>Sources</h2>
        <ul className="sources">{(Object.keys(SOURCES) as SourceId[]).map(id => <li key={id} id={'source-' + id}><a href={SOURCES[id].url} target="_blank" rel="noreferrer">{SOURCES[id].title}</a><p>{SOURCES[id].backs}</p></li>)}</ul>

        <h2>Credits</h2>
        <p>Animal silhouettes from <a href="https://www.phylopic.org/" target="_blank" rel="noreferrer">PhyloPic</a>, all public domain: brown trout by Carlos Cano-Barbacil, blue crab (no name given), red-legged frog by Michael Scroggie from a photograph by John Bettaso, and grasshopper by Andy Wilson. The other drawings were made for this project.</p>
        <p>Typefaces: Big Shoulders and Atkinson Hyperlegible Next, both under the SIL Open Font License.</p>
        <p>Claude Code, an AI coding tool, helped with research, planning, code, tests and writing. The build script comes from an earlier project made with ChatGPT and Codex. No AI runs in the app, so the same drawing always gets the same result.</p>
        <p><a href="https://github.com/AnshPatel2007/whose-heart" target="_blank" rel="noreferrer">Read the code on GitHub</a></p>
      </section>
    </div>
  </main>
}
