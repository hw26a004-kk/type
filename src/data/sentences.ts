import { Sentence, Monster } from '../types';

// ステージごとの文章データ (各ステージ10体 = 10文章)
export const STAGE_SENTENCES: Record<number, Sentence[]> = {
  1: [
    {
      id: '1-1',
      japanese: 'ひのたまを はなて！',
      kana: 'ひのたまをはなて！',
      romaji: 'hinotamawohanate!',
      meaning: '基本の火炎魔術。スライムを焼き払え！'
    },
    {
      id: '1-2',
      japanese: 'やくそうを つかう。',
      kana: 'やくそうをつかう。',
      romaji: 'yakusouwotukau.',
      meaning: 'かすり傷を癒やし、進軍を続ける。'
    },
    {
      id: '1-3',
      japanese: 'どくけしそうは どこだ？',
      kana: 'どくけしそうはどこだ？',
      romaji: 'dokukesisouhadokoda?',
      meaning: '森のキノコに触れて毒を浴びてしまった。'
    },
    {
      id: '1-4',
      japanese: 'せいなる いのり。',
      kana: 'せいなるいのり。',
      romaji: 'seinaruinori.',
      meaning: '神聖な祈りが体全体を温かい光で包み込む。'
    },
    {
      id: '1-5',
      japanese: 'かぜよ、ふきすさべ！',
      kana: 'かぜよ、ふきすさべ！',
      romaji: 'kazeyo,hukisusabe!',
      meaning: '小さなつむじ風を巻き起こして敵を翻弄する。'
    },
    {
      id: '1-6',
      japanese: 'てつのつるぎを かまえる。',
      kana: 'てつのつるぎをかまえる。',
      romaji: 'tetunoturugiwokamaeru.',
      meaning: '旅立ちの日に王様から授かった信頼のおける剣。'
    },
    {
      id: '1-7',
      japanese: 'けものを いかくする。',
      kana: 'けものをいかくする。',
      romaji: 'kemonowoikakusuru.',
      meaning: '大声を出し、野生の鋭い牙を引かせる。'
    },
    {
      id: '1-8',
      japanese: 'もりを かけぬけろ！',
      kana: 'もりをかけぬけろ！',
      romaji: 'moriwokakenukero!',
      meaning: '木々の隙間をすり抜け、影の追跡から逃れる。'
    },
    {
      id: '1-9',
      japanese: 'ひかりの みちしるべ。',
      kana: 'ひかりのみちしるべ。',
      romaji: 'hikarinomitisirube.',
      meaning: '暗い森の奥深くを照らし出す魔術の松明。'
    },
    {
      id: '1-10',
      japanese: 'てつのたてで ふせぐ！',
      kana: 'てつのたてでふせぐ！',
      romaji: 'tetunotatedehusegu!',
      meaning: '【STAGE 1 BOSS】ゴブリンリーダーの強撃を弾き返せ！'
    }
  ],
  2: [
    {
      id: '2-1',
      japanese: 'いなずまの ごうおん。',
      kana: 'いなずまのごうおん。',
      romaji: 'inazumanogouon.',
      meaning: '闇を切り裂く青白い落雷がモンスターに直撃する。'
    },
    {
      id: '2-2',
      japanese: 'かぎのかかった たからばこ。',
      kana: 'かぎのかかったたからばこ。',
      romaji: 'kaginokakattatakarabako.',
      meaning: '古びた鍵を開けると、中から怪しい視線が……？'
    },
    {
      id: '2-3',
      japanese: 'せいすいを ふりかける。',
      kana: 'せいすいをふりかける。',
      romaji: 'seisuiwohurikakeru.',
      meaning: '神聖なる水を撒き、蘇った死者の邪気を払う。'
    },
    {
      id: '2-4',
      japanese: 'こおりの やを はなて！',
      kana: 'こおりのやをはなて！',
      romaji: 'koorinoyawohanate!',
      meaning: '空気を凍らせて作った氷柱の矢を放つ。'
    },
    {
      id: '2-5',
      japanese: 'ねむりの まほう。',
      kana: 'ねむりのまほう。',
      romaji: 'nemurinomahou.',
      meaning: '心地よい子守唄のような魔力で敵のまぶたを重くする。'
    },
    {
      id: '2-6',
      japanese: 'たいまつを ともせ。',
      kana: 'たいまつをともせ。',
      romaji: 'taimatutowotomose.',
      meaning: '湿った地下墓地を明るいオレンジの炎が照らす。'
    },
    {
      id: '2-7',
      japanese: 'わなを かいじょする。',
      kana: 'わなをかいじょする。',
      romaji: 'wanawokaijosuru.',
      meaning: '床のスイッチをそっと押し込み、矢の罠を無力化する。'
    },
    {
      id: '2-8',
      japanese: 'しのあしおとが きこえる。',
      kana: 'しのあしおとがきこえる。',
      romaji: 'sinoasiotogakikoeru.',
      meaning: '闇の奥から、カタカタと不気味な骨の音が近づく。'
    },
    {
      id: '2-9',
      japanese: 'だっしゅつ スクロール。',
      kana: 'だっしゅつすくろーる。',
      romaji: 'dassutusukuro-ru.',
      meaning: '一瞬で安全な地上に戻る、緊急時用の転移魔術書。'
    },
    {
      id: '2-10',
      japanese: 'せいなる ひかりよ、あくを てらせ！',
      kana: 'せいなるひかりよ、あくをてらせ！',
      romaji: 'seinaruhikariyo,akuwoterase!',
      meaning: '【STAGE 2 BOSS】死霊の王を昇天させる浄化の大いなる光。'
    }
  ],
  3: [
    {
      id: '3-1',
      japanese: 'だいちが はげしく ゆれる！',
      kana: 'だいちがはげしくゆれる！',
      romaji: 'daicigahagesikuyureru!',
      meaning: '強大なゴーレムの足音が地震となって襲いかかる。'
    },
    {
      id: '3-2',
      japanese: 'てつの はぐるまが まわる。',
      kana: 'てつのはぐるまがまわる。',
      romaji: 'tetunohagurumagamawaru.',
      meaning: '仕掛け扉を動かす巨大な機械装置が動き出す。'
    },
    {
      id: '3-3',
      japanese: 'ばくだんを なげつけろ！',
      kana: 'ばくだんなげつけろ！',
      romaji: 'bakudannagetukero!',
      meaning: '岩を砕くための火薬樽を敵の足元へ放り投げる。'
    },
    {
      id: '3-4',
      japanese: 'まほうの たてを はる。',
      kana: 'まほうのたてをはる。',
      romaji: 'mahounotatewoharu.',
      meaning: '物理攻撃を軽減する蒼い魔力のエネルギーシールド。'
    },
    {
      id: '3-5',
      japanese: 'どくの いきを すいこむな！',
      kana: 'どくのいきをすいこむな！',
      romaji: 'dokunoikiwosuikomuna!',
      meaning: '洞窟の主が吐き出す紫色の毒ガスを警戒する。'
    },
    {
      id: '3-6',
      japanese: 'こうげきりょくが アップした。',
      kana: 'こうげきりょくがあっぷした。',
      romaji: 'kougekiryokugaappusita.',
      meaning: '闘志がみなぎり、剣から強烈な赤いオーラが放たれる。'
    },
    {
      id: '3-7',
      japanese: 'すいしょうの かがやき。',
      kana: 'すいしょうのかがやき。',
      romaji: 'suisyounokagayaki.',
      meaning: '洞窟の天井にきらめく美しい魔力鉱石の群れ。'
    },
    {
      id: '3-8',
      japanese: 'ようがんに ちゅういしろ！',
      kana: 'ようがんにちゅういしろ！',
      romaji: 'yougannityuuisiro!',
      meaning: '足元を流れる煮えたぎるマグマの熱波。'
    },
    {
      id: '3-9',
      japanese: 'かいふくの いずみで 休もう。',
      kana: 'かいふくのいずみでやすもう。',
      romaji: 'kaihukunoiuzumideyasumou.',
      meaning: '透き通る神聖な泉の水が、傷ついた旅人を優しく潤す。'
    },
    {
      id: '3-10',
      japanese: 'おおごえで どよめく おたけび！',
      kana: 'おおごえでどよめくおたけび！',
      romaji: 'oogoededoyomekuotakebi!',
      meaning: '【STAGE 3 BOSS】大地のゴーレムを沈める怒涛の一撃。'
    }
  ],
  4: [
    {
      id: '4-1',
      japanese: 'あんこくの ぎしきが はじまる。',
      kana: 'あんこくのぎしきがはじまる。',
      romaji: 'ankokunogisikigahajimaru.',
      meaning: '魔界の門が開き、邪悪な紫の雷が荒野を包み込む。'
    },
    {
      id: '4-2',
      japanese: 'まほうを はねかえす バリア。',
      kana: 'まほうをはねかえすばりあ。',
      romaji: 'mahouwohanekaesubaria.',
      meaning: '呪文攻撃をそっくりそのまま跳ね返す鏡の結界。'
    },
    {
      id: '4-3',
      japanese: 'たましいの かけらを あつめろ。',
      kana: 'たましいのかけらをあつめろ。',
      romaji: 'tamasiinokakerawaatumero.',
      meaning: '倒れた魔物たちが残した妖しく光る魔力の残滓。'
    },
    {
      id: '4-4',
      japanese: 'じゃあくな のろいを うちやぶれ！',
      kana: 'じゃあくなのろいをうちやぶれ！',
      romaji: 'jaakunanoroiwoutiyabure!',
      meaning: 'プレイヤーの力を奪う黒い波動を気合いで打ち消す。'
    },
    {
      id: '4-5',
      japanese: 'れんごくの ほのおで もえさかれ！',
      kana: 'れんごくのほのおでもえさかれ！',
      romaji: 'rengokunohonoodemoesakare!',
      meaning: '地獄の底から這い上がってきた猛烈な黒炎の魔術。'
    },
    {
      id: '4-6',
      japanese: 'ちの ついた えもの。',
      kana: 'ちのついたえもの。',
      romaji: 'tinotuitaemono.',
      meaning: 'デーモンが手にする、数多の冒険者を屠ってきた大鎌。'
    },
    {
      id: '4-7',
      japanese: 'まかいの しんえんへ おちる。',
      kana: 'まかいのしんえんへおちる。',
      romaji: 'makainosinenheotiru.',
      meaning: '終わりなき闇が広がる、光の届かない断崖絶壁。'
    },
    {
      id: '4-8',
      japanese: 'げんわくの きり。',
      kana: 'げんわくのきり。',
      romaji: 'genwakunokiri.',
      meaning: '視界を遮り、敵の気配を覆い隠す謎の煙。'
    },
    {
      id: '4-9',
      japanese: 'まどうしょを どくしょする。',
      kana: 'まどうしょをどくしょする。',
      romaji: 'madousyowodokusyosuru.',
      meaning: '解読困難な古代ルーン文字から禁忌の知恵を得る。'
    },
    {
      id: '4-10',
      japanese: 'めいかいの はどうを うちくだけ！',
      kana: 'めいかいのはどうをうちくだけ！',
      romaji: 'meikainohadouwooutikudake!',
      meaning: '【STAGE 4 BOSS】魔界の最奥を統べるデーモンを消滅させよ！'
    }
  ],
  5: [
    {
      id: '5-1',
      japanese: 'りゅうの すみかへ あゆみよる。',
      kana: 'りゅうのすみかへあゆみよる。',
      romaji: 'ryuunosumikaheayumiyoru.',
      meaning: '灼熱の風が吹き荒れる、伝説のドラゴンが眠る火山。'
    },
    {
      id: '5-2',
      japanese: 'りゅうの うろこは かたい。',
      kana: 'りゅうのうろこはかたい。',
      romaji: 'ryuunourokohakatai.',
      meaning: '並の剣や魔法では傷一つつかない、神聖な防壁。'
    },
    {
      id: '5-3',
      japanese: 'てんを つらぬく せいけん！',
      kana: 'てんをつらぬくせいけん！',
      romaji: 'tenwoturanukuseiken!',
      meaning: '天駆ける神々の力を宿した、眩い光を放つ伝説の聖剣。'
    },
    {
      id: '5-4',
      japanese: 'はめつの ぶれすを よけろ！',
      kana: 'はめつのぶれすをよけろ！',
      romaji: 'hametunoburesuwoyokero!',
      meaning: '一瞬ですべてを塵にする極太の火炎ブレスが迫る。'
    },
    {
      id: '5-5',
      japanese: 'きせきの ちからよ、われらを すくえ！',
      kana: 'きせきのちからよ、われらをすくえ！',
      romaji: 'kisekinotikarayo,warerasukue!',
      meaning: '絶対絶命の窮地の中、仲間たちの絆が力に変わる。'
    },
    {
      id: '5-6',
      japanese: 'りゅうの おたけびが ひびきわたる。',
      kana: 'りゅうのおたけびがひびきわたる。',
      romaji: 'ryuunootakebigahibikiwataru.',
      meaning: 'その凄まじい咆哮は、周囲の山々を粉々に砕く。'
    },
    {
      id: '5-7',
      japanese: 'めがみの かごを さずかる。',
      kana: 'めがみのかごをさずかる。',
      romaji: 'megaminokagowosazukaru.',
      meaning: '天空から降り注ぐ慈愛の光が、最大HPを一時的に高める。'
    },
    {
      id: '5-8',
      japanese: 'さいごの けっせんだ！',
      kana: 'さいごのけっせんだ！',
      romaji: 'saigonokessenda!',
      meaning: '勇者の旅のすべてが、この一撃に凝縮されている。'
    },
    {
      id: '5-9',
      japanese: 'すべてを かける いちげき！',
      kana: 'すべてをかけるいちげき！',
      romaji: 'subetewokakeruitigeki!',
      meaning: '限界を超えた力が、聖剣の刀身をどこまでも白く輝かせる。'
    },
    {
      id: '5-10',
      japanese: 'いにしえの ぜんりょく まほう アルテマ！',
      kana: 'いにしえのぜんりょくまほうあるてま！',
      romaji: 'inisienozenryokumahouarutema!',
      meaning: '【LAST BOSS】伝説のキング・ドラゴンを討ち滅ぼし、世界に平和を取り戻せ！'
    }
  ]
};

// 各ステージに登場するモンスターの名前と基本情報
export const STAGE_MONSTERS: Record<number, Monster[]> = {
  1: [
    { name: 'プチスライム', pixelType: 'slime', color: '#3b82f6', description: 'ぷにぷにした青い液体生物。体当たりを仕掛けてくる。' },
    { name: 'リーフスライム', pixelType: 'slime', color: '#10b981', description: '葉っぱをのせたスライム。すばしっこい。' },
    { name: 'マッシュルームスライム', pixelType: 'slime', color: '#f59e0b', description: '毒キノコと共生したスライム。少し苦い。' },
    { name: 'はぐれゴブリン', pixelType: 'goblin', color: '#4b5563', description: '群れから離れたゴブリン。警戒心が強い。' },
    { name: 'ゴブリンスカウト', pixelType: 'goblin', color: '#15803d', description: 'すばやい動きでこちらの隙をうかがうスカウト。' },
    { name: 'ゴブリンソルジャー', pixelType: 'goblin', color: '#1e3a8a', description: '石の剣を装備したちょっとタフなゴブリン。' },
    { name: 'ウルフ', pixelType: 'orc', color: '#6b7280', description: '野生の凶暴なオオカミ。牙がするどい。' },
    { name: 'フォレストスパイダー', pixelType: 'mimic', color: '#7c3aed', description: '暗い森の木陰から糸を吐いてくる巨大なクモ。' },
    { name: 'トレントピュア', pixelType: 'golem', color: '#b45309', description: '歩く木の魔物。動きは遅いが防御力が高い。' },
    { name: 'ゴブリンキング', pixelType: 'goblin', color: '#dc2626', description: '【ボス】森のならず者を統べる強大なボスゴブリン。' }
  ],
  2: [
    { name: 'ロストスケルトン', pixelType: 'skeleton', color: '#9ca3af', description: '魂を失い、地下墓地をさまよう骨。' },
    { name: 'スケルトンアーチャー', pixelType: 'skeleton', color: '#64748b', description: '遠くから骨の矢を放つスケルトン。' },
    { name: 'スケルトンガード', pixelType: 'skeleton', color: '#475569', description: '古い盾で防御を固めたスケルトン。' },
    { name: 'ウィスプ', pixelType: 'ghost', color: '#a5f3fc', description: '妖しく青白い光を放つ人魂。魔法で攻撃してくる。' },
    { name: 'ポルターガイスト', pixelType: 'ghost', color: '#e9d5ff', description: '意思を持った古いシーツ。物理攻撃が効きにくい。' },
    { name: 'シャドウ', pixelType: 'ghost', color: '#312e81', description: 'プレイヤーの影に化けて驚かせてくる悪霊。' },
    { name: 'ゾンビ', pixelType: 'orc', color: '#065f46', description: '不気味な声を出して近づく腐った死体。' },
    { name: 'ミイラ男', pixelType: 'skeleton', color: '#d97706', description: '包帯で全身を固めた、呪いの波動をまとうゾンビ。' },
    { name: 'ダークバット', pixelType: 'slime', color: '#111827', description: '超音波でこちらの注意をそらす巨大なコウモリ。' },
    { name: 'リッチ・ロード', pixelType: 'demon', color: '#7c3aed', description: '【ボス】黒魔術を極めし、地下墓地の支配者たる骸骨。' }
  ],
  3: [
    { name: 'マッドゴーレム', pixelType: 'golem', color: '#78350f', description: '泥と粘土をこねて作られた守護兵。打撃が強烈。' },
    { name: 'ストーンゴーレム', pixelType: 'golem', color: '#4b5563', description: '頑丈な岩石でできた人型モンスター。とても硬い。' },
    { name: 'クリスタルゴーレム', pixelType: 'golem', color: '#06b6d4', description: '美しく光る水晶をまとった魔力駆動の守護神。' },
    { name: 'オークランナー', pixelType: 'orc', color: '#9a3412', description: '猪突猛進してくる、力の強いオーク。' },
    { name: 'オークソルジャー', pixelType: 'orc', color: '#7c2d12', description: '大きな斧を振り回す、恐れを知らない戦士。' },
    { name: 'オークチーフ', pixelType: 'orc', color: '#991b1b', description: 'オークの群れを指揮するタフな大男。' },
    { name: 'ケーブスパイダー', pixelType: 'mimic', color: '#c084fc', description: '洞窟の毒を体内にため込んだ巨大な紫クモ。' },
    { name: 'ロックイーター', pixelType: 'slime', color: '#475569', description: '鉱石を好んで食べる、硬い甲羅を持つ幼虫。' },
    { name: 'マグマスライム', pixelType: 'slime', color: '#ea580c', description: '煮えたぎる溶岩が魔力を帯びて動き出したスライム。' },
    { name: 'アイアン・ゴーレム', pixelType: 'golem', color: '#374151', description: '【ボス】強固な鋼鉄で作り上げられた超巨大ゴーレム。' }
  ],
  4: [
    { name: 'インプ', pixelType: 'demon', color: '#db2777', description: 'イタズラ好きな小悪魔。炎を飛ばしてくる。' },
    { name: 'サキュバス', pixelType: 'demon', color: '#ec4899', description: '魅了の術でこちらの動きを惑わせる悪魔。' },
    { name: 'ヘルハウンド', pixelType: 'orc', color: '#b91c1c', description: '地獄の炎をまとって走る恐ろしい黒犬。' },
    { name: 'ミミックゴールド', pixelType: 'mimic', color: '#fbbf24', description: '宝箱に擬態した、金ピカで獰猛な罠。' },
    { name: 'シャドウナイト', pixelType: 'skeleton', color: '#1e293b', description: '暗黒の鎧を身にまとった呪われし騎士。' },
    { name: 'ダークウィザード', pixelType: 'ghost', color: '#4c1d95', description: '禁断の術書を読む不気味な黒魔道士。' },
    { name: 'ヘルバグ', pixelType: 'slime', color: '#be123c', description: '魔界の熱に耐えた赤い硬質の昆虫。' },
    { name: 'イビルアイ', pixelType: 'ghost', color: '#be185d', description: '空中に浮かび、視線だけで呪いをかける大きな一つ目。' },
    { name: 'アバドンポーン', pixelType: 'demon', color: '#451a03', description: '魔界の先兵として生み出された人型昆虫悪魔。' },
    { name: 'デュラハン', pixelType: 'demon', color: '#030712', description: '【ボス】自分の頭を抱え、闇の馬を駆る首なし騎士。' }
  ],
  5: [
    { name: 'ファイヤードレイク', pixelType: 'dragon', color: '#f97316', description: '激しい熱風を吐き散らす、赤き若竜。' },
    { name: 'アイスドレイク', pixelType: 'dragon', color: '#38bdf8', description: 'すべてを凍らせる冷気をまとう、青き若竜。' },
    { name: 'アースドラゴン', pixelType: 'dragon', color: '#854d0e', description: '大地の硬いウロコを持つ、ずんぐりとした巨竜。' },
    { name: 'サンダードラゴン', pixelType: 'dragon', color: '#facc15', description: '常に落雷をまとい、極めて素早い黄の雷竜。' },
    { name: 'シャドウドレイク', pixelType: 'dragon', color: '#581c87', description: '影のブレスを吐き出し、光をかき消す闇の竜。' },
    { name: 'シルバーゴッド', pixelType: 'golem', color: '#cbd5e1', description: '竜の神殿を守護する、神聖な金属で作られた石像。' },
    { name: 'テンプルガーディアン', pixelType: 'skeleton', color: '#e2e8f0', description: '白銀の鎧を装備した、神殿を守るアンデッド騎士。' },
    { name: 'ワイバーン', pixelType: 'dragon', color: '#047857', description: '大きな翼で上空から猛スピードで滑空してくる飛竜。' },
    { name: 'ダークロード', pixelType: 'demon', color: '#4c0519', description: '最終バトルの前に立ちはだかる、恐ろしい魔界の最高幹部。' },
    { name: 'カイザー・ドラゴン', pixelType: 'king_dragon', color: '#e11d48', description: '【最終ボス】世界を滅ぼす力を持つ、天を統べる破滅の古竜。' }
  ]
};
