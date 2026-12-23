"""A second opinion on the blood-flow model. Needs Python 3.10+ and Node, and no pip packages.

The app solves for pressures and lets valves swing open and shut. This version never solves for pressures.
It pushes a little blood around one closed loop at a time, and stops when no loop wants more or less.
Both should settle on the same flow in every vessel.

    python tests/oracle.py          the named hearts and 4,000 random drawings (a few seconds)
    python tests/oracle.py --all    every drawing with every pair of walls (under a minute)
"""
import json
import random
import subprocess
import sys
from concurrent.futures import ProcessPoolExecutor
from itertools import permutations, product
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
PARTS = ['right', 'left', 'lungs', 'body']
VESSELS = [(a, b) for a in PARTS for b in PARTS if a != b]
PUSH = {'thin': 20, 'medium': 50, 'thick': 95}
TUBE, FILLING, CARRIES, FULL, CAN_USE = .15, 5, 200, .98, .8
LUNG_LIMIT, VEIN_LIMIT, FRESH_LIMIT = 35, 15, .85
LOADS = {'rest': (1.5, 18, 250), 'stairs': (.9, 5, 2200)}
STILL = 1e-3

ALL_LOOPS = [loop for size in (2, 3, 4) for loop in permutations(PARTS, size) if loop[0] == min(loop, key=PARTS.index)]


def loops_in(vessels):
    pairs = [(loop, list(zip(loop, loop[1:] + loop[:1]))) for loop in ALL_LOOPS]
    return [(loop, steps) for loop, steps in pairs if all(s in vessels for s in steps)]


def flows(vessels, push, resist):
    """Flow in every vessel, found one loop at a time."""
    loops = loops_in(vessels)
    in_loop = [0.0] * len(loops)
    vessel = dict.fromkeys(vessels, 0.0)
    part = dict.fromkeys(PARTS, 0.0)
    for _ in range(60000):
        biggest = 0.0
        for i, (stops, steps) in enumerate(loops):
            # What the pumps on this loop give, minus what the loop costs right now.
            spare = sum(push[p] - resist[p] * part[p] for p in stops) - TUBE * sum(vessel[s] for s in steps)
            stiffness = sum(resist[p] for p in stops) + TUBE * len(steps)
            new = max(0.0, in_loop[i] + spare / stiffness)
            change = new - in_loop[i]
            if change:
                in_loop[i] = new
                for s in steps:
                    vessel[s] += change
                for p in stops:
                    part[p] += change
                biggest = max(biggest, abs(change))
        if biggest < 1e-11:
            return vessel, part
    raise RuntimeError('did not settle')


def solve(vessels, walls, load):
    lungs, body, need = LOADS[load]
    push = {'right': PUSH[walls[0]], 'left': PUSH[walls[1]], 'lungs': 0, 'body': 0}
    resist = {'right': TUBE, 'left': TUBE, 'lungs': lungs, 'body': body}
    vessel, part = flows(vessels, push, resist)

    # Walk along the moving blood to get each pressure from the last one.
    pressure = {}
    def walk(node, value):
        if node in pressure:
            return
        pressure[node] = value
        name, end = node
        if part[name] > STILL:
            gain = push[name] - resist[name] * part[name]
            walk((name, 'out'), value + gain) if end == 'in' else walk((name, 'in'), value - gain)
        for (a, b), q in vessel.items():
            if q > STILL and end == 'out' and a == name:
                walk((b, 'in'), value - TUBE * q)
            if q > STILL and end == 'in' and b == name:
                walk((a, 'out'), value + TUBE * q)

    def above_filling(node):
        if part[node[0]] <= STILL:
            return 0.0
        pressure.clear()
        walk(node, 0.0)
        return FILLING - min(pressure[p, 'in'] for p in ('right', 'left') if (p, 'in') in pressure)

    lung_pressure, vein_pressure = above_filling(('lungs', 'in')), above_filling(('body', 'out'))

    # Oxygen: four unknowns, one for the blood leaving each part.
    def leaving(empty):
        rows = []
        for i, p in enumerate(PARTS):
            row = [0.0] * 5
            row[i] = 1.0
            if p == 'lungs' and part[p] > STILL:
                row[4] = FULL
            elif part[p] > STILL and not (p == 'body' and empty):
                for (a, b), q in vessel.items():
                    if b == p:
                        row[PARTS.index(a)] -= q / part[p]
                if p == 'body':
                    row[4] = -need / (part[p] * CARRIES)
            rows.append(row)
        for i in range(4):
            top = max(range(i, 4), key=lambda k: abs(rows[k][i]))
            rows[i], rows[top] = rows[top], rows[i]
            if abs(rows[i][i]) < 1e-12:
                return None
            for k in range(4):
                if k != i:
                    c = rows[k][i] / rows[i][i]
                    rows[k] = [x - c * y for x, y in zip(rows[k], rows[i])]
        return {p: rows[i][4] / rows[i][i] for i, p in enumerate(PARTS)}

    out = leaving(False)
    if out is None or out['body'] < 0:
        out = leaving(True)
    arriving = sum(q * out[a] for (a, b), q in vessel.items() if b == 'body') / part['body'] if part['body'] > STILL else 0.0
    oxygen = part['body'] * CARRIES * arriving * CAN_USE

    if part['body'] <= STILL:
        problems = ['still']
    else:
        problems = [name for name, bad in [
            ('lungs-flood', lung_pressure > LUNG_LIMIT), ('veins-back-up', vein_pressure > VEIN_LIMIT),
            ('stale', arriving < FRESH_LIMIT), ('too-little', oxygen < need)] if bad]
    return dict(vessels=[vessel.get(v, 0.0) for v in VESSELS], lungPressure=lung_pressure, veinPressure=vein_pressure, arriving=arriving, oxygen=oxygen, problems=problems)


def from_app(cases):
    script = """
      import { readFileSync } from 'node:fs'
      import { run, REST, STAIRS } from './src/circulation.ts'
      const cases = JSON.parse(readFileSync(0, 'utf8'))
      console.log(JSON.stringify(cases.map(([d, right, left, load]) => run(d, { right, left }, load === 'rest' ? REST : STAIRS))))"""
    out = subprocess.run(['node', '--input-type=module', '-e', script], cwd=ROOT, input=json.dumps(cases), text=True, capture_output=True, encoding='utf-8')
    if out.returncode:
        raise RuntimeError(out.stderr)
    return json.loads(out.stdout)


def mask(text):
    return sum(1 << VESSELS.index(tuple(v.split('>'))) for v in text.split())


NAMED = {
    'you': 'right>lungs lungs>left left>body body>right', 'mirror': 'left>lungs lungs>right right>body body>left',
    'trout': 'right>lungs lungs>body body>right', 'crab': 'right>body body>lungs lungs>right',
    'frog': 'right>lungs lungs>right right>body body>right', 'grasshopper': 'right>body body>right',
    'newborn': 'right>body body>right left>lungs lungs>left', 'before birth': 'right>lungs lungs>left left>body body>right right>body',
    'galen': 'right>lungs lungs>left left>body', 'jellyfish': 'lungs>body body>lungs'
}


def compare(cases):
    """Returns the cases that differ, and the app's own answers."""
    unlike, answers = [], from_app(cases)
    for case, app in zip(cases, answers):
        d, right, left, load = case
        mine = solve([v for i, v in enumerate(VESSELS) if d >> i & 1], (right, left), load)
        gaps = [abs(a - b) for a, b in zip(mine['vessels'], app['vessels'])]
        near = max(gaps) < 1e-3 and all(abs(mine[k] - app[k]) < tol for k, tol in [('lungPressure', .02), ('veinPressure', .02), ('arriving', 1e-3), ('oxygen', 1)])
        if not near or mine['problems'] != app['problems']:
            unlike.append((case, mine, app))
    return unlike, answers


def stop_if(unlike, total):
    for case, mine, app in unlike[:5]:
        print('DIFFERENT', case, '\n  python', mine, '\n  app   ', {k: app[k] for k in mine})
    if unlike:
        sys.exit(f'{len(unlike)} of {total} disagree')


def everything():
    """Every drawing, every pair of walls, resting and on the stairs."""
    walls = list(product(PUSH, PUSH))
    parts = [[(d, *w, load) for d in range(start, 4096, 8) if d for w in walls for load in LOADS] for start in range(8)]
    works = {load: set() for load in LOADS}
    with ProcessPoolExecutor(8) as pool:
        for cases, (unlike, answers) in zip(parts, pool.map(compare, parts)):
            stop_if(unlike, len(cases))
            for (d, right, left, load), app in zip(cases, answers):
                if app['works']:
                    works[load].add((d, right, left))
    climbs = {d for d, right, left in works['stairs'] if (d, right, left) in works['rest']}
    path = [mask(NAMED['you']), mask(NAMED['mirror'])]
    assert all(any(d & p == p for p in path) for d in climbs)
    print(f"All {sum(map(len, parts)):,} runs agree. {len({d for d, *_ in works['rest']})} drawings work at rest. {len(climbs)} can climb the stairs, and all of those contain the human path.")


def main():
    pick = random.Random(2026)
    walls = list(product(PUSH, PUSH))
    cases = [(mask(text), *w, load) for text in NAMED.values() for w in walls for load in LOADS]
    named = len(cases)
    cases += [(pick.randrange(1, 4096), *pick.choice(walls), pick.choice(list(LOADS))) for _ in range(4000)]
    stop_if(compare(cases)[0], len(cases))
    print(f'{named} runs of the ten named hearts and {len(cases) - named} random drawings: same flows, pressures, oxygen and problems.')


if __name__ == '__main__':
    everything() if '--all' in sys.argv else main()
