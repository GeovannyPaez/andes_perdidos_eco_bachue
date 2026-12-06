/* Sonido original de Andes Perdidos, generado con Web Audio. */
(() => {
  'use strict';

  // Semitonos sobre la tónica. Cada silencio (-1) deja respirar el paisaje.
  const SCORES = [
    {
      root: 146.83,
      beat: 0.8,
      melody: [12, -1, 19, 17, -1, 14, 12, -1, 7, -1, 10, 12, 14, -1, -1, -1],
      bass: [0, -5, -2, -7],
      cutoff: 810,
      hiss: 0.037,
      air: 0.065
    },
    {
      root: 130.81,
      beat: 0.91,
      melody: [19, -1, -1, 17, 14, -1, 12, -1, -1, 7, 10, -1, 12, -1, -1, -1],
      bass: [0, -2, -5, -7],
      cutoff: 540,
      hiss: 0.08,
      air: 0.15
    },
    {
      root: 164.81,
      beat: 0.68,
      melody: [12, -1, 14, 19, 16, -1, 14, -1, 9, 12, -1, 16, 19, -1, 21, -1],
      bass: [0, -3, -7, -5],
      cutoff: 2210,
      hiss: 0.05,
      air: 0.08
    },
    {
      root: 110,
      beat: 0.94,
      melody: [12, -1, 15, -1, -1, 19, -1, 13, 12, -1, -1, 7, -1, 10, -1, -1],
      bass: [0, -4, -2, -5],
      cutoff: 315,
      hiss: 0.032,
      air: 0.1
    }
  ];
  const NOTE_HZ = [392, 493.88, 659.26];
  const unit = (value) => Math.min(1, Math.max(0, value));
  const transpose = (hz, semitones) => hz * 2 ** (semitones / 12);

  class AndesAudio {
    constructor() {
      this.ctx = null;
      this.level = 0;
      this.beat = 0;
      this.nextBeat = 0;
      this.nextDetail = 0;
      this.melodyUntil = 0;
      this.lastPlay = new Map();
      this.settings = { music: 0.65, effects: 0.72, muted: false };
      this.onVisibility = () => this.applyGain();
      if (typeof document !== 'undefined') {
        document.addEventListener('visibilitychange', this.onVisibility);
      }
    }

    unlock() {
      const Audio = globalThis.AudioContext || globalThis.webkitAudioContext;
      if (!Audio) return Promise.resolve(false);
      try {
        if (!this.ctx) this.build(new Audio());
        if (this.ctx.state === 'running') return Promise.resolve(true);
        return this.ctx.resume().then(
          () => true,
          () => false
        );
      } catch {
        return Promise.resolve(false);
      }
    }

    build(ctx) {
      this.ctx = ctx;
      this.master = ctx.createGain();
      const limiter = ctx.createDynamicsCompressor();
      limiter.threshold.value = -15;
      limiter.knee.value = 15;
      limiter.ratio.value = 5;
      this.master.connect(limiter).connect(ctx.destination);
      this.music = ctx.createGain();
      this.effects = ctx.createGain();
      this.music.connect(this.master);
      this.effects.connect(this.master);
      this.echo = ctx.createDelay(1);
      this.echo.delayTime.value = 0.32;
      const trail = ctx.createGain();
      const damp = ctx.createBiquadFilter();
      damp.type = 'lowpass';
      damp.frequency.value = 1650;
      trail.gain.value = 0.23;
      this.echo.connect(damp).connect(trail).connect(this.echo);
      trail.connect(this.music);

      // Una misma ráfaga estéreo sirve para viento, agua y roces breves.
      const frames = Math.round(ctx.sampleRate * 4);
      this.noise = ctx.createBuffer(2, frames, ctx.sampleRate);
      let seed = 2731;
      for (let channel = 0; channel < 2; channel++) {
        const samples = this.noise.getChannelData(channel);
        let previous = 0;
        for (let i = 0; i < frames; i++) {
          seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
          const white = seed / 2147483648 - 1;
          previous = 0.93 * previous + 0.07 * white;
          const softenEnds = Math.min(1, i / 400, (frames - 1 - i) / 400);
          samples[i] = (previous * 2.7 + 0.25 * white) * softenEnds;
        }
      }
      this.wind = ctx.createBufferSource();
      this.wind.buffer = this.noise;
      this.wind.loop = true;
      this.windTone = ctx.createBiquadFilter();
      this.windTone.type = 'lowpass';
      this.windTone.Q.value = 0.55;
      this.windGain = ctx.createGain();
      this.windGain.gain.value = 0;
      this.wind.connect(this.windTone).connect(this.windGain).connect(this.effects);
      this.wind.start();
      this.changeScore(this.level);
      this.applyGain();
    }

    configure(options = {}) {
      for (const key of ['music', 'effects']) {
        if (Number.isFinite(options[key])) this.settings[key] = unit(options[key]);
      }
      if (typeof options.muted === 'boolean') this.settings.muted = options.muted;
      this.applyGain();
    }

    applyGain() {
      if (!this.ctx) return;
      const now = this.ctx.currentTime;
      const hidden = typeof document !== 'undefined' && document.hidden;
      this.master.gain.setTargetAtTime(this.settings.muted || hidden ? 0 : 0.78, now, 0.035);
      this.music.gain.setTargetAtTime(this.settings.music ** 1.55, now, 0.05);
      this.effects.gain.setTargetAtTime(this.settings.effects ** 1.55, now, 0.05);
    }

    changeScore(level) {
      this.level = level;
      this.beat = 0;
      if (!this.ctx) return;
      const now = this.ctx.currentTime;
      const score = SCORES[level];
      this.nextBeat = now + 0.12;
      this.nextDetail = now + 1.8;
      this.windGain.gain.setTargetAtTime(score.hiss, now, 0.65);
      this.windTone.frequency.setTargetAtTime(score.cutoff, now, 0.7);
    }

    voice(hz, at, length, volume, opts = {}) {
      const ctx = this.ctx;
      const osc = ctx.createOscillator();
      const env = ctx.createGain();
      const bus = opts.bus || this.effects;
      osc.type = opts.wave || 'sine';
      osc.frequency.setValueAtTime(hz, at);
      if (opts.endHz) osc.frequency.exponentialRampToValueAtTime(opts.endHz, at + length);
      const attack = Math.min(opts.attack || 0.012, length * 0.55);
      env.gain.setValueAtTime(0, at);
      env.gain.linearRampToValueAtTime(volume, at + attack);
      env.gain.exponentialRampToValueAtTime(0.00008, at + length);
      osc.connect(env);
      const pan = ctx.createStereoPanner ? ctx.createStereoPanner() : null;
      if (pan) {
        pan.pan.value = opts.pan || 0;
        env.connect(pan).connect(bus);
      } else {
        env.connect(bus);
      }
      if (opts.echo) (pan || env).connect(this.echo);
      osc.start(at);
      osc.stop(at + length + 0.025);
      osc.onended = () => {
        osc.disconnect();
        env.disconnect();
        if (pan) pan.disconnect();
      };
    }

    rustle(at, duration, center, volume) {
      const ctx = this.ctx;
      const sample = ctx.createBufferSource();
      sample.buffer = this.noise;
      const tone = ctx.createBiquadFilter();
      tone.type = 'bandpass';
      tone.frequency.value = center;
      tone.Q.value = 0.8;
      const env = ctx.createGain();
      env.gain.setValueAtTime(0, at);
      env.gain.linearRampToValueAtTime(volume, at + 0.017);
      env.gain.exponentialRampToValueAtTime(0.0001, at + duration);
      sample.connect(tone).connect(env).connect(this.effects);
      sample.start(at, Math.random() * 2.5);
      sample.stop(at + duration + 0.01);
      sample.onended = () => {
        sample.disconnect();
        tone.disconnect();
        env.disconnect();
      };
    }

    musicBeat(at, danger) {
      const score = SCORES[this.level];
      const count = this.beat++;
      const step = count % score.melody.length;
      if (count % 8 === 0) {
        const root = transpose(score.root, score.bass[Math.floor(count / 8) % 4]) / 2;
        this.voice(root, at, score.beat * 7, 0.095, {
          bus: this.music,
          attack: 0.65,
          wave: 'triangle',
          pan: -0.1
        });
        this.voice(root * 1.5, at + 0.14, score.beat * 6.4, 0.06, { bus: this.music, attack: 0.76, pan: 0.16 });
      }
      const note = score.melody[step];
      if (note >= 0) {
        const hz = transpose(score.root, note + (Math.floor(count / 16) % 4 === 2 ? 5 : 0));
        const pan = Math.sin(count * 0.67) * 0.34;
        this.voice(hz, at, score.beat * 1.7, 0.072, { bus: this.music, attack: 0.085, echo: true, pan });
        this.voice(hz * 2.003, at + 0.014, score.beat * 0.75, 0.017, { bus: this.music, attack: 0.07, pan });
      }
      if (danger > 0.25 && count % 2 === 0) {
        this.voice(98, at, 0.35, 0.11 * danger, { endHz: 46, bus: this.music });
      }
    }

    update(level = 0, tension = 0, dt = 0) {
      const zone = SCORES[level] ? Number(level) : 0;
      if (zone !== this.level) this.changeScore(zone);
      if (
        !this.ctx ||
        this.ctx.state !== 'running' ||
        this.settings.muted ||
        (typeof document !== 'undefined' && document.hidden)
      )
        return;
      const now = this.ctx.currentTime;
      const danger = unit(Number(tension) || 0);
      // Al volver de otra pestaña se retoma el pulso sin tocar notas atrasadas.
      if (this.nextBeat < now - 0.15) this.nextBeat = now + 0.04;
      if (this.nextBeat < now + 0.13) {
        const at = Math.max(now, this.nextBeat);
        if (this.settings.music > 0 && at >= this.melodyUntil) this.musicBeat(at, danger);
        this.nextBeat = at + SCORES[zone].beat * (1 - danger * 0.2);
      }
      if (now >= this.nextDetail) {
        const score = SCORES[zone];
        this.windTone.frequency.setTargetAtTime(score.cutoff * (0.75 + Math.random() * 0.7), now, 1.3);
        this.windGain.gain.setTargetAtTime(score.hiss + Math.random() * score.air, now, 1.6);
        if (this.settings.effects > 0) {
          if (zone === 0) this.rustle(now, 0.1, 2100, 0.08);
          if (zone === 2 || zone === 3) {
            const hz = (zone === 2 ? 830 : 540) * (1 + Math.random() * 0.8);
            this.voice(hz, now, 0.18, 0.035, { endHz: hz * 1.43, pan: Math.random() - 0.5 });
            if (zone === 3) this.voice(hz, now + 0.35, 0.3, 0.011, { pan: 0.5 - Math.random() });
          }
        }
        this.nextDetail = now + 1.7 + Math.random() * 3.6;
      }
    }

    bell(index, at) {
      const hz = NOTE_HZ[index];
      this.voice(hz, at, 0.55, 0.22);
      this.voice(2 * hz, at, 0.23, 0.045);
    }

    melody(notes) {
      if (!this.ctx || this.ctx.state !== 'running' || this.settings.muted || !this.settings.effects) return;
      const now = this.ctx.currentTime + 0.025;
      if (now < this.melodyUntil) return;
      notes.forEach((index, beat) => {
        if (NOTE_HZ[index]) this.bell(index, now + beat * 0.62);
      });
      this.melodyUntil = now + notes.length * 0.62;
    }

    play(name) {
      if (!this.ctx || this.ctx.state !== 'running' || this.settings.muted || !this.settings.effects) return;
      const now = this.ctx.currentTime + 0.01;
      if (now - (this.lastPlay.get(name) ?? -1) < (name === 'step' ? 0.22 : 0.055)) return;
      this.lastPlay.set(name, now);
      const note = (hz, offset, length, volume, opts) => this.voice(hz, now + offset, length, volume, opts);
      const phrase = (notes, gap, length, volume) => {
        notes.forEach((hz, i) => note(hz, i * gap, length, volume, { pan: Math.sin(i) * 0.25 }));
      };
      if (/^tone[0-2]$/.test(name)) {
        this.bell(Number(name.slice(-1)), now);
        return;
      }
      if (name.startsWith('lullaby-')) {
        const length = { 'lullaby-tierra': 2, 'lullaby-agua': 4, 'lullaby-memoria': 6 }[name];
        const song = [392, 493.88, 440, 329.63, 369.99, 392];
        song.slice(0, length).forEach((hz, i) => {
          const at = i * 0.47;
          note(hz, at, i === length - 1 ? 1.5 : 0.62, 0.18, { attack: 0.12, echo: true });
          note(hz * 2, at + 0.03, 0.53, 0.032, { attack: 0.13 });
        });
        this.melodyUntil = now + length * 0.47 + 0.8;
        return;
      }
      switch (name) {
        case 'step':
          this.rustle(now, 0.12, this.level === 3 ? 900 : 470, 0.27);
          break;
        case 'dodge':
          this.rustle(now, 0.33, 1450, 0.52);
          break;
        case 'page':
        case 'journal':
          this.rustle(now, 0.24, 2150, 0.47);
          break;
        case 'damage':
          note(139, 0, 0.23, 0.25, { endHz: 62, wave: 'triangle' });
          break;
        case 'lantern':
          phrase([523.25, 783.99], 0.06, 0.27, 0.09);
          break;
        case 'flash':
          this.rustle(now, 0.42, 2580, 0.36);
          note(523.25, 0, 0.48, 0.15, { endHz: 1046.5 });
          break;
        case 'rest':
        case 'heal':
          phrase([261.63, 329.63, 392], 0.19, 0.8, 0.14);
          break;
        case 'collect':
        case 'memory':
          phrase([659.26, 783.99, 1046.5], 0.11, 0.74, 0.15);
          break;
        case 'solve':
        case 'key':
          phrase([392, 493.88, 587.33, 783.99], 0.14, 0.82, 0.16);
          break;
        case 'fail':
          note(246.94, 0, 0.38, 0.14, { endHz: 196, wave: 'triangle' });
          break;
        case 'rock':
          this.rustle(now, 0.48, 470, 0.68);
          note(116, 0, 0.48, 0.25, { endHz: 45 });
          break;
        case 'wave':
          note(65.41, 0, 0.82, 0.22, { endHz: 155, attack: 0.18 });
          break;
        case 'splash':
          this.rustle(now, 0.55, 1750, 0.5);
          break;
        case 'song':
          phrase([587.33, 622.25, 523.25], 0.27, 0.56, 0.14);
          break;
        case 'voices':
          [392, 493.88, 440].forEach((hz, i) => {
            note(hz, i * 0.33, 0.55, 0.15, { attack: 0.1, pan: -0.7 });
            note(hz * 0.85, 1.2 + i * 0.28, 0.57, 0.15, { endHz: hz * 0.8, pan: 0.7 });
          });
          break;
        case 'ending':
          phrase([293.66, 440, 523.25, 587.33, 880], 0.36, 1.62, 0.16);
          break;
        case 'interact':
        case 'ui':
          note(440, 0, 0.16, 0.085, { endHz: 466.16 });
          break;
      }
    }
  }

  globalThis.AndesAudio = AndesAudio;
})();
