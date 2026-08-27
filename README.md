# নাগিনীর দেশ — Naagin'r Desh

A Bangladeshi-themed take on Snake, built with vanilla JS + Canvas and bundled with Vite.
Eat, grow, don't bite yourself — across five levels of rural Bangladesh.

**▶ Play: https://jubakijresource.github.io/naaginr-desh/**

## Levels

1. **Gram Banglar Math** — the village field, where it starts.
2. **Nodi** — the river.
3. **Rickshaw** — dodge traffic in the city.
4. **Bonna** — the flood.
5. **Sundarbans** — endless score-attack finale, with a tiger on patrol.

## Play

Arrow keys or WASD to move. Space/Enter to start. Eat pickups to grow and score:
**Cha** grants a temporary speed boost, **Doi** grants a shield, and the rare
**Golden Ilish** is worth the risk. Clearing levels unlocks new snake skins,
selectable from the title screen.

Progress and high scores persist in `localStorage`.

## Development

```bash
npm install
npm run dev      # dev server
npm run build    # production build to dist/
npm run preview  # preview the build
```

## Deployment

The build uses a relative base (`vite.config.js`), so `dist/` can be served from any
subpath. It is published to GitHub Pages from the `gh-pages` branch.

## Documentation

- [`out/gdd_v1.md`](out/gdd_v1.md) — the game design document
- [`out/ASSETS.md`](out/ASSETS.md) — asset inventory
- [`out/HANDOFF.md`](out/HANDOFF.md) — implementation notes and remaining work
