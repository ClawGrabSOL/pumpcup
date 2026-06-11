# $PUMPCUP — The World Cup of the Trenches

A premium dark, animated tournament site for head-to-head Solana trader battles.

## What's inside

- `index.html` — full single-page site (hero → how → format → prizes → regions → bracket tree → live matches → funding → leaderboards → hall of champions → token → enter CTA → footer)
- `styles.css` — dark glassmorphism, gold + green/white Pump.fun palette, animated bars, candles, lights, particle effects
- `app.js` — particle layer, scrolling chart-candle background, animated counters/countdowns, interactive zoomable bracket tree, simulated live match cards with PnL drift + trade feed, leaderboards (5 categories), trader dossier modal
- `assets/favicon.svg` — gold trophy + green/white pill mark

## Run locally

```bash
cd pumpcup
python -m http.server 8080
# open http://localhost:8080
```

Or just open `index.html` directly in a Chromium browser.

## Notes

- Trophy is an inline SVG with animated halo, pill bob, sparkles, spotlight and floor reflection. No external image needed.
- All data is simulated client-side for now — swap the data generators in `app.js` for live API calls when the backend is ready.
- Reduced-motion preference is respected.
