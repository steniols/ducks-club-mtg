/**
 * Trilha da retrospectiva: uma música chiptune original, tocada ao vivo pelo Web Audio
 * (nada de arquivo de música, nada de direito autoral). Progressão I–vi–IV–V em Dó maior,
 * 128 BPM, com melodia em onda quadrada, baixo em triângulo e bateria de ruído.
 */

const BPM = 128;
const STEP = 60 / BPM / 4; // uma semicolcheia
const LOOKAHEAD = 0.12; // quanto do futuro agendar a cada tique (s)
const VOLUME = 0.32;
const QUACK_SRC = "/sounds/pato.mp3";

// Acordes por compasso (fundamental MIDI + tríade); o loop tem 8 compassos (A e B)
const CHORDS = [
  [48, 52, 55], // C
  [45, 48, 52], // Am
  [41, 45, 48], // F
  [43, 47, 50], // G
];

// Melodia em colcheias (8 por compasso). null = pausa, -1 = segura a nota anterior.
const S = -1;
const MELODY: (number | null)[] = [
  // A
  72, 76, 79, 76, 81, 79, 76, 74,
  72, S, 69, 72, 76, S, 74, 72,
  69, 72, 77, 76, 74, 72, 69, 72,
  74, S, 71, 74, 79, S, 77, 74,
  // B
  79, S, 76, 79, 84, S, 83, 81,
  81, 79, 76, 72, 76, S, 79, null,
  77, 76, 77, 81, 79, 77, 76, 74,
  74, 77, 79, 83, 86, S, 83, 79,
];
const BARS = MELODY.length / 8;

const midiToHz = (m: number) => 440 * 2 ** ((m - 69) / 12);

let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let noise: AudioBuffer | null = null;
let quack: AudioBuffer | null = null;
let timer: ReturnType<typeof setInterval> | null = null;
let nextTime = 0;
let step = 0;
let muted = false;

function tone(type: OscillatorType, midi: number, t: number, length: number, volume: number) {
  if (!ctx || !master) return;
  const osc = ctx.createOscillator();
  const env = ctx.createGain();
  osc.type = type;
  osc.frequency.value = midiToHz(midi);
  env.gain.setValueAtTime(0, t);
  env.gain.linearRampToValueAtTime(volume, t + 0.006);
  env.gain.exponentialRampToValueAtTime(volume * 0.6, t + length * 0.5);
  env.gain.exponentialRampToValueAtTime(0.0001, t + length);
  osc.connect(env).connect(master);
  osc.start(t);
  osc.stop(t + length + 0.02);
}

function drum(kind: "kick" | "snare" | "hat", t: number) {
  if (!ctx || !master || !noise) return;
  if (kind === "kick") {
    const osc = ctx.createOscillator();
    const env = ctx.createGain();
    osc.frequency.setValueAtTime(150, t);
    osc.frequency.exponentialRampToValueAtTime(40, t + 0.12);
    env.gain.setValueAtTime(0.9, t);
    env.gain.exponentialRampToValueAtTime(0.001, t + 0.15);
    osc.connect(env).connect(master);
    osc.start(t);
    osc.stop(t + 0.16);
    return;
  }
  const src = ctx.createBufferSource();
  const filter = ctx.createBiquadFilter();
  const env = ctx.createGain();
  src.buffer = noise;
  filter.type = kind === "hat" ? "highpass" : "bandpass";
  filter.frequency.value = kind === "hat" ? 7000 : 1800;
  const length = kind === "hat" ? 0.04 : 0.14;
  env.gain.setValueAtTime(kind === "hat" ? 0.18 : 0.45, t);
  env.gain.exponentialRampToValueAtTime(0.001, t + length);
  src.connect(filter).connect(env).connect(master);
  src.start(t);
  src.stop(t + length + 0.01);
}

/** Agenda tudo o que toca na semicolcheia `s` do loop, no instante `t`. */
function scheduleStep(s: number, t: number) {
  const bar = Math.floor(s / 16) % BARS;
  const inBar = s % 16;
  const chord = CHORDS[bar % CHORDS.length];

  // Bateria: bumbo nos tempos 1 e 3, caixa no 2 e 4, chimbal nos contratempos
  if (inBar === 0 || inBar === 8 || (bar % 4 === 3 && inBar === 14)) drum("kick", t);
  if (inBar === 4 || inBar === 12) drum("snare", t);
  if (inBar % 4 === 2) drum("hat", t);

  // Baixo em oitavas, em colcheias
  if (inBar % 2 === 0) tone("triangle", chord[0] - 12 + (inBar % 4 === 2 ? 12 : 0), t, STEP * 1.8, 0.5);

  // Arpejo baixinho em semicolcheias
  tone("square", chord[inBar % 3] + 12, t, STEP * 0.9, 0.035);

  // Melodia (colcheias), somando as notas seguradas
  if (inBar % 2 === 0) {
    const i = bar * 8 + inBar / 2;
    const note = MELODY[i];
    if (note !== null && note !== S) {
      let held = 1;
      while (MELODY[i + held] === S) held++;
      tone("square", note, t, STEP * 2 * held * 0.95, 0.09);
    }
  }
}

function tick() {
  if (!ctx) return;
  while (nextTime < ctx.currentTime + LOOKAHEAD) {
    scheduleStep(step, nextTime);
    nextTime += STEP;
    step = (step + 1) % (BARS * 16);
  }
}

/** Liga a trilha; precisa ser chamada dentro de um clique (regra dos navegadores). */
export function startRecapMusic() {
  if (ctx) return;
  ctx = new AudioContext();
  master = ctx.createGain();
  master.gain.setValueAtTime(0, ctx.currentTime);
  master.gain.linearRampToValueAtTime(muted ? 0 : VOLUME, ctx.currentTime + 1.5);
  const lowpass = ctx.createBiquadFilter(); // tira a aspereza da onda quadrada
  lowpass.type = "lowpass";
  lowpass.frequency.value = 5200;
  master.connect(lowpass).connect(ctx.destination);

  noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
  const data = noise.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;

  const current = ctx;
  fetch(QUACK_SRC)
    .then((res) => res.arrayBuffer())
    .then((buf) => current.decodeAudioData(buf))
    .then((buf) => {
      quack = buf;
    })
    .catch(() => {});

  step = 0;
  nextTime = ctx.currentTime + 0.1;
  timer = setInterval(tick, 25);
  void ctx.resume();
}

export function stopRecapMusic() {
  if (timer) clearInterval(timer);
  timer = null;
  const old = ctx;
  if (old && master) {
    master.gain.cancelScheduledValues(old.currentTime);
    master.gain.setValueAtTime(master.gain.value, old.currentTime);
    master.gain.linearRampToValueAtTime(0, old.currentTime + 0.4);
    setTimeout(() => void old.close(), 500);
  }
  ctx = null;
  master = null;
  quack = null;
}

export function setRecapMusicMuted(value: boolean) {
  muted = value;
  if (ctx && master) master.gain.setTargetAtTime(value ? 0 : VOLUME, ctx.currentTime, 0.08);
}

/** "Quack, quack" por cima da música (slide do Pato do Ano). */
export function playRecapQuack() {
  if (!ctx || !quack || muted) return;
  const t = ctx.currentTime + 0.05;
  for (const start of [t, t + 0.3]) {
    const src = ctx.createBufferSource();
    src.buffer = quack;
    src.connect(ctx.destination);
    src.start(start, 0.25, 0.3);
  }
}
