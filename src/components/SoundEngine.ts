export class SoundEngine {
  private ctx: AudioContext | null = null;
  private bgmNode: AudioScheduledSourceNode | null = null;
  private bgmGain: GainNode | null = null;
  private isBgmPlaying = false;
  private bgmIntervalId: any = null;
  private isMuted = false;

  constructor() {
    // ユーザーインタラクションの後に初期化する
  }

  private initContext() {
    if (!this.ctx) {
      this.ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  toggleMute(): boolean {
    this.isMuted = !this.isMuted;
    if (this.isMuted) {
      if (this.bgmGain) {
        this.bgmGain.gain.value = 0;
      }
    } else {
      if (this.bgmGain) {
        this.bgmGain.gain.value = 0.15;
      }
    }
    return this.isMuted;
  }

  getMuted() {
    return this.isMuted;
  }

  // --- 効果音の再生 (Web Audio API によるリアルタイム合成) ---

  // タイピング音 (カチャッ)
  playTypeSound() {
    if (this.isMuted) return;
    this.initContext();
    if (!this.ctx) return;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(800, this.ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(1500, this.ctx.currentTime + 0.05);

    gain.gain.setValueAtTime(0.08, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.05);

    osc.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start();
    osc.stop(this.ctx.currentTime + 0.05);
  }

  // ミス入力音 (ペッ、ブッ)
  playMissSound() {
    if (this.isMuted) return;
    this.initContext();
    if (!this.ctx) return;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(180, this.ctx.currentTime);
    osc.frequency.setValueAtTime(100, this.ctx.currentTime + 0.08);

    gain.gain.setValueAtTime(0.12, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.15);

    osc.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start();
    osc.stop(this.ctx.currentTime + 0.15);
  }

  // 文を書き終えた時の効果音 (シャキーン！/ピコーン！)
  playCompleteSound() {
    if (this.isMuted) return;
    this.initContext();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;

    // アルペジオでキラキラ感を演出
    const notes = [523.25, 659.25, 783.99, 1046.50]; // C5, E5, G5, C6
    notes.forEach((freq, idx) => {
      const osc = this.ctx!.createOscillator();
      const gain = this.ctx!.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + idx * 0.05);

      gain.gain.setValueAtTime(0, now);
      gain.gain.linearRampToValueAtTime(0.1, now + idx * 0.05 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.05 + 0.25);

      osc.connect(gain);
      gain.connect(this.ctx!.destination);

      osc.start(now + idx * 0.05);
      osc.stop(now + idx * 0.05 + 0.25);
    });

    // 剣の斬撃音 (ホワイトノイズベース)
    this.playSlashNoise();
  }

  private playSlashNoise() {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    
    // 簡易的なノイズ生成
    const bufferSize = this.ctx.sampleRate * 0.15; // 0.15秒
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;

    // フィルターで金属音に近づける
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(2500, now);
    filter.frequency.exponentialRampToValueAtTime(4000, now + 0.12);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);

    noise.start(now);
    noise.stop(now + 0.15);
  }

  // 被ダメージ音 (ドゴッ！)
  playDamageSound() {
    if (this.isMuted) return;
    this.initContext();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;

    // 低い爆発音
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(150, now);
    osc.frequency.exponentialRampToValueAtTime(30, now + 0.25);

    gain.gain.setValueAtTime(0.25, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);

    // ノイズをブレンドしてザラつきを出す
    const bufferSize = this.ctx.sampleRate * 0.2;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    const noiseSource = this.ctx.createBufferSource();
    noiseSource.buffer = buffer;

    const noiseFilter = this.ctx.createBiquadFilter();
    noiseFilter.type = 'lowpass';
    noiseFilter.frequency.setValueAtTime(300, now);

    const noiseGain = this.ctx.createGain();
    noiseGain.gain.setValueAtTime(0.15, now);
    noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);

    noiseSource.connect(noiseFilter);
    noiseFilter.connect(noiseGain);
    noiseGain.connect(this.ctx.destination);

    osc.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start(now);
    noiseSource.start(now);

    osc.stop(now + 0.25);
    noiseSource.stop(now + 0.2);
  }

  // ゲームオーバーファンファーレ
  playGameOverSound() {
    if (this.isMuted) return;
    this.initContext();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const notes = [293.66, 277.18, 261.63, 246.94]; // D4, C#4, C4, B3 (悲しい下降)
    
    notes.forEach((freq, idx) => {
      const osc = this.ctx!.createOscillator();
      const gain = this.ctx!.createGain();

      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(freq, now + idx * 0.25);

      gain.gain.setValueAtTime(0.1, now + idx * 0.25);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.25 + 0.3);

      osc.connect(gain);
      gain.connect(this.ctx!.destination);

      osc.start(now + idx * 0.25);
      osc.stop(now + idx * 0.25 + 0.3);
    });
  }

  // ゲームクリアファンファーレ
  playVictorySound() {
    if (this.isMuted) return;
    this.initContext();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    // ドタララッタラー！ (C4, G3, C4, E4, G4, C5)
    const melody = [
      { f: 261.63, d: 0.15 }, // C4
      { f: 196.00, d: 0.15 }, // G3
      { f: 261.63, d: 0.15 }, // C4
      { f: 329.63, d: 0.15 }, // E4
      { f: 392.00, d: 0.10 }, // G4
      { f: 329.63, d: 0.10 }, // E4
      { f: 523.25, d: 0.50 }  // C5
    ];

    let currentOffset = 0;
    melody.forEach((note) => {
      const osc = this.ctx!.createOscillator();
      const gain = this.ctx!.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(note.f, now + currentOffset);

      gain.gain.setValueAtTime(0.12, now + currentOffset);
      gain.gain.exponentialRampToValueAtTime(0.001, now + currentOffset + note.d);

      osc.connect(gain);
      gain.connect(this.ctx!.destination);

      osc.start(now + currentOffset);
      osc.stop(now + currentOffset + note.d);

      currentOffset += note.d + 0.02;
    });
  }

  // --- BGMの再生 ---

  async playBGM() {
    if (this.isBgmPlaying) return;
    this.initContext();
    if (!this.ctx) return;

    this.isBgmPlaying = true;

    // 相棒が作成した typeBGM のロードを試みる
    try {
      const bgmPath = "/typeBGM.mp3";
      const response = await fetch(bgmPath);
      
      if (!response.ok) {
        throw new Error("BGM file load failed, status code: " + response.status);
      }

      const arrayBuffer = await response.arrayBuffer();
      if (arrayBuffer.byteLength === 0) {
        throw new Error("BGM file is empty (0 bytes).");
      }

      const audioBuffer = await this.ctx.decodeAudioData(arrayBuffer);
      
      // MP3特有の先頭と末尾の無音（エンコード遅延・パディング）を自動検出してカット
      const channelData = audioBuffer.getChannelData(0);
      const sampleRate = audioBuffer.sampleRate;
      const threshold = 0.003; // 音の有無を判定する閾値

      let startSample = 0;
      for (let i = 0; i < Math.min(channelData.length, sampleRate * 2); i++) { // 最大最初の2秒間
        if (Math.abs(channelData[i]) > threshold) {
          startSample = i;
          break;
        }
      }

      let endSample = channelData.length - 1;
      const minEndSearch = Math.max(0, channelData.length - sampleRate * 2); // 末尾2秒間
      for (let i = channelData.length - 1; i >= minEndSearch; i--) {
        if (Math.abs(channelData[i]) > threshold) {
          endSample = i;
          break;
        }
      }

      const loopStart = startSample / sampleRate;
      const loopEnd = endSample / sampleRate;
      
      const bufferSource = this.ctx.createBufferSource();
      bufferSource.buffer = audioBuffer;
      bufferSource.loop = true;
      bufferSource.loopStart = loopStart;
      bufferSource.loopEnd = loopEnd;

      this.bgmGain = this.ctx.createGain();
      this.bgmGain.gain.value = this.isMuted ? 0 : 0.15;

      bufferSource.connect(this.bgmGain);
      this.bgmGain.connect(this.ctx.destination);

      bufferSource.start(0);
      this.bgmNode = bufferSource;
      console.log("Successfully started custom MP3 BGM.");
    } catch (e) {
      console.warn("Could not load/decode MP3 BGM, falling back to Retro 8bit Synth BGM loop.", e);
      this.start8bitBgmLoop();
    }
  }

  stopBGM() {
    this.isBgmPlaying = false;
    
    // MP3 BGMの停止
    if (this.bgmNode) {
      try {
        this.bgmNode.stop();
      } catch (e) {}
      this.bgmNode = null;
    }

    // 8bit BGMループの停止
    if (this.bgmIntervalId) {
      clearInterval(this.bgmIntervalId);
      this.bgmIntervalId = null;
    }
  }

  // 8bit レトロゲーム風BGM（リアルタイム生成自動演奏）
  private start8bitBgmLoop() {
    if (!this.ctx) return;

    // コード進行: Am -> F -> G -> C (王道のファンタジー進行)
    const chords = [
      [220.00, 261.63, 329.63], // Am (A3, C4, E4)
      [174.61, 220.00, 261.63], // F  (F3, A3, C4)
      [196.00, 246.94, 293.66], // G  (G3, B3, D4)
      [261.63, 329.63, 392.00]  // C  (C4, E4, G4)
    ];

    // メロディのスケール音（Aマイナー・ペンタトニック＋α）
    const scale = [220.00, 246.94, 261.63, 293.66, 329.63, 392.00, 440.00, 493.88, 523.25, 587.33, 659.25];

    let beat = 0;
    const tempo = 150; // 150ms / 1ステップ (およそ100BPMの16分音符)

    this.bgmGain = this.ctx.createGain();
    this.bgmGain.gain.value = this.isMuted ? 0 : 0.08;
    this.bgmGain.connect(this.ctx.destination);

    this.bgmIntervalId = setInterval(() => {
      if (!this.ctx || this.isMuted) return;

      const now = this.ctx.currentTime;
      const measure = Math.floor(beat / 16) % chords.length;
      const step = beat % 16;

      // 1. ベースライン (ステップ 0, 4, 8, 12 でルート音を鳴らす)
      if (step % 4 === 0) {
        const rootOsc = this.ctx.createOscillator();
        const rootGain = this.ctx.createGain();

        rootOsc.type = 'triangle';
        rootOsc.frequency.setValueAtTime(chords[measure][0] / 2, now); // 1オクターブ下

        rootGain.gain.setValueAtTime(0.12, now);
        rootGain.gain.exponentialRampToValueAtTime(0.001, now + 0.4);

        rootOsc.connect(rootGain);
        rootGain.connect(this.bgmGain!);

        rootOsc.start(now);
        rootOsc.stop(now + 0.4);
      }

      // 2. アルペジオのバッキング (ステップ 0, 2, 4, 6, 8, 10, 12, 14 でコードトーンを分散して鳴らす)
      if (step % 2 === 0) {
        const chordOsc = this.ctx.createOscillator();
        const chordGain = this.ctx.createGain();

        const chordNoteIdx = (step / 2) % 3;
        chordOsc.type = 'sine';
        chordOsc.frequency.setValueAtTime(chords[measure][chordNoteIdx], now);

        chordGain.gain.setValueAtTime(0.04, now);
        chordGain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);

        chordOsc.connect(chordGain);
        chordGain.connect(this.bgmGain!);

        chordOsc.start(now);
        chordOsc.stop(now + 0.25);
      }

      // 3. ランダム風のレトロメロディ (少し冒険チックなフレーズを8分音符で奏でる)
      if (step % 2 === 1 && Math.random() > 0.4) {
        const melOsc = this.ctx.createOscillator();
        const melGain = this.ctx.createGain();

        // 小節やコードに合ったスケール音をセレクト
        let note = scale[4]; // デフォルト
        if (measure === 0) note = scale[Math.floor(Math.random() * 5)]; // 低め
        else if (measure === 1) note = scale[2 + Math.floor(Math.random() * 5)];
        else if (measure === 2) note = scale[4 + Math.floor(Math.random() * 5)];
        else note = scale[5 + Math.floor(Math.random() * 6)]; // クライマックス

        melOsc.type = 'square'; // ピコピコ矩形波
        melOsc.frequency.setValueAtTime(note, now);

        melGain.gain.setValueAtTime(0.03, now);
        melGain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);

        melOsc.connect(melGain);
        melGain.connect(this.bgmGain!);

        melOsc.start(now);
        melOsc.stop(now + 0.15);
      }

      beat++;
    }, tempo);
  }
}

// シングルトンインスタンスとしてエクスポート
export const gameSound = new SoundEngine();
