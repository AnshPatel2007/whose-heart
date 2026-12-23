<p align="center">
  <a href="https://anshpatel2007.github.io/whose-heart/"><img src="images/cover.png" width="760" alt="Whose Heart Is This? Blood runs from a heart to a pair of gills to a body, in front of a trout."></a>
</p>

# Whose Heart Is This?

**Draw a heart from memory. Press start. Find out whose it is.**

**[Open the app](https://anshpatel2007.github.io/whose-heart/)** · [Watch the film](https://youtu.be/1jmyUMuGruk) (1:47) · [Read the story on Devpost](https://devpost.com/software/whose-heart-is-this)

In one study, 60% of college students got the path of blood right on a written exam at the end of a biology course. When they explained their own drawings, only 25% did ([Pelaez et al., 2005](https://journals.physiology.org/doi/full/10.1152/advan.00022.2004)). A right answer can sit on top of a wrong picture, so this app starts with the picture.

You connect the heart's right side, its left side, the lungs and the body. The app sends blood through exactly what you drew. If it isn't a human heart, it may be someone else's. Heart to lungs to body is a trout's. Heart to body to lungs is a crab's.

It takes about 8 minutes, with no account and no grade. It works on a phone, by keyboard, and with the internet off once it's open.

## What you do

1. **Draw it** from memory, before any explanation.
2. **Meet its owner,** then see what that heart does inside a person.
3. **Get that person up the stairs.** Move vessels and choose how thick each wall is. The app says what failed and leaves the fix to you.
4. **Help a newborn** whose two main arteries are switched. You get one swap.
5. **Draw it again** from memory, and once more in two days.

| It's a trout's heart | The same heart in a person |
|---|---|
| ![Blood going from the heart to the gills to the body, running in front of a trout](images/trout.png) | ![The lungs flooding, because the push is too strong for them](images/in-a-person.png) |

| Getting a person up the stairs | One swap for a newborn |
|---|---|
| ![A heart that got a person up 7 of 10 stairs, with readings and wall controls](images/stairs.png) | ![Two separate loops of blood, with two vessels chosen to swap](images/newborn.png) |

There are ten hearts to find. The rest are riddles in the app's guide.

## For teachers

Each student ends with a short code that holds their drawings and no names. Paste a class's codes into the [teacher page](https://anshpatel2007.github.io/whose-heart/#teachers) to see which hearts they drew, with a question to open the lesson. The codes are read on your device and never uploaded.

No internet in the classroom? [Download the whole app as one file](https://github.com/AnshPatel2007/whose-heart/releases/latest) and open it in any modern browser.

## How it works

Each side of the heart adds pressure. The lungs and the body slow blood down. The lungs add oxygen and the body uses it. The app solves for the flow in every vessel you drew. Then it checks the push on the lungs, the pressure in the veins, how fresh the blood is, and how much oxygen reaches the body.

Only 12 one-way vessels are possible, which makes 4,095 drawings. That's few enough to test every one. No AI runs in the app, so the same drawing always gets the same result.

## How it's checked

[![Check and publish](https://github.com/AnshPatel2007/whose-heart/actions/workflows/pages.yml/badge.svg)](https://github.com/AnshPatel2007/whose-heart/actions/workflows/pages.yml)

GitHub runs the four checks below on every update. The site only changes if they all pass.

| Check | Result |
|---|---|
| [Every drawing](tests/circulation.test.ts), with every choice of wall thickness | 36,855 hearts run. 32 of the 4,095 drawings get a person up the stairs, and all 32 contain the path a human heart uses |
| [A second program](tests/oracle.py) that finds the flow in a different way and shares no code | Agrees on all 73,710 runs. It also caught two small mistakes, which are fixed |
| [Shifted numbers](tests/sensitivity.test.ts): every number in the model moved by up to 20%, 200 times | The human heart still worked in 129 versions. In 128 of those, nothing without the human path could climb |
| [The screens](tests/browser.mjs), played by mouse, touch and keyboard with the network off | Pass in the browser engines behind Chrome and Safari, at up to four sizes, with an accessibility scan of each screen |

**People come next.** The [testing plan](docs/testing.md) was written before anyone tried the app, and it says what would change our mind. Results will go in the same file.

## Run it yourself

You need Node 22.18 or newer. The second program also needs Python 3.10 or newer.

```sh
npm ci
npm start                      # builds, then serves http://127.0.0.1:4190
npm test                       # the model, the matching and the result codes
npm run build                  # makes one offline file, dist/index.html
python tests/oracle.py --all   # the second program, on every drawing
npx playwright install chromium
npm run test:browser           # plays the app in a real browser
```

## Where things are

| File | Job |
|---|---|
| [`src/circulation.ts`](src/circulation.ts) | Flow, pressure, oxygen, and what failed |
| [`src/owners.ts`](src/owners.ts) | Matches a drawing to its owner, and holds the text on each card |
| [`src/sources.ts`](src/sources.ts) | Every factual claim and its source |
| [`src/session.ts`](src/session.ts) | Saved progress and result codes |
| [`src/Board.tsx`](src/Board.tsx), [`src/art.ts`](src/art.ts) | The drawing board, the moving blood and the artwork |
| [`src/Steps.tsx`](src/Steps.tsx), [`src/Guide.tsx`](src/Guide.tsx), [`src/Teacher.tsx`](src/Teacher.tsx), [`src/About.tsx`](src/About.tsx) | The screens |
| [`scripts/build.mjs`](scripts/build.mjs) | Puts everything into one HTML file |
| [`docs/testing.md`](docs/testing.md) | The plan for testing with people, and its results |

## What it leaves out

This is a teaching model, not medical advice. It works out steady flow, so it has no heartbeats, no valves opening and closing, and no carbon dioxide. It treats each side of the heart as one pump. The limits for "the lungs flood" and "blood backs up" are lines we chose. The app's [About page](https://anshpatel2007.github.io/whose-heart/#about) lists the rest, with every number and source.

## Credits

Made for [ConstructEd 2026](https://constructed-2026.devpost.com/).

Animal silhouettes are from [PhyloPic](https://www.phylopic.org/), all public domain: brown trout by Carlos Cano-Barbacil, blue crab (no name given), red-legged frog by Michael Scroggie from a photograph by John Bettaso, and grasshopper by Andy Wilson. The other drawings were made for this project. Typefaces are Big Shoulders and Atkinson Hyperlegible Next, under the SIL Open Font License.

Claude Code, an AI coding tool, helped with research, planning, code, tests and writing. The build script comes from an earlier project made with ChatGPT and Codex. No AI runs in the app, and nothing you draw or write leaves your device.

[MIT license](LICENSE)
