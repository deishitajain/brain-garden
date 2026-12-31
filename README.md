# Brain Garden

One question can lead anywhere. Pick one and play with it for a minute.

**[Open Brain Garden](https://brain-garden-sigma.vercel.app)**

![The map of questions, with some of them played](docs/map.png)

## How it works

Every circle on the map is a question you can play with. There are eleven so far, with 40 levels between them.

- **Play first, explanation second.** You try to be random while a program guesses your next press. You break into an invented student's account. You start a bank run and stop it by calming one person. Only then do you find out what it means.
- **Go deeper.** Most questions have several levels, and each one you do adds a ring to its circle. Every level is one screen on a laptop.
- **Or go sideways.** Every level also leads to a different question. The ones you follow become orange lines on the map.
- **It comes back.** A day later the question fades and you can check what stuck, then after 3, 7, 16, 35 and 90 days. Nobody marks it.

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
| `map.js` | Drawing the map, with a small figure for each question |
| `memory.js` | When a question comes back, with tests |
| `content.js` | Short notes on single ideas, and the list of games |
| `app.js` | Pages, buttons and saving |
| `example-pack.json` | An example of a file of extra ideas you can add from the notebook |

To add a question, copy a file in `digs/`, give it a figure and a place in `map.js` and some doors in `doors.js`, and add it to `index.html`.

The figures are worked out, not drawn by hand. *Share or take?* is the sharing game on a grid, 13 rounds after one player starts taking (Nowak and May, 1992). *Share a secret out loud?* joins every point on a clock to three times itself. *How much to bet?* is nine runs of the same coin.

Results are worked out in your browser as you play, and levels link to their sources. The people, accounts and companies in them are invented. Nothing here is investment advice.

The typeface is Archivo, under the licence in `fonts/`.
