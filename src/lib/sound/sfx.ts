/**
 * SFX - crisp "tick" sounds for the plot picker, made live with the
 * browser's Web Audio engine. No sound files: nothing extra to download and
 * almost no work for the device (two tiny sound sources per tick, freed as
 * soon as they finish). The audio engine starts on the visitor's first tap,
 * which browsers allow because the tap itself is a user action.
 *
 *   hover    - a whisper-soft tick as the pointer moves onto a plot
 *   pick     - a warm two-note glass chime (plot added)
 *   unpick   - the chime falling back (plot removed)
 *   deny     - a muted low double knock (booked / reserved / limit reached)
 *   success  - a bright rising four-note arpeggio (booking request sent)
 *   view     - a soft airy sweep (3D / top view, reset)
 *
 * localStorage siteSound = "off" mutes every sound on the site (the same
 * switch the opening chime uses). The picker has a speaker button for it.
 */

export type SfxKind = 'hover' | 'pick' | 'unpick' | 'deny' | 'success' | 'view';

const KEY = 'siteSound';
let ctx: AudioContext | null = null;
let out: AudioNode | null = null;
let noise: AudioBuffer | null = null;

export function soundOn(): boolean {
  try {
    return localStorage.getItem(KEY) !== 'off';
  } catch {
    return true;
  }
}

export function setSoundOn(on: boolean) {
  try {
    localStorage.setItem(KEY, on ? 'on' : 'off');
  } catch {
    /* storage blocked: the change lasts for this page only */
  }
}

/** Play a sound now (does nothing when sound is off or unsupported). */
export function sfx(kind: SfxKind) {
  if (typeof window === 'undefined' || !soundOn() || document.visibilityState === 'hidden') return;
  try {
    if (!ctx) {
      const C = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!C) return;
      ctx = new C({ latencyHint: 'interactive' });
      out = master(ctx, ctx.destination);
    }
    if (ctx.state === 'suspended') void ctx.resume();
    playInto(ctx, out!, kind, ctx.currentTime + 0.005);
  } catch {
    /* audio is a nicety - never let it break picking */
  }
}

/** Output chain: gentle level + a soft limiter so nothing ever clips. */
export function master(c: BaseAudioContext, dest: AudioNode): AudioNode {
  const g = c.createGain();
  g.gain.value = 0.8;
  const lim = c.createDynamicsCompressor();
  lim.threshold.value = -8;
  lim.knee.value = 6;
  lim.ratio.value = 6;
  lim.attack.value = 0.001;
  lim.release.value = 0.08;
  g.connect(lim).connect(dest);
  return g;
}

/** Builds one sound into any audio context (live or offline) at time t. */
export function playInto(c: BaseAudioContext, dest: AudioNode, kind: SfxKind, t: number) {
  switch (kind) {
    case 'hover':
      tick(c, dest, t, 5200, 0.28);
      break;
    case 'pick':
      tick(c, dest, t, 4300, 0.55);
      bell(c, dest, t, 1318.5, 0.5, 0.55); // E6
      bell(c, dest, t + 0.085, 1975.5, 0.42, 0.75); // B6
      break;
    case 'unpick':
      bell(c, dest, t, 1568, 0.32, 0.35); // G6
      bell(c, dest, t + 0.07, 1046.5, 0.3, 0.45); // C6
      break;
    case 'deny':
      knock(c, dest, t, 196, 0.9);
      knock(c, dest, t + 0.11, 164.8, 0.7);
      break;
    case 'success':
      [1046.5, 1318.5, 1568, 2093].forEach((f, i) => bell(c, dest, t + i * 0.09, f, 0.42, i === 3 ? 1.1 : 0.5));
      break;
    case 'view':
      whoosh(c, dest, t, 0.36);
      break;
  }
}

/** A small glass bell: a sine with a soft inharmonic partial and a long, gentle tail. */
function bell(c: BaseAudioContext, dest: AudioNode, t: number, freq: number, level: number, tail: number) {
  [
    [1, 1],
    [2.76, 0.28],
    [5.4, 0.08],
  ].forEach(([mult, amp]) => {
    const o = c.createOscillator();
    o.type = 'sine';
    o.frequency.value = freq * mult;
    o.connect(env(c, dest, t, level * amp * 0.5, 0.004, tail / mult));
    o.start(t);
    o.stop(t + tail + 0.05);
  });
}

/** A muted knock: a low sine that drops in pitch, like tapping a closed door. */
function knock(c: BaseAudioContext, dest: AudioNode, t: number, freq: number, level: number) {
  const o = c.createOscillator();
  o.type = 'sine';
  o.frequency.setValueAtTime(freq * 1.6, t);
  o.frequency.exponentialRampToValueAtTime(freq, t + 0.05);
  o.connect(env(c, dest, t, 0.55 * level, 0.002, 0.12));
  o.start(t);
  o.stop(t + 0.16);
}

/** An airy sweep of filtered noise, for camera moves. */
function whoosh(c: BaseAudioContext, dest: AudioNode, t: number, dur: number) {
  const s = c.createBufferSource();
  const len = Math.round(c.sampleRate * dur);
  const b = c.createBuffer(1, len, c.sampleRate);
  const d = b.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
  s.buffer = b;
  const f = c.createBiquadFilter();
  f.type = 'bandpass';
  f.Q.value = 0.9;
  f.frequency.setValueAtTime(600, t);
  f.frequency.exponentialRampToValueAtTime(2600, t + dur * 0.6);
  f.frequency.exponentialRampToValueAtTime(900, t + dur);
  const g = c.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(0.12, t + dur * 0.35);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  s.connect(f).connect(g).connect(dest);
  s.start(t);
  s.stop(t + dur + 0.02);
}

/** One crisp tick: a very short filtered click with a tiny ring on it. */
function tick(c: BaseAudioContext, dest: AudioNode, t: number, freq: number, level: number) {
  const s = c.createBufferSource();
  s.buffer = noiseBuf(c);
  const bp = c.createBiquadFilter();
  bp.type = 'bandpass';
  bp.frequency.value = freq;
  bp.Q.value = 2.2;
  s.connect(bp).connect(env(c, dest, t, 0.9 * level, 0.0006, 0.011));
  s.start(t);
  s.stop(t + 0.03);

  const o = c.createOscillator();
  o.type = 'triangle';
  o.frequency.value = freq * 0.6;
  o.connect(env(c, dest, t, 0.25 * level, 0.0006, 0.016));
  o.start(t);
  o.stop(t + 0.03);
}

function env(c: BaseAudioContext, dest: AudioNode, t: number, peak: number, attack: number, decay: number) {
  const g = c.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(peak, t + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, t + attack + decay);
  g.connect(dest);
  return g;
}

function noiseBuf(c: BaseAudioContext) {
  if (noise && noise.sampleRate === c.sampleRate) return noise;
  const b = c.createBuffer(1, Math.round(c.sampleRate * 0.05), c.sampleRate);
  const d = b.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  if (c === ctx) noise = b;
  return b;
}
