/**
 * 望月長河・趙氏家譜 — 拉赫曼尼諾夫風格・五首大提琴抒情樂章自動輪播引擎 (Web Audio API)
 * 自動依序播放五首悠揚大提琴與浪漫派鋼琴樂章，無需手動切換。
 */
class RachmaninoffCelloAutoPlayer {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.isPlaying = false;
    this.userMuted = false;
    this.timerId = null;
    this.barIndex = 0;
    this.trackIndex = 0;
    this.volume = 0.52;
    this.onStateChange = null;

    // 五首拉赫曼尼諾夫抒情大提琴風格樂章（自動依序循環播放）
    this.tracks = [
      {
        id: 'rach-1',
        nameTC: '拉赫曼尼諾夫・大提琴深情行板',
        nameSC: '拉赫曼尼诺夫・大提琴深情行板',
        beatSec: 0.78,
        bars: [
          { bass: 77.78, arp: [155.56, 233.08, 311.13, 392.00, 311.13, 233.08], cello: [[0.0, 233.08, 2.2, 0.85], [2.2, 261.63, 0.9, 0.78], [3.1, 293.66, 1.0, 0.82]] },
          { bass: 65.41, arp: [130.81, 196.00, 233.08, 311.13, 233.08, 196.00], cello: [[0.0, 311.13, 2.4, 0.88], [2.4, 293.66, 0.8, 0.78], [3.2, 261.63, 0.9, 0.75]] },
          { bass: 87.31, arp: [174.61, 207.65, 261.63, 311.13, 261.63, 207.65], cello: [[0.0, 233.08, 1.6, 0.80], [1.6, 207.65, 1.4, 0.82], [3.0, 196.00, 1.1, 0.76]] },
          { bass: 58.27, arp: [116.54, 174.61, 233.08, 293.66, 233.08, 174.61], cello: [[0.0, 174.61, 3.6, 0.78]] },
          { bass: 98.00, arp: [146.83, 196.00, 233.08, 293.66, 233.08, 196.00], cello: [[0.0, 293.66, 1.8, 0.86], [1.8, 311.13, 1.1, 0.88], [2.9, 349.23, 1.2, 0.90]] },
          { bass: 103.83, arp: [155.56, 207.65, 261.63, 311.13, 261.63, 207.65], cello: [[0.0, 392.00, 2.2, 0.92], [2.2, 349.23, 0.9, 0.84], [3.1, 311.13, 1.0, 0.80]] },
          { bass: 87.31, arp: [174.61, 207.65, 261.63, 293.66, 233.08, 174.61], cello: [[0.0, 293.66, 1.8, 0.82], [1.8, 261.63, 1.2, 0.78], [3.0, 233.08, 1.1, 0.74]] },
          { bass: 77.78, arp: [155.56, 196.00, 233.08, 311.13, 233.08, 196.00], cello: [[0.0, 155.56, 3.8, 0.82]] }
        ]
      },
      {
        id: 'rach-2',
        nameTC: '拉赫曼尼諾夫・練聲曲意境',
        nameSC: '拉赫曼尼诺夫・练声曲意境',
        beatSec: 0.86,
        bars: [
          { bass: 73.42, arp: [146.83, 220.00, 261.63, 349.23, 261.63, 220.00], cello: [[0.0, 220.00, 2.0, 0.84], [2.0, 261.63, 1.0, 0.82], [3.0, 293.66, 1.1, 0.85]] },
          { bass: 98.00, arp: [146.83, 196.00, 233.08, 293.66, 233.08, 196.00], cello: [[0.0, 293.66, 1.6, 0.86], [1.6, 261.63, 1.2, 0.80], [2.8, 233.08, 1.3, 0.78]] },
          { bass: 82.41, arp: [164.81, 196.00, 246.94, 329.63, 246.94, 196.00], cello: [[0.0, 220.00, 2.2, 0.82], [2.2, 196.00, 1.8, 0.76]] },
          { bass: 110.00, arp: [164.81, 220.00, 277.18, 329.63, 277.18, 220.00], cello: [[0.0, 164.81, 3.6, 0.78]] },
          { bass: 116.54, arp: [174.61, 233.08, 293.66, 349.23, 293.66, 233.08], cello: [[0.0, 293.66, 1.8, 0.88], [1.8, 329.63, 1.1, 0.90], [2.9, 349.23, 1.2, 0.92]] },
          { bass: 98.00, arp: [146.83, 196.00, 233.08, 349.23, 293.66, 233.08], cello: [[0.0, 329.63, 2.0, 0.86], [2.0, 293.66, 1.0, 0.82], [3.0, 261.63, 1.1, 0.78]] },
          { bass: 110.00, arp: [146.83, 220.00, 261.63, 293.66, 220.00, 164.81], cello: [[0.0, 220.00, 2.0, 0.82], [2.0, 196.00, 1.0, 0.76], [3.0, 164.81, 1.1, 0.74]] },
          { bass: 73.42, arp: [146.83, 174.61, 220.00, 293.66, 220.00, 174.61], cello: [[0.0, 146.83, 3.8, 0.82]] }
        ]
      },
      {
        id: 'rach-3',
        nameTC: '拉赫曼尼諾夫・秋日暮色夜曲',
        nameSC: '拉赫曼尼诺夫・秋日暮色夜曲',
        beatSec: 0.84,
        bars: [
          { bass: 65.41, arp: [130.81, 196.00, 233.08, 311.13, 233.08, 196.00], cello: [[0.0, 196.00, 2.0, 0.82], [2.0, 233.08, 1.1, 0.84], [3.1, 261.63, 1.0, 0.82]] },
          { bass: 103.83, arp: [155.56, 207.65, 261.63, 311.13, 261.63, 207.65], cello: [[0.0, 311.13, 2.6, 0.86], [2.6, 293.66, 1.4, 0.78]] },
          { bass: 87.31, arp: [174.61, 207.65, 261.63, 349.23, 261.63, 207.65], cello: [[0.0, 261.63, 1.8, 0.84], [1.8, 233.08, 1.2, 0.80], [3.0, 207.65, 1.1, 0.76]] },
          { bass: 98.00, arp: [146.83, 196.00, 246.94, 293.66, 246.94, 196.00], cello: [[0.0, 196.00, 3.6, 0.78]] },
          { bass: 77.78, arp: [155.56, 196.00, 233.08, 311.13, 233.08, 196.00], cello: [[0.0, 233.08, 1.6, 0.84], [1.6, 293.66, 1.4, 0.86], [3.0, 311.13, 1.1, 0.88]] },
          { bass: 87.31, arp: [174.61, 207.65, 261.63, 311.13, 261.63, 207.65], cello: [[0.0, 349.23, 2.2, 0.90], [2.2, 311.13, 1.0, 0.82], [3.2, 261.63, 0.9, 0.78]] },
          { bass: 98.00, arp: [146.83, 196.00, 246.94, 293.66, 246.94, 196.00], cello: [[0.0, 246.94, 2.0, 0.80], [2.0, 233.08, 2.0, 0.76]] },
          { bass: 65.41, arp: [130.81, 155.56, 196.00, 261.63, 196.00, 155.56], cello: [[0.0, 196.00, 3.8, 0.80]] }
        ]
      },
      {
        id: 'rach-4',
        nameTC: '拉赫曼尼諾夫・月下抒情變奏',
        nameSC: '拉赫曼尼诺夫・月下抒情变奏',
        beatSec: 0.76,
        bars: [
          { bass: 69.30, arp: [138.59, 207.65, 277.18, 349.23, 277.18, 207.65], cello: [[0.0, 277.18, 1.8, 0.86], [1.8, 311.13, 1.1, 0.88], [2.9, 349.23, 1.2, 0.90]] },
          { bass: 116.54, arp: [174.61, 233.08, 277.18, 349.23, 277.18, 233.08], cello: [[0.0, 349.23, 2.2, 0.90], [2.2, 311.13, 0.9, 0.82], [3.1, 277.18, 1.0, 0.80]] },
          { bass: 92.50, arp: [185.00, 233.08, 277.18, 369.99, 277.18, 233.08], cello: [[0.0, 277.18, 1.8, 0.84], [1.8, 233.08, 1.2, 0.80], [3.0, 207.65, 1.1, 0.78]] },
          { bass: 103.83, arp: [155.56, 207.65, 261.63, 311.13, 261.63, 207.65], cello: [[0.0, 207.65, 3.6, 0.80]] },
          { bass: 69.30, arp: [138.59, 207.65, 277.18, 349.23, 277.18, 207.65], cello: [[0.0, 349.23, 1.8, 0.90], [1.8, 369.99, 1.2, 0.92], [3.0, 415.30, 1.1, 0.92]] },
          { bass: 92.50, arp: [185.00, 233.08, 277.18, 369.99, 277.18, 233.08], cello: [[0.0, 369.99, 2.0, 0.88], [2.0, 349.23, 1.0, 0.84], [3.0, 311.13, 1.1, 0.80]] },
          { bass: 103.83, arp: [155.56, 207.65, 261.63, 311.13, 261.63, 207.65], cello: [[0.0, 311.13, 2.0, 0.82], [2.0, 277.18, 2.0, 0.78]] },
          { bass: 69.30, arp: [138.59, 174.61, 207.65, 277.18, 207.65, 174.61], cello: [[0.0, 207.65, 3.8, 0.82]] }
        ]
      },
      {
        id: 'rach-5',
        nameTC: '拉赫曼尼諾夫・故園晨光終曲',
        nameSC: '拉赫曼尼诺夫・故园晨光终曲',
        beatSec: 0.80,
        bars: [
          { bass: 87.31, arp: [174.61, 220.00, 261.63, 349.23, 261.63, 220.00], cello: [[0.0, 261.63, 2.0, 0.84], [2.0, 293.66, 1.0, 0.82], [3.0, 329.63, 1.1, 0.86]] },
          { bass: 73.42, arp: [146.83, 220.00, 261.63, 349.23, 261.63, 220.00], cello: [[0.0, 349.23, 2.4, 0.88], [2.4, 329.63, 0.8, 0.82], [3.2, 293.66, 0.9, 0.78]] },
          { bass: 116.54, arp: [174.61, 233.08, 293.66, 349.23, 293.66, 233.08], cello: [[0.0, 293.66, 1.8, 0.84], [1.8, 261.63, 1.2, 0.80], [3.0, 220.00, 1.1, 0.78]] },
          { bass: 65.41, arp: [130.81, 196.00, 261.63, 329.63, 261.63, 196.00], cello: [[0.0, 196.00, 3.6, 0.78]] },
          { bass: 87.31, arp: [174.61, 220.00, 261.63, 349.23, 261.63, 220.00], cello: [[0.0, 293.66, 1.8, 0.86], [1.8, 329.63, 1.1, 0.88], [2.9, 349.23, 1.2, 0.90]] },
          { bass: 116.54, arp: [174.61, 233.08, 293.66, 349.23, 293.66, 233.08], cello: [[0.0, 392.00, 2.2, 0.90], [2.2, 349.23, 1.0, 0.84], [3.2, 293.66, 0.9, 0.80]] },
          { bass: 65.41, arp: [130.81, 196.00, 233.08, 329.63, 261.63, 196.00], cello: [[0.0, 261.63, 2.0, 0.82], [2.0, 220.00, 2.0, 0.78]] },
          { bass: 87.31, arp: [174.61, 220.00, 261.63, 349.23, 261.63, 220.00], cello: [[0.0, 174.61, 3.8, 0.82]] }
        ]
      }
    ];
  }

  initContext() {
    if (this.ctx) return;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    this.ctx = new AudioCtx();

    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.value = 0.0001;

    const rate = this.ctx.sampleRate;
    const len = Math.floor(rate * 3.4);
    const impulse = this.ctx.createBuffer(2, len, rate);
    for (let ch = 0; ch < 2; ch++) {
      const data = impulse.getChannelData(ch);
      for (let i = 0; i < len; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.9) * 0.7;
      }
    }
    this.reverb = this.ctx.createConvolver();
    this.reverb.buffer = impulse;

    this.mixBus = this.ctx.createGain();
    this.mixBus.gain.value = 1.0;

    const dry = this.ctx.createGain();
    dry.gain.value = 0.65;
    const wet = this.ctx.createGain();
    wet.gain.value = 0.52;

    this.mixBus.connect(dry);
    this.mixBus.connect(this.reverb);
    this.reverb.connect(wet);
    dry.connect(this.masterGain);
    wet.connect(this.masterGain);
    this.masterGain.connect(this.ctx.destination);
  }

  playCelloNote(freq, startTime, duration, vel = 0.85) {
    if (!this.ctx || !freq) return;
    const osc1 = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    osc1.type = 'sawtooth';
    osc2.type = 'triangle';
    osc1.frequency.setValueAtTime(freq, startTime);
    osc2.frequency.setValueAtTime(freq * 1.0015, startTime);

    const lfo = this.ctx.createOscillator();
    const lfoGain = this.ctx.createGain();
    lfo.type = 'sine';
    lfo.frequency.value = 5.1;
    lfoGain.gain.setValueAtTime(0.0, startTime);
    lfoGain.gain.linearRampToValueAtTime(freq * 0.0055, startTime + Math.min(0.45, duration * 0.35));
    lfo.connect(lfoGain);
    lfoGain.connect(osc1.frequency);
    lfoGain.connect(osc2.frequency);

    const bodyPeak = this.ctx.createBiquadFilter();
    bodyPeak.type = 'peaking';
    bodyPeak.frequency.value = 280;
    bodyPeak.Q.value = 1.4;
    bodyPeak.gain.value = 5.5;

    const lp = this.ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(Math.min(freq * 3.8, 1250), startTime);
    lp.frequency.linearRampToValueAtTime(Math.min(freq * 4.6, 1500), startTime + duration * 0.45);
    lp.frequency.exponentialRampToValueAtTime(Math.max(freq * 2.1, 620), startTime + duration);
    lp.Q.value = 0.9;

    const g1 = this.ctx.createGain(); g1.gain.value = 0.55;
    const g2 = this.ctx.createGain(); g2.gain.value = 0.45;

    const env = this.ctx.createGain();
    const peakAmp = 0.145 * vel;
    env.gain.setValueAtTime(0.0001, startTime);
    env.gain.linearRampToValueAtTime(peakAmp, startTime + Math.min(0.28, duration * 0.22));
    env.gain.linearRampToValueAtTime(peakAmp * 0.88, startTime + duration * 0.78);
    env.gain.exponentialRampToValueAtTime(0.0001, startTime + duration + 0.28);

    osc1.connect(g1); g1.connect(bodyPeak);
    osc2.connect(g2); g2.connect(bodyPeak);
    bodyPeak.connect(lp);
    lp.connect(env);
    env.connect(this.mixBus);

    osc1.start(startTime);
    osc2.start(startTime);
    lfo.start(startTime);
    const stopAt = startTime + duration + 0.34;
    osc1.stop(stopAt);
    osc2.stop(stopAt);
    lfo.stop(stopAt);
  }

  playPianoNote(freq, startTime, duration = 2.2, amp = 0.068) {
    if (!this.ctx || !freq) return;
    const osc = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    osc.type = 'sine';
    osc2.type = 'triangle';
    osc.frequency.setValueAtTime(freq, startTime);
    osc2.frequency.setValueAtTime(freq * 2, startTime);

    const g2 = this.ctx.createGain(); g2.gain.value = 0.12;
    const lp = this.ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(Math.min(freq * 3.2, 1650), startTime);
    lp.frequency.exponentialRampToValueAtTime(Math.max(freq * 1.1, 260), startTime + duration);

    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.0001, startTime);
    g.gain.linearRampToValueAtTime(amp, startTime + 0.025);
    g.gain.exponentialRampToValueAtTime(amp * 0.35, startTime + 0.5);
    g.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    osc.connect(lp);
    osc2.connect(g2); g2.connect(lp);
    lp.connect(g);
    g.connect(this.mixBus);

    osc.start(startTime);
    osc2.start(startTime);
    osc.stop(startTime + duration + 0.08);
    osc2.stop(startTime + duration + 0.08);
  }

  scheduleBar() {
    if (!this.isPlaying) return;
    const track = this.tracks[this.trackIndex];
    const bar = track.bars[this.barIndex];
    const beat = track.beatSec;
    const barDur = beat * 4;
    const t0 = this.ctx.currentTime + 0.06;

    this.playPianoNote(bar.bass, t0, barDur * 1.15, 0.085);
    const step = barDur / bar.arp.length;
    bar.arp.forEach((f, idx) => {
      this.playPianoNote(f, t0 + idx * step, step * 3.2, 0.052);
    });
    bar.cello.forEach(([offset, f, durB, vel]) => {
      this.playCelloNote(f, t0 + offset * beat, durB * beat, vel);
    });

    this.barIndex++;
    // 每首曲目完整演奏完畢（2遍主題）自動平滑接續下一首（共五首輪播）
    if (this.barIndex >= track.bars.length) {
      this.barIndex = 0;
      this.trackIndex = (this.trackIndex + 1) % this.tracks.length;
      if (this.onStateChange) this.onStateChange();
    }
    this.timerId = setTimeout(() => this.scheduleBar(), Math.round(barDur * 1000));
  }

  play() {
    this.initContext();
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    if (this.isPlaying) return;
    this.isPlaying = true;
    const now = this.ctx.currentTime;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setValueAtTime(Math.max(this.masterGain.gain.value, 0.0001), now);
    this.masterGain.gain.linearRampToValueAtTime(this.volume, now + 0.8);
    this.scheduleBar();
    if (this.onStateChange) this.onStateChange();
  }

  pause() {
    this.isPlaying = false;
    if (this.timerId) {
      clearTimeout(this.timerId);
      this.timerId = null;
    }
    if (this.ctx && this.masterGain) {
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.linearRampToValueAtTime(0.0001, now + 0.5);
    }
    if (this.onStateChange) this.onStateChange();
  }

  toggle() {
    if (this.isPlaying) {
      this.userMuted = true;
      this.pause();
    } else {
      this.userMuted = false;
      this.play();
    }
    return this.isPlaying;
  }

  // 自動啟動：載入即嘗試播放，若瀏覽器政策需首次互動則於使用者點擊／滑動瞬間自動優雅淡入
  enableAutoPlay() {
    try {
      this.initContext();
      if (this.ctx.state === 'running') {
        this.play();
      }
    } catch (e) {}

    const unlock = () => {
      if (this.userMuted) return;
      if (!this.isPlaying) {
        this.play();
      } else if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      if (this.ctx && this.ctx.state === 'running') {
        ['pointerdown', 'keydown', 'touchstart'].forEach(ev => window.removeEventListener(ev, unlock));
      }
    };
    ['pointerdown', 'keydown', 'touchstart'].forEach(ev => window.addEventListener(ev, unlock, { passive: true }));
  }
}

window.ZhaoMusic = new RachmaninoffCelloAutoPlayer();
