const CHARACTERS = [
  {
    id: "c001",
    name: "わかな",
    rarity: "SSR",
    emoji: "💜",
    image: "images/wakana.png",
    isGacha: true,
    hp: 120,
    mp: 60,
    atk: 26,
    crit: 15,
    normal: { name: "レイピア", type: "damage", power: 1.2, desc: "中倍率の突き攻撃" },
    skill1: {
      name: "先に見た未来",
      mpCost: 20,
      target: "ally",
      effect: "abs_evade",
      turns: 2,
      desc: "任意の味方1人に絶対回避(2T)を付与"
    },
    skill2: {
      name: "約束された未来",
      mpCost: 20,
      target: "ally",
      effect: "abs_hit",
      turns: 2,
      desc: "任意の味方1人に絶対命中(2T)を付与"
    },
    ability: {
      name: "巻き戻した時計",
      type: "foresight",
      desc: "敵の次の行動が見える"
    }
  },
  {
    id: "c002",
    name: "メイリン",
    rarity: "SSR",
    emoji: "🩷",
    image: "images/meirin.png",
    isGacha: true,
    hp: 145,
    mp: 50,
    atk: 32,
    crit: 15,
    normal: { name: "拳", type: "damage", power: 1.5, desc: "高倍率の打撃攻撃" },
        skill1: {
      name: "ドーピング剤",
      mpCost: 25,
      target: "self",
      effect: "doping",
      turns: 10,
      maxUses: 1,
      desc: "ターン消費なしで10T攻撃力大幅UP＋不眠（1回まで）"
    },
    skill2: {
      name: "肉まん",
      mpCost: 10,
      target: "self",
      effect: "nikuman",
      heal: 45,
      maxUses: 5,
      desc: "自身のHP小回復（バトル中5回まで）"
    },
    ability: {
      name: "マイペース気功",
      type: "meirin_passive",
      desc: "攻撃+25%、会心-10%、毎ターン5%で睡眠(復帰時HP小回復)"
    }
  },
  {
    id: "c003",
    name: "ももこ",
    rarity: "SSR",
    emoji: "💙",
    image: "images/momoko.png",
    isGacha: true,
    hp: 115,
    mp: 65,
    atk: 28,
    crit: 20,
    normal: { name: "ナイフアロー", type: "damage", power: 1.2, desc: "中倍率の投擲攻撃" },
    skill1: {
      name: "認識阻害",
      mpCost: 25,
      target: "ally",
      effect: "stealth_blind",
      turns: 5,
      desc: "味方1人に不可視(5T)＋敵全体に認識不可(5T)"
    },
    skill2: {
      name: "木を見て森を見ず",
      mpCost: 25,
      target: "ally",
      effect: "taunt_blind",
      turns: 3,
      desc: "味方1人を注目(3T)＋敵全体を認識不可(3T)"
    },
    ability: {
      name: "死角からの一撃",
      type: "blind_killer",
      desc: "認識不可状態の敵へのダメージ+50%"
    }
  },
  {
    id: "c004",
    name: "マナ",
    rarity: "SSR",
    emoji: "🤍",
    image: "images/mana.png",
    isGacha: true,
    hp: 170,
    mp: 70, // 55 → 70 に少し増量
    atk: 18,
    crit: 10,
    normal: { name: "盾", type: "shield_guard", power: 0, desc: "攻撃せず、次の被ダメージを50%軽減（MP+12）" },
    skill1: {
      name: "かわいいバリア",
      mpCost: 12, // 18 → 12 に軽減
      target: "self",
      effect: "dmg_cut_self",
      turns: 5,
      desc: "自身にダメージカット40%(5T)を付与"
    },
    skill2: {
      name: "かわいいお城",
      mpCost: 20, // 30 → 20 に軽減
      target: "all_allies",
      effect: "dmg_cut_all",
      turns: 5,
      desc: "味方全体にダメージカット35%(5T)を付与"
    },
    ability: {
      name: "みんなを守るよ！",
      type: "cover",
      desc: "味方が単体攻撃を受けた時、代わりに庇う"
    }
  },
  {
    id: "c005",
    name: "イナバ",
    rarity: "SSR",
    emoji: "❤️",
    image: "images/inaba.png",
    isGacha: true,
    unlockStage: 3, // ← 第3話クリア以降にガチャ・交換所へ登場
    hp: 115,
    mp: 65,
    atk: 24,
    crit: 15,
    normal: { name: "幻影のうさぎ", type: "damage", power: 0.8, desc: "小倍率の幻影攻撃" },
    skill1: {
      name: "教祖のささやき",
      mpCost: 20,
      target: "enemy",
      effect: "confuse_single",
      turns: 3,
      desc: "敵に混乱(3T)を付与（確率で自身を攻撃）"
    },
    skill2: {
      name: "甘い誘惑",
      mpCost: 30,
      target: "all_enemies",
      effect: "confuse_all",
      turns: 3,
      desc: "敵全体に混乱(3T)を付与"
    },
    duetSkill: {
      name: "幻惑のうさぎ",
      partnerId: "c003",
      mpCost: 35,
      cooldown: 10,
      effect: "duet_rabbit",
      turns: 3,
      desc: "【魔法重奏《マギアハルモニア》：ももこ / CT10】敵1体に幻惑と混乱(3T)を付与"
    },
    ability: {
      name: "甘美なる幻惑",
      type: "charm_killer",
      desc: "幻惑状態の敵に攻撃が必ず当たり、ダメージ+50%"
    }
  },
  {
    id: "c006",
    name: "ゆき",
    rarity: "SSR",
    emoji: "🩵",
    image: "images/yuki.png",
    isGacha: false,
    fragmentOnly: true,
    hp: 125,
    mp: 65,
    atk: 26,
    crit: 15,
    normal: { name: "魔法", type: "attack", power: 1.4, desc: "高倍率の魔法攻撃（MP+5）" },
    skill1: {
      name: "奪う",
      mpCost: 20,
      target: "enemy",
      effect: "steal_stat",
      power: 1.1,
      turns: 3,
      desc: "敵に攻撃し、敵の攻撃ダウン→ゆき攻撃UP、または敵被ダメUP→ゆき軽減(3T)"
    },
    skill2: {
      name: "押し付ける",
      mpCost: 20,
      target: "ally",
      effect: "push_stat",
      turns: 3,
      desc: "自身の攻撃or防御を下げる代わりに、味方1人に攻撃UP(+40%)or軽減(3T)を付与"
    },
    ability: {
      name: "うろうろする",
      type: "yuki_passive",
      desc: "攻撃力+50%。50%の確率でうろうろして行動しない"
    }
  },
  {
    id: "c007",
    name: "ここね",
    rarity: "SSR",
    emoji: "💛",
    image: "images/kokone.png",
    isGacha: true,
    unlockStage: 4, // ← 第4話クリア以降にガチャ・交換所へ登場
    hp: 95,
    mp: 100,
    atk: 15,
    crit: 10,
    normal: { name: "魔法の銃弾", type: "attack", power: 0.7, desc: "魔力を込めた銃弾で攻撃（MP+5）" },
    skill1: {
      name: "ヒールブースト",
      mpCost: 12,
      target: "other_ally",
      effect: "heal_atk_single",
      healBase: 65,
      healMult: 1.8,
      turns: 3,
      desc: "自分以外の味方1人のHPを回復し、攻撃UP(3T)を付与"
    },
    skill2: {
      name: "ミラクルシンフォニー",
      mpCost: 22,
      target: "all_allies",
      effect: "heal_atk_all",
      healBase: 45,
      healMult: 1.2,
      turns: 3,
      desc: "味方全体のHPを回復し、全員に攻撃UP(3T)を付与"
    },
    ability: {
      name: "ハッピーチャージ",
      type: "kokone_passive",
      desc: "行動するたび、パーティ全体のMPを15回復する"
    },
    duetSkill: {
      name: "魔力循環",
      partnerId: "c009",
      mpCost: 20,
      cooldown: 10,
      target: "all_allies",
      effect: "mp_regen_all",
      turns: 5,
      desc: "【魔法重奏《マギアハルモニア》：チサト / CT10】5ターンの間、毎ターンパーティ全体のMPを10回復"
    }
  },
  {
    id: "c008",
    name: "あずさ",
    rarity: "SSR",
    emoji: "🩶",
    image: "images/azusa.png",
    isGacha: true,
    unlockStage: 5, // ← 第5話クリア以降にガチャ・交換所へ登場
    hp: 120,
    mp: 70,
    atk: 28,
    crit: 15,
    normal: { name: "処断", type: "attack", power: 1.0, desc: "無駄のない軌道で攻撃（MP+5）" },
    skill1: {
      name: "実行：処理",
      mpCost: 22,
      target: "enemy",
      effect: "execute_process",
      power: 1.2,
      desc: "敵のデバフ数×0.4倍の威力UP攻撃。攻撃後に敵HPが1000以下なら即死させる"
    },
    skill2: {
      name: "処理アルゴリズム：最適化",
      mpCost: 20,
      target: "ally",
      effect: "optimize_crit",
      turns: 3,
      desc: "味方1人（自身を含む）に会心率+40%＆会心ダメージ大幅UP(3T)を付与"
    },
    ability: {
      name: "効率的な処理",
      type: "azusa_passive",
      desc: "敵の失ったHP割合に応じてダメージ上昇（最大+50%）"
    }
  },
  {
    id: "c009",
    name: "チサト",
    rarity: "SSR",
    emoji: "💚",
    image: "images/chisato.png",
    isGacha: true,
    unlockStage: 4, // ← 第4話クリア以降にガチャ・交換所へ登場
    hp: 160,
    mp: 100,
    atk: 26,
    crit: 10,
    normal: {
      name: "スイング",
      type: "swing_counter",
      power: 1.15,
      desc: "中倍率攻撃＋自身にカウンター(2T)を付与（MP+5）"
    },
    skill1: {
      name: "全体維持",
      mpCost: 20,
      target: "all_allies",
      effect: "party_invincible",
      turns: 5,
      desc: "味方全体のダメージを5ターン無効化（効果中、毎ターン終了時にチサトのMPを10消費）"
    },
    skill2: {
      name: "投げつける",
      mpCost: 25,
      target: "enemy",
      effect: "throw_stored",
      power: 1.5,
      desc: "高倍率攻撃。蓄積ダメージが大きいほど威力が大幅上昇する（蓄積ダメージは維持される）"
    },
    ability: {
      name: "状態維持",
      type: "chisato_passive",
      desc: "狙われやすくなり、カウンター攻撃力2倍。毎ターンMP20消費でダメージ・状態異常を無効化し蓄積（MP0で蓄積分を被弾）"
    }
  },
  {
    id: "c010",
    name: "ゆうひ",
    rarity: "SSR",
    emoji: "🧡",
    image: "images/yuuhi.png",
    isGacha: true,
    unlockStage: 5, // ← 第5話クリア以降にガチャ・交換所へ登場
    hp: 118,
    mp: 75,
    atk: 29,
    crit: 15,
    normal: {
      name: "剃刀",
      type: "razor_rift",
      power: 1.1,
      turns: 1,
      desc: "中倍率攻撃＋敵に裂け目(1T)を付与（MP+5）"
    },
    skill1: {
      name: "空間切断",
      mpCost: 22,
      target: "enemy",
      effect: "space_cut_single",
      power: 1.8,
      turns: 3,
      desc: "高倍率単体攻撃＋敵に裂け目(3T)を付与"
    },
    skill2: {
      name: "空間断裂",
      mpCost: 25,
      target: "all_enemies",
      effect: "space_cut_all",
      power: 1.1,
      turns: 1,
      desc: "中倍率全体攻撃＋敵全体に裂け目(1T)を付与"
    },
    ability: {
      name: "空間を裂く刃物",
      type: "yuuhi_passive",
      desc: "裂け目状態の敵に対してダメージ+35%＆ダメージカット貫通"
    },
    duetSkill: {
      name: "亜空間トラップ",
      partnerId: "c004",
      mpCost: 20,
      cooldown: 10,
      target: "ally",
      effect: "rose_armor_ally",
      turns: 3,
      desc: "【魔法重奏《マギアハルモニア》：マナ / CT10】任意の味方1人を薔薇の鎧(3T)状態にする（被弾時に反撃ダメージ）"
    }
  },
  {
    id: "c011",
    name: "ミスミー",
    rarity: "SSR",
    emoji: "🖤",
    image: "images/misumi.png",
    isGacha: true,
    unlockStage: 4,
    hp: 135,
    mp: 80,
    atk: 25,
    crit: 12,
    normal: {
      name: "B面",
      type: "attack",
      power: 1.15,
      desc: "ハンマーのB面で攻撃する中倍率単体攻撃（MP+5）"
    },
    skill1: {
      name: "A面(敵)",
      mpCost: 16,
      target: "enemy",
      effect: "hammer_a_enemy",
      turns: 3,
      desc: "ダメージを与えず、敵1体に攻撃DOWNまたは被ダメUP(3T)を付与"
    },
    skill2: {
      name: "A面(味方)",
      mpCost: 18,
      target: "ally",
      effect: "hammer_a_ally",
      turns: 3,
      desc: "ダメージを与えず、叩いた味方に応じた特殊効果を発動（ゆきは完全ランダム）"
    },
    ability: {
      name: "ブロウアップ",
      type: "misumi_stun",
      desc: "通常攻撃（B面）が命中した時、35%の確率で対象をスタン(1T行動不能)させる"
    },
    duetSkill: {
      name: "解なき問",
      partnerId: "c001",
      mpCost: 20,
      cooldown: 10,
      target: "enemy",
      effect: "lost_in_thought",
      turns: 1,
      desc: "【魔法重奏《マギアハルモニア》：わかな / CT10】敵1体を「迷い」(1T：行動不能＋被ダメージ1.4倍)状態にする"
    }
  }
];

const STAGES = [
  {
    id: 1,
    chapter: 1,
    name: "第1話：放課後のシャドウ",
    reward: 60,
    enemies: [
      {
        name: "カゲボウズ",
        emoji: "👻",
        hp: 260,
        atk: 28,
        actions: [
          { name: "シャドウクロー", type: "single", mult: 1.0 },
          { name: "ダークミスト", type: "all", mult: 0.7 }
        ]
      }
    ]
  },
  {
    id: 2,
    chapter: 1,
    name: "第2話：遊園地のナイトメア",
    reward: 100,
    enemies: [
      {
        name: "ダークピエロ",
        emoji: "🤡",
        hp: 420,
        atk: 38,
        actions: [
          { name: "びっくりハンマー", type: "single", mult: 1.2 },
          { name: "狂気のジャグリング", type: "all", mult: 0.85 }
        ]
      }
    ]
  },
  {
    id: 3,
    chapter: 1,
    name: "第3話：月夜の魔女決戦",
    reward: 200,
    enemies: [
      {
        name: "絶望の魔女",
        emoji: "🧙‍♀️",
        hp: 650,
        atk: 48,
        actions: [
          { name: "絶望の黒槍", type: "single", mult: 1.3 },
          { name: "ナイトメア・ノヴァ", type: "all", mult: 0.9 }
        ]
      }
    ]
  },
  {
    id: 4,
    chapter: 1,
    name: "第4話：迷いの森の幻影トリオ",
    recommended: "❤️イナバ",
    reward: 300,
    enemies: [
      {
        name: "森の使い魔A",
        emoji: "🦇",
        hp: 240,
        atk: 26,
        actions: [
          { name: "ソニックバイト", type: "single", mult: 1.0 },
          { name: "超音波", type: "all", mult: 0.6 }
        ]
      },
      {
        name: "幻惑の妖精",
        emoji: "🧚‍♀️",
        hp: 340,
        atk: 34,
        actions: [
          { name: "フェアリーダスト", type: "single", mult: 1.2 },
          { name: "ミスティックソング", type: "all", mult: 0.75 }
        ]
      },
      {
        name: "森の使い魔B",
        emoji: "🐺",
        hp: 270,
        atk: 30,
        actions: [
          { name: "ファングラッシュ", type: "single", mult: 1.1 },
          { name: "遠吠え衝撃波", type: "all", mult: 0.65 }
        ]
      }
    ]
  },
   {
    id: 5,
    chapter: 1,
    name: "第5話：鏡界の守護者",
    recommended: "🤍マナ",
    reward: 500,
    enemies: [
      {
        name: "鏡の魔女・ミラーリア",
        emoji: "🪞",
        hp: 2800,           // 1100 → 2800 に大幅アップ
        atk: 60,            // 少しだけ攻撃力も強化
        immuneCharm: true,  // 幻惑無効
        dmgCut: 0.5,        // 常時ダメージカット50%（通常攻撃が半減）
        confuseResist: true,// 混乱耐性（自傷確率が50%→20%に低下）
        pattern: [
          { name: "ミラーエッジ", type: "single", mult: 1.0 },
          { name: "魔力充填（溜め）", type: "charge", mult: 0, warn: "⚠️ 軽減を付与してダメージを防ごう！" },
          { name: "終焉のカタストロフィ", type: "all_reflectable", mult: 2.8 }
        ]
      }
    ]
  },
  {
    id: 6,
    chapter: 1,
    name: "第6話：霧の迷宮と幻影の騎士",
    recommended: "💜わかな / 🩵ゆき",
    reward: 600,
    enemies: [
      {
        name: "幻影の剣士・ヴェール",
        emoji: "🗡️",
        hp: 1350,
        atk: 58,
        evadeRate: 0.45,
        actions: [
          { name: "ミラージュスラッシュ", type: "single", mult: 1.15 },
          { name: "霧の斬撃", type: "all", mult: 0.7 }
        ]
      },
      {
        name: "幻影の盾騎士・フォグ",
        emoji: "🛡️",
        hp: 1500,
        atk: 48,
        dmgCut: 0.3,
        actions: [
          { name: "シールドバッシュ", type: "single", mult: 1.0 },
          { name: "重圧の咆哮", type: "all", mult: 0.65 }
        ]
      }
    ]
  },
  {
    id: 7,
    chapter: 1,
    name: "第7話：眠りの森の夢喰い魔獣",
    recommended: "🩷メイリン / 💛ここね",
    reward: 700,
    enemies: [
      {
        name: "ナイトメア・ベヒモス",
        emoji: "🐗",
        hp: 2900,
        atk: 62,
        actions: [
          { name: "粉砕プレス", type: "single", mult: 1.25 },
          { name: "催眠の胞子", type: "all_sleep", mult: 0.65, sleepChance: 0.35 }
        ]
      }
    ]
  },
  {
    id: 8,
    chapter: 1,
    name: "第8話：深淵の双子魔女",
    recommended: "❤️イナバ / 💙ももこ",
    reward: 800,
    enemies: [
      {
        name: "紅の魔女・ルージュ",
        emoji: "🔮",
        hp: 1850,
        atk: 68,
        actions: [
          { name: "クリムゾンフレア", type: "single", mult: 1.3 },
          { name: "業火の渦", type: "all", mult: 0.85 }
        ]
      },
      {
        name: "蒼の魔女・アズール",
        emoji: "❄️",
        hp: 1850,
        atk: 65,
        actions: [
          { name: "コキュートス", type: "single", mult: 1.25 },
          { name: "絶対零度の吹雪", type: "all", mult: 0.8 }
        ]
      }
    ]
  },
  {
    id: 9,
    chapter: 1,
    name: "第9話：記憶の果ての終焉竜",
    recommended: "🤍マナ / 💛ここね / 全員の総力戦",
    reward: 1000,
    enemies: [
      {
        name: "終焉の記憶竜・クロニクル",
        emoji: "🐉",
        hp: 4200,
        atk: 72,
        immuneCharm: true,
        confuseResist: true,
        dmgCut: 0.25,
        pattern: [
          { name: "竜の爪撃", type: "single", mult: 1.2 },
          { name: "記憶の奔流", type: "all", mult: 0.85 },
          { name: "終末の鼓動（溜め）", type: "charge", mult: 0, warn: "⚠️ 軽減を付与してブレスを防ごう！" },
          { name: "エターナル・ブレス", type: "all_reflectable", mult: 2.5 }
        ]
      }
    ]
  },
  {
    id: 10,
    chapter: 1,
    name: "第10話：世界の管理者",
    recommended: "💚チサト / 🤍マナ / 💛ここね（10T耐久戦）",
    reward: 1500,
    enemies: [
      {
        name: "管理音々",
        emoji: "👁️",
        image: "images/kudari_neon.png",
        hp: 1,
        atk: 78,
        evadeRate: 0.99,
        hyperEvadeTurns: 10,
        immuneCharm: true,
        confuseResist: true,
        pattern: [
          { name: "【再現】絶望の黒槍", type: "single", mult: 1.3 },
          { name: "【再現】催眠の胞子", type: "all_sleep", mult: 0.7, sleepChance: 0.35 },
          { name: "【再現】業火と吹雪の二重奏", type: "all", mult: 0.95 },
          { name: "【再現】終末の鼓動・管理権限（溜め）", type: "charge", mult: 0, warn: "⚠️ 軽減を付与して管理音々の大技を防ごう！" },
          { name: "【再現】エターナル・カタストロフィ", type: "all_reflectable", mult: 2.5 }
        ]
      }
    ]
  }
 ];

// ==========================================
// 育成アイテム定義（残留魔力）
// ==========================================
const EXP_ITEMS = [
  { id: "exp_s", name: "残留魔力(小)", emoji: "🔹", exp: 50, desc: "経験値 +50" },
  { id: "exp_m", name: "残留魔力(中)", emoji: "🔷", exp: 180, desc: "経験値 +180" },
  { id: "exp_l", name: "残留魔力(大)", emoji: "💎", exp: 500, desc: "経験値 +500" }
];

// ==========================================
// 育成ダンジョン定義（報酬は育成アイテムのみ）
// ==========================================
const TRAIN_DUNGEONS = [
  {
    id: "train_easy",
    name: "育成ダンジョン【かんたん】",
    dropItemId: "exp_s",
    dropCount: 2,
    enemies: [
      {
        name: "マナスライム",
        emoji: "💧",
        hp: 150,
        atk: 15,
        actions: [{ name: "たいあたり", type: "single", mult: 1.0 }]
      }
    ]
  },
  {
    id: "train_normal",
    name: "育成ダンジョン【ふつう】",
    dropItemId: "exp_m",
    dropCount: 2,
    enemies: [
      {
        name: "クリスタルゴーレム",
        emoji: "🗿",
        hp: 380,
        atk: 32,
        actions: [
          { name: "ロックパンチ", type: "single", mult: 1.1 },
          { name: "魔力震動", type: "all", mult: 0.7 }
        ]
      }
    ]
  },
  {
    id: "train_hard",
    name: "育成ダンジョン【むずかしい】",
    dropItemId: "exp_l",
    dropCount: 2,
    enemies: [
      {
        name: "魔力の化身・アルカナ",
        emoji: "🔮",
        hp: 750,
        atk: 52,
        actions: [
          { name: "アルカナレイ", type: "single", mult: 1.3 },
          { name: "魔力暴走", type: "all", mult: 0.9 }
        ]
      }
    ]
  }
];

// ==========================================
// 実績（ミッション）定義
// ==========================================
const ACHIEVEMENTS = [
  // ▼ ストーリー実績
  { id: "ach_stage1", title: "はじめての勝利", desc: "第1話をクリアする", reward: 100, check: (s) => s.clearedStage >= 1 },
  { id: "ach_stage3", title: "月夜の決着", desc: "第3話をクリアする", reward: 200, check: (s) => s.clearedStage >= 3 },
  { id: "ach_stage4", title: "迷いの森の踏破者", desc: "第4話をクリアする", reward: 300, check: (s) => s.clearedStage >= 4 },
  { id: "ach_stage5", title: "鏡界の守護者・撃破", desc: "第5話をクリアする", reward: 400, check: (s) => s.clearedStage >= 5 },
  { id: "ach_stage6", title: "霧の迷宮の突破者", desc: "第6話をクリアする", reward: 500, check: (s) => s.clearedStage >= 6 },
  { id: "ach_stage7", title: "悪夢を払いし者", desc: "第7話をクリアする", reward: 600, check: (s) => s.clearedStage >= 7 },
  { id: "ach_stage8", title: "深淵の魔女・討伐", desc: "第8話をクリアする", reward: 700, check: (s) => s.clearedStage >= 8 },
  { id: "ach_stage9", title: "記憶を紡ぐ魔法少女", desc: "第9話をクリアする", reward: 1000, check: (s) => s.clearedStage >= 9 },
  { id: "ach_stage10", title: "世界の管理者", desc: "第10話をクリアする", reward: 1500, check: (s) => s.clearedStage >= 10 },
  {
    id: "ach_chapter1_complete",
    title: "第1章・完遂の魔法少女",
    desc: "ストーリー第1章（全10話）をすべてクリアする",
    reward: 2000,
    check: (s) => (s.clearedStage || 0) >= 10
  },
  // ▼ 育成、バトル実績
  { id: "ach_gacha10", title: "運命の召喚士", desc: "ガチャを累計10回引く", reward: 150, check: (s) => (s.stats.gachaCount || 0) >= 10 },
  { id: "ach_lv10", title: "成長する魔法少女", desc: "いずれかのキャラをLv.10以上にする", reward: 150, check: (s) => Object.values(s.charData || {}).some(c => c.lv >= 10) },
  { id: "ach_awaken1", title: "さらなる高みへ", desc: "いずれかのキャラを1回以上覚醒する", reward: 200, check: (s) => Object.values(s.charData || {}).some(c => c.awaken >= 1) },
  { id: "ach_duet1", title: "心の共鳴", desc: "魔法重奏《マギアハルモニア》を1回発動する", reward: 200, check: (s) => (s.stats.duetCount || 0) >= 1 },
  { id: "ach_yuki_join", title: "よろしくね", desc: "魔法の断片交換所で「ゆき」を仲間にする", reward: 300, secret: true, hideTitle: true, check: (s) => s.ownedIds.includes("c006") }, 
  {
    id: "ach_miraiyoumaker",
    title: "ミライユメイカー",
    desc: "11人の魔法少女（c001〜c011）をすべて仲間にする",
    reward: 1000,
    check: (s) => ["c001","c002","c003","c004","c005","c006","c007","c008","c009","c010","c011"].every(id => (s.ownedIds || []).includes(id))
  },
  // ▼ ボスギミック実績
  { id: "ach_cute_mana", title: "ねえ、可愛いでしょ？", desc: "マナでミラーリアの攻撃を反射する", reward: 300, secret: true, hideTitle: true, check: (s) => !!s.stats.cuteMana },
  { id: "ach_stage5_nomana", title: "逆張り編成", desc: "第5話をマナを編成せずにクリアする", reward: 1000, check: (s) => !!s.stats.stage5NoMana }, // ← カンマ「,」確認
  { id: "ach_neon_deochi", title: "出オチ", desc: "超回避が解除される前に管理音々を撃破する", reward: 500, secret: true, hideTitle: true, check: (s) => !!s.stats.neonDeochi },
  { id: "ach_neon_serious", title: "真面目に戦ってくれた人類諸君、ありがとう。", desc: "超回避が解除された後に管理音々を撃破する", reward: 800, secret: true, hideTitle: true, check: (s) => !!s.stats.neonSeriousWin },
  { id: "ach_neon_reflect", title: "得意なんだよね、自爆", desc: "管理音々の攻撃を反射してダメージを与える", reward: 500, secret: false, hideTitle: true, check: (s) => !!s.stats.neonReflect },
  { id: "ach_neon_counter", title: "ごめん、カウンターは聞いてない", desc: "管理音々にカウンターでダメージを与える", reward: 500, secret: false, hideTitle: true, check: (s) => !!s.stats.neonCounter },
  { id: "ach_neon_rift", title: "え、なにこれ痛ッ", desc: "管理音々に裂け目の継続ダメージを与える", reward: 500, secret: false, hideTitle: true, check: (s) => !!s.stats.neonRift },
  // ▼ キャラクターギミック実績
  { id: "ach_sleep_evade", title: "すごい寝相", desc: "メイリンが眠った状態で攻撃を回避する", reward: 200, secret: true, check: (s) => !!s.stats.sleepEvade },
  { id: "ach_nurikabe", title: "ぬりかべだ！！！", desc: "不可視状態のマナが仲間を庇う", reward: 200, secret: true, check: (s) => !!s.stats.nurikabe },
  { id: "ach_no_hit", title: "当たらなければどうということはない", desc: "庇ったマナが攻撃を回避する", reward: 200, secret: true, check: (s) => !!s.stats.coverEvade },
  { id: "ach_nikuman2", title: "オカワリ！", desc: "メイリンが1バトル中に2回以上肉まんを使う", reward: 200, secret: true, check: (s) => !!s.stats.nikuman2 },
  { id: "ach_shy_momoko", title: "はずかしいよお🫣", desc: "ももこが自分自身に認識阻害を使用する", reward: 200, secret: true, check: (s) => !!s.stats.shyMomoko },
  { id: "ach_yuki_urouro", title: "うろうろ", desc: "ゆきが一度も行動せず、うろうろするだけで戦闘に勝利する", reward: 300, secret: true, check: (s) => !!s.stats.yukiUrouroWin },
  { id: "ach_kokone_tired", title: "ごめん、疲れちゃった…", desc: "ここねが通常攻撃を6回使用して戦線離脱する", reward: 300, secret: true, hideTitle: true, check: (s) => !!s.stats.kokoneTired },
  { id: "ach_kokone_kill", title: "やった！倒せたよ！", desc: "ここねの攻撃で敵にとどめを刺す", reward: 300, secret: true, hideTitle: true, check: (s) => !!s.stats.kokoneKill },
  { id: "ach_kokone_solo", title: "パワー系はじめました", desc: "ここね単騎（1人編成）でクエストをクリアする", reward: 500, secret: true, check: (s) => !!s.stats.kokoneSoloWin },
  { id: "ach_azusa_execute", title: "迅速な処理", desc: "あずさの「実行：処理」で敵を即死させる", reward: 300, secret: true, check: (s) => !!s.stats.azusaExecute },
  { id: "ach_chisato_burst", title: "限界突破の代償", desc: "チサトのMPが尽き、蓄積ダメージの反動で戦闘不能になる", reward: 300, secret: true, check: (s) => !!s.stats.chisatoBurstDown },
  { id: "ach_chisato_throw", title: "溜め込んだ一撃", desc: "蓄積ダメージ1000以上の状態でチサトの「投げつける」を使用する", reward: 300, secret: true, check: (s) => !!s.stats.chisatoMaxThrow },
  { id: "ach_yuuhi_rift_kill", title: "次元の残響", desc: "「裂け目」の継続ダメージで敵にとどめを刺す", reward: 300, secret: true, check: (s) => !!s.stats.yuuhiRiftKill },
  { id: "ach_yuuhi_rose_kill", title: "棘の返礼", desc: "「薔薇の鎧」の反撃ダメージで敵にとどめを刺す", reward: 300, secret: true, check: (s) => !!s.stats.yuuhiRoseKill },

  {
    id: "ach_misumi_stun",
    title: "心揺さぶる一撃",
    desc: "ミスミーの「ブロウアップ」で敵をスタンさせる",
    reward: 300,
    secret: true,
    check: (s) => !!s.stats.misumiStun
  },
  {
    id: "ach_misumi_a_ally",
    title: "助けてくださぁい！！！",
    desc: "ミスミーが「A面(味方)」で味方を叩く",
    reward: 200,
    secret: true,
    hideTitle: true,
    check: (s) => !!s.stats.misumiHitAlly
  },
  { id: "ach_misumi_c001", title: "下がって！", desc: "ミスミーが「A面(味方)」でわかなを叩く", reward: 200, secret: true, hideTitle: true, check: (s) => !!(s.stats.misumiHitTargets && s.stats.misumiHitTargets.c001) },
  { id: "ach_misumi_c002", title: "叩ケ！", desc: "ミスミーが「A面(味方)」でメイリンを叩く", reward: 200, secret: true, hideTitle: true, check: (s) => !!(s.stats.misumiHitTargets && s.stats.misumiHitTargets.c002) },
  { id: "ach_misumi_c003", title: "なんで叩くの😭", desc: "ミスミーが「A面(味方)」でももこを叩く", reward: 200, secret: true, hideTitle: true, check: (s) => !!(s.stats.misumiHitTargets && s.stats.misumiHitTargets.c003) },
  { id: "ach_misumi_c004", title: "かわいくなーれ！", desc: "ミスミーが「A面(味方)」でマナを叩く", reward: 200, secret: true, hideTitle: true, check: (s) => !!(s.stats.misumiHitTargets && s.stats.misumiHitTargets.c004) },
  { id: "ach_misumi_c005", title: "私が導いてやるぞ！", desc: "ミスミーが「A面(味方)」でイナバを叩く", reward: 200, secret: true, hideTitle: true, check: (s) => !!(s.stats.misumiHitTargets && s.stats.misumiHitTargets.c005) },
  { id: "ach_misumi_c007", title: "ひゃぁっ…！", desc: "ミスミーが「A面(味方)」でここねを叩く", reward: 200, secret: true, hideTitle: true, check: (s) => !!(s.stats.misumiHitTargets && s.stats.misumiHitTargets.c007) },
  { id: "ach_misumi_c008", title: "私がなんとかします", desc: "ミスミーが「A面(味方)」であずさを叩く", reward: 200, secret: true, hideTitle: true, check: (s) => !!(s.stats.misumiHitTargets && s.stats.misumiHitTargets.c008) },
  { id: "ach_misumi_c009", title: "攻撃は私が引き付けます", desc: "ミスミーが「A面(味方)」でチサトを叩く", reward: 200, secret: true, hideTitle: true, check: (s) => !!(s.stats.misumiHitTargets && s.stats.misumiHitTargets.c009) },
  { id: "ach_misumi_c010", title: "切り刻むッ！", desc: "ミスミーが「A面(味方)」でゆうひを叩く", reward: 200, secret: true, hideTitle: true, check: (s) => !!(s.stats.misumiHitTargets && s.stats.misumiHitTargets.c010) },
  { id: "ach_misumi_c006", title: "それ、借りるね", desc: "ミスミーが「A面(味方)」でゆきを叩く", reward: 200, secret: true, hideTitle: true, check: (s) => !!(s.stats.misumiHitTargets && s.stats.misumiHitTargets.c006) },
  { id: "ach_misumi_c011", title: "あれ？？？", desc: "ミスミーが「A面(味方)」でミスミー自身を叩く", reward: 200, secret: true, hideTitle: true, check: (s) => !!(s.stats.misumiHitTargets && s.stats.misumiHitTargets.c011) },
  // ▼ キャラクター育成実績（Lv.50到達：各キャラの固有魔法）
  { id: "ach_lv50_c006", title: "奪う・押し付ける魔法", desc: "ゆきのレベルを50にする", reward: 300, check: (s) => ((s.charData && s.charData.c006 && s.charData.c006.lv) || 1) >= 50 },
  { id: "ach_lv50_c008", title: "処理する魔法", desc: "あずさのレベルを50にする", reward: 300, check: (s) => ((s.charData && s.charData.c008 && s.charData.c008.lv) || 1) >= 50 },
  { id: "ach_lv50_c002", title: "分裂する魔法", desc: "メイリンのレベルを50にする", reward: 300, check: (s) => ((s.charData && s.charData.c002 && s.charData.c002.lv) || 1) >= 50 },
  { id: "ach_lv50_c005", title: "幻術を見せる魔法", desc: "イナバのレベルを50にする", reward: 300, check: (s) => ((s.charData && s.charData.c005 && s.charData.c005.lv) || 1) >= 50 },
  { id: "ach_lv50_c003", title: "意識を背けさせる魔法", desc: "ももこのレベルを50にする", reward: 300, check: (s) => ((s.charData && s.charData.c003 && s.charData.c003.lv) || 1) >= 50 },
  { id: "ach_lv50_c004", title: "かわいいものをつくる魔法", desc: "マナのレベルを50にする", reward: 300, check: (s) => ((s.charData && s.charData.c004 && s.charData.c004.lv) || 1) >= 50 },
  { id: "ach_lv50_c001", title: "時間を巻き戻す魔法", desc: "わかなのレベルを50にする", reward: 300, check: (s) => ((s.charData && s.charData.c001 && s.charData.c001.lv) || 1) >= 50 },
  { id: "ach_lv50_c009", title: "維持する魔法", desc: "チサトのレベルを50にする", reward: 300, check: (s) => ((s.charData && s.charData.c009 && s.charData.c009.lv) || 1) >= 50 },
  { id: "ach_lv50_c007", title: "修理しバフをかける魔法", desc: "ここねのレベルを50にする", reward: 300, check: (s) => ((s.charData && s.charData.c007 && s.charData.c007.lv) || 1) >= 50 },
  { id: "ach_lv50_c010", title: "空間を切り裂く魔法", desc: "ゆうひのレベルを50にする", reward: 300, check: (s) => ((s.charData && s.charData.c010 && s.charData.c010.lv) || 1) >= 50 },
  { id: "ach_lv50_c011", title: "答えさせる魔法", desc: "ミスミーのレベルを50にする", reward: 300, check: (s) => ((s.charData && s.charData.c011 && s.charData.c011.lv) || 1) >= 50 },

  // ▼ キャラクター育成実績（Lv.100到達：それぞれの欠落・未達成時はタイトル＆条件非表示）
  { id: "ach_lv100_c006", title: "自己の欠落", desc: "ゆきのレベルを100にする", reward: 500, secret: true, hideTitle: true, check: (s) => ((s.charData && s.charData.c006 && s.charData.c006.lv) || 1) >= 100 },
  { id: "ach_lv100_c008", title: "尊厳の欠落", desc: "あずさのレベルを100にする", reward: 500, secret: true, hideTitle: true, check: (s) => ((s.charData && s.charData.c008 && s.charData.c008.lv) || 1) >= 100 },
  { id: "ach_lv100_c002", title: "記憶の欠落", desc: "メイリンのレベルを100にする", reward: 500, secret: true, hideTitle: true, check: (s) => ((s.charData && s.charData.c002 && s.charData.c002.lv) || 1) >= 100 },
  { id: "ach_lv100_c005", title: "常識の欠落", desc: "イナバのレベルを100にする", reward: 500, secret: true, hideTitle: true, check: (s) => ((s.charData && s.charData.c005 && s.charData.c005.lv) || 1) >= 100 },
  { id: "ach_lv100_c003", title: "愛情の欠落", desc: "ももこのレベルを100にする", reward: 500, secret: true, hideTitle: true, check: (s) => ((s.charData && s.charData.c003 && s.charData.c003.lv) || 1) >= 100 },
  { id: "ach_lv100_c004", title: "真実の欠落", desc: "マナのレベルを100にする", reward: 500, secret: true, hideTitle: true, check: (s) => ((s.charData && s.charData.c004 && s.charData.c004.lv) || 1) >= 100 },
  { id: "ach_lv100_c001", title: "日常の欠落", desc: "わかなのレベルを100にする", reward: 500, secret: true, hideTitle: true, check: (s) => ((s.charData && s.charData.c001 && s.charData.c001.lv) || 1) >= 100 },
  { id: "ach_lv100_c009", title: "未来の欠落", desc: "チサトのレベルを100にする", reward: 500, secret: true, hideTitle: true, check: (s) => ((s.charData && s.charData.c009 && s.charData.c009.lv) || 1) >= 100 },
  { id: "ach_lv100_c007", title: "生命の欠落", desc: "ここねのレベルを100にする", reward: 500, secret: true, hideTitle: true, check: (s) => ((s.charData && s.charData.c007 && s.charData.c007.lv) || 1) >= 100 },
  { id: "ach_lv100_c010", title: "正銘の欠落", desc: "ゆうひのレベルを100にする", reward: 500, secret: true, hideTitle: true, check: (s) => ((s.charData && s.charData.c010 && s.charData.c010.lv) || 1) >= 100 },
  { id: "ach_lv100_c011", title: "選択の欠落", desc: "ミスミーのレベルを100にする", reward: 500, secret: true, hideTitle: true, check: (s) => ((s.charData && s.charData.c011 && s.charData.c011.lv) || 1) >= 100 }
];

const TITLE_WORDS = [
  // ▼ 初期から選択可能な基本単語
  { word: "駆け出し", reqAch: null },
  { word: "魔法少女", reqAch: null },
  { word: "記憶", reqAch: null },
  { word: "夢見る", reqAch: null },
  { word: "星屑", reqAch: null },

  // ▼ 第1話〜第9話クリア実績
  { word: "はじめて", reqAch: "ach_stage1" },
  { word: "勝利", reqAch: "ach_stage1" },

  { word: "月夜", reqAch: "ach_stage3" },
  { word: "決着", reqAch: "ach_stage3" },

  { word: "迷い", reqAch: "ach_stage4" },
  { word: "森", reqAch: "ach_stage4" },
  { word: "踏破者", reqAch: "ach_stage4" },

  { word: "鏡界", reqAch: "ach_stage5" },
  { word: "守護者", reqAch: "ach_stage5" },
  { word: "撃破", reqAch: "ach_stage5" },

  { word: "霧", reqAch: "ach_stage6" },
  { word: "迷宮", reqAch: "ach_stage6" },
  { word: "突破者", reqAch: "ach_stage6" },

  { word: "悪夢", reqAch: "ach_stage7" },
  { word: "払う者", reqAch: "ach_stage7" },

  { word: "深淵", reqAch: "ach_stage8" },
  { word: "魔女", reqAch: "ach_stage8" },
  { word: "討伐", reqAch: "ach_stage8" },

  { word: "紡ぐ", reqAch: "ach_stage9" },

  // ▼ 第10話クリア＆管理音々撃破実績で解放される単語
  { word: "世界", reqAch: "ach_stage10" },
  { word: "管理者", reqAch: "ach_stage10" },
  { word: "出オチ", reqAch: "ach_neon_deochi" },
  { word: "真面目に戦ってくれた", reqAch: "ach_neon_serious" },
  { word: "人類諸君", reqAch: "ach_neon_serious" },
  { word: "ありがとう。", reqAch: "ach_neon_serious" },
  { word: "得意なんだよね", reqAch: "ach_neon_reflect" },
  { word: "自爆", reqAch: "ach_neon_reflect" },

  { word: "ごめん", reqAch: "ach_neon_counter" },
  { word: "カウンターは聞いてない", reqAch: "ach_neon_counter" },

  { word: "え、なにこれ痛ッ", reqAch: "ach_neon_rift" },

  // ▼ 第1章コンプリート実績で解放される単語
  { word: "第1章", reqAch: "ach_chapter1_complete" },
  { word: "完遂", reqAch: "ach_chapter1_complete" },
  { word: "物語", reqAch: "ach_chapter1_complete" },

  // ▼ ガチャ・育成・基本バトル実績
  { word: "運命", reqAch: "ach_gacha10" },
  { word: "召喚士", reqAch: "ach_gacha10" },

  { word: "成長する", reqAch: "ach_lv10" },

  { word: "さらなる", reqAch: "ach_awaken1" },
  { word: "高み", reqAch: "ach_awaken1" },

  { word: "心", reqAch: "ach_duet1" },
  { word: "共鳴", reqAch: "ach_duet1" },

  // ▼ 隠し・特殊バトル実績
  { word: "すごい", reqAch: "ach_sleep_evade" },
  { word: "寝相", reqAch: "ach_sleep_evade" },

  { word: "ぬりかべ", reqAch: "ach_nurikabe" },

  { word: "当たらなければ", reqAch: "ach_no_hit" },
  { word: "どうということはない", reqAch: "ach_no_hit" },

  { word: "オカワリ！", reqAch: "ach_nikuman2" },
  { word: "はずかしいよお🫣", reqAch: "ach_shy_momoko" },
  { word: "ねえ、可愛いでしょ？", reqAch: "ach_cute_mana" },

  { word: "逆張り", reqAch: "ach_stage5_nomana" },
  { word: "編成", reqAch: "ach_stage5_nomana" },

  { word: "よろしくね", reqAch: "ach_yuki_join" },
  { word: "うろうろ", reqAch: "ach_yuki_urouro" },

  { word: "疲れちゃった", reqAch: "ach_kokone_tired" },
  { word: "倒せたよ！", reqAch: "ach_kokone_kill" },

  { word: "迅速", reqAch: "ach_azusa_execute" },
  { word: "処理", reqAch: "ach_azusa_execute" },

  { word: "限界突破", reqAch: "ach_chisato_burst" },
  { word: "代償", reqAch: "ach_chisato_burst" },

  { word: "溜め込んだ", reqAch: "ach_chisato_throw" },
  { word: "一撃", reqAch: "ach_chisato_throw" },

  { word: "次元", reqAch: "ach_yuuhi_rift_kill" },
  { word: "残響", reqAch: "ach_yuuhi_rift_kill" },

  { word: "棘", reqAch: "ach_yuuhi_rose_kill" },
  { word: "返礼", reqAch: "ach_yuuhi_rose_kill" },

  { word: "パワー系", reqAch: "ach_kokone_solo" },
  { word: "はじめました", reqAch: "ach_kokone_solo" },

  { word: "ミライユメイカー", reqAch: "ach_miraiyoumaker" },

  // ▼ ミスミー関連実績（全11人叩きセリフ含む）
  { word: "心揺さぶる", reqAch: "ach_misumi_stun" },
  { word: "助けてくださぁい！！！", reqAch: "ach_misumi_a_ally" },
  { word: "下がって！", reqAch: "ach_misumi_c001" },
  { word: "叩ケ！", reqAch: "ach_misumi_c002" },
  { word: "なんで叩くの😭", reqAch: "ach_misumi_c003" },
  { word: "かわいくなーれ！", reqAch: "ach_misumi_c004" },
  { word: "私が導いてやるぞ！", reqAch: "ach_misumi_c005" },
  { word: "それ、借りるね", reqAch: "ach_misumi_c006" },
  { word: "ひゃぁっ…！", reqAch: "ach_misumi_c007" },
  { word: "私がなんとかします", reqAch: "ach_misumi_c008" },
  { word: "攻撃は私が引き付けます", reqAch: "ach_misumi_c009" },
  { word: "切り刻むッ！", reqAch: "ach_misumi_c010" },
  { word: "あれ？？？", reqAch: "ach_misumi_c011" },

  // ▼ Lv.50育成実績（共通単語「魔法」＋各キャラ固有フレーズ）
  { word: "魔法", reqAch: "ach_lv50_c001" },
  { word: "魔法", reqAch: "ach_lv50_c002" },
  { word: "魔法", reqAch: "ach_lv50_c003" },
  { word: "魔法", reqAch: "ach_lv50_c004" },
  { word: "魔法", reqAch: "ach_lv50_c005" },
  { word: "魔法", reqAch: "ach_lv50_c006" },
  { word: "魔法", reqAch: "ach_lv50_c007" },
  { word: "魔法", reqAch: "ach_lv50_c008" },
  { word: "魔法", reqAch: "ach_lv50_c009" },
  { word: "魔法", reqAch: "ach_lv50_c010" },
  { word: "魔法", reqAch: "ach_lv50_c011" },

  { word: "時間を巻き戻す", reqAch: "ach_lv50_c001" },
  { word: "分裂する", reqAch: "ach_lv50_c002" },
  { word: "意識を背けさせる", reqAch: "ach_lv50_c003" },
  { word: "かわいいものをつくる", reqAch: "ach_lv50_c004" },
  { word: "幻術を見せる", reqAch: "ach_lv50_c005" },
  { word: "奪う・押し付ける", reqAch: "ach_lv50_c006" },
  { word: "修理しバフをかける", reqAch: "ach_lv50_c007" },
  { word: "処理する", reqAch: "ach_lv50_c008" },
  { word: "維持する", reqAch: "ach_lv50_c009" },
  { word: "空間を切り裂く", reqAch: "ach_lv50_c010" },
  { word: "答えさせる", reqAch: "ach_lv50_c011" },

  // ▼ Lv.100育成実績（共通単語「欠落」＋各キャラ固有フレーズ）
  { word: "欠落", reqAch: "ach_lv100_c001" },
  { word: "欠落", reqAch: "ach_lv100_c002" },
  { word: "欠落", reqAch: "ach_lv100_c003" },
  { word: "欠落", reqAch: "ach_lv100_c004" },
  { word: "欠落", reqAch: "ach_lv100_c005" },
  { word: "欠落", reqAch: "ach_lv100_c006" },
  { word: "欠落", reqAch: "ach_lv100_c007" },
  { word: "欠落", reqAch: "ach_lv100_c008" },
  { word: "欠落", reqAch: "ach_lv100_c009" },
  { word: "欠落", reqAch: "ach_lv100_c010" },
  { word: "欠落", reqAch: "ach_lv100_c011" },

  { word: "日常", reqAch: "ach_lv100_c001" },
  { word: "記憶", reqAch: "ach_lv100_c002" },
  { word: "愛情", reqAch: "ach_lv100_c003" },
  { word: "真実", reqAch: "ach_lv100_c004" },
  { word: "常識", reqAch: "ach_lv100_c005" },
  { word: "自己", reqAch: "ach_lv100_c006" },
  { word: "生命", reqAch: "ach_lv100_c007" },
  { word: "尊厳", reqAch: "ach_lv100_c008" },
  { word: "未来", reqAch: "ach_lv100_c009" },
  { word: "正銘", reqAch: "ach_lv100_c010" },
  { word: "選択", reqAch: "ach_lv100_c011" }
];

// ==========================================
// イベントステージ定義
// ==========================================
const EVENT_STAGES = [
  {
    id: "ev_01",
    name: "【開催中】聖夜のプレゼント防衛戦",
    recommended: "🩷メイリン / ❤️イナバ",
    reward: 300,
    enemies: [
      {
        name: "暴走サンタゴーレム",
        emoji: "🎅",
        hp: 1500,
        atk: 45,
        actions: [
          { name: "プレゼントボム", type: "single", mult: 1.2 },
          { name: "ホーリーブリザード", type: "all", mult: 0.8 }
        ]
      }
    ]
  },
  {
    id: "ev_dmg_hoshino",
    name: "【ダメージチャレンジ】星野セイ",
    recommended: "全員の総力戦（20ターン制限）",
    isDamageChallenge: true,
    maxTurns: 20,
    enemies: [
      {
        name: "星野セイ",
        emoji: "🌌",
        image: "images/hoshino_sei.png",
        hp: 9999999,
        atk: 45,
        immuneCharm: true, // ダメージチャレンジのため同士討ち無効
        pattern: [
          { name: "近接戦闘(杖)", type: "single", mult: 1.1 },
          { name: "射撃(グロック17)", type: "single", mult: 1.5 },
          { name: "触手", type: "all", mult: 0.8 },
          { name: "呪文《炎の精の招来》", type: "all_mp_drain", mult: 0.75, mpDrain: 5, drainChance: 0.3 },
          { name: "呪文《ビヤーキーの招来》", type: "single_summon", mult: 1.0, summonTurns: 3 }
        ]
      }
    ]
  }
];
