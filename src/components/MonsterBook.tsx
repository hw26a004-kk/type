import React, { useState } from 'react';
import { motion } from 'motion/react';
import { X, Award, BookOpen, Skull, Lock } from 'lucide-react';
import { STAGE_MONSTERS } from '../data/sentences';
import { PixelMonster } from './PixelMonster';

interface MonsterBookProps {
  isOpen: boolean;
  onClose: () => void;
  defeatedMonsters: string[]; // 保存された "1-0", "1-1", etc.
}

// ステージの和名
const STAGE_NAMES: Record<number, string> = {
  1: '森の深淵',
  2: '地下墓地',
  3: '岩石洞窟',
  4: '魔界の荒野',
  5: '竜の神殿'
};

export const MonsterBook: React.FC<MonsterBookProps> = ({
  isOpen,
  onClose,
  defeatedMonsters
}) => {
  const [activeStage, setActiveStage] = useState<number>(1);
  const [selectedMonsterIdx, setSelectedMonsterIdx] = useState<number>(0);

  if (!isOpen) return null;

  // 全体進行度の計算
  const totalMonsters = 50;
  const unlockedCount = defeatedMonsters.length;
  const completionRate = Math.round((unlockedCount / totalMonsters) * 100);

  // 現在アクティブなステージのモンスター一覧
  const currentStageMonsters = STAGE_MONSTERS[activeStage] || [];
  const selectedMonster = currentStageMonsters[selectedMonsterIdx];
  const selectedId = `${activeStage}-${selectedMonsterIdx}`;
  const isSelectedUnlocked = defeatedMonsters.includes(selectedId);

  // モンスターが解放されているか判定するヘルパー
  const isUnlocked = (stageNum: number, idx: number) => {
    return defeatedMonsters.includes(`${stageNum}-${idx}`);
  };

  // 通し番号（No. 01 〜 No. 50）の取得
  const getGlobalNo = (stageNum: number, idx: number) => {
    const num = (stageNum - 1) * 10 + idx + 1;
    return num.toString().padStart(2, '0');
  };

  return (
    <div className="fixed inset-0 bg-black/85 z-50 flex items-center justify-center p-4 overflow-y-auto">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.9 }}
        className="w-full max-w-4xl bg-[#09090b] border-4 border-yellow-600 rounded p-6 shadow-2xl relative flex flex-col gap-6"
      >
        {/* ヘッダー */}
        <div className="flex flex-col md:flex-row justify-between items-center border-b-2 border-yellow-600/30 pb-4 gap-4">
          <div className="flex items-center gap-3">
            <BookOpen className="w-8 h-8 text-yellow-500 animate-pulse" />
            <div>
              <h2 className="text-2xl font-bold font-press-start text-yellow-400">魔物図鑑</h2>
              <p className="text-xs text-gray-400 mt-1">〜 これまで討伐した古の魔物たち 〜</p>
            </div>
          </div>

          {/* 図鑑完成度メーター */}
          <div className="flex items-center gap-4 bg-gray-950 p-3 rounded border border-gray-800 w-full md:w-auto">
            <div className="text-center">
              <span className="text-[10px] font-press-start text-gray-500 block">COMPLETION</span>
              <span className="text-lg font-bold text-yellow-400 font-press-start">{completionRate}%</span>
            </div>
            <div className="flex-1 md:w-48">
              <div className="flex justify-between text-[10px] text-gray-400 mb-1">
                <span>討伐: {unlockedCount} / {totalMonsters}</span>
                {completionRate === 100 && <span className="text-yellow-400 font-bold flex items-center gap-1"><Award className="w-3.5 h-3.5" /> COMPLETE</span>}
              </div>
              <div className="w-full bg-gray-900 h-2.5 border border-gray-700 p-[1px] rounded-full">
                <div 
                  className={`h-full transition-all duration-500 rounded-full ${completionRate === 100 ? 'bg-yellow-400' : 'bg-green-500'}`}
                  style={{ width: `${completionRate}%` }}
                />
              </div>
            </div>
          </div>

          {/* 閉じるボタン */}
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-2 text-gray-400 hover:text-yellow-400 hover:border-yellow-400 border border-transparent rounded transition-all cursor-pointer"
            title="図鑑を閉じる"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* メインレイアウト（タブ・グリッド ＆ 詳細ビュー） */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 flex-1 min-h-[420px]">
          
          {/* 左カラム：タブと一覧グリッド (8/12) */}
          <div className="lg:col-span-7 flex flex-col gap-4">
            
            {/* ステージタブ */}
            <div className="grid grid-cols-5 gap-1 bg-gray-950 p-1 rounded border border-gray-800">
              {[1, 2, 3, 4, 5].map((stageNum) => (
                <button
                  key={stageNum}
                  onClick={() => {
                    setActiveStage(stageNum);
                    setSelectedMonsterIdx(0);
                  }}
                  className={`py-2 text-[10px] md:text-xs font-bold transition-all border rounded cursor-pointer text-center ${
                    activeStage === stageNum
                      ? 'bg-yellow-600 text-black border-yellow-400'
                      : 'bg-black text-gray-400 border-transparent hover:border-gray-800 hover:text-white'
                  }`}
                >
                  <span className="block font-press-start">ST {stageNum}</span>
                  <span className="hidden md:inline font-sans text-[9px]">{STAGE_NAMES[stageNum]}</span>
                </button>
              ))}
            </div>

            {/* モンスターグリッド */}
            <div className="bg-gray-950 p-4 rounded border border-gray-800 flex-1">
              <h3 className="text-xs font-press-start text-yellow-500 mb-3 flex items-center gap-2">
                <Skull className="w-4 h-4 text-red-500" /> STAGE {activeStage} : {STAGE_NAMES[activeStage]}
              </h3>

              <div className="grid grid-cols-5 gap-2">
                {currentStageMonsters.map((monster, idx) => {
                  const unlocked = isUnlocked(activeStage, idx);
                  const isSelected = selectedMonsterIdx === idx;
                  const globalNo = getGlobalNo(activeStage, idx);

                  return (
                    <button
                      key={idx}
                      onClick={() => setSelectedMonsterIdx(idx)}
                      className={`relative aspect-square rounded-md p-1 border-2 flex flex-col items-center justify-between transition-all cursor-pointer bg-black ${
                        isSelected
                          ? 'border-yellow-500 bg-yellow-500/10 shadow-[0_0_8px_rgba(234,179,8,0.2)]'
                          : 'border-gray-800 hover:border-gray-600'
                      }`}
                    >
                      {/* 図鑑No. */}
                      <span className={`text-[9px] font-mono absolute top-1 left-1.5 ${unlocked ? 'text-green-500' : 'text-gray-600'}`}>
                        {globalNo}
                      </span>

                      {/* ドット絵ミニチュア */}
                      <div className="flex-1 flex items-center justify-center mt-3">
                        <PixelMonster
                          type={monster.pixelType}
                          color={monster.color}
                          size={44}
                          silhouette={!unlocked}
                        />
                      </div>

                      {/* ロックアイコン / 名前 */}
                      <div className="w-full text-center mt-1 text-[8px] truncate font-sans px-1">
                        {unlocked ? (
                          <span className="text-gray-300 font-bold">{monster.name}</span>
                        ) : (
                          <span className="text-gray-600 flex items-center justify-center gap-0.5">
                            <Lock className="w-2 h-2" /> Locked
                          </span>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

          </div>

          {/* 右カラム：詳細プレビュー (5/12) */}
          <div className="lg:col-span-5 bg-gray-950 rounded border border-gray-800 p-5 flex flex-col items-center justify-center min-h-[300px] relative overflow-hidden">
            <div className="absolute top-2 left-3 text-[10px] font-press-start text-gray-500">
              No. {getGlobalNo(activeStage, selectedMonsterIdx)}
            </div>
            
            {isSelectedUnlocked ? (
              <motion.div
                key={`unlocked-${activeStage}-${selectedMonsterIdx}`}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="w-full flex flex-col items-center text-center h-full justify-between"
              >
                {/* 属性・ボス表示 */}
                <div className="mt-3">
                  <span className={`px-2 py-0.5 text-[9px] font-bold border rounded-full ${
                    selectedMonsterIdx === 9 
                      ? 'bg-red-950 text-red-400 border-red-500' 
                      : 'bg-green-950 text-green-400 border-green-500'
                  }`}>
                    {selectedMonsterIdx === 9 ? 'STAGE BOSS' : 'NORMAL'}
                  </span>
                </div>

                {/* ビッグプレビュー */}
                <div className="my-4 bg-black/60 p-4 border border-gray-800 rounded-md shadow-inner flex items-center justify-center min-h-[140px] min-w-[140px]">
                  <PixelMonster
                    type={selectedMonster.pixelType}
                    color={selectedMonster.color}
                    size={120}
                  />
                </div>

                {/* モンスター名 & 説明 */}
                <div className="w-full">
                  <h3 className="text-lg font-bold text-yellow-400 border-b border-gray-800 pb-2 mb-2">
                    {selectedMonster.name}
                  </h3>
                  <p className="text-xs text-gray-300 leading-relaxed text-left min-h-[60px] bg-black/40 p-3 rounded border border-gray-900">
                    {selectedMonster.description}
                  </p>
                </div>
                
                <div className="text-[10px] text-green-500 font-mono mt-3">
                  ★ 討伐履歴：登録済（STAGE {activeStage}）
                </div>
              </motion.div>
            ) : (
              <motion.div
                key={`locked-${activeStage}-${selectedMonsterIdx}`}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="w-full flex flex-col items-center text-center py-6 h-full justify-between"
              >
                {/* 未解放シルエット表示 */}
                <div className="my-4 bg-black/40 p-4 border border-dashed border-gray-800 rounded-md flex items-center justify-center min-h-[140px] min-w-[140px]">
                  <PixelMonster
                    type={selectedMonster.pixelType}
                    color={selectedMonster.color}
                    size={120}
                    silhouette={true}
                  />
                </div>

                <div className="w-full">
                  <h3 className="text-lg font-bold text-gray-600 border-b border-gray-800 pb-2 mb-2 flex items-center justify-center gap-1.5">
                    <Lock className="w-4 h-4" /> ？？？？？
                  </h3>
                  <p className="text-xs text-gray-500 leading-relaxed text-left min-h-[60px] bg-black/40 p-3 rounded border border-gray-900">
                    未だ討伐していない魔物。
                    ステージ {activeStage}（{STAGE_NAMES[activeStage]}）に出現するようだ。タイピングで打ち倒し、図鑑を解放しよう！
                  </p>
                </div>

                <div className="text-[10px] text-gray-600 font-mono mt-3">
                  ★ 出現エリア：STAGE {activeStage} - {selectedMonsterIdx + 1}番手
                </div>
              </motion.div>
            )}

          </div>

        </div>

        {/* フッター */}
        <div className="flex justify-between items-center border-t border-yellow-600/20 pt-4 text-xs text-gray-500">
          <span>※ 討伐記録はセーブデータ（ブラウザ）に自動的に記録されます</span>
          <button
            onClick={onClose}
            className="px-4 py-1.5 bg-gray-900 hover:bg-gray-800 border border-gray-700 text-gray-300 hover:text-white rounded cursor-pointer transition-all"
          >
            閉じる
          </button>
        </div>
      </motion.div>
    </div>
  );
};
