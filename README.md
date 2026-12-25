# Go Fish

A practice site for Literature, the team version of Go Fish (also called Canadian Fish). You are player 1, and bots play everyone else. It runs entirely in the browser, with no API. It can be installed on a phone and works offline.

## Running it

```sh
cd apps/web
pnpm install
pnpm dev
```

Other commands in `apps/web`: `pnpm build` and `pnpm lint`.

The first `pnpm dev` or `pnpm build` needs internet, because it downloads the Chillax font into `public/fonts`. [Its licence](https://www.fontshare.com/licenses/itf-ffl) allows self-hosting but not sharing the files in a public repository, so they are ignored by git.

To run the production build with Docker, use `docker compose up --build` and open http://localhost:5173.

## Installing it on a phone

Put the site online at an `https` address. On Vercel, import the repository and set the root directory to `apps/web`. Then open the address on the phone:

- **iPhone:** in Safari, choose Share, then Add to Home Screen.
- **Android:** in Chrome, open the menu, then choose Install app.

Open the installed app once while online. After that it works offline, and a game in progress is saved on the phone. When a new version is published, the app offers a **Reload** button instead of updating mid-game.

The service worker only runs in the production build. To test it locally, run `pnpm build` and then `pnpm preview`.

## How a game works

1. Choose 4, 6, 8, 10 or 12 players. Odd numbers are your team, even numbers are your opponents. A random player starts.
2. Press **Next** to see who asks whom for which card, then again to see if it was a hit or a miss.
3. On your turn, ask an opponent for a card or claim a half-suit.
4. The game finishes when all eight half-suits are claimed. **End** stops it early and shows everyone's cards.

Past asks are hidden behind **Show history**, so you can practise remembering them.

## Recall check

The **Recall** page trains memory on its own, without a full game. Choose the number of players and how many asks to remember (5, 10, 15 or 20), watch the bots play them, then answer five questions:

- Who has a card that changed hands?
- Which half-suits did a player ask from?
- Who can't have a card that was asked for and missed?

Every answer comes only from the asks you saw. After each one you see the asks that prove it.

### Rules used here

- The 8s are removed, leaving 48 cards in eight half-suits: low (2 to 7) and high (9 to ace) in each suit.
- You can only ask an opponent who has cards left, for a card you don't have, from a half-suit you hold.
- A hit keeps the turn. A miss passes it to the player who was asked.
- You can only claim on your own turn, by naming who holds each of the six cards.

| Claim | Who scores | Next turn |
| --- | --- | --- |
| Every card is right | Claiming team | Same player |
| The team has all six, but a holder is wrong | Nobody | Other team |
| An opponent has one of the cards | Other team | Other team |

If the player due to go has no cards left, a teammate with cards takes the turn.

## Getting better at it

### Tips

These are suggestions, not tested findings.

1. **Track half-suits, not 48 cards.** Start with the ones you hold, since those are the only ones you can ask for.
2. **Picture facts at the seats.** For example, put "high hearts" on player 3, using the circle as a memory palace.
3. **Remember three things per ask.** The asker holds another card in that half-suit, the asker doesn't have that card, and on a miss, neither does the player who was asked.
4. **Prioritise certainties.** After a hit, everyone knows exactly where that card is.
5. **Watch what you reveal.** Tell teammates as much as you can through your asks, without showing opponents every half-suit you hold too early. This is [common strategy advice](https://en.wikipedia.org/wiki/Literature_(card_game)).

Misses are normal. In simulated 6-player games, bots with perfect memory hit about 58% of their asks.

### Research

A quick search in December 2026 found no published research on Literature itself, only rules, strategy tips and [an open-source bot](https://github.com/neelsomani/literature) that learned by playing. Research on remembering cards and on memory training is still useful:

- **Grouping by suit helps.** In a [2025 study of bridge experts](https://pmc.ncbi.nlm.nih.gov/articles/PMC11852315/), sorting hands by suit gave them a clear memory advantage. Sorting by rank had no noticeable effect. The study used bridge hands, not Literature.
- **The memory palace method works for word lists.** In a [Stanford study](https://neuroscience.stanford.edu/node/1025), six weeks of practice greatly improved recall, while working-memory training didn't.
- **Working-memory training is still debated.** A [2021 study](https://www.nature.com/articles/s41598-021-82663-w) found that both approaches can help.

That fits how your hand is laid out: one row per suit, always in the same order (hearts, diamonds, clubs, spades), with low cards on the left and high cards on the right.

## Project structure

```
apps/web/          React, TypeScript, Vite, Tailwind, Zustand
  src/
    lib/
      cards.ts     the deck, half-suits and their order
      game.ts      rules engine
      bot.ts       bot deductions and moves
      recall.ts    recall check rounds and questions
      describe.ts  text for asks, claims and results
    store/         game state
    components/    card table, cards, suit grid, navbar
    pages/         home, rules, play, recall
    tokens.css     colours, fonts and spacing
```

The bots only use their own hand, the public moves and the number of cards each player has. They never look at another player's hand, but they do remember every ask.
