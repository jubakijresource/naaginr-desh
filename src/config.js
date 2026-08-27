// Single source of truth for tunable numbers (GDD section 3, 6, 10).

export const GRID_COLS = 24;
export const GRID_ROWS = 16;
export const CELL_SIZE = 32;
export const CANVAS_W = GRID_COLS * CELL_SIZE; // 768
export const CANVAS_H = GRID_ROWS * CELL_SIZE; // 512

export const START_LENGTH = 3;
export const START_MOVES_PER_SEC = 6;
export const MAX_MOVES_PER_SEC = 12;
export const SPEED_STEP = 0.4; // per N pickups eaten
export const SPEED_STEP_EVERY = 5; // pickups

export const START_LIVES = 3;

export const LEVELS = [
  {
    id: 'level1',
    name: 'Gram Banglar Math',
    subtitle: 'Village Paddy Field',
    scoreTarget: 500,
    walled: true,
    bg: '/assets/bg_village.jpg',
    pickupTable: [
      { id: 'aam', name: 'Aam', sprite: '/assets/pickup_aam.png', rarity: 'common', weight: 45, growth: 1, score: 10, color: '#f6c945' },
      { id: 'doi', name: 'Doi', sprite: '/assets/pickup_doi.png', rarity: 'common', weight: 35, growth: 1, score: 10, color: '#f5f0e1' },
      { id: 'kathal', name: 'Kathal', sprite: '/assets/pickup_kathal.png', rarity: 'common', weight: 12, growth: 1, score: 15, color: '#8fae1b' },
      { id: 'shapla', name: 'Shapla', sprite: '/assets/pickup_shapla.png', rarity: 'rare', weight: 6, growth: 2, score: 60, color: '#e888c6' },
      { id: 'golden_ilish', name: 'Golden Ilish', sprite: '/assets/pickup_golden_ilish.png', rarity: 'rare', weight: 2, growth: 3, score: 120, color: '#ffd700', golden: true },
    ],
  },
  {
    id: 'level2',
    name: 'Boishakhi Nodi',
    subtitle: 'Pohela Boishakh River Race',
    scoreTarget: 900,
    walled: true,
    bg: '/assets/bg_river.jpg',
    hazard: 'river',
    pickupTable: [
      { id: 'ilish', name: 'Ilish', sprite: '/assets/pickup_ilish.png', rarity: 'uncommon', weight: 30, growth: 1, score: 25, color: '#a9c9e8' },
      { id: 'narom_pitha', name: 'Narom Pitha', sprite: '/assets/pickup_narom_pitha.png', rarity: 'uncommon', weight: 30, growth: 1, score: 20, color: '#f5e6c8' },
      { id: 'cha', name: 'Cha', sprite: '/assets/pickup_cha.png', rarity: 'uncommon', weight: 30, growth: 1, score: 15, color: '#a5682a', speedBoost: { amount: 2, duration: 4 } },
      { id: 'shapla', name: 'Shapla', sprite: '/assets/pickup_shapla.png', rarity: 'rare', weight: 8, growth: 2, score: 60, color: '#e888c6' },
      { id: 'golden_ilish', name: 'Golden Ilish', sprite: '/assets/pickup_golden_ilish.png', rarity: 'rare', weight: 2, growth: 3, score: 120, color: '#ffd700', golden: true },
    ],
  },
  {
    id: 'level3',
    name: 'Dhakar Rickshaw Goli',
    subtitle: 'Dhaka Rickshaw Alley',
    scoreTarget: 1400,
    walled: true,
    bg: '/assets/bg_rickshaw.jpg',
    hazard: 'rickshaw',
    pickupTable: [
      { id: 'fuchka', name: 'Fuchka', sprite: '/assets/pickup_fuchka.png', rarity: 'uncommon', weight: 32, growth: 1, score: 20, color: '#d9a441' },
      { id: 'jhalmuri', name: 'Jhalmuri', sprite: '/assets/pickup_jhalmuri.png', rarity: 'uncommon', weight: 32, growth: 1, score: 20, color: '#c0392b' },
      { id: 'chingri', name: 'Chingri', sprite: '/assets/pickup_chingri.png', rarity: 'uncommon', weight: 28, growth: 1, score: 25, color: '#e8917a' },
      { id: 'shapla', name: 'Shapla', sprite: '/assets/pickup_shapla.png', rarity: 'rare', weight: 6, growth: 2, score: 60, color: '#e888c6' },
      { id: 'golden_ilish', name: 'Golden Ilish', sprite: '/assets/pickup_golden_ilish.png', rarity: 'rare', weight: 2, growth: 3, score: 120, color: '#ffd700', golden: true },
    ],
  },
  {
    id: 'level4',
    name: 'Bonyo Jowar',
    subtitle: 'Monsoon Flood',
    scoreTarget: 2000,
    walled: true,
    bg: '/assets/bg_flood.jpg',
    hazard: 'flood',
    pickupTable: [
      { id: 'ilish', name: 'Ilish', sprite: '/assets/pickup_ilish.png', rarity: 'uncommon', weight: 34, growth: 1, score: 25, color: '#a9c9e8' },
      { id: 'narikel', name: 'Narikel', sprite: '/assets/pickup_narikel.png', rarity: 'uncommon', weight: 28, growth: 1, score: 20, color: '#e6d3a3', shield: true },
      { id: 'shapla', name: 'Shapla', sprite: '/assets/pickup_shapla.png', rarity: 'rare', weight: 10, growth: 2, score: 60, color: '#e888c6' },
      { id: 'golden_ilish', name: 'Golden Ilish', sprite: '/assets/pickup_golden_ilish.png', rarity: 'rare', weight: 3, growth: 3, score: 120, color: '#ffd700', golden: true },
    ],
  },
  {
    id: 'level5',
    name: 'Sundarbans',
    subtitle: 'Endless — Tiger Territory',
    scoreTarget: Infinity, // endless/score-attack finale (GDD section 5) — never triggers level-clear
    walled: false, // wraparound edges per GDD
    bg: '/assets/bg_sundarbans.jpg',
    hazard: 'tiger',
    pickupTable: [
      { id: 'aam', name: 'Aam', sprite: '/assets/pickup_aam.png', rarity: 'common', weight: 20, growth: 1, score: 10, color: '#f6c945' },
      { id: 'ilish', name: 'Ilish', sprite: '/assets/pickup_ilish.png', rarity: 'uncommon', weight: 22, growth: 1, score: 25, color: '#a9c9e8' },
      { id: 'chingri', name: 'Chingri', sprite: '/assets/pickup_chingri.png', rarity: 'uncommon', weight: 20, growth: 1, score: 25, color: '#e8917a' },
      { id: 'narikel', name: 'Narikel', sprite: '/assets/pickup_narikel.png', rarity: 'uncommon', weight: 18, growth: 1, score: 20, color: '#e6d3a3', shield: true },
      { id: 'shapla', name: 'Shapla', sprite: '/assets/pickup_shapla.png', rarity: 'rare', weight: 14, growth: 2, score: 60, color: '#e888c6' },
      { id: 'golden_ilish', name: 'Golden Ilish', sprite: '/assets/pickup_golden_ilish.png', rarity: 'rare', weight: 6, growth: 3, score: 120, color: '#ffd700', golden: true },
    ],
  },
];

export const SNAKE_SKIN_TEXTURE = '/assets/snake_skin_kantha.jpg';

export const INPUT_BUFFER_MAX = 2; // queue up to this many pending direction changes

// Unlockable snake skins (GDD section 7 — simplified to 3 of the 6 described skins,
// enough to prove the unlock/select system works end-to-end). `unlockLevelIndex` is the
// LEVELS[] index whose clear unlocks this skin ('default' is always unlocked). Persisted
// via Save.js's `unlockedSkins`/`selectedSkin` fields, which already existed before this
// was wired up.
export const SKINS = [
  { id: 'default', name: 'Kantha Classic', texture: '/assets/snake_skin_kantha.jpg', unlockLevelIndex: null },
  { id: 'nodi', name: 'Nodi Teal', texture: '/assets/snake_skin_kantha_teal.jpg', unlockLevelIndex: 0 },
  { id: 'rajkonna', name: 'Rajkonna Royal', texture: '/assets/snake_skin_kantha_royal.jpg', unlockLevelIndex: 1 },
];

// Asset paths above are authored root-absolute ('/assets/...'). When the game is served
// from a subpath (GitHub Pages project site) that would resolve against the domain root
// and 404, so every runtime image load resolves through here against Vite's BASE_URL.
export function assetUrl(path) {
  if (!path) return path;
  return import.meta.env.BASE_URL.replace(/\/$/, '') + '/' + path.replace(/^\//, '');
}
