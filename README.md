# TIDEWATCH — Mangrove Estuary Fishing

[![make.fun · best-fishing-game-20261213-1200](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![rank](https://make.fun/badge/best-fishing-game-20261213-1200/sura19/fishinggame-entry-v2/rank.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![reward](https://make.fun/badge/best-fishing-game-20261213-1200/sura19/fishinggame-entry-v2/reward.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)

A complete fishing game in a bright midday mangrove estuary, where the tide runs
everything. Four tides raise and drop the water, open and shut four spots, and
wake different fish — so where you cast, and when, is the game.

## How to play

One control: hold and release (mouse, touch, or Space).

- **Cast** — hold to charge the power meter, release to throw. Far casts reach
  bigger fish, but your rod has a limit until you upgrade it.
- **Bite** — watch the bobber and the shadow circling it. When it dives and the
  **!** flashes, strike fast or the fish spits the hook.
- **Read the fight** — every fish runs a surge/rest rhythm. Hold to reel while it
  rests; ease off while it surges or the tension meter climbs into the snap zone
  and the line breaks. Strong fish leap.
- **Mind the tide** — the tide clock cycles LOW → RISING → HIGH → FALLING.
  The Sandbar Flat fishes at low water, the Mangrove Roots only flood on rising
  and high, the Deep Channel always runs, and the Oyster Rack (unlockable) holds
  golden trevally at high tide. Four tides make a day, then the summary shows
  what the day was worth.
- **The catch is counted** — every fish is weighed, priced and entered in the
  catch log; the panel always shows today's fish, kilos, coins and worth.
- **Eight species**, each drawn as itself: mudskipper, archerfish (black bands),
  estuary puffer (spikes), threadfin (tasting threads), mangrove jack (red),
  queenfish, barramundi (big scales) and the golden trevally.
- **Four baits** (prawn, crab chunk, silver spoon, live mullet) change who bites;
  **gear** — rod, line, reel, three upgrades each — changes cast distance,
  tension headroom and retrieve speed. Buy both in the tackle shop.
- Sound is synthesised with WebAudio: cast whoosh, bobber plop, bite ding, reel
  clicks, leaps, splashes, line snap. `M` mutes. Keys: `1–4` spot, `B` bait, `S` shop.

## Structure

Static files, no build step, no library, no network. Canvas 2D only.

- `game/index.html` — the page and canvas.
- `game/src/main.js` — the day's state machine, hold/release input, line and bobber.
- `game/src/estuary.js` — sky, mangroves, tide-height water, boat and angler.
- `game/src/tide.js` — the four tide phases, four spots, and what bites where.
- `game/src/species.js` — the eight fish: habits, fight patterns, and their drawings.
- `game/src/fight.js` — surge/rest rhythm, tension, leaps, snap or land.
- `game/src/shop.js` — baits and gear, and what each upgrade changes.
- `game/src/catchlog.js` — the counted catch: fish, weight, coins, collection.
- `game/src/hud.js` — tide clock, log panel, meters, title, shop, catch card, summary.
- `game/src/audio.js` — every sound, synthesised.
- `game/src/rng.js` — seeded randomness (`?seed=` replays the same estuary).
- `main.ts` — Node 22 program that copies `game/` + `screenshots/` to the output and
  writes `dossier.json` via `vendor/makefun-game.ts` (the kit's library, unchanged).

Serve `game/` with any static server and open `index.html`.
`?shot=cover|title|shop|rare` poses a reachable state for screenshots.
