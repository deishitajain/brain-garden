# Brain Garden

One question can lead anywhere. Pick one, play with it for a minute, and leave knowing something you didn't.

**[Open Brain Garden](https://brain-garden-sigma.vercel.app)**

![The garden with every plant grown](docs/garden.png)

## How it works

Each plant is a question, and it starts as an outline. Play with it and it grows. There are eleven so far, with 40 levels between them.

- **Play first, explanation second.** You try to be random while a program guesses your next press. You break into an invented student's account. You start a bank run and stop it by calming one person. Only then do you find out what it means.
- **Dig deeper.** Most questions go down several levels, and the plant's root grows with each one. Every level is one screen on a laptop.
- **Or go sideways.** Every level has a door into a different question. Doors you walk through show up as dotted threads between plants.
- **It comes back.** A day later the plant leans and asks what stayed with you, then after 3, 7, 16, 35 and 90 days. Nobody marks it.

What you find out is kept in a notebook. There is no account and no score. Everything is saved in your browser, and you can keep a copy as a file.

## Run it

Open `index.html` in a browser. There is nothing to install or build. To check the simulations and the timing, with Node 20 or newer:

```sh
node --test
```

| File | What is in it |
| --- | --- |
| `digs/` | One file for each question, plus `parts.js` (shared pieces) and `doors.js` (what leads where) |
| `models.js` | The simulations and sums behind the levels, with tests |
| `plants.js` | Drawing the garden, with a different plant for each question |
| `memory.js` | When a plant comes back, with tests |
| `content.js` | Short notes on single ideas, and the list of games |
| `app.js` | Pages, buttons and saving |
| `example-pack.json` | An example of a file of extra ideas you can add from the notebook |

To add a question, copy a file in `digs/`, give it a plant in `plants.js` and some doors in `doors.js`, and add it to `index.html`.

The sunflower's seeds sit the way real ones do. Seed *n* goes at angle *n* × 137.5° (the golden angle) and distance √*n* from the centre, and it gains seeds each time you remember it.

Results are worked out in your browser as you play, and levels link to their sources. The people, accounts and companies in them are invented. Nothing here is investment advice.

The typeface is Bricolage Grotesque, under the licence in `fonts/`.
