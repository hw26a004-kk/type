export type Difficulty = 'easy' | 'medium' | 'hard';

export type GameState = 'title' | 'playing' | 'stage_clear' | 'game_over' | 'ending';

export interface Sentence {
  id: string;
  japanese: string;  // 漢字交じりの表示用
  kana: string;      // ふりがな表示用
  romaji: string;    // タイピング判定用（小文字。例: "hinotama wo hanate!"）
  meaning: string;   // 呪文や技の説明などRPG風フレーバーテキスト
}

export interface Monster {
  name: string;
  pixelType: 'slime' | 'goblin' | 'skeleton' | 'golem' | 'dragon' | 'mimic' | 'ghost' | 'orc' | 'demon' | 'king_dragon';
  color: string;
  description: string;
}

export interface GameStats {
  score: number;
  totalKeysTyped: number;
  correctKeysTyped: number;
  missCount: number;
  stagesCompleted: number;
  monstersDefeated: number;
  startTime: number;
  endTime: number;
}
