# Whose Heart Is This?

**Draw a heart from memory. Press start. Find out whose it is.**

[Open the app](https://anshpatel2007.github.io/whose-heart/). It takes about 8 minutes, with no sign-up. It works on a phone, by keyboard, and with the internet off once it's open.

![A drawing of blood going from the heart to the gills to the body, running in front of a trout](images/trout.png)

In one study, 60% of college students got the path of blood right on a written exam at the end of a biology course. When they explained their own drawings, 25% did ([Pelaez et al., 2005](https://journals.physiology.org/doi/full/10.1152/advan.00022.2004)). A right answer can sit on top of a wrong picture, so this app starts with the picture.

You connect the heart's right side, its left side, the lungs and the body. The app sends blood through exactly what you drew. If it isn't a human heart, it may be someone else's. Heart to lungs to body is a trout's. Heart to body to lungs is a crab's.

## What you do

1. **Draw it** from memory, before any explanation.
2. **Meet its owner,** then see what that heart does inside a person.
3. **Get a person up the stairs.** Move vessels and choose how thick each wall is. The app says what failed, not how to fix it.
4. **Help a newborn** whose two main arteries are switched. You get one swap.
5. **Draw it again** from memory, and once more in two days.

There are ten hearts to find. Teachers can paste a class's result codes to see which hearts their students drew before the lesson.

| The stairs | The newborn |
|---|---|
| ![A heart that got a person up 7 of 10 stairs, with readings and wall controls](images/stairs.png) | ![Two separate loops of blood, with two vessels chosen to swap](images/newborn.png) |

## How it's checked

- **Every drawing.** There are 4,095 drawings and nine ways to set the walls. In our simplified model, 32 drawings get a person up the stairs, and all 32 contain the path a human heart uses.
- **A second opinion.** `tests/oracle.py` finds the flow in a different way, without sharing any code. It agrees on all 73,710 runs. It also caught two small mistakes, which are fixed.
- **Shifted numbers.** We moved every number in the model by up to 20%, 200 times. The human heart still worked in 129 versions. In 128 of those, nothing without the human path could climb.
- **The screens.** Tests play the app by mouse, touch and keyboard with the network off. They check screens at up to four sizes and scan each one for accessibility problems.
- **People.** The [testing plan](docs/testing.md) was written before anyone tried the app. Results go in the same file.

## Run it

You need Node 22.18 or newer. The second solver also needs Python 3.10 or newer.

```sh
npm ci
npm start                      # builds, then serves http://127.0.0.1:4190
npm test                       # the model, the matching and the result codes
npm run build                  # makes one offline file, dist/index.html
python tests/oracle.py --all   # the second solver, on every drawing
npx playwright install chromium
npm run test:browser
```

## Where things are

| File | Job |
|---|---|
| `src/circulation.ts` | Flow, pressure, oxygen, and what failed |
| `src/owners.ts` | Matches a drawing to its owner, and holds the text on each card |
| `src/sources.ts` | Every factual claim and its source |
| `src/session.ts` | Saved progress and result codes |
| `src/Board.tsx` | The drawing board and the moving blood |
| `src/Steps.tsx`, `src/Guide.tsx`, `src/Teacher.tsx`, `src/About.tsx` | The screens |
| `scripts/build.mjs` | Puts everything into one HTML file |

## What it leaves out

This is a teaching model, not medical advice. It works out steady flow, so it has no heartbeats, no valves opening and closing, and no carbon dioxide. It treats each side of the heart as one pump. The limits for "the lungs flood" and "blood backs up" are lines we chose. The app's About page lists the rest, with every number and source.

## Credits

Animal silhouettes are from [PhyloPic](https://www.phylopic.org/), all public domain: brown trout by Carlos Cano-Barbacil, blue crab (no name given), red-legged frog by Michael Scroggie from a photograph by John Bettaso, and grasshopper by Andy Wilson. The other drawings were made for this project. Typefaces are Big Shoulders and Atkinson Hyperlegible Next, under the SIL Open Font License.

Claude Code, an AI coding tool, helped with research, planning, code, tests and writing. The build script comes from an earlier project made with ChatGPT and Codex. No AI runs in the app, and nothing you draw or write leaves your device.

[MIT license](LICENSE)
