const KEY = 'naaginr_desh_save_v1';

const DEFAULT_SAVE = {
  highScore: 0,
  bestLevel: 0,
  unlockedSkins: ['default'],
  selectedSkin: 'default',
};

export function loadSave() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return { ...DEFAULT_SAVE };
    return { ...DEFAULT_SAVE, ...JSON.parse(raw) };
  } catch {
    return { ...DEFAULT_SAVE };
  }
}

export function writeSave(save) {
  try {
    localStorage.setItem(KEY, JSON.stringify(save));
  } catch {
    // localStorage unavailable — fail silently, non-critical
  }
}

export function updateHighScore(score) {
  const save = loadSave();
  if (score > save.highScore) {
    save.highScore = score;
    writeSave(save);
  }
  return save;
}
