// Gol Senja — Sepak Bola Kampung: suara yang disintesis WebAudio.
// Tendangan, peluit, dan sorakan penonton dibuat dari osilator dan noise —
// tanpa satu pun file audio, jadi game tetap berjalan sepenuhnya offline.
export function createAudio() {
  let ctx = null;
  let muted = false;
  let noiseBuffer = null;

  function ensure() {
    if (!ctx) {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return null;
      ctx = new AudioContext();
      const length = ctx.sampleRate;
      noiseBuffer = ctx.createBuffer(1, length, ctx.sampleRate);
      const data = noiseBuffer.getChannelData(0);
      for (let i = 0; i < length; i += 1) data[i] = Math.random() * 2 - 1;
    }
    if (ctx.state === 'suspended') void ctx.resume();
    return ctx;
  }

  function tone(freq, dur, type, gain, when = 0) {
    const ac = ensure();
    if (!ac || muted) return;
    const osc = ac.createOscillator();
    const g = ac.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, ac.currentTime + when);
    g.gain.setValueAtTime(gain, ac.currentTime + when);
    g.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + when + dur);
    osc.connect(g).connect(ac.destination);
    osc.start(ac.currentTime + when);
    osc.stop(ac.currentTime + when + dur + 0.02);
  }

  function noise(dur, gain, filterFreq, when = 0) {
    const ac = ensure();
    if (!ac || muted || !noiseBuffer) return;
    const src = ac.createBufferSource();
    src.buffer = noiseBuffer;
    src.loop = true;
    const filter = ac.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = filterFreq;
    const g = ac.createGain();
    g.gain.setValueAtTime(gain, ac.currentTime + when);
    g.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + when + dur);
    src.connect(filter).connect(g).connect(ac.destination);
    src.start(ac.currentTime + when);
    src.stop(ac.currentTime + when + dur + 0.02);
  }

  return {
    get muted() {
      return muted;
    },
    setMuted(value) {
      muted = value;
    },
    unlock() {
      ensure();
    },
    kick(power) {
      noise(0.09, 0.25 + power * 0.3, 320);
      tone(140 - power * 50, 0.12, 'sine', 0.35);
    },
    bounce() {
      tone(220, 0.06, 'sine', 0.12);
    },
    whistle(blasts = 1) {
      for (let i = 0; i < blasts; i += 1) {
        tone(2350, 0.28, 'square', 0.06, i * 0.4);
        tone(2450, 0.28, 'square', 0.05, i * 0.4);
      }
    },
    cheer() {
      noise(1.8, 0.22, 900);
      tone(523, 0.5, 'triangle', 0.1);
      tone(659, 0.5, 'triangle', 0.1, 0.12);
      tone(784, 0.7, 'triangle', 0.12, 0.24);
    },
    groan() {
      noise(0.9, 0.14, 500);
      tone(330, 0.5, 'sawtooth', 0.05);
      tone(262, 0.6, 'sawtooth', 0.05, 0.15);
    },
  };
}
