// Verdant Vale v2 — sound, kept tiny: short WebAudio blips, one per
// action, built from oscillators so the game ships no audio files. The
// first user gesture unlocks the context; before that it stays silent.
// v2 adds a soft chime for placing a garden tool and a two-note fanfare
// for filling a villager's order.

let ctx = null;

function audio() {
  if (ctx) return ctx;
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  } catch {
    return null;
  }
  return ctx;
}

function blip(freq, dur, type, gain, when = 0) {
  const ac = audio();
  if (!ac || ac.state === 'suspended') return;
  try {
    const osc = ac.createOscillator();
    const g = ac.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    const t0 = ac.currentTime + when;
    g.gain.setValueAtTime(gain, t0);
    g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    osc.connect(g).connect(ac.destination);
    osc.start(t0);
    osc.stop(t0 + dur);
  } catch {
    // Sound is garnish; a blocked context never breaks the game.
  }
}

export const sfx = {
  plant() { blip(520, 0.12, 'sine', 0.08); },
  water() { blip(300, 0.2, 'sine', 0.05); blip(420, 0.15, 'sine', 0.04); },
  harvest() { blip(660, 0.1, 'triangle', 0.08); blip(880, 0.14, 'triangle', 0.07); },
  coin() { blip(990, 0.12, 'triangle', 0.07); },
  day() { blip(392, 0.25, 'sine', 0.05); },
  place() { blip(440, 0.1, 'sine', 0.06); blip(554, 0.12, 'sine', 0.05); },
  order() { blip(660, 0.1, 'triangle', 0.08); blip(880, 0.12, 'triangle', 0.08, 0.09); blip(1108, 0.18, 'triangle', 0.07, 0.18); },
};
