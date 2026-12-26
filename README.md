<div align="center">

<a href="https://anshpatel2007.github.io/whose-heart/"><img src="images/cover.png" width="100%" alt="Whose Heart Is This? Blood runs from a heart to a pair of gills to a body, in front of a trout."></a>

<h1>Whose Heart Is This?</h1>

**Draw a heart from memory. Press start. Find out whose it is.**

<a href="https://anshpatel2007.github.io/whose-heart/"><img height="36" src="https://img.shields.io/badge/Open_the_app-B3202C?style=for-the-badge" alt="Open the app"></a>
<a href="https://youtu.be/1jmyUMuGruk"><img height="36" src="https://img.shields.io/badge/Watch_the_film-632838?style=for-the-badge&logo=youtube&logoColor=FF6A5C" alt="Watch the film"></a>
<a href="https://devpost.com/software/whose-heart-is-this"><img height="36" src="https://img.shields.io/badge/Read_the_story-632838?style=for-the-badge&logo=devpost&logoColor=7DB2FF" alt="Read the story on Devpost"></a>
<a href="https://github.com/AnshPatel2007/whose-heart/releases/latest"><img height="36" src="https://img.shields.io/badge/Get_the_offline_file-632838?style=for-the-badge&logo=html5&logoColor=FFC857" alt="Get the offline file"></a>

[![Check and publish](https://github.com/AnshPatel2007/whose-heart/actions/workflows/pages.yml/badge.svg)](https://github.com/AnshPatel2007/whose-heart/actions/workflows/pages.yml)
![TypeScript 5.9](https://img.shields.io/badge/TypeScript-5.9-3178C6?logo=typescript&logoColor=white)
![React 19](https://img.shields.io/badge/React-19-149ECA?logo=react&logoColor=white)
![Second solver in Python](https://img.shields.io/badge/second_solver-Python-3776AB?logo=python&logoColor=white)
![Drawings tested: 4,095 of 4,095](https://img.shields.io/badge/drawings_tested-4%2C095_of_4%2C095-B3202C)
[![MIT license](https://img.shields.io/badge/license-MIT-632838)](LICENSE)

[Problem](#the-problem) · [See it run](#see-it-run) · [One pump or two](#why-one-pump-isnt-enough) · [Under the hood](#under-the-hood) · [Checks](#how-its-checked) · [Teachers](#for-teachers) · [Run it](#run-it-yourself) · [Limits](#what-it-leaves-out)

</div>

<div align="center">

| 4,095 | 73,710 | 0 |
|:---:|:---:|:---:|
| possible drawings,<br>every one tested | runs checked by<br>a second program | accounts, servers<br>or AI calls |

</div>

## The problem

One study followed 88 future teachers to the end of a college biology course ([Pelaez et al., 2005](https://journals.physiology.org/doi/full/10.1152/advan.00022.2004)).

| How they were asked | Got the path of blood right |
|---|---|
| On the written exam | `■■■■■■■■■■■■□□□□□□□□` **60%** |
| Explaining their own drawing | `■■■■■□□□□□□□□□□□□□□□` **25%** |

A right answer can sit on top of a wrong picture. So this app starts with the picture, and it doesn't mark one wrong. **It runs it.** Blood flows through exactly what you drew, and if that isn't a human heart, it may be someone else's.

```mermaid
%%{init: {"theme": "base", "themeVariables": {"primaryColor": "#632838", "primaryTextColor": "#FFF5EC", "primaryBorderColor": "#FFF5EC", "lineColor": "#FF6A5C", "clusterBkg": "#2A0C14", "clusterBorder": "#632838", "titleColor": "#FFF5EC", "edgeLabelBackground": "#2A0C14", "fontSize": "17px"}}}%%
flowchart LR
  subgraph trout ["A trout has one"]
    direction LR
    t1(["heart"]) ta@==> t2["gills"]
    t2 tb@==> t3["body"]
    t3 tc@==>|"and around again"| t1
  end
  subgraph you ["You have two pumps"]
    direction LR
    y1(["right side"]) ya@==> y2["lungs"]
    y2 yb@==> y3(["left side"])
    y3 yc@==> y4["body"]
    y4 yd@==>|"and around again"| y1
  end
  ta@{ animate: true }
  tb@{ animate: true }
  tc@{ animate: true }
  ya@{ animate: true }
  yb@{ animate: true }
  yc@{ animate: true }
  yd@{ animate: true }
  linkStyle 1,4,5 stroke:#FF6A5C,stroke-width:4px
  linkStyle 0,2,3,6 stroke:#7DB2FF,stroke-width:4px
```

Coral blood is fresh from the lungs or gills. Blue blood is back from the body.

## See it run

<table>
<tr>
<td width="50%"><img src="images/draw.png" alt="The drawing board, with three vessels drawn between the heart, the lungs and the body"><br><b>1. Draw it.</b> Connect the parts from memory, before any explanation.</td>
<td width="50%"><img src="images/trout.png" alt="Blood going from the heart to the gills to the body, running in front of a trout"><br><b>2. Meet its owner.</b> Blood runs through what you drew. This one is a trout's.</td>
</tr>
<tr>
<td><img src="images/in-a-person.png" alt="The lungs flooding, because the push is too strong for them"><br><b>3. Put it in a person.</b> The push is too strong for the lungs, and they flood.</td>
<td><img src="images/stairs.png" alt="A heart that got a person up 7 of 10 stairs, with readings and wall controls"><br><b>4. Climb the stairs.</b> Move vessels and change the walls. The app says what failed and leaves the fix to you.</td>
</tr>
<tr>
<td><img src="images/newborn.png" alt="Two separate loops of blood, with two vessels chosen to swap"><br><b>5. Help a newborn.</b> Two main arteries are switched, and you get one swap.</td>
<td><img src="images/teachers.png" alt="A made-up class: which hearts were drawn first, from memory, and two days later"><br><b>6. Draw it again,</b> now and in two days. Teachers can see the whole class. This one is made up.</td>
</tr>
</table>

It takes about 8 minutes, with no account and no grade. It works by mouse, touch or keyboard, and once it's open it doesn't need the internet.

## Why one pump isn't enough

This is the idea the app lets you find for yourself. Here is a trout's heart in a person racing up the stairs, using the app's own numbers:

| Heart | Push on the lungs | Oxygen for the body | What happens |
|---|---|---|---|
| Trout's, thin wall | 24, safe | 482, **too little** | The body runs low on oxygen |
| Trout's, medium wall | 53, **too strong** | 1,206, **too little** | The lungs flood, and the body runs low |
| Trout's, thick wall | 96, **too strong** | 2,292, enough | The lungs flood |
| **Human: thin right wall, thick left wall** | **23, safe** | **2,652, enough** | **Reaches the top** |

<sub>Push is in mmHg, and 35 is the most the lungs can take. Oxygen is in mL a minute, and this person needs 2,200.</sub>

The lungs need a gentle push and the body needs a strong one. One pump can't give both, whatever its wall is like.

## Under the hood

```mermaid
%%{init: {"theme": "base", "themeVariables": {"primaryColor": "#632838", "primaryTextColor": "#FFF5EC", "primaryBorderColor": "#FF6A5C", "lineColor": "#FF6A5C", "clusterBkg": "#2A0C14", "clusterBorder": "#632838", "titleColor": "#FFF5EC", "fontSize": "15px"}}}%%
flowchart TB
  subgraph app ["Everything happens on your device"]
    direction TB
    draw(["<b>Your drawing</b><br>12 on-off bits"]) --> flow["<b>Flow</b><br>8 pressures"]
    flow --> oxygen["<b>Oxygen</b><br>fresh and used"]
    oxygen --> checks["<b>Four checks</b><br>what failed"]
    draw --> owner["<b>Owner</b><br>ten hearts"]
    draw --> code["<b>Result code</b><br>no names"]
    checks --> board(["<b>The board</b><br>moving blood"])
    owner --> board
    code --> teacher(["<b>Teacher page</b><br>a whole class"])
  end
```

Only 12 one-way vessels fit between four parts, so a drawing is a 12-bit number. The human heart is number 674, and a trout's is 770. That's few enough to test every one:

```math
\underbrace{(2^{12}-1)}_{4{,}095\ \text{drawings}} \times \underbrace{3^2}_{\text{wall choices}} \times \underbrace{2}_{\text{rest, stairs}} = 73{,}710\ \text{runs}
```

### Flow

Each part $p$ has a push $E_p$ and a resistance $R_p$. Only the two sides of the heart push. Vessels let blood through one way.

```math
Q_p = \frac{P_p^{\text{in}} + E_p - P_p^{\text{out}}}{R_p} \qquad Q_{a \to b} = \max\left(0,\ \frac{P_a^{\text{out}} - P_b^{\text{in}}}{R_{\text{vessel}}}\right) \qquad \sum_a Q_{a \to p} = Q_p = \sum_b Q_{p \to b}
```

That gives eight unknown pressures. The app solves them by Gaussian elimination, closes any vessel where blood would run backward, opens any that should flow, and repeats until nothing changes.

### Oxygen

$S$ is how full of oxygen the blood is. Wherever vessels join, blood mixes in proportion to its flow. The body takes what it needs, and what's left goes around again.

```math
S_{\text{arriving}} = \frac{\sum_a Q_{a \to \text{body}}\, S_a}{Q_{\text{body}}} \qquad S_{\text{leaving}} = \max\left(0,\ S_{\text{arriving}} - \frac{\text{need}}{200\, Q_{\text{body}}}\right) \qquad O_2 = 200 \cdot 0.8 \cdot Q_{\text{body}} \cdot S_{\text{arriving}}
```

Blood leaves the lungs 98% full. Full blood carries 200 mL of oxygen per liter, and the body can take 80% of what arrives.

### Four checks

| Check | Limit | What the app says when it fails |
|---|---|---|
| Push on the lungs | 35 mmHg at most | The lungs flood |
| Pressure in the veins | 15 mmHg at most | Blood backs up in the veins |
| Oxygen in the arriving blood | 85% full at least | Used blood goes around again |
| Oxygen the body can take | 250 mL a minute at rest, 2,200 on the stairs | The body runs low on oxygen |

<details>
<summary><b>The numbers behind the model</b></summary>
<br>

| Number | Resting | On the stairs |
|---|:---:|:---:|
| Resistance of the lungs (mmHg per L/min) | 1.5 | 0.9 |
| Resistance of the body (mmHg per L/min) | 18 | 5 |
| Oxygen a person needs (mL a minute) | 250 | 2,200 |

A thin, medium or thick wall pushes with 20, 50 or 95 mmHg. Each vessel and each side of the heart has a resistance of 0.15. Trout, crabs and frogs get 1/24 of a person's oxygen need.

These are round numbers in the normal range for an adult. The [About page](https://anshpatel2007.github.io/whose-heart/#about) gives the source for each one and says which are our own choices.

</details>

<details>
<summary><b>Spoilers: who owns all 4,095 drawings?</b></summary>
<br>

The app matches what the blood does, not how the drawing looks. Every drawing gets exactly one owner.

| Owner | What the blood does | Drawings |
|---|---|---:|
| You | Right side, lungs, left side, body, and around again | 1 |
| Mirror you | The same trip with the sides swapped | 1 |
| Almost you | The human path, plus vessels a person doesn't have | 126 |
| You, before birth | The human path, plus a shortcut past the lungs | 368 |
| Trout | Heart, gills, body | 276 |
| Crab | Heart, body, gills | 276 |
| Frog | One pump feeds the lungs and the body at once | 106 |
| Grasshopper | Heart and body only. Air reaches its tissues another way | 20 |
| Newborn | Two loops that never meet | 2 |
| Galen, a doctor in ancient Rome | Some blood leaves and never comes back | 2,406 |
| Jellyfish | No pump at all | 3 |
| Nobody we know of | Anything else | 510 |

</details>

<details>
<summary><b>What's inside a result code</b></summary>
<br>

A code is 12 characters, such as `40Z8-C12M-89VW`. Each character holds 5 bits, which makes 60.

| Bits | Holds |
|---:|---|
| 3 | Version |
| 1 | First visit, or the redraw two days later |
| 15 | A random number that links one person's two visits |
| 12 | First drawing |
| 12 | Drawing from memory |
| 4 | Tries on the stairs |
| 3 | Tries on the newborn step |
| 1 | Whether they asked to see how a person's heart does it |
| 9 | Check bits (a CRC, x⁹ + x⁴ + 1) |

The check bits catch any single wrong character, and any two neighbors typed in the wrong order. The alphabet leaves out I, L, O and U, so similar characters don't get mixed up. There's no name, date or place in a code.

</details>

<details>
<summary><b>How it fits in one file</b></summary>
<br>

[A 50-line script](scripts/build.mjs) compiles the TypeScript, then packs it with React and two fonts into one HTML page. There's no bundler and no server. The page's security policy blocks it from contacting any website, so what you draw stays on your device.

</details>

## How it's checked

```mermaid
%%{init: {"theme": "base", "themeVariables": {"primaryColor": "#632838", "primaryTextColor": "#FFF5EC", "primaryBorderColor": "#7DB2FF", "lineColor": "#7DB2FF", "clusterBkg": "#2A0C14", "clusterBorder": "#632838", "titleColor": "#FFF5EC", "fontSize": "15px"}}}%%
flowchart TB
  subgraph ci ["On every update"]
    direction TB
    push(["<b>Push to main</b>"]) --> unit["<b>25 tests</b><br>model and codes"]
    unit --> oracle["<b>Second program</b><br>73,710 runs"]
    push --> chromium["<b>Chrome's engine</b><br>visits, offline"]
    push --> webkit["<b>Safari's engine</b><br>visits, offline"]
    oracle --> live(["<b>The live site</b>"])
    chromium --> live
    webkit --> live
  end
```

The site only changes if every check passes.

| Check | Result |
|---|---|
| [Every drawing](tests/circulation.test.ts), with every choice of wall thickness | 36,855 hearts run. 336 drawings can keep a resting person going. Only 32 get that person up the stairs, and all 32 contain the human path |
| [A second program](tests/oracle.py) in Python that shares no code | The app solves for pressures. This one never does. It pushes a little blood around one loop at a time until nothing changes. The two agree on all 73,710 runs, and it caught two small mistakes, now fixed |
| [Shifted numbers](tests/sensitivity.test.ts): the model's pushes, resistances, oxygen needs and limits moved by up to 20%, 200 times | The human heart still worked in 129 versions. In 128 of those, nothing without the human path could climb |
| [Whole visits](tests/browser.mjs) by mouse, touch and keyboard | Pass in both engines at up to four screen sizes, with an [axe](https://github.com/dequelabs/axe-core) accessibility scan of each screen |

When we moved the numbers by up to 30%, other hearts climbed in 8 of the 86 versions where the human heart worked. So the model shows how the idea works. It doesn't measure anyone.

**Ten adults have tried it.** Their comments were positive but short, so they don't show how well the app teaches. The [testing plan](docs/testing.md) was written before anyone tried it, and it says what would change our mind. Results go in the same file.

**An AI practice run, separate from those ten people.** An AI model played the live app as ten made-up adults to look for confusing spots. It can't show learning, because the AI already knew the answer. It found [four things to improve](docs/testing.md#practice-run-with-an-ai-not-people), mostly on small phones.

## For teachers

1. Share [the link](https://anshpatel2007.github.io/whose-heart/) before you teach circulation. Each student ends with a short code.
2. Paste the codes into the [teacher page](https://anshpatel2007.github.io/whose-heart/#teachers) to see which hearts the class drew, with a question to open the lesson.
3. Two days later, send the two-day link from that page so they can draw it once more. Paste those codes too, and see what stuck.

The codes hold no names, and the page reads them on your device. If your classroom has no internet, [download the app as one file](https://github.com/AnshPatel2007/whose-heart/releases/latest) and open it in any modern browser.

## Run it yourself

You need Node 22.18 or newer. The second program also needs Python 3.10 or newer.

```sh
git clone https://github.com/AnshPatel2007/whose-heart.git
cd whose-heart
npm ci
npm start    # builds, then serves http://127.0.0.1:4190
```

| Command | What it does |
|---|---|
| `npm run dev` | Serves the app and rebuilds it when a file changes |
| `npm run build` | Checks types and makes one offline file, `dist/index.html` |
| `npm test` | Tests the model, the matching and the result codes |
| `python tests/oracle.py --all` | Runs the second program on every drawing |
| `npm run test:browser` | Plays the app in a real browser. Run `npx playwright install chromium` first |

<details>
<summary><b>Where things are</b></summary>
<br>

```text
whose-heart
├── src
│   ├── circulation.ts    flow, pressure, oxygen, and what failed
│   ├── owners.ts         matches a drawing to its owner, and holds the text on each card
│   ├── sources.ts        every factual claim and its source
│   ├── session.ts        saved progress and result codes
│   ├── Board.tsx         the drawing board and the moving blood
│   ├── art.ts            the shapes it draws
│   ├── Steps.tsx         the steps, from first drawing to last
│   ├── Guide.tsx         the field guide and its riddles
│   ├── Teacher.tsx       the class view
│   └── About.tsx         numbers, sources and limits
├── tests
│   ├── *.test.ts         the model, the matching and the codes
│   ├── oracle.py         the second program
│   └── browser*.mjs      whole visits in a real browser
├── scripts/build.mjs     packs everything into one HTML file
├── docs/testing.md       the plan for testing with people, and its results
└── .github/workflows     runs the checks, then publishes
```

</details>

## What it leaves out

> [!NOTE]
> This is a teaching model, not medical advice.

It works out steady flow, so it has no heartbeats, no valves opening and closing with each beat, and no carbon dioxide. It treats each side of the heart as one pump. The limits for "the lungs flood" and "blood backs up" are lines we chose. The [About page](https://anshpatel2007.github.io/whose-heart/#about) lists the rest, with every number and source.

## What's next

- [x] Ten hearts, and an owner for every drawing
- [x] A second program that agrees with the first
- [x] Live on phones and laptops, by keyboard, and offline
- [x] Ten adults have tried it
- [ ] Their drawings: first, from memory, and two days later
- [ ] A biology teacher's review of all ten cards
- [ ] One class with the app, one with a labeled diagram, and the same drawing two weeks later

## Credits

Made for [ConstructEd 2026](https://constructed-2026.devpost.com/).

**Art.** Animal silhouettes are from [PhyloPic](https://www.phylopic.org/), all public domain: brown trout by Carlos Cano-Barbacil, blue crab (no name given), red-legged frog by Michael Scroggie from a photograph by John Bettaso, and grasshopper by Andy Wilson. The other drawings were made for this project. Typefaces are Big Shoulders and Atkinson Hyperlegible Next, under the SIL Open Font License.

**AI.** Claude Code, an AI coding tool, helped with research, planning, code, tests and writing. The build script comes from an earlier project made with ChatGPT and Codex. No AI runs in the app, so the same drawing always gets the same result.

<div align="center">
<br>

[MIT license](LICENSE) · [Back to top](#readme)

</div>
