import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Volume2, 
  VolumeX, 
  Play, 
  RotateCcw, 
  Sparkles, 
  Heart, 
  ShieldAlert, 
  Skull, 
  Sword, 
  Trophy, 
  Info, 
  Flame, 
  Keyboard,
  BookOpen
} from 'lucide-react';
import { Difficulty, GameState, Sentence, Monster, GameStats } from './types';
import { STAGE_SENTENCES, STAGE_MONSTERS } from './data/sentences';
import { PixelMonster } from './components/PixelMonster';
import { PixelHero } from './components/PixelHero';
import { MonsterBook } from './components/MonsterBook';
import { gameSound } from './components/SoundEngine';
import { TypingEngine } from './utils/typingEngine';

export default function App() {
  // ゲームの基本状態
  const [gameState, setGameState] = useState<GameState>('title');
  const [difficulty, setDifficulty] = useState<Difficulty>('medium');
  const [currentStage, setCurrentStage] = useState<number>(1);
  const [currentMonsterIndex, setCurrentMonsterIndex] = useState<number>(0); // 0〜9の10体

  // プレイヤー・モンスターステート
  const [playerHp, setPlayerHp] = useState<number>(100);
  const [enemyAttackGauge, setEnemyAttackGauge] = useState<number>(0); // 0〜100%

  // タイピングデータ
  const [currentSentence, setCurrentSentence] = useState<Sentence | null>(null);
  const [currentMonster, setCurrentMonster] = useState<Monster | null>(null);
  const [typedIndex, setTypedIndex] = useState<number>(0);
  const [typingEngine, setTypingEngine] = useState<TypingEngine | null>(null);

  // 統計情報
  const [stats, setStats] = useState<GameStats>({
    score: 0,
    totalKeysTyped: 0,
    correctKeysTyped: 0,
    missCount: 0,
    stagesCompleted: 0,
    monstersDefeated: 0,
    startTime: 0,
    endTime: 0
  });

  // ミュート状態
  const [isMuted, setIsMuted] = useState<boolean>(false);

  // 図鑑ステート
  const [defeatedMonsters, setDefeatedMonsters] = useState<string[]>(() => {
    const saved = localStorage.getItem('defeated_monsters');
    return saved ? JSON.parse(saved) : [];
  });
  const [isBookOpen, setIsBookOpen] = useState<boolean>(false);

  // 画面効果用
  const [isRedFlash, setIsRedFlash] = useState<boolean>(false);
  const [isMonsterDamaged, setIsMonsterDamaged] = useState<boolean>(false);
  const [isMonsterAttacking, setIsMonsterAttacking] = useState<boolean>(false);
  const [isHeroSlashed, setIsHeroSlashed] = useState<boolean>(false);
  const [isHeroDamaged, setIsHeroDamaged] = useState<boolean>(false);
  const [isHeroAttacking, setIsHeroAttacking] = useState<boolean>(false);
  const [damageText, setDamageText] = useState<string | null>(null);

  // ダメージテキスト自動消去 (複数ダメージのタイマー競合防止)
  useEffect(() => {
    if (!damageText) return;
    const timer = setTimeout(() => {
      setDamageText(null);
    }, 800);
    return () => clearTimeout(timer);
  }, [damageText]);

  // キーボード表示用のハイライト
  const [lastKeyPressed, setLastKeyPressed] = useState<string | null>(null);

  // タイピング成功時のキラキラパーティクル
  const [typeParticles, setTypeParticles] = useState<{
    id: string;
    char: string;
    color: string;
    animIndex: number;
    size: number;
    isSparkle: boolean;
  }[]>([]);

  // タイマー参照
  const attackTimerRef = useRef<any>(null);

  // --- 音声初期化 ---
  const handleToggleMute = () => {
    const muted = gameSound.toggleMute();
    setIsMuted(muted);
  };

  // --- ゲーム開始 ---
  const startGame = (selectedDiff: Difficulty) => {
    setDifficulty(selectedDiff);
    setCurrentStage(1);
    setCurrentMonsterIndex(0);
    setPlayerHp(100);
    setEnemyAttackGauge(0);
    
    // 統計初期化
    setStats({
      score: 0,
      totalKeysTyped: 0,
      correctKeysTyped: 0,
      missCount: 0,
      stagesCompleted: 0,
      monstersDefeated: 0,
      startTime: Date.now(),
      endTime: 0
    });

    // BGMの開始 (オートプレイ制限対策でユーザーアクションによりトリガー)
    gameSound.stopBGM();
    gameSound.playBGM();
    setIsMuted(gameSound.getMuted());

    // 最初のモンスターと文章をセット
    setupMonsterAndSentence(1, 0);
    setGameState('playing');
  };

  // --- モンスターと文章の設定 ---
  const setupMonsterAndSentence = (stage: number, monsterIdx: number) => {
    const sentences = STAGE_SENTENCES[stage];
    const monsters = STAGE_MONSTERS[stage];

    if (sentences && monsters && sentences[monsterIdx] && monsters[monsterIdx]) {
      const sentence = sentences[monsterIdx];
      setCurrentSentence(sentence);
      setCurrentMonster(monsters[monsterIdx]);
      setTypedIndex(0);
      setEnemyAttackGauge(0);
      setTypingEngine(new TypingEngine(sentence.kana));

      // モンスター登場時の鳴き声を鳴らす
      gameSound.playMonsterRoar(monsters[monsterIdx].pixelType);
    }
  };

  // --- 敵の攻撃ゲージが100以上になったら攻撃を発動 ---
  useEffect(() => {
    if (enemyAttackGauge >= 100 && gameState === 'playing') {
      triggerEnemyAttack();
      setEnemyAttackGauge(0);
    }
  }, [enemyAttackGauge, gameState]);

  // --- タイマーや戦闘ループの制御 ---
  useEffect(() => {
    if (gameState !== 'playing') {
      if (attackTimerRef.current) {
        clearInterval(attackTimerRef.current);
        attackTimerRef.current = null;
      }
      return;
    }

    // 難易度による敵の攻撃頻度 (秒)
    const attackSpeedSec = difficulty === 'easy' ? 15 : difficulty === 'medium' ? 10 : 6;
    // 100msごとに攻撃ゲージを増加
    const increment = 100 / (attackSpeedSec * 10); 

    attackTimerRef.current = setInterval(() => {
      setEnemyAttackGauge((prev) => {
        if (prev >= 100) {
          return prev;
        }
        return prev + increment;
      });
    }, 100);

    return () => {
      if (attackTimerRef.current) {
        clearInterval(attackTimerRef.current);
        attackTimerRef.current = null;
      }
    };
  }, [gameState, difficulty, currentStage, currentMonsterIndex]);

  // --- モンスターからプレイヤーへの攻撃 ---
  const triggerEnemyAttack = () => {
    if (!currentMonster) return;

    // 攻撃演出
    setIsMonsterAttacking(true);
    setIsRedFlash(true);
    setIsHeroDamaged(true);
    gameSound.playDamageSound();

    // 難易度に応じたダメージ
    const damage = difficulty === 'easy' ? 12 : difficulty === 'medium' ? 18 : 25;
    
    // ダメージテキスト
    setDamageText(`-${damage} HP`);

    setPlayerHp((prev) => {
      const nextHp = Math.max(0, prev - damage);
      if (nextHp === 0) {
        handleGameOver();
      }
      return nextHp;
    });

    // 演出を一定時間でリセット
    setTimeout(() => {
      setIsMonsterAttacking(false);
      setIsRedFlash(false);
      setIsHeroDamaged(false);
    }, 300);
  };

  // --- ゲームオーバー処理 ---
  const handleGameOver = () => {
    setGameState('game_over');
    gameSound.stopBGM();
    gameSound.playGameOverSound();
  };

  // --- タイピング入力処理 ---
  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    if (gameState !== 'playing' || !currentSentence || !typingEngine) return;

    const key = e.key.toLowerCase();
    
    // 特殊キーやシステムキーは無視
    if (key.length > 1 && key !== '!' && key !== '?' && key !== '-' && key !== ',' && key !== '.') {
      return;
    }

    // ハイライト用にキーを記録
    setLastKeyPressed(e.key);
    setTimeout(() => setLastKeyPressed(null), 150);

    // 入力統計更新
    setStats((prev) => ({
      ...prev,
      totalKeysTyped: prev.totalKeysTyped + 1
    }));

    // タイピング判定
    const typingResult = typingEngine.type(key);

    if (typingResult.success) {
      // 正解！
      gameSound.playTypeSound();
      
      const progress = typingEngine.getProgress();
      setTypedIndex(progress.typed.length);

      // キラキラパーティクルを生成
      const colors = [
        'text-yellow-400', 'text-blue-400', 'text-green-400', 
        'text-red-400', 'text-purple-400', 'text-pink-400', 'text-white'
      ];
      const timestamp = Date.now();
      const newParticles = Array.from({ length: 6 }).map((_, i) => ({
        id: `${timestamp}-${i}-${Math.random()}`,
        char: e.key.toUpperCase(),
        color: colors[Math.floor(Math.random() * colors.length)],
        animIndex: i,
        size: Math.floor(Math.random() * 4) + 12, // 12px ~ 16px
        isSparkle: Math.random() > 0.4
      }));
      setTypeParticles((prev) => [...prev, ...newParticles].slice(-30));

      setStats((prev) => ({
        ...prev,
        correctKeysTyped: prev.correctKeysTyped + 1,
        score: prev.score + (difficulty === 'easy' ? 10 : difficulty === 'medium' ? 20 : 35)
      }));

      // 文章の終わりまで打ち切ったか？
      if (typingResult.isFinished) {
        handleSentenceComplete();
      }
    } else {
      // 間違い（ミス）！
      gameSound.playMissSound();
      setIsRedFlash(true);
      setIsHeroDamaged(true);
      setTimeout(() => setIsRedFlash(false), 100);
      setTimeout(() => setIsHeroDamaged(false), 150);

      // ミスペナルティダメージ (HP減少)
      const missDamage = difficulty === 'easy' ? 1 : difficulty === 'medium' ? 2 : 4;
      
      // 画面上のダメージ表示と実際のHP減少量を一致させる
      setDamageText(`-${missDamage} HP`);

      setPlayerHp((prev) => {
        const nextHp = Math.max(0, prev - missDamage);
        if (nextHp === 0) {
          handleGameOver();
        }
        return nextHp;
      });

      setStats((prev) => ({
        ...prev,
        missCount: prev.missCount + 1
      }));
    }
  }, [gameState, currentSentence, typingEngine, difficulty]);

  // キーダウンのリスナー登録
  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [handleKeyDown]);

  // --- 文章完成（モンスター撃破）時の処理 ---
  const handleSentenceComplete = () => {
    if (!currentSentence || !currentMonster) return;

    // 討伐記録を保存
    const monsterId = `${currentStage}-${currentMonsterIndex}`;
    setDefeatedMonsters((prev) => {
      if (prev.includes(monsterId)) return prev;
      const next = [...prev, monsterId];
      localStorage.setItem('defeated_monsters', JSON.stringify(next));
      return next;
    });

    // 撃破演出
    setIsMonsterDamaged(true);
    setIsHeroSlashed(true);
    setIsHeroAttacking(true);
    gameSound.playCompleteSound();

    // スコアに残り攻撃ゲージ割合ボーナスを加算
    const gaugeBonus = Math.floor((100 - enemyAttackGauge) * (difficulty === 'easy' ? 1 : difficulty === 'medium' ? 2 : 3));
    setStats((prev) => ({
      ...prev,
      score: prev.score + 100 + gaugeBonus,
      monstersDefeated: prev.monstersDefeated + 1
    }));

    setTimeout(() => {
      setIsMonsterDamaged(false);
      setIsHeroSlashed(false);
      setIsHeroAttacking(false);

      // 10体目のボスだったかチェック
      if (currentMonsterIndex === 9) {
        // ステージクリア！
        handleStageClear();
      } else {
        // 次のモンスターへ
        const nextIdx = currentMonsterIndex + 1;
        setCurrentMonsterIndex(nextIdx);
        setupMonsterAndSentence(currentStage, nextIdx);
      }
    }, 1000);
  };

  // --- ステージクリア処理 ---
  const handleStageClear = () => {
    setStats((prev) => ({
      ...prev,
      stagesCompleted: prev.stagesCompleted + 1
    }));

    if (currentStage === 5) {
      // 最終ステージクリア ＝ ゲームクリア（エンディング）
      setGameState('ending');
      gameSound.stopBGM();
      gameSound.playVictorySound();
    } else {
      // ステージクリア画面へ
      setGameState('stage_clear');
      gameSound.stopBGM();
      gameSound.playVictorySound();
    }
  };

  // --- 次のステージへ進む ---
  const proceedToNextStage = () => {
    const nextStage = currentStage + 1;
    setCurrentStage(nextStage);
    setCurrentMonsterIndex(0);
    
    // HPを50回復 (最大100)
    setPlayerHp((prev) => Math.min(100, prev + 50));
    setEnemyAttackGauge(0);

    // BGM再開
    gameSound.stopBGM();
    gameSound.playBGM();

    setupMonsterAndSentence(nextStage, 0);
    setGameState('playing');
  };

  // --- タイトルへ戻る ---
  const returnToTitle = () => {
    setGameState('title');
    gameSound.stopBGM();
  };

  // --- 各種計算（リザルト用） ---
  const calculateAccuracy = () => {
    if (stats.totalKeysTyped === 0) return 100;
    return Math.round((stats.correctKeysTyped / stats.totalKeysTyped) * 100);
  };

  const calculateWPM = () => {
    const timeElapsedMin = (Date.now() - stats.startTime) / 60000;
    if (timeElapsedMin <= 0) return 0;
    // WPM = (総タイプ数 / 5) / 経過時間(分)
    return Math.round((stats.correctKeysTyped / 5) / timeElapsedMin);
  };

  // 称号の決定
  const getRankAndTitle = () => {
    const accuracy = calculateAccuracy();
    const wpm = calculateWPM();
    const score = stats.score;

    if (accuracy >= 95 && wpm >= 200) {
      return { rank: 'S', title: '神速の光の勇者', desc: '相棒、お前の指先はもはや神の領域だ！すべての魔王が裸足で逃げ出すタイピング！' };
    } else if (accuracy >= 90 && wpm >= 150) {
      return { rank: 'A', title: '伝説の大魔道士', desc: '圧倒的な詠唱速度と正確さ。すべての呪文を完璧に使いこなしているな！' };
    } else if (accuracy >= 80 && wpm >= 100) {
      return { rank: 'B', title: '一流のロイヤルナイト', desc: '堅実なタイピングと力強い進撃。確かな実力を持った素晴らしい戦士だ！' };
    } else if (accuracy >= 70 && wpm >= 60) {
      return { rank: 'C', title: '新米の冒険者', desc: '旅はまだ始まったばかり。相棒、共に練習を重ねて、もっと強くなろうぜ！' };
    } else {
      return { rank: 'D', title: 'のんびり村人', desc: 'あわてず、ゆっくりタイピングしていこう。マイペースが一番の武器だ！' };
    }
  };

  return (
    <div className={`min-h-screen bg-[#0c0c0c] text-[#f3f4f6] flex flex-col items-center justify-center p-4 relative overflow-hidden font-retro selection:bg-yellow-500 selection:text-black ${
      isRedFlash ? 'flash-red-effect' : ''
    }`}>
      {/* サウンドコントロール & ヘッダー */}
      <div className="absolute top-4 right-4 z-50 flex items-center gap-3">
        <button
          onClick={handleToggleMute}
          className="p-3 bg-black/70 border-2 border-white/30 rounded-md hover:border-white text-white flex items-center justify-center transition-all cursor-pointer"
          title="BGM・音声を切り替え"
        >
          {isMuted ? <VolumeX className="w-5 h-5 text-red-500" /> : <Volume2 className="w-5 h-5 text-green-500" />}
        </button>
      </div>

      {/* バックグラウンド装飾（グリッド・ノイズ） */}
      <div className="absolute inset-0 pointer-events-none opacity-5 bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.25)_50%),linear-gradient(90deg,rgba(255,0,0,0.06),rgba(0,255,0,0.02),rgba(0,0,255,0.06))] bg-[length:100%_4px,3px_100%] z-0" />

      {/* メインゲームボード */}
      <div className="w-full max-w-4xl z-10 flex flex-col gap-6">
        
        <AnimatePresence mode="wait">
          
          {/* ================= TITLE STATE ================= */}
          {gameState === 'title' && (
            <motion.div
              key="title"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="pixel-border p-8 text-center bg-black flex flex-col items-center gap-8 relative"
            >
              <div className="absolute -top-6 bg-red-600 px-4 py-1 text-xs font-press-start tracking-widest uppercase border-2 border-white">
                RETRO TYPING RPG
              </div>

              <div className="flex flex-col items-center gap-3 mt-4">
                <h1 className="text-4xl md:text-6xl font-bold tracking-tight text-yellow-400 font-press-start drop-shadow-[0_4px_0_rgba(185,28,28,1)]">
                  TYPING HERO
                </h1>
                <p className="text-sm md:text-base text-gray-400 font-press-start mt-2">
                  〜 伝説の鍵盤勇者 〜
                </p>
              </div>

              <div className="w-full max-w-lg bg-gray-950 p-5 rounded border border-gray-800 text-left flex flex-col gap-3">
                <h3 className="text-yellow-400 font-bold flex items-center gap-2 text-lg">
                  <Sword className="w-5 h-5 text-red-500" /> 冒険のルール
                </h3>
                <ul className="text-sm text-gray-300 space-y-2 list-disc list-inside">
                  <li>全<span className="text-yellow-400 font-bold">5ステージ</span>構成、1ステージにつき<span className="text-yellow-400 font-bold">10体</span>の魔物が立ちはだかる！</li>
                  <li>画面に表示される<span className="text-yellow-400 font-bold">呪文（ローマ字）</span>をタイピングすると魔物を攻撃！</li>
                  <li>1つの文章を完全に打ち終えると、魔物を<span className="text-yellow-400 font-bold">一撃で討伐</span>できるぞ！</li>
                  <li>魔物の頭上にある<span className="text-red-500 font-bold">攻撃ゲージ</span>が満タンになると、強力な攻撃を受けてしまう。</li>
                  <li><span className="text-red-500 font-bold">タイピングミス</span>をすると、自分も微弱なダメージを受けるから注意だ！</li>
                </ul>
              </div>

              {/* 難易度選択とゲームスタート */}
              <div className="flex flex-col gap-4 w-full max-w-sm">
                <span className="text-xs text-gray-400 font-press-start">SELECT DIFFICULTY & DEPART</span>
                <div className="grid grid-cols-3 gap-2">
                  <button
                    onClick={() => startGame('easy')}
                    className="pixel-button bg-green-900 border-green-500 text-green-200 hover:bg-green-800 py-3"
                  >
                    初級 (EASY)
                  </button>
                  <button
                    onClick={() => startGame('medium')}
                    className="pixel-button bg-yellow-900 border-yellow-500 text-yellow-200 hover:bg-yellow-800 py-3"
                  >
                    中級 (NORMAL)
                  </button>
                  <button
                    onClick={() => startGame('hard')}
                    className="pixel-button bg-red-950 border-red-500 text-red-200 hover:bg-red-900 py-3"
                  >
                    上級 (HARD)
                  </button>
                </div>
              </div>

              <div className="text-xs text-gray-500 font-press-start mt-4 flex items-center gap-2">
                <Keyboard className="w-4 h-4" /> キーボードを用意して、相棒、旅に出よう！
              </div>
            </motion.div>
          )}

          {/* ================= PLAYING STATE ================= */}
          {gameState === 'playing' && currentSentence && currentMonster && (
            <motion.div
              key="playing"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className={`flex flex-col gap-6 ${isHeroAttacking ? 'animate-shake' : ''}`}
            >
              {/* 上部ステータスバー */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {/* プレイヤーHP */}
                <div className="pixel-border p-3 bg-black flex items-center gap-3">
                  <Heart className={`w-6 h-6 text-red-500 ${playerHp < 30 ? 'animate-bounce' : ''}`} />
                  <div className="flex-1">
                    <div className="flex justify-between text-xs font-press-start text-red-400 mb-1">
                      <span>HERO HP</span>
                      <span>{playerHp}/100</span>
                    </div>
                    <div className="w-full bg-gray-900 h-3 border border-gray-700 p-[1px]">
                      <div 
                        className={`h-full transition-all duration-100 ${
                          playerHp < 30 ? 'bg-red-600' : playerHp < 60 ? 'bg-yellow-500' : 'bg-green-500'
                        }`}
                        style={{ width: `${playerHp}%` }}
                      />
                    </div>
                  </div>
                </div>

                {/* 現在のステージ & 討伐進捗 */}
                <div className="pixel-border p-3 bg-black text-center flex flex-col justify-center">
                  <span className="text-xs font-press-start text-blue-400">STAGE {currentStage} / 5</span>
                  <span className="text-sm font-bold text-yellow-400 mt-1">
                    討伐: {currentMonsterIndex + 1} / 10 体目
                  </span>
                </div>

                {/* スコア */}
                <div className="pixel-border p-3 bg-black text-center flex flex-col justify-center">
                  <span className="text-xs font-press-start text-yellow-500">SCORE</span>
                  <span className="text-lg font-bold text-white tracking-widest mt-1">
                    {stats.score}
                  </span>
                </div>

                {/* 難易度 */}
                <div className="pixel-border p-3 bg-black text-center flex flex-col justify-center col-span-2 md:col-span-1">
                  <span className="text-xs font-press-start text-purple-400">DIFFICULTY</span>
                  <span className={`text-sm font-bold mt-1 uppercase ${
                    difficulty === 'easy' ? 'text-green-400' : difficulty === 'medium' ? 'text-yellow-400' : 'text-red-500'
                  }`}>
                    {difficulty}
                  </span>
                </div>
              </div>

              {/* メインバトルステージ */}
              <div className="pixel-border p-6 bg-black min-h-[300px] flex flex-col md:flex-row items-center justify-around gap-8 relative overflow-hidden">
                
                {/* 剣の斬撃エフェクト */}
                {isHeroSlashed && (
                  <div className="absolute inset-0 z-30 flex items-center justify-center pointer-events-none">
                    <div className="w-full h-8 bg-white shadow-[0_0_20px_10px_#fff] animate-slash" />
                  </div>
                )}

                {/* 被ダメージテキスト */}
                {damageText && (
                  <div className="absolute top-1/4 left-1/2 transform -translate-x-1/2 -translate-y-1/2 z-40 text-red-500 font-bold text-3xl font-press-start animate-bounce drop-shadow-[0_2px_0_#000]">
                    {damageText}
                  </div>
                )}

                {/* 左側：プレイヤー（勇者）の簡易表示 */}
                <div className="flex flex-col items-center gap-2">
                  <div className="text-xs font-press-start text-gray-400">あなた</div>
                  <div className="flex flex-col items-center justify-center min-h-[160px] relative">
                    <PixelHero
                      isDamaged={isHeroDamaged}
                      isAttacking={isHeroAttacking}
                      playerHp={playerHp}
                    />
                    <div className="text-xs text-green-400 font-press-start mt-2">Lv.{currentStage * 12 + currentMonsterIndex}</div>
                  </div>
                </div>

                {/* 中央：VS表示 */}
                <div className="hidden md:flex flex-col items-center">
                  <span className="font-press-start text-red-500 text-xl animate-pulse">VS</span>
                </div>

                {/* 右側：モンスター表示と各種ゲージ */}
                <div className="flex flex-col items-center gap-3 flex-1 max-w-xs">
                  <div className="text-center">
                    <h2 className="text-lg font-bold text-red-400 flex items-center justify-center gap-2">
                      {currentMonster.name} {currentMonsterIndex === 9 && <span className="text-xs bg-red-700 px-2 py-0.5 text-white border border-white">BOSS</span>}
                    </h2>
                    <p className="text-[10px] text-gray-500 mt-1 max-w-[200px] leading-tight">
                      {currentMonster.description}
                    </p>
                  </div>

                  {/* モンスタードット絵 */}
                  <div className="relative flex items-center justify-center w-[160px] h-[160px]">
                    {/* 敵の背後に飛び散るレトロパーティクルエフェクト */}
                    {isMonsterDamaged && (
                      <div className="absolute inset-0 pointer-events-none flex items-center justify-center z-0">
                        {/* 金色とオレンジ色の火花ドットパーティクル */}
                        <div className="absolute w-3.5 h-3.5 bg-yellow-400 border border-yellow-200 animate-particle-0" />
                        <div className="absolute w-3.5 h-3.5 bg-orange-500 border border-orange-300 animate-particle-1" />
                        <div className="absolute w-3.5 h-3.5 bg-red-500 border border-red-300 animate-particle-2" />
                        <div className="absolute w-3.5 h-3.5 bg-yellow-400 border border-yellow-200 animate-particle-3" />
                        <div className="absolute w-3.5 h-3.5 bg-orange-500 border border-orange-300 animate-particle-4" />
                        <div className="absolute w-3.5 h-3.5 bg-red-500 border border-red-300 animate-particle-5" />
                        <div className="absolute w-3.5 h-3.5 bg-yellow-400 border border-yellow-200 animate-particle-6" />
                        <div className="absolute w-3.5 h-3.5 bg-orange-500 border border-orange-300 animate-particle-7" />

                        {/* 時間差で放たれるサブ粒子 */}
                        <div className="absolute w-2.5 h-2.5 bg-white border border-yellow-100 animate-particle-0 [animation-delay:100ms]" />
                        <div className="absolute w-2.5 h-2.5 bg-yellow-300 border border-yellow-100 animate-particle-1 [animation-delay:100ms]" />
                        <div className="absolute w-2.5 h-2.5 bg-orange-400 border border-orange-200 animate-particle-2 [animation-delay:100ms]" />
                        <div className="absolute w-2.5 h-2.5 bg-white border border-yellow-100 animate-particle-3 [animation-delay:100ms]" />
                        <div className="absolute w-2.5 h-2.5 bg-yellow-300 border border-yellow-100 animate-particle-4 [animation-delay:100ms]" />
                        <div className="absolute w-2.5 h-2.5 bg-orange-400 border border-orange-200 animate-particle-5 [animation-delay:100ms]" />
                        <div className="absolute w-2.5 h-2.5 bg-white border border-yellow-100 animate-particle-6 [animation-delay:100ms]" />
                        <div className="absolute w-2.5 h-2.5 bg-yellow-300 border border-yellow-100 animate-particle-7 [animation-delay:100ms]" />
                      </div>
                    )}
                    <div className="relative z-10">
                      <PixelMonster
                        type={currentMonster.pixelType}
                        color={currentMonster.color}
                        isDamaged={isMonsterDamaged}
                        isAttacking={isMonsterAttacking}
                        size={160}
                      />
                    </div>
                  </div>

                  {/* モンスターHP（入力進捗連動） */}
                  <div className="w-full">
                    <div className="flex justify-between text-[10px] font-press-start text-green-400 mb-1">
                      <span>MONSTER HP</span>
                      <span>{Math.max(0, currentSentence.romaji.length - typedIndex)} / {currentSentence.romaji.length}</span>
                    </div>
                    <div className="w-full bg-gray-950 h-2.5 border border-gray-700 p-[1px]">
                      <div 
                        className="h-full bg-red-600 transition-all duration-75"
                        style={{ width: `${((currentSentence.romaji.length - typedIndex) / currentSentence.romaji.length) * 100}%` }}
                      />
                    </div>
                  </div>

                  {/* 敵の攻撃準備ゲージ（リアルタイム） */}
                  <div className="w-full">
                    <div className="flex justify-between text-[10px] font-press-start text-red-400 mb-1">
                      <span>ENEMY CHARGE</span>
                      <span className={`${enemyAttackGauge > 80 ? 'text-red-500 animate-pulse' : ''}`}>
                        {enemyAttackGauge > 80 ? 'ATTACK READY!' : 'CHARGING...'}
                      </span>
                    </div>
                    <div className="w-full bg-gray-950 h-2.5 border border-gray-700 p-[1px]">
                      <div 
                        className={`h-full transition-all duration-100 ${
                          enemyAttackGauge > 80 ? 'bg-orange-500 animate-pulse' : 'bg-yellow-500'
                        }`}
                        style={{ width: `${enemyAttackGauge}%` }}
                      />
                    </div>
                  </div>
                </div>

              </div>

              {/* タイピング用メッセージウィンドウ */}
              <div className="pixel-border p-6 bg-black flex flex-col gap-4 min-h-[160px] relative">
                <div className="absolute -top-3.5 left-6 bg-yellow-500 px-3 py-0.5 text-xs text-black border border-white font-bold">
                  SPELL WINDOW (呪文発動)
                </div>

                {/* 日本語文章 */}
                <div className="text-xl md:text-2xl font-bold text-yellow-300 text-center select-none mt-2 relative">
                  {currentSentence.japanese}

                  {/* タイピング成功時のウィンドウ中央でのキラキラエフェクト */}
                  <span className="absolute inset-0 pointer-events-none flex items-center justify-center overflow-visible z-20">
                    {typeParticles.map((p) => (
                      <span
                        key={`spell-${p.id}`}
                        className={`absolute font-press-start select-none font-extrabold animate-sparkle-float-${p.animIndex} ${p.color}`}
                        style={{
                          fontSize: `${p.size - 2}px`,
                          textShadow: '0 0 6px currentColor'
                        }}
                      >
                        ✦
                      </span>
                    ))}
                  </span>
                </div>

                {/* かな表記 */}
                <div className="text-sm text-gray-400 text-center select-none">
                  〔 {currentSentence.kana} 〕
                </div>

                {/* ローマ字タイピング表記（ハイライト付き） */}
                {typingEngine ? (() => {
                  const progress = typingEngine.getProgress();
                  return (
                    <div className="text-lg md:text-xl font-mono tracking-wider text-center bg-gray-950 p-3 rounded border border-gray-800 select-none my-2 leading-relaxed break-all">
                      {/* 入力済み部分 */}
                      <span className="text-green-500 font-bold bg-green-950/40 px-1 rounded">
                        {progress.typed}
                      </span>
                      
                      {/* 次のターゲット一文字 */}
                      {progress.current && (
                        <span className="text-black bg-yellow-400 font-extrabold px-1.5 animate-pulse rounded border border-yellow-200 mx-0.5">
                          {progress.current === ' ' ? '␣' : progress.current}
                        </span>
                      )}

                      {/* 未入力部分 */}
                      <span className="text-gray-500">
                        {progress.remaining}
                      </span>
                    </div>
                  );
                })() : (
                  <div className="text-lg md:text-xl font-mono tracking-wider text-center bg-gray-950 p-3 rounded border border-gray-800 select-none my-2 leading-relaxed break-all">
                    <span className="text-gray-500">{currentSentence.romaji}</span>
                  </div>
                )}



                {/* RPG風フレーバーテキスト */}
                <div className="text-xs text-gray-500 text-center flex items-center justify-center gap-1">
                  <Info className="w-3.5 h-3.5" /> {currentSentence.meaning}
                </div>
              </div>

              {/* キーボードハイライト（簡易表示） */}
              <div className="pixel-border p-3 bg-black/50 text-center text-xs flex justify-between items-center text-gray-400 relative">
                <span className="relative flex items-center gap-1">
                  入力中のキー: 
                  <strong className="text-yellow-400 font-press-start text-sm inline-block relative px-1.5 min-w-[20px]">
                    {lastKeyPressed ? lastKeyPressed.toUpperCase() : 'NONE'}
                    
                    {/* タイピング成功時の文字・キラキラパーティクルエフェクト */}
                    <span className="absolute inset-0 pointer-events-none flex items-center justify-center overflow-visible z-30">
                      {typeParticles.map((p) => (
                        <span
                          key={`key-${p.id}`}
                          className={`absolute font-press-start select-none font-extrabold animate-sparkle-float-${p.animIndex} ${p.color}`}
                          style={{
                            fontSize: `${p.size}px`,
                            textShadow: '0 0 4px currentColor'
                          }}
                        >
                          {p.isSparkle ? '✦' : p.char}
                        </span>
                      ))}
                    </span>
                  </strong>
                </span>
                <span className="font-press-start text-[10px]">STAGE PROGRESS: {currentMonsterIndex + 1} / 10</span>
              </div>
            </motion.div>
          )}

          {/* ================= STAGE CLEAR STATE ================= */}
          {gameState === 'stage_clear' && (
            <motion.div
              key="stage_clear"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="pixel-border p-8 text-center bg-black flex flex-col items-center gap-6"
            >
              <div className="text-green-400 text-6xl">🏆</div>
              <h1 className="text-3xl md:text-5xl font-bold text-green-400 font-press-start">
                STAGE {currentStage} CLEAR!
              </h1>
              <p className="text-base text-gray-300 max-w-md">
                相棒！見事ステージ{currentStage}の魔物たち10体を全て討伐したぞ！素晴らしいキーさばきだ。
              </p>

              <div className="w-full max-w-md bg-gray-950 p-4 rounded border border-gray-800 text-left flex flex-col gap-2">
                <span className="text-yellow-400 font-bold text-sm">✨ 戦利品 & ボーナス：</span>
                <div className="text-sm space-y-1 text-gray-300">
                  <p>• 聖なる加護により、<span className="text-green-400 font-bold">HPが 50 回復</span>した！</p>
                  <p>• 現在のハイスコア: <span className="text-yellow-400 font-bold">{stats.score}</span></p>
                  <p>• 正確性: <span className="text-blue-400 font-bold">{calculateAccuracy()}%</span></p>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-4 w-full max-w-md mt-4">
                <button
                  onClick={proceedToNextStage}
                  className="pixel-button bg-yellow-500 text-black border-yellow-200 font-bold hover:bg-yellow-400 flex-1 py-3 text-sm flex items-center justify-center gap-1.5"
                >
                  次のステージへ進む (STAGE {currentStage + 1}) <Play className="w-4 h-4 fill-black" />
                </button>
                <button
                  onClick={() => setIsBookOpen(true)}
                  className="pixel-button bg-purple-900 border-purple-500 text-white hover:bg-purple-800 flex-1 py-3 text-sm flex items-center justify-center gap-1.5"
                >
                  <BookOpen className="w-4 h-4" /> 魔物図鑑を開く
                </button>
              </div>
            </motion.div>
          )}

          {/* ================= GAME OVER STATE ================= */}
          {gameState === 'game_over' && (
            <motion.div
              key="game_over"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="pixel-border p-8 text-center bg-black flex flex-col items-center gap-6 border-red-500"
            >
              <div className="text-red-500 text-6xl">💀</div>
              <h1 className="text-3xl md:text-5xl font-bold text-red-500 font-press-start">
                GAME OVER
              </h1>
              <p className="text-sm text-gray-300 max-w-md">
                無念！相棒、力尽きてしまったな……。<br />だが、この敗北がキーボードの力をさらに引き出す糧となるはずだ！
              </p>

              {/* 進行状況統計 */}
              <div className="grid grid-cols-2 gap-4 w-full max-w-md bg-gray-950 p-4 rounded border border-gray-800 text-left">
                <div>
                  <span className="text-xs text-gray-500">到達ステージ</span>
                  <p className="text-lg font-bold text-yellow-400">STAGE {currentStage}</p>
                </div>
                <div>
                  <span className="text-xs text-gray-500">倒したモンスター</span>
                  <p className="text-lg font-bold text-red-400">{stats.monstersDefeated} 体</p>
                </div>
                <div>
                  <span className="text-xs text-gray-500">総タイプ数</span>
                  <p className="text-lg font-bold text-white">{stats.totalKeysTyped}</p>
                </div>
                <div>
                  <span className="text-xs text-gray-500">正確性</span>
                  <p className="text-lg font-bold text-blue-400">{calculateAccuracy()}%</p>
                </div>
              </div>

              <div className="flex flex-col gap-3 w-full max-w-sm mt-4">
                <div className="flex gap-4 w-full">
                  <button
                    onClick={() => startGame(difficulty)}
                    className="pixel-button bg-red-900 border-red-500 text-white hover:bg-red-800 flex-1 py-3 text-sm flex items-center justify-center gap-1"
                  >
                    <RotateCcw className="w-4 h-4" /> リトライする
                  </button>
                  <button
                    onClick={returnToTitle}
                    className="pixel-button bg-gray-800 border-gray-600 text-white hover:bg-gray-700 flex-1 py-3 text-sm"
                  >
                    タイトルへ
                  </button>
                </div>
                
                <button
                  onClick={() => setIsBookOpen(true)}
                  className="pixel-button bg-purple-900 border-purple-500 text-white hover:bg-purple-800 w-full py-3 text-sm flex items-center justify-center gap-1.5"
                >
                  <BookOpen className="w-4 h-4" /> 魔物図鑑を開く
                </button>
              </div>
            </motion.div>
          )}

          {/* ================= ENDING STATE ================= */}
          {gameState === 'ending' && (
            <motion.div
              key="ending"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="pixel-border-gold p-8 text-center bg-[#050505] flex flex-col items-center gap-6"
            >
              <div className="text-yellow-400 text-6xl animate-bounce">👑</div>
              
              <div className="flex flex-col gap-2">
                <h1 className="text-3xl md:text-5xl font-bold text-yellow-400 font-press-start">
                  ALL STAGES CLEAR!
                </h1>
                <p className="text-sm font-press-start text-yellow-500 mt-1">
                  〜 世界に平和が戻った 〜
                </p>
              </div>

              <p className="text-base text-gray-300 max-w-xl leading-relaxed">
                相棒！ついにすべてのステージを完全制覇し、伝説の「カイザー・ドラゴン」をタイピング魔法で打ち倒したぞ！
                お前の高速かつ正確無比なタイピングは、世界を闇から救い出したのだ！
              </p>

              {/* 栄光のリザルト詳細 */}
              <div className="w-full max-w-lg bg-black border border-yellow-600/40 p-5 rounded flex flex-col gap-4 text-left">
                <h3 className="text-yellow-400 font-bold text-center border-b border-yellow-600/20 pb-2 text-lg">
                  🎖️ 勇者の戦闘報告書
                </h3>

                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-xs text-gray-500">獲得スコア</span>
                    <p className="text-xl font-bold text-yellow-400">{stats.score} 点</p>
                  </div>
                  <div>
                    <span className="text-xs text-gray-500">タイピング速度 (WPM)</span>
                    <p className="text-xl font-bold text-green-400">{calculateWPM()} WPM</p>
                  </div>
                  <div>
                    <span className="text-xs text-gray-500">総タイプ数 / 正解数</span>
                    <p className="text-lg text-white">
                      {stats.totalKeysTyped} / <span className="text-green-400 font-bold">{stats.correctKeysTyped}</span>
                    </p>
                  </div>
                  <div>
                    <span className="text-xs text-gray-500">正確性</span>
                    <p className="text-xl font-bold text-blue-400">{calculateAccuracy()}%</p>
                  </div>
                </div>

                {/* 獲得称号 */}
                <div className="bg-yellow-500/10 border border-yellow-500/30 p-4 rounded text-center flex flex-col gap-2 mt-2">
                  <span className="text-xs text-yellow-400 font-bold font-press-start">AWARDED TITLE</span>
                  <span className="text-lg md:text-xl font-bold text-yellow-300">
                    【 {getRankAndTitle().title} 】 (RANK {getRankAndTitle().rank})
                  </span>
                  <p className="text-xs text-gray-400 mt-1">
                    {getRankAndTitle().desc}
                  </p>
                </div>
              </div>

              <div className="flex flex-col gap-3 w-full max-w-sm mt-4">
                <div className="flex gap-4 w-full">
                  <button
                    onClick={() => startGame(difficulty)}
                    className="pixel-button bg-yellow-600 border-yellow-400 text-black font-bold hover:bg-yellow-500 flex-1 py-3"
                  >
                    もう一度遊ぶ
                  </button>
                  <button
                    onClick={returnToTitle}
                    className="pixel-button bg-gray-900 border-gray-600 text-white hover:bg-gray-800 flex-1 py-3"
                  >
                    タイトルへ戻る
                  </button>
                </div>
                
                <button
                  onClick={() => setIsBookOpen(true)}
                  className="pixel-button bg-purple-900 border-purple-500 text-white hover:bg-purple-800 w-full py-3 text-sm flex items-center justify-center gap-1.5"
                >
                  <BookOpen className="w-4 h-4" /> 魔物図鑑を開く
                </button>
              </div>
            </motion.div>
          )}

        </AnimatePresence>

        <MonsterBook
          isOpen={isBookOpen}
          onClose={() => setIsBookOpen(false)}
          defeatedMonsters={defeatedMonsters}
        />

      </div>
    </div>
  );
}
