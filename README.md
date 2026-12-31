# Brain Garden

Pick a question about money, strategy, maths or systems, and follow it as far down as it goes. What you explore grows a plant. The deeper you dig, the longer its root, and each time you remember the idea later, its flower gains seeds.

**[Open Brain Garden](https://brain-garden-sigma.vercel.app)**

![An example garden with six ideas explored and three digs under way](docs/garden.png)

## How it works

- **Digs** take one question to the bottom, five or six levels down. Every level is a single screen with something to try before it is explained: play a stranger who follows a hidden rule, bet on a coin, break a code, open a road. There are four so far.
- **Paths** are a few questions in a row, where one answer opens the next question. The first starts with a rumour about a bank and ends at Nash equilibrium.
- **Recall** brings an idea back after 1 day, then 3, 7, 16, 35 and 90. If you forget, it goes back to 1 day. Remembering something you only just read doesn't count. If you have dug under an idea, it asks about a different level each time.
- **Bridges** are sentences you write to connect two ideas. They show up as dotted threads between plants. Paths you followed show up as roots.

There is no account and no score. Everything is saved in your browser, and you can keep a copy as a file.

## The flowers

Seeds sit the way they do in a sunflower. Seed *n* goes at angle *n* × 137.5° (the golden angle) and distance √*n* from the centre, which packs them evenly whatever the size. The heads have 13, 21, 34, 55, 89 and 144 seeds, one step for each time you remember the idea. The drawing code is in [`plants.js`](plants.js).

## Run it

Open `index.html` in a browser. There is nothing to install or build. To check the recall timing and the sums behind the digs, with Node 20 or newer:

```sh
node --test
```

| File | What is in it |
| --- | --- |
| `content.js` | Every idea, path and game. Edit this to add your own |
| `holes.js` | The four digs, level by level |
| `models.js` | The simulations and sums behind them |
| `memory.js` | When an idea comes back |
| `plants.js` | Drawing the garden |
| `app.js` | Pages, buttons and saving |
| `example-pack.json` | An example of a file of extra ideas you can add from the Garden page |

The single ideas are short introductions, and the examples in them are made up. The digs link to their sources, and their results are worked out in your browser as you play. Nothing here is investment advice.

The typeface is Bricolage Grotesque, under the licence in `fonts/`.
