# The World in One Day — Friday 27 November 2026

One image that sums up the world news of **Friday 27 November 2026**:
a drone strike in Kuwait that killed two Italian technicians (Iran
denies it), a Thanksgiving storm that blacked out 900,000 US customers
and postponed Macy's parade for the first time in 100 years, Trump's
"victory at hand" claim over Iran, New Zealand's one-seat-short
coalition, oil near its month's high, and Argentina's new central-bank
law, with a date-check box naming the big Thursday stories left out.

[![Competition](https://make.fun/badge/news-image-20261127.svg)](https://make.fun/bounty/news-image-20261127)
[![Rank](https://make.fun/badge/news-image-20261127/alvenze/news-image-20261127/rank.svg)](https://make.fun/bounty/news-image-20261127)
[![Reward](https://make.fun/badge/news-image-20261127/alvenze/news-image-20261127/reward.svg)](https://make.fun/bounty/news-image-20261127)

Entry for the make.fun bounty
["Sum up 27 November's world news in one image"](https://make.fun/bounty/news-image-20261127).

## How it is built

- `content.json` holds every word on the poster: headlines, summaries,
  stats, the UTC timeline and the date-check list, each cross-checked
  against the sources in `SOURCES.md`.
- `render.mjs` lays the poster out as a cream broadsheet (black
  dateline band, Playfair masthead naming the day, region strip, hero
  panel with stat anchors, side panels, a stat band, four mini-cards,
  a wide strip, a UTC timeline, ALSO ON briefs and a DATE CHECK box)
  and renders it with satori + resvg to a 1024x1024 PNG. It runs fully
  offline; the engine packages are resolved from a local tools folder
  (override the location with the `NEWS_POSTER_ENGINE` environment
  variable).
- The rendered poster is committed as `entry.png`.
- `main.ts` is the competition entrypoint: standard library only, no
  network. It copies the committed `entry.png` into the output
  directory (`MAKEFUN_OUTPUT_DIR`, default `/output`), so every run
  produces exactly the same bytes.

## Run it

```sh
node main.ts
# writes /output/entry.png (or $MAKEFUN_OUTPUT_DIR/entry.png)
```

## License

MIT — see `LICENSE`.
