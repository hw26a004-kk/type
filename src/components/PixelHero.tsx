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
  return (
    <div 
      className={`relative flex items-center justify-center transition-all duration-150 ${
        isDamaged ? 'animate-bounce brightness-200 contrast-150 scale-95' : 'animate-breathing'
      } ${
        isAttacking ? 'translate-x-6 scale-110' : ''
      }`}
      style={{ width: 140, height: 140 }}
    >
      {/* 通常時の画像 */}
      <img
        src="/あなた.png"
        alt="あなた"
        className="w-full h-full object-contain"
        style={{ imageRendering: 'pixelated' }}
        referrerPolicy="no-referrer"
        onError={(e) => {
          const target = e.currentTarget;
          if (target.src.includes('/player.png')) return;
          target.src = "/player.png";
        }}
      />
      
      {/* 被ダメージ時の赤いエフェクト */}
      {isDamaged && (
        <div className="absolute inset-0 bg-red-600/30 mix-blend-color-burn animate-ping rounded-full pointer-events-none" />
      )}
    </div>
  );
};
