// Whose heart did the learner draw? Matching follows what the blood does, not how the drawing looks.
import { bit, canClimb, count, draw, has, loops, reaches, swapSides, vesselsOf, type Drawing, type Part, type Problem, type Run, type Side, type Vessel, type Walls } from './circulation.ts'
import type { SourceId } from './sources.ts'

export const HEARTS = ['you', 'mirror', 'trout', 'crab', 'frog', 'grasshopper', 'newborn', 'before-birth', 'galen', 'jellyfish'] as const
export type HeartId = typeof HEARTS[number]
export type OwnerId = HeartId | 'nobody'

export const YOU = draw('right>lungs lungs>left left>body body>right')
export const MIRROR = swapSides(YOU)
/** One example of each heart. The rest of the matching is in identify(). */
export const EXAMPLE: Record<HeartId, Drawing> = {
  you: YOU,
  mirror: MIRROR,
  trout: draw('right>lungs lungs>body body>right'),
  crab: draw('right>body body>lungs lungs>right'),
  frog: draw('right>lungs lungs>right right>body body>right'),
  grasshopper: draw('right>body body>right'),
  newborn: draw('right>body body>right left>lungs lungs>left'),
  'before-birth': YOU | bit('right', 'body'),
  galen: draw('right>lungs lungs>left left>body'),
  jellyfish: draw('lungs>body body>lungs')
}

export type Card = {
  name: string        // set in very large type
  says: string        // "This is a trout's heart."
  about: string
  ask: string         // the question that points at the next move, never the move itself
  riddle: string      // how the field guide describes it before it's found
  sources: SourceId[]
}
export const CARDS: Record<OwnerId, Card> = {
  you: {
    name: 'You', says: 'This is a human heart.',
    about: 'Every drop goes to the lungs, back to the heart, out to the body, and back to the heart again. Mammals and birds all do it this way.',
    ask: 'Why would one side need a thicker wall than the other?',
    riddle: 'Every drop goes through this heart twice per trip.',
    sources: ['animals', 'heart']
  },
  mirror: {
    name: 'Mirror you', says: 'This is a human heart in a mirror.',
    about: 'The path is right and the sides are swapped. About 1 in 10,000 people really do have mirror-image organs, and it’s usually harmless.',
    ask: 'When someone faces you, which side is their left?',
    riddle: 'The same trip as yours, seen in a mirror.',
    sources: ['mirror']
  },
  trout: {
    name: 'Trout', says: 'This is a trout’s heart.',
    about: 'One push sends blood through the gills and straight on to the body. That limits how much oxygen the body gets, and for a trout it’s enough.',
    ask: 'What could push the blood on after the lungs?',
    riddle: 'Its gills feed its body directly.',
    sources: ['animals', 'need']
  },
  crab: {
    name: 'Crab', says: 'This is a crab’s heart.',
    about: 'Blood reaches the body first, then the gills, then the heart again. Blood also takes this path in people born with one working pump who have had a Fontan operation.',
    ask: 'What could push the blood into the lungs?',
    riddle: 'The body comes first, then the gills.',
    sources: ['crab', 'animals', 'fontan']
  },
  frog: {
    name: 'Frog', says: 'This is a frog’s heart.',
    about: 'One pump feeds the lungs and the body at once, so fresh and used blood meet inside it. A frog also takes in oxygen through its skin.',
    ask: 'How could the lungs and the body each get their own push?',
    riddle: 'One pump feeds the lungs and the body at once.',
    sources: ['animals', 'need']
  },
  grasshopper: {
    name: 'Grasshopper', says: 'This is a grasshopper’s heart.',
    about: 'Its blood only goes around the body. Air reaches its tissues through tiny tubes, so the blood doesn’t need to pick up oxygen.',
    ask: 'Where does this blood pick up oxygen?',
    riddle: 'Its blood never goes looking for air.',
    sources: ['insects', 'animals']
  },
  newborn: {
    name: 'Newborn', says: 'This is a newborn’s heart, and it needs help.',
    about: 'About 1 in 3,846 babies in the US is born with the heart’s two main arteries switched. Blood from the lungs goes back to the lungs. Blood from the body goes back to the body. All of these babies need surgery.',
    ask: 'Both loops are moving. What never meets?',
    riddle: 'Two loops that never meet.',
    sources: ['cdc']
  },
  'before-birth': {
    name: 'You, before birth', says: 'You had this heart once.',
    about: 'Before you were born, shortcuts let blood skip your lungs. They normally close soon after a baby starts to breathe.',
    ask: 'Where can blood skip the lungs?',
    riddle: 'A human heart with a way around the lungs.',
    sources: ['birth']
  },
  galen: {
    name: 'Galen', says: 'This one is an idea, not a heart.',
    about: 'Galen, a doctor in ancient Rome, thought the body used its blood up. That view lasted nearly 1,500 years. Then William Harvey worked out how much a heart pumps, and showed that blood has to come back.',
    ask: 'A heart pumps about 5 liters a minute. Where would it all go?',
    riddle: 'Blood leaves and never comes home.',
    sources: ['harvey', 'aaas', 'output']
  },
  jellyfish: {
    name: 'Jellyfish', says: 'A jellyfish doesn’t have a heart either.',
    about: 'Its body is only a few cell layers thick, so oxygen soaks right in. The pulsing of its body helps move fluid around.',
    ask: 'What would get this blood moving?',
    riddle: 'No heart at all.',
    sources: ['animals']
  },
  nobody: {
    name: 'Nobody', says: 'We don’t know of an animal with this heart.',
    about: 'You may have built something new. Watch where the blood goes.',
    ask: 'Follow one drop. Does it reach the lungs before every trip to the body?',
    riddle: '',
    sources: []
  }
}

export const PART_NAMES: Record<Part, string> = { right: 'right side', left: 'left side', lungs: 'lungs', body: 'body' }
/** "the right side to the lungs" */
export const trip = (v: Vessel) => `the ${PART_NAMES[v.from]} to the ${PART_NAMES[v.to]}`

export type Match = { owner: OwnerId; exact: boolean; note: string }
const SIDES: readonly Side[] = ['right', 'left']
const within = (d: Drawing, shape: Drawing) => (d & shape) === shape

/** Says what differs between this drawing and the owner's own heart. */
function difference(d: Drawing, owner: 'trout' | 'crab' | 'frog' | 'grasshopper'): string {
  const shapes = [EXAMPLE[owner], swapSides(EXAMPLE[owner])]
  const shape = shapes.sort((a, b) => count(d ^ a) - count(d ^ b))[0]
  if (d === shape) return ''
  const extra = vesselsOf(d & ~shape), animal = CARDS[owner].name.toLowerCase()
  if (within(d, shape) && extra.length === 1) return `A ${animal} doesn’t have your vessel from ${trip(extra[0])}.`
  if (has(d, 'right', 'left') !== has(d, 'left', 'right')) return `You sent blood through both sides in a row, so they work like one pump.`
  return `You drew ${count(d)} vessels. A ${animal}’s heart needs ${count(shape)}.`
}

/** Where does blood get stuck when it can't find its way back? */
function stuck(d: Drawing): string {
  const sinks = (['lungs', 'body', 'left', 'right'] as Part[]).filter(p => vesselsOf(d).some(v => v.to === p) && !vesselsOf(d).some(v => v.from === p))
  if (sinks.length) return `In your drawing, blood reaches the ${PART_NAMES[sinks[0]]} and has no way out.`
  const sources = SIDES.filter(p => vesselsOf(d).some(v => v.from === p) && !vesselsOf(d).some(v => v.to === p))
  if (sources.length) return `In your drawing, nothing brings blood back to the ${PART_NAMES[sources[0]]}.`
  return 'In your drawing, some blood leaves and can’t get back to where it started.'
}

/** Every drawing except a blank one gets exactly one owner. */
export function identify(d: Drawing): Match {
  const found = (owner: OwnerId, note = '', exact = !note): Match => ({ owner, exact, note })
  const touches = (...parts: Part[]) => vesselsOf(d).some(v => parts.includes(v.from) || parts.includes(v.to))
  if (!touches('right', 'left')) return found('jellyfish')
  if (loops(d) !== d) return found('galen', stuck(d), true)

  for (const [owner, shape] of [['you', YOU], ['mirror', MIRROR]] as const) if (within(d, shape)) {
    if (d === shape) return found(owner)
    const [toLungs, toBody]: Side[] = owner === 'you' ? ['right', 'left'] : ['left', 'right']
    const extra = d & ~shape, skips = extra & (bit(toLungs, 'body') | bit('body', toBody))
    if (skips) return found('before-birth', extra === skips ? '' : 'You drew a few more vessels than a baby has before birth.')
    return found(owner, extra && count(extra) === 1
      ? `A person doesn’t have your extra vessel from ${trip(vesselsOf(extra)[0])}.`
      : `You drew ${count(d)} vessels. A person needs 4 of them.`)
  }
  if (!touches('body')) return found('nobody', 'Your blood never reaches the body.')
  if (!touches('lungs')) return found('grasshopper', difference(d, 'grasshopper'))
  if (!reaches(d, 'lungs', 'body') || !reaches(d, 'body', 'lungs')) return found('newborn')
  const straightOut = has(d, 'lungs', 'body'), straightBack = has(d, 'body', 'lungs')
  if (straightOut && straightBack) return found('nobody')
  if (straightOut) return found('trout', difference(d, 'trout'))
  if (straightBack) return found('crab', difference(d, 'crab'))
  return found('frog', difference(d, 'frog'))
}

/** Exactly the human path, or its mirror image. Nothing missing and nothing extra. */
export const isHuman = (d: Drawing) => d === YOU || d === MIRROR
/** The human path with extra vessels. Close, but it never counts as a human heart. */
export const isAlmost = ({ owner, exact }: Match) => !exact && (owner === 'you' || owner === 'mirror')
/** The human path is there and only the walls are off, so a failed climb isn't about the vessels. */
export const pathWorks = (d: Drawing) => ['you', 'mirror'].includes(identify(d).owner) && canClimb(d) !== null
export const ALMOST = { name: 'Almost you', ask: 'Follow one drop through an extra vessel. What does it miss?' }

/** The card for a drawing. One that only comes close is never called the real thing. */
export function cardFor(m: Match): Card {
  const card = CARDS[m.owner]
  if (m.exact || m.owner === 'nobody') return card
  const says = card.says.replace('This is a', 'This is closest to a').replace('You had this heart once', 'You once had a heart like this')
  return isAlmost(m) ? { ...card, ...ALMOST, says, about: '' } : { ...card, says }
}
/** The field guide card a drawing unlocks. */
export const unlocks = (d: Drawing): OwnerId => { const m = identify(d); return isAlmost(m) ? 'nobody' : m.owner }

type Words = { title: string; text: string }
const PROBLEMS: Record<Problem, Words> = {
  still: { title: 'The heart runs dry', text: 'Blood isn’t coming back, so there’s nothing left to pump.' },
  'lungs-flood': { title: 'The lungs flood', text: 'The push is too strong for them, and fluid leaks in.' },
  'veins-back-up': { title: 'Blood backs up in the veins', text: 'It’s piling up after the body, with nothing to push it on.' },
  stale: { title: 'Used blood goes around again', text: 'Too much of the blood reaching the body hasn’t been back to the lungs.' },
  'too-little': { title: 'The body runs low on oxygen', text: 'Blood is moving too slowly to bring the body what it needs.' }
}
const NO_PUMP: Words = { title: 'Nothing moves', text: 'Without a heart, nothing pushes the blood along.' }
const LEFT_OUT: Words = { title: 'Nothing reaches the body', text: 'Blood keeps moving, but the body never gets any.' }

/** Plain words for what went wrong, matching what the board shows. When the body gets no blood, that depends on whether any is moving elsewhere. */
export function whatWentWrong(r: Run, d: Drawing): Words {
  const still = r.vessels.some(f => f >= .05) ? LEFT_OUT : identify(d).owner === 'jellyfish' ? NO_PUMP : PROBLEMS.still
  const [first, ...rest] = r.problems.map(p => p === 'still' ? still : PROBLEMS[p])
  return { title: first.title, text: first.text + (rest.length ? ' Also: ' + rest.map(x => x.title[0].toLowerCase() + x.title.slice(1)).join(', ') + '.' : '') }
}

/** A push in the right direction that depends on what the learner has built. */
export function nudge(d: Drawing, walls: Walls): string {
  const m = identify(d), { owner } = m
  if (isAlmost(m) && !canClimb(d)) return 'You have every vessel a person needs, and something extra. ' + ALMOST.ask
  if (owner === 'you' || owner === 'mirror') {
    const toLungs = owner === 'you' ? walls.right : walls.left, toBody = owner === 'you' ? walls.left : walls.right
    if (toLungs !== 'thin') return 'The path works. Look at the side that pushes into the lungs. How gentle can it be?'
    if (toBody !== 'thick') return 'The lungs are safe. Now look at the side that pushes to the whole body.'
    return 'The path and the walls are right. Is an extra vessel letting blood take a shortcut?'
  }
  if (owner === 'trout' || owner === 'crab') {
    const idle = SIDES.some(s => !vesselsOf(d).some(v => v.from === s))
    return CARDS[owner].ask + (idle ? ' One side of the heart isn’t doing anything yet.' : '')
  }
  return CARDS[owner].ask
}

/** Real names, keyed by vessel, for a finished human heart. */
export function vesselNames(d: Drawing): Partial<Record<string, string>> {
  const [toLungs, toBody]: Side[] = within(d, YOU) ? ['right', 'left'] : ['left', 'right']
  return {
    [toLungs + '>lungs']: 'Pulmonary arteries',
    ['lungs>' + toBody]: 'Pulmonary veins',
    [toBody + '>body']: 'Aorta',
    ['body>' + toLungs]: 'Venae cavae'
  }
}

/** Every legal single swap for the newborn: exchange where two vessels end. */
export function swapEnds(d: Drawing, a: Vessel, b: Vessel): Drawing | null {
  if (a.from === b.to || b.from === a.to) return null // a part can't feed itself
  return (d & ~bit(a.from, a.to) & ~bit(b.from, b.to)) | bit(a.from, b.to) | bit(b.from, a.to)
}
