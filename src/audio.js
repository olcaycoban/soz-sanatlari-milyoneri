let ctx = null;
let muted = false;
let musicOn = false;
let musicTimer = null;
let nextNoteTime = 0;
let stepIndex = 0;
let master = null;
let musicBus = null;
let stingBus = null;
const stingers = [];

const STEP = 60 / 104 / 2;

const BASS = [73.42, 0, 73.42, 55, 73.42, 0, 65.41, 55, 87.31, 0, 87.31, 65.41, 98, 0, 82.41, 73.42];
const MELODY = [0, 587.33, 0, 698.46, 880, 0, 783.99, 659.25, 0, 523.25, 0, 659.25, 783.99, 0, 698.46, 587.33];
const CHORDS = [
  [220, 261.63, 329.63],
  [174.61, 220, 261.63],
  [196, 246.94, 293.66],
  [164.81, 196, 246.94],
];

function getCtx() {
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) return null;
  if (!ctx) {
    ctx = new AudioCtx();
    master = ctx.createGain();
    master.gain.value = 0.9;
    master.connect(ctx.destination);
    musicBus = ctx.createGain();
    musicBus.gain.value = 0.22;
    musicBus.connect(master);
    stingBus = ctx.createGain();
    stingBus.gain.value = 1;
    stingBus.connect(master);
  }
  if (ctx.state === "suspended") ctx.resume();
  return ctx;
}

function stopStingers() {
  stingers.forEach((node) => {
    try {
      node.stop();
    } catch (error) {
      /* already stopped */
    }
  });
  stingers.length = 0;
}

function blip({ freq, when, dur, type, gain, dest, slide }) {
  const audio = getCtx();
  if (!audio || !freq) return;
  const osc = audio.createOscillator();
  const amp = audio.createGain();
  const filter = audio.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.setValueAtTime(type === "sawtooth" ? 1400 : 3200, when);
  osc.type = type;
  osc.frequency.setValueAtTime(freq, when);
  if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(40, slide), when + dur);
  amp.gain.setValueAtTime(0.0001, when);
  amp.gain.exponentialRampToValueAtTime(gain, when + Math.min(0.03, dur / 4));
  amp.gain.exponentialRampToValueAtTime(0.0001, when + dur);
  osc.connect(filter);
  filter.connect(amp);
  amp.connect(dest);
  osc.start(when);
  osc.stop(when + dur + 0.04);
  return osc;
}

function noiseHit(when, dur, gain, freq) {
  const audio = getCtx();
  if (!audio) return;
  const length = Math.floor(audio.sampleRate * dur);
  const buffer = audio.createBuffer(1, length, audio.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / length);
  const source = audio.createBufferSource();
  source.buffer = buffer;
  const filter = audio.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.setValueAtTime(freq, when);
  filter.frequency.exponentialRampToValueAtTime(80, when + dur);
  const amp = audio.createGain();
  amp.gain.setValueAtTime(gain, when);
  amp.gain.exponentialRampToValueAtTime(0.0001, when + dur);
  source.connect(filter);
  filter.connect(amp);
  amp.connect(stingBus);
  source.start(when);
  source.stop(when + dur);
  stingers.push(source);
}

function duck(amount, seconds) {
  const audio = getCtx();
  if (!audio || !musicBus) return;
  const now = audio.currentTime;
  musicBus.gain.cancelScheduledValues(now);
  musicBus.gain.setValueAtTime(musicBus.gain.value, now);
  musicBus.gain.linearRampToValueAtTime(amount, now + 0.05);
  musicBus.gain.linearRampToValueAtTime(muted ? 0 : 0.22, now + seconds);
}

function scheduleSlice(when, index) {
  const bass = BASS[index % BASS.length];
  const lead = MELODY[index % MELODY.length];
  if (bass) {
    blip({
      freq: bass,
      when,
      dur: STEP * 1.7,
      type: "triangle",
      gain: 0.16,
      dest: musicBus,
    });
  }
  if (index % 4 === 0) {
    CHORDS[(index / 4) % CHORDS.length].forEach((freq) => {
      blip({
        freq,
        when,
        dur: STEP * 3.6,
        type: "sine",
        gain: 0.035,
        dest: musicBus,
      });
    });
  }
  if (lead) {
    blip({
      freq: lead,
      when,
      dur: STEP * 0.9,
      type: "square",
      gain: 0.018,
      dest: musicBus,
    });
  }
  if (index % 2 === 0) {
    blip({
      freq: index % 8 === 0 ? 1568 : 1174,
      when,
      dur: 0.04,
      type: "square",
      gain: 0.012,
      dest: musicBus,
    });
  }
}

function pump() {
  if (!musicOn || muted) return;
  const audio = getCtx();
  if (!audio) return;
  while (nextNoteTime < audio.currentTime + 0.28) {
    scheduleSlice(nextNoteTime, stepIndex);
    nextNoteTime += STEP;
    stepIndex += 1;
  }
  musicTimer = window.setTimeout(pump, 70);
}

function startMusic() {
  const audio = getCtx();
  if (!audio || muted || musicOn) return;
  musicOn = true;
  nextNoteTime = audio.currentTime + 0.05;
  stepIndex = 0;
  if (musicBus) musicBus.gain.setValueAtTime(0.22, audio.currentTime);
  pump();
}

function stopMusic() {
  musicOn = false;
  if (musicTimer) window.clearTimeout(musicTimer);
  musicTimer = null;
  if (musicBus && ctx) {
    musicBus.gain.cancelScheduledValues(ctx.currentTime);
    musicBus.gain.setValueAtTime(0.0001, ctx.currentTime);
  }
}

export function getAudio() {
  return {
    unlock() {
      const audio = getCtx();
      if (audio && audio.state === "suspended") return audio.resume();
      return Promise.resolve();
    },
    setMuted(next) {
      muted = next;
      if (next) {
        stopMusic();
        stopStingers();
      }
    },
    startMusic() {
      startMusic();
    },
    stopMusic() {
      stopMusic();
    },
    playTick() {
      const audio = getCtx();
      if (!audio || muted) return;
      const voice = blip({
        freq: 880,
        when: audio.currentTime,
        dur: 0.06,
        type: "square",
        gain: 0.05,
        dest: stingBus,
      });
      if (voice) stingers.push(voice);
    },
    playLock() {
      const audio = getCtx();
      if (!audio || muted) return;
      duck(0.08, 2.1);
      [0, 0.38, 0.76, 1.14, 1.52].forEach((offset, index) => {
        const voice = blip({
          freq: 146.83 + index * 12,
          when: audio.currentTime + offset,
          dur: 0.22,
          type: "sine",
          gain: 0.08,
          dest: stingBus,
        });
        if (voice) stingers.push(voice);
      });
    },
    playCorrect() {
      const audio = getCtx();
      if (!audio || muted) return;
      stopStingers();
      duck(0.05, 1.8);
      const now = audio.currentTime;
      [523.25, 659.25, 783.99].forEach((freq) => {
        const voice = blip({
          freq,
          when: now,
          dur: 0.55,
          type: "sawtooth",
          gain: 0.07,
          dest: stingBus,
        });
        if (voice) stingers.push(voice);
      });
      [523.25, 659.25, 783.99, 1046.5, 1318.51, 1567.98].forEach((freq, index) => {
        const voice = blip({
          freq,
          when: now + 0.12 + index * 0.075,
          dur: 0.42,
          type: "sine",
          gain: 0.16,
          dest: stingBus,
        });
        if (voice) stingers.push(voice);
      });
      noiseHit(now, 0.18, 0.05, 2400);
    },
    playWrong() {
      const audio = getCtx();
      if (!audio || muted) return;
      stopStingers();
      duck(0.04, 1.9);
      const now = audio.currentTime;
      noiseHit(now, 0.55, 0.28, 280);
      [155.56, 146.83, 103.83, 77.78].forEach((freq, index) => {
        const voice = blip({
          freq,
          when: now + index * 0.12,
          dur: 0.7,
          type: "sawtooth",
          gain: 0.09,
          dest: stingBus,
          slide: freq * 0.72,
        });
        if (voice) stingers.push(voice);
        const body = blip({
          freq: freq / 2,
          when: now + index * 0.12,
          dur: 0.8,
          type: "triangle",
          gain: 0.14,
          dest: stingBus,
          slide: freq * 0.4,
        });
        if (body) stingers.push(body);
      });
    },
  };
}
