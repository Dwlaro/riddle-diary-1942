/* ==========================================================================
   纯 Web Audio API 程序化音效与暗黑书房氛围音合成器
   零外部音频依赖，支持独立静音控制与浏览器交互后安全解锁
   ========================================================================== */

class SoundEngine {
  constructor() {
    this.ctx = null;
    this.sfxEnabled = true;
    this.ambientEnabled = true;
    this.ambientNodes = null;
    this.noiseBuffer = null;
  }

  /**
   * 必须在用户首次交互后调用以解锁 AudioContext
   */
  unlock() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      this.ctx = new AudioCtx();
      this.noiseBuffer = this._createNoiseBuffer();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    if (this.ambientEnabled && !this.ambientNodes) {
      this._startAmbient();
    }
  }

  setSfxEnabled(enabled) {
    this.sfxEnabled = enabled;
  }

  setAmbientEnabled(enabled) {
    this.ambientEnabled = enabled;
    if (!this.ctx) return;
    if (enabled) {
      this._startAmbient();
    } else {
      this._stopAmbient();
    }
  }

  _createNoiseBuffer() {
    const sampleRate = this.ctx.sampleRate;
    const length = sampleRate * 1.5;
    const buffer = this.ctx.createBuffer(1, length, sampleRate);
    const data = buffer.getChannelData(0);
    let lastOut = 0;
    for (let i = 0; i < length; i++) {
      const white = Math.random() * 2 - 1;
      // 柔和粉红/棕噪混合，更贴近羊皮纸摩擦质感
      data[i] = (lastOut + 0.08 * white) / 1.08;
      lastOut = data[i];
    }
    return buffer;
  }

  /**
   * 抽起卡牌：轻脆羊皮纸摩擦声
   */
  playCardPickup() {
    if (!this.sfxEnabled || !this.ctx || !this.noiseBuffer) return;
    const now = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1600, now);
    filter.frequency.exponentialRampToValueAtTime(2800, now + 0.07);
    filter.Q.value = 1.4;

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.16, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.085);

    src.connect(filter).connect(gain).connect(this.ctx.destination);
    src.start(now, Math.random() * 0.6, 0.09);
  }

  /**
   * 卡牌落回绒面书桌：低沉纸面轻拍声
   */
  playCardDrop() {
    if (!this.sfxEnabled || !this.ctx || !this.noiseBuffer) return;
    const now = this.ctx.currentTime;

    const osc = this.ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(145, now);
    osc.frequency.exponentialRampToValueAtTime(62, now + 0.065);

    const gOsc = this.ctx.createGain();
    gOsc.gain.setValueAtTime(0.11, now);
    gOsc.gain.exponentialRampToValueAtTime(0.001, now + 0.07);
    osc.connect(gOsc).connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.08);

    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 1100;

    const gNoise = this.ctx.createGain();
    gNoise.gain.setValueAtTime(0.11, now);
    gNoise.gain.exponentialRampToValueAtTime(0.001, now + 0.06);
    src.connect(filter).connect(gNoise).connect(this.ctx.destination);
    src.start(now, Math.random() * 0.5, 0.07);
  }

  /**
   * 卡牌嵌入行动槽：清脆木质/黄铜锁扣声
   */
  playSlotSnap() {
    if (!this.sfxEnabled || !this.ctx) return;
    const now = this.ctx.currentTime;

    const osc1 = this.ctx.createOscillator();
    osc1.type = 'triangle';
    osc1.frequency.setValueAtTime(320, now);
    osc1.frequency.exponentialRampToValueAtTime(160, now + 0.06);

    const osc2 = this.ctx.createOscillator();
    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(880, now);
    osc2.frequency.exponentialRampToValueAtTime(660, now + 0.09);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.13, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.11);

    osc1.connect(gain);
    osc2.connect(gain);
    gain.connect(this.ctx.destination);

    osc1.start(now);
    osc2.start(now);
    osc1.stop(now + 0.12);
    osc2.stop(now + 0.12);
  }

  /**
   * 启动行动槽：厚重黄铜齿轮触发音
   */
  playVerbStart() {
    if (!this.sfxEnabled || !this.ctx) return;
    const now = this.ctx.currentTime;
    const freqs = [220, 329.63]; // A3 + E4
    freqs.forEach((f, idx) => {
      const osc = this.ctx.createOscillator();
      osc.type = idx === 0 ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(f, now + idx * 0.045);

      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.001, now + idx * 0.045);
      gain.gain.linearRampToValueAtTime(0.09, now + idx * 0.045 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.36);

      osc.connect(gain).connect(this.ctx.destination);
      osc.start(now + idx * 0.045);
      osc.stop(now + 0.38);
    });
  }

  /**
   * 行动完成钟鸣：深沉神秘小调和弦钟声
   */
  playVerbComplete() {
    if (!this.sfxEnabled || !this.ctx) return;
    const now = this.ctx.currentTime;
    // D 小调神秘九和弦：D4, F4, A4, E5
    const notes = [293.66, 349.23, 440.0, 659.25];
    notes.forEach((freq, i) => {
      const t = now + i * 0.055;
      const osc = this.ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t);

      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(i === 3 ? 0.055 : 0.075, t + 0.025);
      gain.gain.exponentialRampToValueAtTime(0.0008, t + 1.15);

      osc.connect(gain).connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + 1.2);
    });
  }

  /**
   * 新行动槽出现 / 重要发现提示音
   */
  playDiscovery() {
    if (!this.sfxEnabled || !this.ctx) return;
    const now = this.ctx.currentTime;
    const notes = [220, 293.66, 440, 523.25];
    notes.forEach((freq, i) => {
      const t = now + i * 0.07;
      const osc = this.ctx.createOscillator();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, t);

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 1800;

      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.08, t + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0008, t + 1.4);

      osc.connect(filter).connect(gain).connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + 1.45);
    });
  }

  /**
   * 邓布利多凝视 / 疑云警示低音
   */
  playWarning() {
    if (!this.sfxEnabled || !this.ctx) return;
    const now = this.ctx.currentTime;
    [146.83, 155.56].forEach((freq) => {
      const osc = this.ctx.createOscillator();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(freq, now);

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(420, now);
      filter.frequency.exponentialRampToValueAtTime(160, now + 0.9);

      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.055, now + 0.08);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.95);

      osc.connect(filter).connect(gain).connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 1.0);
    });
  }

  /**
   * 密室开启 / 灵魂分裂高潮仪式重低音共鸣
   */
  playRitualClimax() {
    if (!this.sfxEnabled || !this.ctx) return;
    const now = this.ctx.currentTime;
    const chord = [73.42, 110.0, 138.59, 220.0, 277.18]; // D2 + A2 + C#3 + A3 + C#4 诡谲增音程
    chord.forEach((freq, idx) => {
      const osc = this.ctx.createOscillator();
      osc.type = idx < 2 ? 'sawtooth' : 'triangle';
      osc.frequency.setValueAtTime(freq, now);
      osc.frequency.exponentialRampToValueAtTime(freq * 0.985, now + 1.8);

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(950, now);
      filter.frequency.exponentialRampToValueAtTime(220, now + 1.8);

      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(idx < 2 ? 0.065 : 0.045, now + 0.14);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + 1.85);

      osc.connect(filter).connect(gain).connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 1.9);
    });
  }

  /**
   * 红茶杯轻碰与茶面涟漪声（暂停 / 恢复）
   */
  playTeaClink() {
    if (!this.sfxEnabled || !this.ctx) return;
    const now = this.ctx.currentTime;
    // 清脆骨瓷碰声 + 柔和水面泛音
    [1760, 2637].forEach((freq, i) => {
      const osc = this.ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + i * 0.015);
      osc.frequency.exponentialRampToValueAtTime(freq * 0.992, now + 0.35);

      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.001, now + i * 0.015);
      gain.gain.linearRampToValueAtTime(i === 0 ? 0.055 : 0.032, now + i * 0.015 + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.38);

      osc.connect(gain).connect(this.ctx.destination);
      osc.start(now + i * 0.015);
      osc.stop(now + 0.42);
    });
  }

  /**
   * 羽毛笔轻划羊皮纸声（打开/收起里德尔手记）
   */
  playQuillScratch() {
    if (!this.sfxEnabled || !this.ctx || !this.noiseBuffer) return;
    const now = this.ctx.currentTime;
    [0, 0.085].forEach((offset, i) => {
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuffer;

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(i === 0 ? 2200 : 2700, now + offset);
      filter.frequency.exponentialRampToValueAtTime(1400, now + offset + 0.075);
      filter.Q.value = 2.6;

      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.001, now + offset);
      gain.gain.linearRampToValueAtTime(0.14, now + offset + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.08);

      src.connect(filter).connect(gain).connect(this.ctx.destination);
      src.start(now + offset, Math.random() * 0.4, 0.09);
    });
  }

  /**
   * 挥动紫杉木魔杖与星芒整理声（整理桌面）
   */
  playWandSwish() {
    if (!this.sfxEnabled || !this.ctx) return;
    const now = this.ctx.currentTime;
    // 挥杖气流掠过 + 晶莹星尘琶音
    if (this.noiseBuffer) {
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(600, now);
      filter.frequency.exponentialRampToValueAtTime(2900, now + 0.16);
      filter.Q.value = 1.8;
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(0.14, now + 0.05);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
      src.connect(filter).connect(g).connect(this.ctx.destination);
      src.start(now, 0.1, 0.24);
    }
    [587.33, 880, 1174.66, 1567.98].forEach((freq, i) => {
      const t = now + 0.04 + i * 0.042;
      const osc = this.ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t);
      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.045, t + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0008, t + 0.42);
      osc.connect(gain).connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + 0.45);
    });
  }

  /**
   * 黄铜指南针指针回北校准声（居中视角）
   */
  playCompassSpin() {
    if (!this.sfxEnabled || !this.ctx) return;
    const now = this.ctx.currentTime;
    [0, 0.055, 0.12, 0.2].forEach((offset, i) => {
      const osc = this.ctx.createOscillator();
      osc.type = 'triangle';
      const base = 740 + i * 110;
      osc.frequency.setValueAtTime(base, now + offset);
      osc.frequency.exponentialRampToValueAtTime(base * 0.72, now + offset + 0.04);
      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.055 - i * 0.008, now + offset);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + offset + 0.048);
      osc.connect(gain).connect(this.ctx.destination);
      osc.start(now + offset);
      osc.stop(now + offset + 0.055);
    });
  }

  /**
   * 魔法音乐盒拨片叮咚声（打开音乐盒菜单 / 切换开关）
   */
  playMusicBoxChime() {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    [1046.5, 1318.5, 1567.98].forEach((freq, i) => {
      const t = now + i * 0.06;
      const osc = this.ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t);
      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.038, t + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0008, t + 0.55);
      osc.connect(gain).connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + 0.6);
    });
  }

  /**
   * 暗黑斯莱特林书房氛围低音（极轻、可随时开关）
   */
  _startAmbient() {
    if (!this.ctx || this.ambientNodes) return;
    const now = this.ctx.currentTime;
    const master = this.ctx.createGain();
    master.gain.setValueAtTime(0.0001, now);
    master.gain.linearRampToValueAtTime(0.032, now + 2.2);

    const lowpass = this.ctx.createBiquadFilter();
    lowpass.type = 'lowpass';
    lowpass.frequency.value = 185;

    // D2 (73.42Hz) 与 A2 (110Hz) 极缓和暗弦底噪
    const osc1 = this.ctx.createOscillator();
    osc1.type = 'sawtooth';
    osc1.frequency.value = 73.42;

    const osc2 = this.ctx.createOscillator();
    osc2.type = 'triangle';
    osc2.frequency.value = 110.0;

    // 极缓慢呼吸调制
    const lfo = this.ctx.createOscillator();
    lfo.type = 'sine';
    lfo.frequency.value = 0.08;
    const lfoGain = this.ctx.createGain();
    lfoGain.gain.value = 45;
    lfo.connect(lfoGain).connect(lowpass.frequency);

    osc1.connect(lowpass);
    osc2.connect(lowpass);
    lowpass.connect(master).connect(this.ctx.destination);

    osc1.start(now);
    osc2.start(now);
    lfo.start(now);

    this.ambientNodes = { master, osc1, osc2, lfo };
  }

  _stopAmbient() {
    if (!this.ctx || !this.ambientNodes) return;
    const now = this.ctx.currentTime;
    const { master, osc1, osc2, lfo } = this.ambientNodes;
    try {
      master.gain.cancelScheduledValues(now);
      master.gain.setValueAtTime(master.gain.value, now);
      master.gain.exponentialRampToValueAtTime(0.0001, now + 0.5);
      osc1.stop(now + 0.55);
      osc2.stop(now + 0.55);
      lfo.stop(now + 0.55);
    } catch {
      // 忽略已停止节点
    }
    this.ambientNodes = null;
  }
}

export const soundEngine = new SoundEngine();
