# Asset manifest (v1 — more can be added later via the image-generation tools)

All paths are under `public/assets/`, Vite-served at `/assets/...`.

- `bg_village.jpg` — Level 1 (Gram Banglar Math) tileable paddy-field background with Nakshi Kantha border motif.
- `snake_skin_kantha.jpg` — repeating Nakshi Kantha pattern strip for the snake body texture (tile along segments).
- `pickup_ilish.png` — transparent PNG, Ilish (hilsa fish) pickup icon.
- `pickup_aam.png` — transparent PNG, Aam (mango) pickup icon.
- `pickup_shapla.png` — transparent PNG, Shapla (water lily, rare pickup) icon.
- `hazard_rickshaw.png` — transparent PNG, top-down rickshaw sprite for Level 3 hazard.
- `pickup_doi.png`, `pickup_kathal.png`, `pickup_golden_ilish.png` — transparent PNGs, flat vector game-icon style matching the above.
- `bg_river.jpg` — Level 2 (Boishakhi Nodi) river-festival background: boats, lotus/shapla flowers, riverside stalls, painted Nakshi Kantha embroidery style with matching cream/floral border. Wired in `config.js` Level 2 `bg`.
- `bg_rickshaw.jpg` — Level 3 (Dhakar Rickshaw Goli) Old Dhaka street background: cobblestone alley, rickshaws, shopfronts, same Nakshi Kantha embroidery style with matching border. Wired in `config.js` Level 3 `bg`.
- `pickup_narom_pitha.png`, `pickup_cha.png` — Level 2 pickups, flat vector game-icon style matching the above. (Note: `images_remove_background` on the Narom Pitha render appeared to leave a white background when viewed via a raster preview tool — verified via raw PNG pixel decode that corner pixels are alpha=0/fully transparent same as the known-good `pickup_aam.png`; it renders correctly on the game canvas. If a future agent sees an apparent white background on a "removed" pickup sprite, check pixel alpha directly rather than trusting a preview tool's rendering before regenerating.)
- `pickup_fuchka.png`, `pickup_jhalmuri.png`, `pickup_chingri.png` — Level 3 pickups, same style.
- `pickup_narikel.png` — transparent PNG, split coconut (Narikel) icon, same flat-vector style. Wired into Level 4's pickupTable with `shield: true` (Doi Shield single-use hazard shield, GDD section 6).
- `bg_flood.jpg` — Level 4 (Bonyo Jowar) monsoon-flood background: half-submerged paddy village, muddy floodwater with lily pads/boats on the left transitioning to green land on the right, same painted Nakshi Kantha embroidery border style as the other backgrounds. Wired in `config.js` Level 4 `bg`; the `Level4Flood` hazard module renders its own animated tide-line overlay on top of this at runtime (the static bg is deliberately not fully flooded — the hazard module owns the dynamic water line).

- `bg_sundarbans.jpg` — Level 5 (Sundarbans) mangrove-forest-at-dusk background: winding tidal channel through dense mangrove trees, warm amber sunset, same painted Nakshi Kantha embroidery border style as the other level backgrounds. Wired in `config.js` Level 5 `bg`.
- `hazard_tiger.png` — transparent PNG, Royal Bengal Tiger silhouette (bold black body with burnt-orange stripe cutouts, prowling side-profile pose), used by `Level5_Sundarbans.js`'s patrolling territory zone. Background removal verified via direct PNG alpha-channel decode (corner pixels alpha=0), same verification method as the earlier `pickup_narom_pitha.png` "white preview" gotcha — renders correctly in-game.

- `bg_title.jpg` — dedicated title-screen background (parked rickshaw foreground, paddy-field village behind, warm golden-hour palette, kites in the sky, same Nakshi Kantha embroidery border as the level backgrounds, open sky space at top-center left for the HTML-rendered Bangla logo text to sit over). Drawn by `main.js`'s `render()` in place of `bgImage` specifically while `state === 'menu'`; the HUD (score/lives/level) is also hidden during the menu state now since it was previously showing stale Level 1 text over this background.
- `snake_skin_kantha_teal.jpg`, `snake_skin_kantha_royal.jpg` — two additional Nakshi-Kantha-motif snake-skin texture variants (cool teal/turquoise, and royal purple/magenta/gold respectively), same tileable-strip format as `snake_skin_kantha.jpg`. Wired into `config.js`'s new `SKINS` array (GDD sections 6-7's unlockable-skins system) as `nodi` (unlocked on Level 1 clear) and `rajkonna` (unlocked on Level 2 clear); `default` (the original kantha texture) is always unlocked. Selected/unlocked state persists via the pre-existing `Save.js` `unlockedSkins`/`selectedSkin` fields.

## Still needed (not yet generated)
- None — every level background, every pickup/hazard sprite, the title-screen background, and now 3 snake-skin texture variants all exist. A future agent wanting the full GDD-section-7 "5 skins + secret 6th" set would need 2-3 more skin textures (one per remaining level, plus a score-5000+ Sundarbans secret) — the `SKINS` array in `config.js` and the unlock/select plumbing in `main.js` are already fully generic, so adding more is a config.js-only change (new asset + new `SKINS` entry with the right `unlockLevelIndex`).

Keep a consistent flat, warm, folk-art visual style across everything you generate so the whole game feels cohesive — reference the existing assets' style in your generation prompts.
