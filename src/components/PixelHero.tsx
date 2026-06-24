import React from 'react';

interface PixelHeroProps {
  isDamaged?: boolean;
  isAttacking?: boolean; // 剣を振るアクション
  playerHp: number;
}

// 16x16 の勇者ピクセルグリッド
// . = 透明, K = 黒/枠線, H = 髪(金), S = 肌(ピンクがかった肌色), C = 鎧(青), W = 剣(白/銀), G = 剣の柄/盾(ゴールド), R = マント/アクセント(赤)
const HERO_PIXELS_IDLE = [
  ".....KKKKKK.....",
  "....KHHHHHHK....",
  "...KHHHHHHHHK...",
  "..KHHSSKSSKHHK..",
  "..KHSSSSSSSSHK..",
  "..KHSSKKKKSSHK..",
  "...KSSSSSSSK....",
  "....KCCCCCK.....",
  "..RKKCCCCCCKKR..",
  ".RKKCWCCCCCGKKR.",
  "RKKKCWCCCCCGKKKR",
  "RKKKCWCCCCCGKKKR",
  ".KKKCCCCCCCCCKK.",
  "..KKKCCCCCCCKK..",
  "...KKCCKKCCKK...",
  "....KK..KK......"
];

const HERO_PIXELS_ATTACK = [
  ".....KKKKKK.....",
  "....KHHHHHHK....",
  "...KHHHHHHHHK...",
  "..KHHSSKSSKHHK..",
  "..KHSSSSSSSSHK..",
  "..KHSSKKKKSSHK..",
  "...KSSSSSSSK....",
  "....KCCCCCK.....",
  "..RKKCCCCCCKKR..",
  ".RKKKCWCCCCGKKR.",
  "RKKKKCWCCCCGKKKR",
  "RKKKWWWWWWWGKKKR", // 剣を前に突き出している(W)
  ".KKKWWWWWWWWKK.",
  "..KKKCCCCCCCKK..",
  "...KKCCKKCCKK...",
  "....KK..KK......"
];

export const PixelHero: React.FC<PixelHeroProps> = ({
  isDamaged = false,
  isAttacking = false,
  playerHp
}) => {
  const pixelGrid = isAttacking ? HERO_PIXELS_ATTACK : HERO_PIXELS_IDLE;
  const rows = pixelGrid.length;
  const cols = pixelGrid[0].length;

  const getColorValue = (char: string): string => {
    switch (char) {
      case 'K': return '#111827'; // ダークグレー/黒（アウトライン）
      case 'H': return '#facc15'; // 髪の毛（イエローゴールド）
      case 'S': return '#fed7aa'; // 肌色（ピーチ）
      case 'C': return '#3b82f6'; // 鎧・服（ブルー）
      case 'W': return '#e2e8f0'; // 剣の刃（シルバーグレー）
      case 'G': return '#fbbf24'; // 剣の柄（ゴールド）
      case 'R': return '#ef4444'; // マント（レッド）
      default: return 'transparent'; // . = 透明
    }
  };

  // HPに応じた表情やマントの変化をさせても面白いですが、シンプルにアニメーションを定義
  return (
    <div 
      className={`relative flex items-center justify-center transition-all duration-150 ${
        isDamaged ? 'animate-bounce brightness-200 contrast-150 scale-95' : 'animate-breathing'
      } ${
        isAttacking ? 'translate-x-6 scale-110' : ''
      }`}
      style={{ width: 140, height: 140 }}
    >
      <svg
        viewBox={`0 0 ${cols} ${rows}`}
        className="w-full h-full"
        style={{ imageRendering: 'pixelated' }}
      >
        {pixelGrid.map((row, rIdx) => {
          return row.split('').map((char, cIdx) => {
            const pixelColor = getColorValue(char);
            if (pixelColor === 'transparent') return null;
            return (
              <rect
                key={`${rIdx}-${cIdx}`}
                x={cIdx}
                y={rIdx}
                width={1}
                height={1}
                fill={pixelColor}
              />
            );
          });
        })}
      </svg>
      
      {/* 被ダメージ時の赤いエフェクト */}
      {isDamaged && (
        <div className="absolute inset-0 bg-red-600/30 mix-blend-color-burn animate-ping rounded-full pointer-events-none" />
      )}
    </div>
  );
};
