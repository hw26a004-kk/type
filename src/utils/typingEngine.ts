export interface TypingBlock {
  kana: string;
  options: string[];
}

export interface ProgressResult {
  typed: string;      // 既に入力済みのローマ字
  current: string;    // 現在のターゲットとなる1文字
  remaining: string;  // 未入力部分のローマ字
  fullRomaji: string; // 現在の打ち方に合わせた、全文のローマ字
}

// 日本語かな文字から対応するローマ字への候補マッピング
const KANA_TO_ROMAJI: Record<string, string[]> = {
  // 3文字・2文字の特殊なかな
  "しゃ": ["sya", "sha"], "しゅ": ["syu", "shu"], "しょ": ["syo", "sho"], "しぇ": ["sye", "she"],
  "ちゃ": ["tya", "cha", "cya"], "ちゅ": ["tyu", "chu", "cyu"], "ちょ": ["tyo", "cho", "cyo"], "ちぇ": ["tye", "che", "cye"],
  "じゃ": ["zya", "ja", "jya"], "じゅ": ["zyu", "ju", "jyu"], "じょ": ["zyo", "jo", "jyo"], "じぇ": ["zye", "je", "jye"],
  "にゃ": ["nya"], "にゅ": ["nyu"], "にょ": ["nyo"], "にぇ": ["nye"],
  "ひゃ": ["hya"], "ひゅ": ["hyu"], "ひょ": ["hyo"], "ひぇ": ["hye"],
  "みゃ": ["mya"], "みゅ": ["myu"], "みょ": ["myo"], "みぇ": ["mye"],
  "りゃ": ["rya"], "りゅ": ["ryu"], "りょ": ["ryo"], "りぇ": ["rye"],
  "ぎゃ": ["gya"], "ぎゅ": ["gyu"], "ぎょ": ["gyo"], "ぎぇ": ["gye"],
  "びゃ": ["bya"], "びゅ": ["byu"], "びょ": ["byo"], "びぇ": ["bye"],
  "ぴゃ": ["pya"], "ぴゅ": ["pyu"], "ぴょ": ["pyo"], "ぴぇ": ["pye"],
  "てぃ": ["ti", "thi"], "てゅ": ["tyu", "thyu"],
  "でぃ": ["di", "dhi"], "でゅ": ["dyu", "dhyu"],
  "つぁ": ["tsa"], "つぃ": ["tsi"], "つぇ": ["tse"], "つぉ": ["tso"],
  "うぁ": ["wha"], "うぃ": ["wi", "whi"], "うぇ": ["we", "whe"], "うぉ": ["who"],
  "ふぁ": ["fa"], "ふぃ": ["fi"], "ふぇ": ["fe"], "ふぉ": ["fo"], "ふゅ": ["fyu"],
  "ヴぁ": ["va"], "ヴぃ": ["vi"], "ヴぇ": ["ve"], "ヴぉ": ["vo"],
  
  // 1文字のかな
  "あ": ["a"], "い": ["i", "yi"], "う": ["u", "wu"], "え": ["e"], "お": ["o"],
  "か": ["ka"], "き": ["ki"], "く": ["ku", "qu"], "け": ["ke"], "こ": ["ko"],
  "さ": ["sa"], "し": ["si", "shi"], "す": ["su"], "せ": ["se"], "そ": ["so"],
  "た": ["ta"], "ち": ["ti", "chi"], "つ": ["tu", "tsu"], "て": ["te"], "と": ["to"],
  "な": ["na"], "に": ["ni"], "ぬ": ["nu"], "ね": ["ne"], "の": ["no"],
  "は": ["ha"], "ひ": ["hi"], "ふ": ["hu", "fu"], "へ": ["he"], "ほ": ["ho"],
  "ま": ["ma"], "み": ["mi"], "む": ["mu"], "め": ["me"], "も": ["mo"],
  "や": ["ya"], "ゆ": ["yu"], "よ": ["yo"],
  "ら": ["ra"], "り": ["ri"], "る": ["ru"], "れ": ["re"], "ろ": ["ro"],
  "わ": ["wa"], "を": ["wo", "o"], "ん": ["nn", "xn"], // 「ん」は後続の文字次第で「n」も許容（parseKanaにて動的処理）
  "が": ["ga"], "ぎ": ["gi"], "ぐ": ["gu"], "げ": ["ge"], "ご": ["go"],
  "ざ": ["za"], "じ": ["zi", "ji"], "ず": ["zu"], "ぜ": ["ze"], "ぞ": ["zo"],
  "だ": ["da"], "ぢ": ["di", "dji"], "づ": ["du", "dzu"], "で": ["de"], "ど": ["do"],
  "ば": ["ba"], "び": ["bi"], "ぶ": ["bu"], "べ": ["be"], "ぼ": ["bo"],
  "ぱ": ["pa"], "ぴ": ["pi"], "ぷ": ["pu"], "ぺ": ["pe"], "ぽ": ["po"],
  
  // 小書き文字単体
  "ぁ": ["la", "xa"], "ぃ": ["li", "xi"], "ぅ": ["lu", "xu"], "ぇ": ["le", "xe"], "ぉ": ["lo", "xo"],
  "ゃ": ["lya", "xya"], "ゅ": ["lyu", "xyu"], "ょ": ["lyo", "xyo"], "っ": ["ltu", "xtu"],
  "ゎ": ["lwa", "xwa"],
  
  // 記号・句読点・スペース
  "ー": ["-"], "。": ["."], "、": [","], "？": ["?"], "！": ["!"], " ": [" "], "　": [" "],
  ".": ["."], ",": [","], "?": ["?"], "!": ["!"], "-": ["-"]
};

// ひらがな文字列をパースして、複数のローマ字許容オプションを持つブロックの配列に変換する
export function parseKanaToBlocks(kana: string): TypingBlock[] {
  const blocks: TypingBlock[] = [];
  let i = 0;

  while (i < kana.length) {
    // 1. 「っ」（促音）の処理
    if (kana[i] === "っ") {
      if (i + 1 < kana.length) {
        // 次の文字を見る。例えば「っこ」なら「こ」
        let nextKana = kana[i + 1];
        let nextLen = 1;
        // 「っちゃ」などの2文字かなが続く場合
        if (i + 2 < kana.length && KANA_TO_ROMAJI[kana.substring(i + 1, i + 3)]) {
          nextKana = kana.substring(i + 1, i + 3);
          nextLen = 2;
        }

        const nextOptions = KANA_TO_ROMAJI[nextKana] || [nextKana];
        const options: string[] = [];
        
        nextOptions.forEach(opt => {
          const firstChar = opt[0];
          // 子音を重ねるパターン（b, c, d, f, g, h, j, k, m, n, p, r, s, t, v, w, y, z 等のアルファベット子音）
          if (/^[b-df-hj-np-tv-z]$/i.test(firstChar)) {
            options.push(firstChar + opt);
          }
          // 単体で「っ」を打ってから次を打つパターン
          options.push("xtu" + opt);
          options.push("ltu" + opt);
          options.push("xtsu" + opt);
          options.push("ltsu" + opt);
        });

        blocks.push({
          kana: "っ" + nextKana,
          options: Array.from(new Set(options))
        });
        i += 1 + nextLen;
        continue;
      } else {
        // 文末の単体「っ」
        blocks.push({
          kana: "っ",
          options: ["xtu", "ltu", "xtsu", "ltsu"]
        });
        i++;
        continue;
      }
    }

    // 2. 「ん」（撥音）の処理
    if (kana[i] === "ん") {
      let canBeSingleN = true;
      if (i + 1 < kana.length) {
        const nextChar = kana[i + 1];
        const nextOptions = KANA_TO_ROMAJI[nextChar] || [nextChar];
        
        // 次の文字の最初のアルファベットが通常の子音（y, n, l, x, 母音, 記号 以外）である場合のみ「n」単体を許容する
        const isFollowedByStandardConsonant = nextOptions.some(opt => {
          const firstChar = opt[0]?.toLowerCase();
          return firstChar && /^[b-df-hj-mp-rt-vx-z]$/i.test(firstChar) && firstChar !== 'l' && firstChar !== 'x';
        });

        if (!isFollowedByStandardConsonant) {
          canBeSingleN = false;
        }
      } else {
        // 文末の「ん」も「n」単体は不可
        canBeSingleN = false;
      }

      const options = canBeSingleN ? ["n", "nn", "xn"] : ["nn", "xn"];
      blocks.push({
        kana: "ん",
        options
      });
      i++;
      continue;
    }

    // 3. 通常の2文字（「しょ」「ちゃ」など）の処理
    if (i + 1 < kana.length) {
      const twoChars = kana.substring(i, i + 2);
      if (KANA_TO_ROMAJI[twoChars]) {
        blocks.push({
          kana: twoChars,
          options: [...KANA_TO_ROMAJI[twoChars]]
        });
        i += 2;
        continue;
      }
    }

    // 4. 通常の1文字
    const char = kana[i];
    const options = KANA_TO_ROMAJI[char] || [char];
    blocks.push({
      kana: char,
      options: [...options]
    });
    i++;
  }

  return blocks;
}

export class TypingEngine {
  blocks: TypingBlock[] = [];
  currentBlockIndex = 0;
  currentInput = "";               // 現在のブロックに対してユーザーが打った文字
  completedOptions: string[] = []; // すでに完了したブロックの実際の綴り

  constructor(kana: string) {
    this.blocks = parseKanaToBlocks(kana);
  }

  // キー入力処理
  type(char: string): { success: boolean; blockCompleted: boolean; isFinished: boolean } {
    if (this.isFinished()) {
      return { success: false, blockCompleted: false, isFinished: true };
    }

    const block = this.blocks[this.currentBlockIndex];
    const testInput = this.currentInput + char.toLowerCase();

    // 候補のいずれかが、入力された文字で始まっているかチェック
    const matchedOption = block.options.find(opt => opt.startsWith(testInput));

    if (matchedOption) {
      this.currentInput = testInput;

      // 完全に一致したオプションがあるかチェック
      const exactOption = block.options.find(opt => opt === testInput);

      if (exactOption) {
        this.completedOptions.push(exactOption);
        this.currentBlockIndex++;
        this.currentInput = "";
        return {
          success: true,
          blockCompleted: true,
          isFinished: this.isFinished()
        };
      }

      return {
        success: true,
        blockCompleted: false,
        isFinished: false
      };
    }

    return {
      success: false,
      blockCompleted: false,
      isFinished: false
    };
  }

  isFinished(): boolean {
    return this.currentBlockIndex >= this.blocks.length;
  }

  // 表示用の進捗情報を取得
  getProgress(): ProgressResult {
    let typed = "";
    // 既に入力済みのブロック
    for (let i = 0; i < this.currentBlockIndex; i++) {
      typed += this.completedOptions[i] || this.blocks[i].options[0];
    }
    // 現在入力中のブロックの既入力部分
    typed += this.currentInput;

    let current = "";
    let remaining = "";

    if (this.currentBlockIndex < this.blocks.length) {
      const block = this.blocks[this.currentBlockIndex];
      // 現在の入力に合致する最も適したオプションを選ぶ
      const activeOption = block.options.find(opt => opt.startsWith(this.currentInput)) || block.options[0];
      
      const blockRemaining = activeOption.substring(this.currentInput.length);
      if (blockRemaining.length > 0) {
        current = blockRemaining[0];
        remaining = blockRemaining.substring(1);
      }

      // 以降のブロックのデフォルトのローマ字候補を繋げる
      for (let i = this.currentBlockIndex + 1; i < this.blocks.length; i++) {
        remaining += this.blocks[i].options[0];
      }
    }

    const fullRomaji = typed + current + remaining;

    return {
      typed,
      current,
      remaining,
      fullRomaji
    };
  }
}
