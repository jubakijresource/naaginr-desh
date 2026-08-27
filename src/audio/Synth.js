// Web Audio synthesis for all SFX (GDD section 8 / 10) — no audio asset files.
// Distinct pickup-eat chime per rarity tier, a hazard-hit "thud", and a level-clear jingle.
//
// Browsers require a user gesture before an AudioContext can produce sound, so `unlock()`
// must be called from inside a real keydown/click handler before any play*() call will be
// audible on the very first interaction — main.js calls it from its keydown listener.

let ctx = null;

function getCtx() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  return ctx;
}

/** Call from inside a real user-gesture event handler (keydown/click) to unlock/resume audio. */
export function unlock() {
  const c = getCtx();
  if (c && c.state === 'suspended') c.resume();
}

/** One simple envelope-shaped oscillator tone. */
function tone(c, { freq, start, dur, type = 'sine', gain = 0.2, freqEnd = null, gainAttack = 0.005 }) {
  const osc = c.createOscillator();
  const amp = c.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, start);
  if (freqEnd !== null) {
    osc.frequency.exponentialRampToValueAtTime(Math.max(freqEnd, 1), start + dur);
  }
  amp.gain.setValueAtTime(0, start);
  amp.gain.linearRampToValueAtTime(gain, start + gainAttack);
  amp.gain.exponentialRampToValueAtTime(0.0001, start + dur);
  osc.connect(amp);
  amp.connect(c.destination);
  osc.start(start);
  osc.stop(start + dur + 0.02);
}

/** Short noise burst (used for the hazard thud's percussive body). */
function noiseBurst(c, { start, dur, gain = 0.3, lowpass = 800 }) {
  const bufferSize = Math.floor(c.sampleRate * dur);
  const buffer = c.createBuffer(1, bufferSize, c.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) {
    data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize); // decay envelope baked in
  }
  const src = c.createBufferSource();
  src.buffer = buffer;
  const filter = c.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = lowpass;
  const amp = c.createGain();
  amp.gain.setValueAtTime(gain, start);
  amp.gain.exponentialRampToValueAtTime(0.0001, start + dur);
  src.connect(filter);
  filter.connect(amp);
  amp.connect(c.destination);
  src.start(start);
}

/**
 * Pickup-eat chime, distinct per rarity tier (GDD section 8):
 * common = short blip, uncommon = slightly richer two-note blip,
 * rare = brief folk-instrument-style flourish (harmonium/sitar-ish pluck run),
 * golden = the rare flourish plus a shimmering high sparkle tail.
 */
export function playPickup(rarity, golden = false) {
  const c = getCtx();
  if (!c) return;
  const t0 = c.currentTime;

  if (golden) {
    // shimmering ascending arpeggio + sparkle tail
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
    notes.forEach((f, i) => {
      tone(c, { freq: f, start: t0 + i * 0.055, dur: 0.22, type: 'triangle', gain: 0.16 });
    });
    for (let i = 0; i < 6; i++) {
      tone(c, {
        freq: 1800 + Math.random() * 1400,
        start: t0 + 0.28 + i * 0.035,
        dur: 0.12,
        type: 'sine',
        gain: 0.05,
      });
    }
    return;
  }

  if (rarity === 'rare') {
    // brief folk-instrument-style flourish: quick plucked descending/ascending run
    const notes = [880, 1108.7, 987.77, 1318.5];
    notes.forEach((f, i) => {
      tone(c, { freq: f, start: t0 + i * 0.06, dur: 0.16, type: 'triangle', gain: 0.18, freqEnd: f * 0.98 });
    });
    return;
  }

  if (rarity === 'uncommon') {
    // two-note richer blip
    tone(c, { freq: 660, start: t0, dur: 0.09, type: 'square', gain: 0.14 });
    tone(c, { freq: 990, start: t0 + 0.07, dur: 0.13, type: 'sine', gain: 0.16 });
    return;
  }

  // common: short single blip
  tone(c, { freq: 784, start: t0, dur: 0.09, type: 'sine', gain: 0.16, freqEnd: 900 });
}

/** Hazard-hit "thud" (GDD section 8: "short synthesized thud" on hazard/wall/self hit). */
export function playHazardHit() {
  const c = getCtx();
  if (!c) return;
  const t0 = c.currentTime;
  tone(c, { freq: 130, start: t0, dur: 0.22, type: 'sine', gain: 0.35, freqEnd: 45 });
  noiseBurst(c, { start: t0, dur: 0.18, gain: 0.25, lowpass: 500 });
}

/** Doi Shield absorb — a softer, brighter "ting" so a shield-save reads distinct from a real hit. */
export function playShieldAbsorb() {
  const c = getCtx();
  if (!c) return;
  const t0 = c.currentTime;
  tone(c, { freq: 1200, start: t0, dur: 0.16, type: 'triangle', gain: 0.18 });
  tone(c, { freq: 1800, start: t0 + 0.03, dur: 0.14, type: 'sine', gain: 0.12 });
}

/** Level-clear jingle — short triumphant ascending fanfare. */
export function playLevelClear() {
  const c = getCtx();
  if (!c) return;
  const t0 = c.currentTime;
  const notes = [523.25, 659.25, 783.99, 1046.5];
  notes.forEach((f, i) => {
    tone(c, { freq: f, start: t0 + i * 0.11, dur: 0.28, type: 'triangle', gain: 0.22 });
  });
  tone(c, { freq: 1046.5, start: t0 + 0.44, dur: 0.4, type: 'sine', gain: 0.15 });
}

/** Game-over sting — short descending minor phrase. */
export function playGameOver() {
  const c = getCtx();
  if (!c) return;
  const t0 = c.currentTime;
  const notes = [392, 349.23, 293.66, 261.63];
  notes.forEach((f, i) => {
    tone(c, { freq: f, start: t0 + i * 0.13, dur: 0.3, type: 'sawtooth', gain: 0.12 });
  });
}
