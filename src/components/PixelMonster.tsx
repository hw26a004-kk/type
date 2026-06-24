import React from 'react';

interface PixelMonsterProps {
  type: 'slime' | 'goblin' | 'skeleton' | 'golem' | 'dragon' | 'mimic' | 'ghost' | 'orc' | 'demon' | 'king_dragon';
  color: string; // モンスターのメインカラー
  isDamaged?: boolean;
  isAttacking?: boolean;
  size?: number;
  silhouette?: boolean; // 図鑑用の未解放シルエット表示
}

// ドット絵ピクセルグリッドの定義 (12x12 または 16x16)
// . = 透明, C = メインカラー, D = 濃いめのカラー, W = 白, K = 黒, R = 赤, Y = 黄
const MONSTER_PIXELS: Record<string, string[]> = {
  slime: [
    "....KKKK....",
    "...KCCCCK...",
    "..KCCCCCCK..",
    ".KCCCCCCCCK.",
    "KCDCDCDCDCDK",
    "KCCKKCCKKCCK",
    "KCWKKCWKKCCK",
    "KCCCCCCCCCCK",
    "KCDCDCDCDCDK",
    ".KCCCCCCCCK.",
    "..KCCCCCCK..",
    "...KKKKKK..."
  ],
  goblin: [
    "....KKKK....",
    "...KCCCCK...",
    ".KKKCCCCKKK.",
    "KCCKCDDCKCCK",
    "KCCKKCCKKCCK",
    "KCKKDKKDKKCK",
    ".KKCDDCDCKK.",
    "..KCCCCCCK..",
    "..KCDDCDCK..",
    ".KCCCCCCCCK.",
    ".KCDDCCCDDK.",
    "..KKKKKKKK.."
  ],
  skeleton: [
    "....KKKK....",
    "...KWWWWK...",
    "..KWWWWWWK..",
    ".KWWWWWWWWK.",
    "KWWKKWWKKWWK",
    "KWKKDKKDKKWK",
    "KWWWWWWWWWWK",
    ".KWWKWWKWWK.",
    "..KWWWWWWK..",
    "...KKKKKK...",
    "..KWWWWWWK..",
    "..KKKKKKKK.."
  ],
  golem: [
    "..KKKKKKKK..",
    ".KDDDDDDDDK.",
    "KDDDDDDDDDDK",
    "KDKKDKKDKKDK",
    "KDKYDKYDKKDK",
    "KDDDDDDDDDDK",
    "KDDDDDDDDDDK",
    ".KDDDDDDDDK.",
    "KKDDDDDDDDKK",
    "KDDDDDDDDDDK",
    "KDDDDDDDDDDK",
    "KKKKKKKKKKKK"
  ],
  dragon: [
    "....KKKKKK..",
    "...KCCCCYCK.",
    "..KCCCCCCCK.",
    "KKCCCCCCKK..",
    "KCCCCCCK....",
    "KCKKCKKK....",
    "KCKYCKCCK...",
    "KCCCCCCCDK..",
    "KCDDDDDCDK..",
    "KCCCCCCCCK..",
    ".KCCKKCCK...",
    "..KK..KK...."
  ],
  mimic: [
    "..KKKKKKKK..",
    ".KYYYYYYDDK.",
    "KYYYYYYDDDKK",
    "KYKKKYKKKYDK",
    "KKRKKKRKKKKK",
    "KWWWWWWWWWWK",
    "KRRRRRRRRRRK",
    "KRRRRRRRRRRK",
    "KCDDDDDDDCDK",
    "KCDDDDDDDCDK",
    ".KCDDDDDCDK.",
    "..KKKKKKKK.."
  ],
  ghost: [
    "....KKKK....",
    "...KWWWWK...",
    "..KWWWWWWK..",
    ".KWWWWWWWWK.",
    "KWWKKWWKKWWK",
    "KWKKDKKDKKWK",
    "KWWWWWWWWWWK",
    "KWWWWWWWWWWK",
    ".KWWWWWWWWK.",
    "..KWWWWWWK..",
    "...KWWWWK...",
    "....KKKK...."
  ],
  orc: [
    "....KKKK....",
    "...KCCCCK...",
    "..KCCCCCCK..",
    ".KCCCCCCCCK.",
    "KCCKKCCKKCCK",
    "KCWKKCWKKCCK",
    "KCCCCCCCCCCK",
    "KCWWCCWWCYCK",
    "KCDCDCDCDCDK",
    ".KCCCCCCCCK.",
    "..KCCCCCCK..",
    "...KKKKKK..."
  ],
  demon: [
    "K..KKKKKK..K",
    "K.KDDDDDDK.K",
    "KKDDDDDDDDKK",
    "KDKKDKKDKKDK",
    "KDKRDKRDKKDK",
    "KDDDDDDDDDDK",
    "KDDDDDDDDDDK",
    "KDDDDDDDDDDK",
    ".KDDDDDDDDK.",
    "..KDDDDDDK..",
    "...KDDDDK...",
    "....KKKK...."
  ],
  king_dragon: [
    "...KKKKKKKK...",
    "..KCRRRRRRCK..",
    ".KCRRRRRRRRCK.",
    "KCRRRRRRRRRRCK",
    "KCRKKCRKKCRRCK",
    "KCRYYCRYYCRRCK",
    "KCRRRRRRRRRRCK",
    "KCDDDDDDDDDDCK",
    "KCDDDDDDDDDDCK",
    ".KCRRRRRRRRCK.",
    "..KCRRRRRRCK..",
    "...KKKKKKKK..."
  ]
};

export const PixelMonster: React.FC<PixelMonsterProps> = ({
  type,
  color,
  isDamaged = false,
  isAttacking = false,
  size = 180,
  silhouette = false
}) => {
  const pixelGrid = MONSTER_PIXELS[type] || MONSTER_PIXELS.slime;
  const rows = pixelGrid.length;
  const cols = pixelGrid[0].length;

  // カラーパレットの解決
  const getColorValue = (char: string): string => {
    if (char === '.') return 'transparent';
    
    if (silhouette) {
      if (char === 'K') return '#09090b'; // 超暗い枠線
      return '#27272a'; // シルエット本体
    }

    switch (char) {
      case 'C': return color;                    // メインカラー
      case 'D': return shadeColor(color, -25);    // 濃いめの同系色
      case 'W': return '#ffffff';                 // 白
      case 'K': return '#111827';                 // ダークグレー/黒（ドットアウトライン）
      case 'R': return '#ef4444';                 // 赤
      case 'Y': return '#fbbf24';                 // 黄
      default: return 'transparent';             // . = 透明
    }
  };

  // カラーのトーンを下げるヘルパー
  function shadeColor(colorHex: string, percent: number): string {
    let R = parseInt(colorHex.substring(1, 3), 16);
    let G = parseInt(colorHex.substring(3, 5), 16);
    let B = parseInt(colorHex.substring(5, 7), 16);

    R = Math.min(255, Math.max(0, R + percent));
    G = Math.min(255, Math.max(0, G + percent));
    B = Math.min(255, Math.max(0, B + percent));

    const rHex = R.toString(16).padStart(2, '0');
    const gHex = G.toString(16).padStart(2, '0');
    const bHex = B.toString(16).padStart(2, '0');

    return `#${rHex}${gHex}${bHex}`;
  }

  return (
    <div 
      className={`relative flex items-center justify-center transition-all duration-150 ${
        isDamaged ? 'animate-blink brightness-200 contrast-150' : ''
      } ${
        isAttacking ? 'animate-shake scale-110' : ''
      }`}
      style={{ width: size, height: size }}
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

      {/* ダメージを受けた時のピクセルエフェクト */}
      {isDamaged && (
        <div className="absolute inset-0 bg-red-600/30 mix-blend-color-burn animate-ping rounded-full pointer-events-none" />
      )}
    </div>
  );
};
