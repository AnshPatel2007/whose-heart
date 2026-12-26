# Testing with people

We wrote this plan on December 23, 2026, before anyone outside the project tried the app. If it changes after the first session, the change goes in the log at the bottom.

## Who

At least five adults (18 or older). At least two of them have taken biology or anatomy in college. They're people we know, so they aren't a random sample.

## What each person does

1. Reads the note below and agrees to take part.
2. Opens the app and draws a heart before seeing any explanation. Then goes through the app. This takes about 12 minutes.
3. Presses **Copy my results** at the end and sends us the text. It holds a code and their own answer to "Why does a person need two pumps?"
4. Tells us where they got stuck, if anywhere, and whether they've taken biology or anatomy in college.
5. Two days later, opens the two-day link and draws the heart once more. This takes about 2 minutes.

If we're in the room, we don't explain anything. If someone asks for help, we ask "What would you try?" If they still want help, we help and write that down.

> **The note.** Taking part is optional. You can stop at any time, and nothing depends on it. We don't record your name, your contact details, or any audio or video. The app gives you a code that holds your drawings and how many tries you took. It has nothing in it that says who you are. We'll put the codes and short answers, without names, on a public project page. Please don't take part if you're under 18.

## What we count

A drawing counts as right if it's exactly the human path or its mirror image. The human path with an extra vessel is listed as "Almost you" and doesn't count as right. The app decides this, not us. Only the first drawing at each point counts.

| Question | What we count | What would change our mind |
|---|---|---|
| Does it show what people really think? | Whose heart each person drew first | Everyone draws it right the first time. Then the riddles should become the main activity |
| Do the drawings improve? | Right drawings: first, from memory, and two days later | Fewer than half of the people who started wrong draw it right from memory |
| Can they use the idea? | Tries on the newborn step, and answers that say, in any words, that the lungs need a gentle push and the body a strong one | Fewer than 3 in 5 answers say it |
| Is it easy to use? | People who finished without help | Fewer than 4 in 5 |

We report counts, not percentages. If fewer than five people finish, we say so. If someone doesn't come back after two days, we say that too.

## What this can't tell us

There's no comparison group. If drawings improve, some of that could come from simply having drawn a heart a few minutes earlier. Five people can show us where the app breaks. They can't show how well it teaches.

The next step is a class. One section uses the app before the circulation unit, another studies a labeled diagram for the same time, and both draw the path from memory two weeks later.

## Results

**December 25, 2026.** Ten adults have tried the app. Their comments were short and positive, mostly that it was great. That's encouraging, but it doesn't answer any of the four questions above. We don't have their result codes yet, so we can't say whose heart each person drew first or whether their drawings improved.

## Practice run with an AI, not people

**December 25, 2026.** An AI model (Claude) played the live app, version 1.0.3, as ten made-up adults. It chose each next move after reading what the screen had just said. None of these are real people, and they aren't the ten adults above.

**This says nothing about learning.** The AI already knew the answer and had seen the app's code. It also chose every wrong drawing and every drawing from memory. We used it to look for places where the app confuses people or breaks.

| Made-up person | Device | First drawing | Tries to climb the stairs | Tries on the newborn | From memory |
|---|---|---|---|---|---|
| Retired bus driver, 71 | Laptop, zoomed to 200% | Grasshopper | 6 | 1 | Galen, then fixed it |
| Hospital nurse, 41 | Laptop | You | 2 | 1 | You |
| First-year nursing student, 19 | Phone | Trout | 3 | 2 | You |
| Biology teacher, 52 | Laptop | Mirror you | 1 | 1 | You |
| Accountant, 35 | Laptop | Trout | 4 | 2 | You |
| Line cook, 27 | Small phone | Galen | 6 | 1 | Trout, then asked to see a person's |
| Parent of two, 44 | Tablet | Crab | 3 | 2 | You |
| Electrician, 31 | Phone | Newborn | 2 | 1 | You |
| Office manager, 58 | Laptop, keyboard only | Frog | 4 | 1 | You |
| Delivery driver, 38, second-language reader | Small phone | You, before birth | 3 | 1 | Mirror you |

All ten visits could be finished, with no errors, no sideways scrolling and ten readable result codes. Four used the hint. The tries leave out repeats we caused by reloading the page between rounds.

What it found, and what we changed the same day in version 1.0.4:

1. **On a small phone, the main button covers what matters.** At 360 by 640, the reason a heart failed and the hint both sat below the screen, so it was easy to miss them. *Fixed:* the reason now shows without scrolling, and pressing Hint brings the hint into view.
2. **A right drawing can look wrong.** Eight of the ten had the full human path and were still told "They can't even start." Both walls begin at medium, which is too strong for the lungs. The app only said "The path works" in a hint, and the hint appeared after two tries. *Fixed:* the first failed try now also says "Your path works. Now look at the walls." The app says this only when the drawing has the whole human path and the right walls would get it up the stairs.
3. **At 200% zoom, dragging to the body didn't work without scrolling,** because the body started below the screen. *Fixed:* on short, wide screens the board and the main button now sit side by side, and both fit.
4. **One hint is worded for a single shortcut.** It asked "Which vessel lets blood skip the lungs?" even when the drawing had two. *Fixed:* it now asks "Where can blood skip the lungs?"

Each fix has a test that runs on every update. The ten real adults used the version before these fixes.

## Changes

- December 23, 2026: redrew the heart and the body after feedback that the body looked like a robot. The steps and the counting stayed the same.
- December 23, 2026: fixed the message for drawings where blood never reaches the body, and the top of the stairs, where the climber's head was cut off. The steps and the counting stayed the same.
- December 25, 2026: version 1.0.4 fixes the four problems from the AI practice run. The steps, the model, the result codes and the counting stayed the same.
