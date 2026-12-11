let ctx = null;
let muted = false;
let active = [];

function getCtx() {
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) return null;
  if (!ctx) ctx = new AudioCtx();
  if (ctx.state === "suspended") ctx.resume();
  return ctx;
}

function stopAll() {
  active.forEach((node) => {
    try {
      node.stop();
    } catch (error) {
      /* already stopped */
    }
  });
  active = [];
}

function tone({ freq, start, dur, type = "sine", gain = 0.08, slide }) {
  const audio = getCtx();
  if (!audio || muted) return;
  const begin = audio.currentTime + start;
  const osc = audio.createOscillator();
  const amp = audio.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, begin);
  if (slide) {
    osc.frequency.exponentialRampToValueAtTime(Math.max(40, slide), begin + dur);
  }
  amp.gain.setValueAtTime(0.0001, begin);
  amp.gain.exponentialRampToValueAtTime(gain, begin + Math.min(0.03, dur / 3));
  amp.gain.exponentialRampToValueAtTime(0.0001, begin + dur);
  osc.connect(amp);
  amp.connect(audio.destination);
  osc.start(begin);
  osc.stop(begin + dur + 0.03);
  active.push(osc);
}

function thud() {
  const audio = getCtx();
  if (!audio || muted) return;
  const begin = audio.currentTime;
  const length = Math.floor(audio.sampleRate * 0.45);
  const buffer = audio.createBuffer(1, length, audio.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i += 1) {
    data[i] = (Math.random() * 2 - 1) * (1 - i / length);
  }
  const noise = audio.createBufferSource();
  noise.buffer = buffer;
  const filter = audio.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.setValueAtTime(420, begin);
  filter.frequency.exponentialRampToValueAtTime(70, begin + 0.4);
  const amp = audio.createGain();
  amp.gain.setValueAtTime(0.16, begin);
  amp.gain.exponentialRampToValueAtTime(0.0001, begin + 0.42);
  noise.connect(filter);
  filter.connect(amp);
  amp.connect(audio.destination);
  noise.start(begin);
  noise.stop(begin + 0.45);
  active.push(noise);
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
      if (next) stopAll();
    },
    playTick() {
      tone({ freq: 740, start: 0, dur: 0.07, type: "sine", gain: 0.045 });
    },
    playLock() {
      stopAll();
      [0, 0.42, 0.84, 1.26, 1.68].forEach((start, index) => {
        tone({
          freq: 196 + index * 18,
          start,
          dur: 0.26,
          type: "sine",
          gain: 0.05,
        });
        tone({
          freq: 98,
          start,
          dur: 0.2,
          type: "triangle",
          gain: 0.04,
        });
      });
    },
    playCorrect() {
      stopAll();
      [523.25, 659.25, 783.99, 1046.5, 1318.51].forEach((freq, index) => {
        tone({
          freq,
          start: index * 0.09,
          dur: 0.62,
          type: "sine",
          gain: 0.1,
        });
        tone({
          freq: freq * 2,
          start: index * 0.09 + 0.02,
          dur: 0.28,
          type: "triangle",
          gain: 0.025,
        });
      });
    },
    playWrong() {
      stopAll();
      thud();
      [392, 311.13, 233.08, 174.61].forEach((freq, index) => {
        tone({
          freq,
          start: index * 0.15,
          dur: 0.48,
          type: "triangle",
          gain: 0.07,
          slide: freq * 0.82,
        });
        tone({
          freq: freq / 2,
          start: index * 0.15,
          dur: 0.55,
          type: "sine",
          gain: 0.08,
        });
      });
    },
  };
}
