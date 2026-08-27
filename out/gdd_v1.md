# NAAGIN'R DESH ("Land of the Serpent") — Game Design Document v1

## 1. Title + Pitch
**Naagin'r Desh** (নাগিনীর দেশ) — a modern, feature-rich evolution of classic Snake, reimagined as a journey of a folk-art river serpent across five iconic Bangladeshi landscapes, eating regional delicacies, dodging real hazards (rickshaws, monsoon flood, a prowling Royal Bengal Tiger), and growing more ornately patterned (Nakshi Kantha / rickshaw-art style) with every level.

**Hook**: "Your snake isn't just a line — it's a living piece of Bengali folk art, slithering from a paddy-field village all the way to the Sundarbans and the sea, and every pickup is something you'd actually find on a Bangladeshi table."

## 2. Core Loop
- Moment-to-moment: classic grid-based snake movement (arrow keys / WASD / swipe on mobile), eat pickups to grow, avoid self-collision and level-specific hazards.
- Run-to-run: 5 themed levels, each with its own hazard set, pickup table, and win condition (reach a length/score target to advance). Session length: 3-8 minutes per level, ~20-30 min for a full run. Progress (best level reached, high score, unlocked cosmetic snake skins) saved to localStorage.

## 3. Core Mechanics
- **Grid**: 24x16 cells, cell size 32px (768x512 canvas, scales responsively).
- **Base speed**: 6 moves/sec at level start, +0.4 moves/sec every 5 pickups eaten (capped at 12 moves/sec).
- **Growth**: standard pickups add 1 segment; rare pickups add 1 segment + bonus score; a "Golden Ilish" (rare, ~4% spawn chance) adds 3 segments + big score + triggers a 3-second slow-motion "hilsha shimmer" visual flourish.
- **Lives**: 3 per run. Colliding with self, a wall (levels 1-3 are walled; levels 4-5 wrap/wraparound with hazard zones instead), or a hazard costs 1 life and resets the snake to length 3 at a safe spawn point, keeping accumulated score.
- **Level win condition**: reach a target score (Level 1: 500, Level 2: 900, Level 3: 1400, Level 4: 2000, Level 5: endless — score attack for the leaderboard).

## 4. Skill Expression
- Route-planning around hazards that move on their own timers (rickshaws, tiger patrol path, flood tide line) — good players read hazard patterns, not just react.
- Risk/reward: rare pickups (Golden Ilish, Doi Shield) often spawn near hazards — a skilled player detours efficiently instead of over-cautiously avoiding the whole zone.
- Tight-space self-management as the snake grows long, especially in Level 3 (Dhaka street, narrower safe lanes between rickshaw tracks) and Level 5 (Sundarbans, tiger denies large sections of the grid at a time).

## 5. Levels (progression = a journey across Bangladesh)

1. **Gram Banglar Math (Village Paddy Field)** — tutorial level. Lush green paddy-field grid bordered with a Nakshi Kantha embroidery pattern. No moving hazards, just walls. Pickups: Aam (mango), Doi (yogurt), Kathal (jackfruit).
2. **Boishakhi Nodi (Pohela Boishakh River Race)** — a river current visual sweeps across the background; boats scroll past as pure decoration (non-hazard) to sell the festival mood. Introduces one moving hazard: a slow current-drift zone that nudges the snake's next input by one cell if it's standing in flowing water tiles. Pickups: Ilish (hilsa fish), Narom Pitha (rice cake), Cha (tea, gives brief speed boost).
3. **Dhakar Rickshaw Goli (Dhaka Rickshaw Alley)** — busy street grid with 3-4 rickshaws moving on fixed back-and-forth lanes (instant hazard on contact). Colorful rickshaw-art wall borders. Pickups: Fuchka, Jhalmuri, Chingri (prawn) — street-food themed.
4. **Bonyo Jowar (Monsoon Flood)** — the play area's safe zone slowly shrinks and reshuffles as a rising "flood tide" line sweeps in from one edge on a timer, forcing route replanning. Pickups: Shapla (water lily, rare/high value — national flower), coconut, more Ilish.
5. **Sundarbans (endless/score-attack finale)** — no walls (wraparound edges), but a Royal Bengal Tiger silhouette patrols a subset of the grid on a readable patrol path/timer; entering its zone while it's "looking" costs a life. Endless scoring for leaderboard bragging rights. All pickup types can appear here at increased rarity/value.

## 6. Pickup Item Table (visual + mechanical variety)
| Item | Rarity | Effect |
|---|---|---|
| Aam (mango) | common | +1 segment, +10 score |
| Doi (yogurt) | common | +1 segment, +10 score |
| Kathal (jackfruit) | common | +1 segment, +15 score (bigger sprite) |
| Ilish (hilsa fish) | uncommon | +1 segment, +25 score |
| Narom Pitha (rice cake) | uncommon | +1 segment, +20 score |
| Cha (tea) | uncommon | +1 segment, +15 score, **+2 moves/sec for 4 seconds** |
| Fuchka / Jhalmuri | uncommon | +1 segment, +20 score |
| Chingri (prawn) | uncommon | +1 segment, +25 score |
| Narikel (coconut) | uncommon | +1 segment, +20 score, **1 hazard-hit shield** (Doi Shield-style, single use) |
| Shapla (water lily) | rare (~8%) | +2 segments, +60 score, brief screen bloom |
| Golden Ilish | rare (~4%) | +3 segments, +120 score, 3s slow-mo shimmer |

Cosmetic unlock: every level cleared unlocks a new Nakshi-Kantha-pattern snake skin, purely visual, selectable from a title-screen menu, saved in localStorage.

## 7. Progression & Depth
- Persistent high score + best level reached (localStorage).
- 5 unlockable snake skins (one per level clear), plus a secret 6th skin for reaching score 5000+ in Level 5 endless mode.
- Difficulty knob to tune LAST: hazard timing windows (rickshaw speed, tiger patrol speed, flood advance rate) — start generous, tighten only after the core feel is solid.

## 8. Juice & Polish List
- Snake body renders as a continuously-updating patterned ribbon (Nakshi Kantha motif texture mapped along the segments, not flat color), head sprite with a subtle idle "tongue flick" animation loop.
- Eating a pickup: small particle burst in a color matching the item, a satisfying synthesized "pop"/chime (Web Audio, distinct per rarity tier — common = short blip, rare = a brief folk-instrument-style flourish).
- Screen-shake + red flash + short synthesized "thud" on hazard hit.
- Ambient background: gentle parallax on the level's backdrop art; Level 2's river current has a subtle animated shimmer; Level 4's flood tide is a visibly animated advancing line with a ripple shader-like gradient.
- Title screen: warm palette (terracotta red / paddy green / marigold yellow — rickshaw-art colors), Bangla-script game title with an English subtitle, animated snake demo slithering across the menu background.
- Level-clear transition: brief animated "postcard" showing the next level's landmark with a one-line Bangla+English caption.

## 9. Input & Controls
- Desktop: Arrow keys or WASD for direction, Space to pause/resume, Enter to confirm menus.
- Mobile/touch: swipe gestures for direction (implement early — this is a casual game, mobile reach matters), on-screen pause button.
- Why: matches genre convention (zero learning curve), swipe support is close to mandatory for a casual snake game's real audience.

## 10. Rendering & Architecture Plan
Vite + vanilla ES modules, Canvas2D rendering (no WebGL needed at this scope), same overall shape as a typical small game project:

- `index.html` — canvas + minimal DOM overlay for menus/HUD text.
- `src/main.js` — game loop (fixed-timestep update, requestAnimationFrame render), state machine (menu → playing → paused → level-clear → game-over).
- `src/config.js` — grid size, speeds, scoring table, level definitions (data-driven, not hardcoded per-level logic where avoidable).
- `src/core/Grid.js` — grid coordinate helpers, collision queries.
- `src/core/Snake.js` — snake segment list, movement, growth, self-collision, skin-pattern rendering.
- `src/core/PickupManager.js` — spawn table per level (data-driven from config), rarity rolls, render.
- `src/levels/Level1_Village.js` ... `Level5_Sundarbans.js` — each exports a hazard-behavior module (update + render) sharing a common interface (`init(config)`, `update(dt, snake)`, `render(ctx)`, `checkHazardCollision(snakeHead)`); main.js just calls the interface, doesn't know level-specific details.
- `src/systems/Camera.js` — mostly static/letterboxed for this genre, but handles responsive canvas scaling.
- `src/systems/Particles.js` — small reusable particle burst system for pickup/hazard feedback.
- `src/audio/Synth.js` — Web Audio synthesis for all SFX (no audio asset files), distinct per pickup rarity tier and per hazard hit.
- `src/state/Save.js` — localStorage: high score, best level, unlocked skins, selected skin.
- `src/ui/HUD.js` — score, lives, level name, current speed indicator.
- `src/ui/Menu.js` — title screen, skin selector, level-clear postcard transition, game-over screen.
- Data flow: config.js is the single source of truth for tunable numbers (speeds, scores, spawn rates) so balancing doesn't require touching game logic files.
- Save format: `{ highScore, bestLevel, unlockedSkins: string[], selectedSkin: string }` as a single localStorage JSON blob.

## 11. Milestone Plan (build order — each independently testable)
1. **Vertical slice**: grid + snake movement + self-collision + one pickup type + score, Level 1 backdrop only, no art assets yet (procedural placeholder shapes fine). Confirm core feel is fun before anything else.
2. Wire in real art assets (snake skin texture, pickup sprites, Level 1 background) once vertical slice feels good.
3. Full pickup table + rarity system for Level 1.
4. Levels 2-3 with their specific hazards (river drift, rickshaws).
5. Levels 4-5 with their hazards (flood tide, tiger patrol) + endless mode.
6. Save system, skin unlocks, skin selector menu.
7. Full juice pass (particles, screen shake, audio, transitions) across all levels.
8. Mobile swipe controls + responsive canvas scaling.
9. Final playtest/balance pass, then deploy.

## 12. Risks
1. **Cultural authenticity landing flat/generic** — mitigate by being specific and concrete (named real dishes/places/festivals, not vague "ethnic" reskinning) and having a human (the user) sanity-check the final art/copy before wide sharing.
2. **Scope creep across 5 levels with unique hazards** — mitigate via the shared level-module interface (step 5 of the architecture) so each new level is additive, not a rewrite; cut a level's hazard complexity rather than the level itself if time runs short.
3. **Snake movement feel (the genre's make-or-break detail) getting mushy** — mitigate by nailing input buffering (queue the next direction, don't drop rapid key presses) and fixed-timestep movement early, in milestone 1, before any art or level work — this is the one thing worth extra iteration time.

**Difficulty knob to tune last**: hazard timing windows (rickshaw speed, tiger patrol cadence, flood advance rate).
