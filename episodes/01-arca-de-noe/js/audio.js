// Motor de áudio: música de fundo, efeitos sonoros e narração,
// tudo gerado proceduralmente via Web Audio API + Web Speech API.
// Não depende de nenhum arquivo de áudio externo.

const CHORDS = {
  // Acordes em Dó maior (ambiente calmo/alegre) — usados nas cenas "leves".
  warm: [
    [261.63, 329.63, 392.00], // C E G
    [293.66, 349.23, 440.00], // D F A
    [329.63, 392.00, 493.88], // E G B
    [261.63, 329.63, 392.00],
  ],
  // Acordes menores/mais graves — usados na cena da tempestade.
  storm: [
    [220.00, 261.63, 329.63], // Am
    [196.00, 233.08, 293.66], // Gm-ish
    [220.00, 261.63, 329.63],
    [174.61, 220.00, 261.63], // Fm-ish
  ],
  // Acordes brilhantes — usados no final (arco-íris / promessa).
  bright: [
    [392.00, 493.88, 587.33],
    [349.23, 440.00, 523.25],
    [392.00, 493.88, 587.33],
    [440.00, 523.25, 659.25],
  ],
};

export class AudioEngine {
  constructor() {
    this.ctx = null;
    this.musicGain = null;
    this.sfxGain = null;
    this.musicTimer = null;
    this.currentMood = null;
    this.chordIndex = 0;
    this.muted = false;
    this.voicesReady = false;
    this.voiceEnabled = true;
  }

  // O AudioContext só pode ser criado após um gesto do usuário (clique).
  unlock() {
    if (this.ctx) return;
    const Ctx = window.AudioContext || window.webkitAudioContext;
    this.ctx = new Ctx();
    this.musicGain = this.ctx.createGain();
    this.musicGain.gain.value = 0.35;
    this.musicGain.connect(this.ctx.destination);

    this.sfxGain = this.ctx.createGain();
    this.sfxGain.gain.value = 0.5;
    this.sfxGain.connect(this.ctx.destination);
  }

  setMusicVolume(v) {
    if (this.musicGain) this.musicGain.gain.value = v;
  }

  setMuted(muted) {
    this.muted = muted;
    if (this.musicGain) this.musicGain.gain.value = muted ? 0 : this._lastMusicVol ?? 0.35;
  }

  // --- Música de fundo: pequenos acordes em loop com onda triangular suave ---
  playMusic(mood = 'warm') {
    if (!this.ctx) return;
    if (this.currentMood === mood && this.musicTimer) return;
    this.stopMusic();
    this.currentMood = mood;
    const chords = CHORDS[mood] || CHORDS.warm;
    this.chordIndex = 0;

    const playChord = () => {
      const chord = chords[this.chordIndex % chords.length];
      const now = this.ctx.currentTime;
      chord.forEach((freq, i) => {
        const osc = this.ctx.createOscillator();
        osc.type = i === 0 ? 'triangle' : 'sine';
        osc.frequency.value = freq;

        const gain = this.ctx.createGain();
        gain.gain.setValueAtTime(0, now);
        gain.gain.linearRampToValueAtTime(0.18 / (i + 1), now + 0.4);
        gain.gain.linearRampToValueAtTime(0, now + 1.9);

        osc.connect(gain);
        gain.connect(this.musicGain);
        osc.start(now);
        osc.stop(now + 2.0);
      });
      this.chordIndex++;
    };

    playChord();
    this.musicTimer = setInterval(playChord, 2000);
  }

  stopMusic() {
    if (this.musicTimer) {
      clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
    this.currentMood = null;
  }

  // --- Efeitos sonoros procedurais ---

  _envelopedOsc({ freq = 440, type = 'sine', duration = 0.25, gainPeak = 0.4, freqEnd = null }) {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (freqEnd) osc.frequency.linearRampToValueAtTime(freqEnd, now + duration);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0, now);
    gain.gain.linearRampToValueAtTime(gainPeak, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + duration + 0.05);
  }

  sfxClick() {
    this._envelopedOsc({ freq: 520, type: 'square', duration: 0.08, gainPeak: 0.25 });
  }

  sfxHammer() {
    this._envelopedOsc({ freq: 180, type: 'square', duration: 0.12, gainPeak: 0.35, freqEnd: 90 });
  }

  sfxFootstep() {
    this._envelopedOsc({ freq: 140, type: 'sine', duration: 0.1, gainPeak: 0.2, freqEnd: 90 });
  }

  sfxShimmer() {
    this._envelopedOsc({ freq: 880, type: 'sine', duration: 0.6, gainPeak: 0.2, freqEnd: 1400 });
    this._envelopedOsc({ freq: 1320, type: 'sine', duration: 0.8, gainPeak: 0.12, freqEnd: 1760 });
  }

  sfxThunder() {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const bufferSize = this.ctx.sampleRate * 0.6;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
    }
    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 220;

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.55, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.6);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.sfxGain);
    noise.start(now);
    noise.stop(now + 0.6);
  }

  sfxDove() {
    // batida de asas: pequenos pulsos agudos rápidos
    const now = this.ctx?.currentTime ?? 0;
    for (let i = 0; i < 5; i++) {
      setTimeout(() => this._envelopedOsc({ freq: 500 + i * 30, type: 'triangle', duration: 0.07, gainPeak: 0.12 }), i * 90);
    }
  }

  // --- Chuva contínua (ruído filtrado em loop) ---
  startRain(intensity = 0.3) {
    if (!this.ctx || this._rainNode) return;
    const bufferSize = 2 * this.ctx.sampleRate;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;

    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;
    noise.loop = true;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 1200;
    filter.Q.value = 0.6;

    const gain = this.ctx.createGain();
    gain.gain.value = intensity;

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.sfxGain);
    noise.start();

    this._rainNode = { noise, gain };
  }

  stopRain() {
    if (!this._rainNode) return;
    const { noise, gain } = this._rainNode;
    const now = this.ctx.currentTime;
    gain.gain.linearRampToValueAtTime(0, now + 0.8);
    setTimeout(() => { try { noise.stop(); } catch (e) {} }, 900);
    this._rainNode = null;
  }

  // --- Narração / diálogo via Web Speech API ---
  speak(text, { pitch = 1, rate = 1, onend } = {}) {
    if (!this.voiceEnabled || !('speechSynthesis' in window)) {
      if (onend) setTimeout(onend, estimateReadMs(text));
      return;
    }
    try {
      const utter = new SpeechSynthesisUtterance(text);
      utter.lang = 'pt-BR';
      utter.pitch = pitch;
      utter.rate = rate;
      utter.onend = () => onend && onend();
      utter.onerror = () => onend && onend();
      speechSynthesis.speak(utter);
    } catch (e) {
      if (onend) setTimeout(onend, estimateReadMs(text));
    }
  }

  cancelSpeech() {
    if ('speechSynthesis' in window) speechSynthesis.cancel();
  }
}

export function estimateReadMs(text) {
  const words = text.split(/\s+/).filter(Boolean).length;
  return Math.max(1200, (words / 2.6) * 1000);
}
