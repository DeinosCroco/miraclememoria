const INITIAL_CHARA_IDS = ["c001", "c002", "c003", "c004"];

let state = {
  gems: 300,
  points: 0,
  magicFragments: 0,
  ownedIds: [...INITIAL_CHARA_IDS],
  partyIds: [...INITIAL_CHARA_IDS],
  clearedStage: 0
};

let battle = null;
let pendingAction = null;

function saveGame() {
  checkNewAchievements();
  const gemEl = document.getElementById("gem-count");
  if (gemEl) gemEl.textContent = state.gems || 0;
  localStorage.setItem("miramemo_save_v2", JSON.stringify(state));
}

function ensureCharProgress(id) {
  if (!state.charData) state.charData = {};
  if (!state.charData[id]) {
    state.charData[id] = { lv: 1, exp: 0, awaken: 0, dupes: 0 };
  }
  return state.charData[id];
}

function getCharStats(c) {
  const p = ensureCharProgress(c.id);
  const maxLv = Math.min(100, 50 + p.awaken * 10);
  // レベル1ごとにステータスが約2.5%上昇
  const mult = 1 + (p.lv - 1) * 0.025;
  return {
    lv: p.lv,
    exp: p.exp,
    nextExp: p.lv * 100,
    maxLv: maxLv,
    awaken: p.awaken,
    dupes: p.dupes,
    hp: Math.floor(c.hp * mult),
    mp: Math.floor(c.mp * (1 + (p.lv - 1) * 0.01)),
    atk: Math.floor(c.atk * mult)
  };
}

function loadGame() {
  const saved = localStorage.getItem("miramemo_save_v2");
  if (saved) {
    state = JSON.parse(saved);
  }
  if (!state.charData) state.charData = {};
  if (!state.items) state.items = { exp_s: 2, exp_m: 0, exp_l: 0 };
  if (state.points === undefined) state.points = 0;
  if (state.magicFragments === undefined) state.magicFragments = 0;
  if (!state.claimedAchievements) state.claimedAchievements = [];
  if (!state.stats) state.stats = { gachaCount: 0, duetCount: 0 };
  if (!state.clearedTrainDungeons) state.clearedTrainDungeons = [];
  if (state.skipTickets === undefined) state.skipTickets = 5;
  if (!state.notifiedAchievements) {
    state.notifiedAchievements = ACHIEVEMENTS.filter(a => a.check(state)).map(a => a.id);
  }

  INITIAL_CHARA_IDS.forEach(id => {
    if (!state.ownedIds.includes(id)) {
      state.ownedIds.push(id);
    }
    ensureCharProgress(id);
  });

  // 再読み込み時にヘッダーの魔導石表示をセーブデータの数値に反映する
  const gemEl = document.getElementById("gem-count");
  if (gemEl) gemEl.textContent = state.gems ?? 0;
}

function showScreen(screenId) {
  document.querySelectorAll(".screen").forEach(s => s.classList.remove("active"));
  const target = document.getElementById(screenId);
  if (target) target.classList.add("active");

  if (screenId === "screen-home") renderHome();
  if (screenId === "screen-stage") renderStages();
  if (screenId === "screen-train") renderTrainScreen();
  if (screenId === "screen-party") renderPartyEdit();
  if (screenId === "screen-gacha" && typeof renderGachaScreen === "function") renderGachaScreen();
  if (screenId === "screen-shop") renderShopScreen();
  if (screenId === "screen-achieve") renderAchieveScreen();
  if (screenId === "screen-profile") renderProfileScreen();
}

function getChara(id) {
  return CHARACTERS.find(c => c.id === id);
}

function getCharaIcon(c, size) {
  if (c.image) {
    return '<img src="' + c.image + '" alt="' + c.name + '" class="chara-img" style="width:' + size + 'px; height:' + size + 'px;">';
  }
  return '<span style="font-size:' + size + 'px;">' + c.emoji + '</span>';
}

function renderHome() {
  const list = document.getElementById("home-party-list");
  list.innerHTML = state.partyIds.map(id => {
    const c = getChara(id);
    if (!c) return "";
    return `<div class="chara-card">
      <div>${getCharaIcon(c, 56)}</div>
      <div style="font-weight:bold; font-size:13px;">${c.name}</div>
      <div style="font-size:10px; color:#7c2ae8;">特性: ${c.ability.name}</div>
    </div>`;
  const claimableCount = ACHIEVEMENTS.filter(a => a.check(state) && !state.claimedAchievements.includes(a.id)).length;
  const achBtn = document.getElementById("btn-achieve-nav");
  if (achBtn) {
    achBtn.innerHTML = claimableCount > 0
      ? '🏆 実績 <span class="badge-dot">' + claimableCount + '</span>'
      : '🏆 実績';
  }
  }).join("");
}

function renderPartyEdit() {
  const list = document.getElementById("party-edit-list");
  if (!list) return;

  list.innerHTML = state.ownedIds.map(id => {
    const c = getChara(id);
    if (!c) return "";
    const st = getCharStats(c);
    const isSelected = state.partyIds.includes(id);
    const duetHtml = c.duetSkill
      ? '<div><strong>魔法重奏:</strong> ' + c.duetSkill.name + ' [MP' + c.duetSkill.mpCost + '] - ' + c.duetSkill.desc + '</div>'
      : "";

    return '<div class="detail-card ' + (isSelected ? "selected" : "") + '" onclick="toggleParty(\'' + id + '\')">' +
      '<div class="detail-header">' +
        '<span>' + getCharaIcon(c, 36) + ' ' + c.name + '（Lv.' + st.lv + '）</span>' +
        '<span style="margin-left:auto; font-size:11px; color:#ff5ca8;">' + (isSelected ? "【編成中】" : "タップで編成") + '</span>' +
      '</div>' +
      '<div>HP:' + st.hp + ' / MP:' + st.mp + ' / 攻撃:' + st.atk + '</div>' +
      '<div><strong>通常:</strong> ' + c.normal.name + '（' + c.normal.desc + '）</div>' +
      '<div><strong>スキル1:</strong> ' + c.skill1.name + ' [MP' + c.skill1.mpCost + '] - ' + c.skill1.desc + '</div>' +
      '<div><strong>スキル2:</strong> ' + c.skill2.name + ' [MP' + c.skill2.mpCost + '] - ' + c.skill2.desc + '</div>' +
      duetHtml +
      '<div><strong>アビリティ:</strong> ' + c.ability.name + '（' + c.ability.desc + '）</div>' +
    '</div>';
  }).join("");
}

function toggleParty(id) {
  const idx = state.partyIds.indexOf(id);
  if (idx >= 0) {
    if (state.partyIds.length <= 1) return alert("最低1人は編成が必要です！");
    state.partyIds.splice(idx, 1);
  } else {
    if (state.partyIds.length >= 4) return alert("パーティは4人までです！");
    state.partyIds.push(id);
  }
  saveGame();
  renderPartyEdit();
}

let selectedStoryChapter = 1;

function selectStoryChapter(ch) {
  selectedStoryChapter = ch;
  renderStoryList();
}

function renderStoryList() {
  const listEl = document.getElementById("story-stage-list")
    || document.getElementById("stage-list")
    || document.getElementById("story-list");
  if (!listEl) return;

  // 登録されている章番号の一覧を取得
  const chapters = [...new Set(STAGES.map(s => s.chapter || 1))].sort((a, b) => a - b);
  if (!chapters.includes(selectedStoryChapter)) {
    selectedStoryChapter = chapters[0] || 1;
  }

  // 章切り替えタブ（第2章以降が追加されると自動でタブが増える）
  const chapterTabsHtml = `
    <div style="display:flex; gap:6px; margin-bottom:10px; flex-wrap:wrap;">
      ${chapters.map(ch => {
        const active = ch === selectedStoryChapter;
        const bg = active ? "background:linear-gradient(90deg, #ec4899, #8b5cf6); color:#fff; border-color:transparent;" : "background:#fff; color:#8a3ffc; border-color:#d8b4fe;";
        return `<button onclick="selectStoryChapter(${ch})" style="flex:1; min-width:90px; padding:8px; border-radius:10px; border:1.5px solid; font-weight:bold; font-size:12px; cursor:pointer; ${bg}">📖 第${ch}章</button>`;
      }).join("")}
    </div>
  `;

  const chapterStages = STAGES.filter(s => (s.chapter || 1) === selectedStoryChapter);
  const clearedInChapter = chapterStages.filter(s => (state.clearedStage || 0) >= s.id).length;

  const chapterHeaderHtml = `
    <div style="background:#fdf2f8; border:1.5px solid #f472b6; border-radius:10px; padding:8px 12px; margin-bottom:10px; display:flex; justify-content:space-between; align-items:center;">
      <span style="font-weight:bold; color:#db2777; font-size:13px;">✨ 第${selectedStoryChapter}章（全${chapterStages.length}話）</span>
      <span style="font-size:11px; color:#7c5c99; font-weight:bold;">進行度: ${clearedInChapter} / ${chapterStages.length}話</span>
    </div>
  `;

  const stagesHtml = chapterStages.map(st => {
    const unlocked = st.id === 1 || (state.clearedStage || 0) >= st.id - 1;
    const cleared = (state.clearedStage || 0) >= st.id;
    const badge = cleared ? "✅ クリア済" : unlocked ? "⚔️ 挑戦可能" : "🔒 未解放";
    const recHtml = st.recommended ? `<div style="font-size:11px; color:#db2777; margin-top:2px;">推奨：${st.recommended}</div>` : "";

    return `
      <div class="stage-item ${unlocked ? "" : "locked"}" onclick="${unlocked ? `startBattle(${st.id})` : ""}">
        <div style="flex:1;">
          <strong>${st.name}</strong><br>
          ${recHtml}
          <small>報酬：💎${st.reward} ／ ${badge}</small>
        </div>
      </div>
    `;
  }).join("");

  listEl.innerHTML = chapterTabsHtml + chapterHeaderHtml + stagesHtml;
}

function renderStages() {
  // 画面を開いた直後はバナー一覧を表示する
  closeQuestCategory();

  // 1. ストーリークエスト描画
  renderStoryList();

  // 2. 育成ダンジョン描画
  const ticketBar = document.getElementById("skip-ticket-bar");
  if (ticketBar) {
    ticketBar.textContent = "🎫 スキップチケット所持数：" + (state.skipTickets || 0) + "枚（交換所で入手可能）";
  }

  const trainList = document.getElementById("train-dungeon-list");
  if (trainList) {
    const tickets = state.skipTickets || 0;
    trainList.innerHTML = TRAIN_DUNGEONS.map(td => {
      const dropItem = EXP_ITEMS.find(i => i.id === td.dropItemId);
      const isCleared = state.clearedTrainDungeons.includes(td.id);

      let skipBtns = `<button class="btn-skip" disabled>⚡未開放</button>`;
      if (isCleared) {
        const dis1 = tickets < 1 ? "disabled" : "";
        const dis5 = tickets < 5 ? "disabled" : "";
        skipBtns =
          `<button class="btn-skip" ${dis1} onclick="skipTrainDungeon('${td.id}', 1)">⚡1回</button>` +
          `<button class="btn-skip" ${dis5} onclick="skipTrainDungeon('${td.id}', 5)">⚡5回</button>`;
      }

      return `<div class="stage-item">
        <div>
          <strong>${td.name}</strong><br>
          <small>報酬: ${dropItem.emoji}${dropItem.name} ×${td.dropCount}</small>
        </div>
        <div class="dungeon-btns">
          <button class="btn-main" style="padding:8px 12px; font-size:12px;" onclick="startTrainBattle('${td.id}')">挑戦</button>
          ${skipBtns}
        </div>
      </div>`;
    }).join("");
  }

  // 3. イベントステージ描画
  const eventList = document.getElementById("event-stage-list");
  if (eventList && typeof EVENT_STAGES !== "undefined") {
    eventList.innerHTML = EVENT_STAGES.map(ev => {
      const enemyNames = ev.enemies.map(e => e.name).join("・");
      const recHtml = ev.recommended
        ? `<div style="font-size:11px; color:#d97706; font-weight:bold; margin-top:2px;">✨ 推奨キャラ：${ev.recommended}</div>`
        : "";
      const rewardText = ev.isDamageChallenge
        ? "報酬: ダメージ量に応じた「魔法の断片」 / 20T制限"
        : `敵: ${enemyNames} / 報酬: 💎${ev.reward}`;

      return `<div class="stage-item" style="border-color:#f59e0b;">
        <div>
          <strong>${ev.name}</strong>${recHtml}
          <small>${rewardText}</small>
        </div>
        <button class="btn-main" style="padding:8px 14px; font-size:13px;" onclick="startEventBattle('${ev.id}')">挑戦</button>
      </div>`;
    }).join("");
  }
}

function openQuestCategory(category) {
  document.getElementById("quest-banners").style.display = "none";
  document.getElementById("quest-detail-area").style.display = "block";

  document.getElementById("stage-list").style.display = "none";
  document.getElementById("train-dungeon-list").style.display = "none";
  document.getElementById("event-stage-list").style.display = "none";
  document.getElementById("skip-ticket-bar").style.display = "none";

  const titleEl = document.getElementById("quest-category-title");
  if (category === "event") {
    titleEl.textContent = "🎄 期間限定イベント";
    document.getElementById("event-stage-list").style.display = "flex";
  } else if (category === "story") {
    titleEl.textContent = "📖 ストーリークエスト";
    document.getElementById("stage-list").style.display = "flex";
  } else if (category === "train") {
    titleEl.textContent = "✨ 育成ダンジョン";
    document.getElementById("skip-ticket-bar").style.display = "block";
    document.getElementById("train-dungeon-list").style.display = "flex";
  }
}

function closeQuestCategory() {
  const banners = document.getElementById("quest-banners");
  const detail = document.getElementById("quest-detail-area");
  if (banners) banners.style.display = "flex";
  if (detail) detail.style.display = "none";
}

function startEventBattle(eventId) {
  const ev = EVENT_STAGES.find(e => e.id === eventId);
  if (!ev) return;
  const tempStage = {
    ...ev,
    isEventStage: true
  };
  startBattleWithStageObj(tempStage);
}

function startTrainBattle(trainId) {
  const td = TRAIN_DUNGEONS.find(t => t.id === trainId);
  // ストーリーステージと同じ仕組みで育成ダンジョンを開始
  const tempStage = {
    id: td.id,
    name: td.name,
    isTrainDungeon: true,
    dropItemId: td.dropItemId,
    dropCount: td.dropCount,
    enemies: td.enemies
  };
  startBattleWithStageObj(tempStage);
}

function pickNextEnemyAction(enemy, step = 0) {
  if (enemy.pattern && enemy.pattern.length > 0) {
    return enemy.pattern[step % enemy.pattern.length];
  }
  return enemy.actions[Math.floor(Math.random() * enemy.actions.length)];
}

function startBattle(stageId) {
  const st = STAGES.find(s => s.id === stageId);
  startBattleWithStageObj(st);
}

function startBattleWithStageObj(st) {
  battle = {
    stage: st,
    turnCount: 1,
    totalDamageDealt: 0,
    enemies: st.enemies.map((e, idx) => ({
      ...e,
      uid: idx,
      maxHp: e.hp,
      currentHp: e.hp,
      blindTurns: 0,
      confuseTurns: 0,
      charmTurns: 0,
      summonTurns: 0,
      atkDownTurns: 0,   // 敵の攻撃ダウン残りT
      vulnTurns: 0,      // 敵の被ダメージUP残りT
      riftTurns: 0, // 裂け目の残りターン
      riftDmg: 0,   // 裂け目の毎ターンダメージ量
      lostTurns: 0, // 迷い状態（行動不能＋被ダメUP）
      stunTurns: 0, // スタン状態（1T行動不能）
      actionStep: 0,
      isCharging: false,
      nextAction: pickNextEnemyAction(e, 0)
    })),
    units: state.partyIds.map(id => {
      const c = getChara(id);
      const stStats = getCharStats(c);
      let atk = stStats.atk;
      let crit = c.crit || 10;
      if (c.ability.type === "meirin_passive") {
        atk = Math.floor(atk * 1.25);
        crit = Math.max(0, crit - 10);
      }
      if (c.ability.type === "yuki_passive") {
        atk = Math.floor(atk * 1.5);
      }
      return {
        ...c,
        lv: stStats.lv,
        maxHp: stStats.hp,
        currentHp: stStats.hp,
        maxMp: stStats.mp,
        currentMp: stStats.mp,
        battleAtk: atk,
        battleCrit: crit,

        usesLeft: {
          skill1: c.skill1.maxUses || 999,
          skill2: c.skill2.maxUses || 999
        },
        duetCd: 0,
        buffs: {
          absEvade: 0,
          absHit: 0,
          doping: 0,
          invisible: 0,
          taunt: 0,
          shieldOnce: false,
          dmgCutSelf: 0,
          dmgCutAll: 0,
          atkUp: 0,      // 攻撃UP(+30%〜+40%)
          atkDown: 0,    // 攻撃DOWN(-25%)
          defDown: 0,     // 防御DOWN(被ダメ+25%)
          optimize: 0,    // バフの初期化
          counter: 0,         // カウンター残りT
          partyInvincible: 0, // 全体維持(5T)残りT
          mpRegen: 0,          // 魔力循環(5T)残りT
          roseArmor: 0,    // 薔薇の鎧の残りターン
          roseArmorAtk: 0,
          evadeUp: 0,      // 回避上昇（わかな効果）
          critSmallUp: 0,  // クリティカル小UP（あずさ効果）
          statusImmune: 0,  // 状態異常無効（チサト効果）
        },
        sleepTurns: 0,
        actedCount: 0,
        normalCount: 0,
        storedDmg: 0, // チサトの蓄積ダメージ
      };
    }),
    turnIndex: -1,
    busy: false
  };
  showScreen("screen-battle");
  setLog(`${st.name} バトル開始！`);
  nextTurn();
}

function setLog(text) {
  document.getElementById("battle-log").textContent = text;
}

function updateBattleUI() {
  const hasForesight = battle.units.some(u => u.currentHp > 0 && u.ability.type === "foresight");

  // 敵リスト描画（1〜3体対応）
  const enemyListEl = document.getElementById("enemy-list");
  enemyListEl.innerHTML = battle.enemies.map(e => {
    const dead = e.currentHp <= 0 ? "dead" : "";
    const pct = battle.stage.isDamageChallenge ? 100 : Math.max(0, (e.currentHp / e.maxHp) * 100);
    const enemyVisual = e.image
      ? `<img src="${e.image}" alt="${e.name}" class="chara-img" style="width:48px; height:48px;" onerror="this.outerHTML='<div class=\\'enemy-emoji\\'>${e.emoji}</div>'">`
      : `<div class="enemy-emoji">${e.emoji}</div>`;

    let intentHtml = "";
    if (e.currentHp > 0 && e.nextAction) {
      if (battle.stage.isDamageChallenge && battle.turnCount >= battle.stage.maxTurns) {
        intentHtml = `<div class="enemy-intent" style="background:#fee2e2; color:#b91c1c; border-color:#ef4444;">⚠️ 20T目：マインドブラスト</div>`;
      } else if (e.isCharging) {
        intentHtml = `<div class="enemy-intent" style="background:#fee2e2; color:#b91c1c; border-color:#ef4444;">⚠️ 次ターン大技発動！軽減を貼ろう！</div>`;
      } else if (hasForesight) {
        const typeText = e.nextAction.type === "charge"
          ? "溜め"
          : (e.nextAction.type.startsWith("all")) ? "全体" : "単体";
        intentHtml = `<div class="enemy-intent">🕰️ ${e.nextAction.name}(${typeText})</div>`;
      }
    }

    let eTags = [];
    if (e.summonTurns > 0) eTags.push(`<span class="tag buff">ビヤーキー追撃(${e.summonTurns}T)</span>`);
    if (e.dmgCut > 0) eTags.push(`<span class="tag buff">ダメカット${Math.round(e.dmgCut * 100)}%</span>`);
    if (e.immuneCharm) eTags.push(`<span class="tag">幻惑無効</span>`);
    if (e.confuseResist) eTags.push(`<span class="tag">混乱耐性</span>`);
    if (e.blindTurns > 0) eTags.push(`<span class="tag debuff">認識不可(${e.blindTurns})</span>`);
    if (e.confuseTurns > 0) eTags.push(`<span class="tag debuff">混乱(${e.confuseTurns})</span>`);
    if (e.charmTurns > 0) eTags.push(`<span class="tag debuff">幻惑(${e.charmTurns})</span>`);
    if (e.atkDownTurns > 0) eTags.push(`<span class="tag debuff">攻撃DOWN(${e.atkDownTurns})</span>`);
    if (e.vulnTurns > 0) eTags.push(`<span class="tag debuff">被ダメUP(${e.vulnTurns})</span>`);
    if (e.riftTurns > 0) eTags.push(`<span class="tag debuff">裂け目(${e.riftTurns})</span>`);
    if (e.lostTurns > 0) eTags.push(`<span class="tag debuff">迷い(${e.lostTurns})</span>`);
    if (e.stunTurns > 0) eTags.push(`<span class="tag debuff">スタン(${e.stunTurns})</span>`);
    if (e.hyperEvadeTurns > 0) {
      eTags.push(`<span class="tag buff">超回避99%(残${e.hyperEvadeTurns}T)</span>`);
    } else if (e.evadeRate > 0) {
      eTags.push(`<span class="tag buff">回避+${Math.round(e.evadeRate * 100)}%</span>`);
    }

    const hpAreaHtml = battle.stage.isDamageChallenge
      ? `<div style="background:#fff0f7; border:1px solid #ff7eb3; border-radius:8px; padding:4px; margin-top:4px; font-weight:bold; color:#db2777;">
           🔥 累計ダメージ：${battle.totalDamageDealt.toLocaleString()}<br>
           <small style="color:#4a355c;">経過ターン：${battle.turnCount} / ${battle.stage.maxTurns}T</small>
         </div>`
      : `<div class="bar-bg"><div class="bar-fill enemy-fill" style="width:${pct}%"></div></div>
         <div class="bar-text">${Math.max(0, e.currentHp)}/${e.maxHp}</div>`;

    return `<div class="enemy-card ${dead}">
      ${intentHtml}
      <div class="enemy-name">${e.name}</div>
      <div class="status-tags">${eTags.join("")}</div>
      ${enemyVisual}
      ${hpAreaHtml}
    </div>`;
  }).join("");

  // 味方描画
  const partyDiv = document.getElementById("battle-party");
  partyDiv.innerHTML = battle.units.map((u, i) => {
    const hpPct = Math.max(0, (u.currentHp / u.maxHp) * 100);
    const mpPct = Math.max(0, (u.currentMp / u.maxMp) * 100);
    const active = i === battle.turnIndex && u.currentHp > 0 ? "active-unit" : "";
    const dead = u.currentHp <= 0 ? "dead" : "";

     let tags = [];
    if (u.sleepTurns > 0) tags.push('<span class="tag debuff">睡眠(' + u.sleepTurns + ')</span>');
    if (u.buffs.absEvade > 0) tags.push('<span class="tag buff">絶対回避(' + u.buffs.absEvade + ')</span>');
    if (u.buffs.absHit > 0) tags.push('<span class="tag buff">絶対命中(' + u.buffs.absHit + ')</span>');
    if (u.buffs.doping > 0) tags.push('<span class="tag buff">攻撃UP+不眠(' + u.buffs.doping + ')</span>');
    if (u.buffs.atkUp > 0) tags.push('<span class="tag buff">攻撃UP(' + u.buffs.atkUp + ')</span>');
    if (u.buffs.atkDown > 0) tags.push('<span class="tag debuff">攻撃DOWN(' + u.buffs.atkDown + ')</span>');
    if (u.buffs.defDown > 0) tags.push('<span class="tag debuff">防御DOWN(' + u.buffs.defDown + ')</span>');
    if (u.buffs.invisible > 0) tags.push('<span class="tag buff">不可視(' + u.buffs.invisible + ')</span>');
    if (u.buffs.taunt > 0) tags.push('<span class="tag buff">注目(' + u.buffs.taunt + ')</span>');
    if (u.buffs.shieldOnce) tags.push('<span class="tag buff">盾構え</span>');
    if (u.buffs.dmgCutSelf > 0) tags.push('<span class="tag buff">ダメカット(' + u.buffs.dmgCutSelf + ')</span>');
    if (u.buffs.dmgCutAll > 0) tags.push('<span class="tag buff">全体軽減(' + u.buffs.dmgCutAll + ')</span>');
    if (u.buffs.optimize > 0) tags.push('<span class="tag buff">最適化(' + u.buffs.optimize + ')</span>');
    if (u.buffs.counter > 0) tags.push('<span class="tag buff">カウンター(' + u.buffs.counter + ')</span>');
    if (u.buffs.partyInvincible > 0) tags.push('<span class="tag buff">全体維持(' + u.buffs.partyInvincible + ')</span>');
    if (u.buffs.mpRegen > 0) tags.push('<span class="tag buff">魔力循環(' + u.buffs.mpRegen + ')</span>');
    if (u.storedDmg > 0) tags.push('<span class="tag debuff">蓄積:' + u.storedDmg + '</span>');
    if (u.buffs.mpRegen > 0) tags.push('<span class="tag buff">魔力循環(' + u.buffs.mpRegen + ')</span>');
    if (u.buffs.roseArmor > 0) tags.push('<span class="tag buff">薔薇の鎧(' + u.buffs.roseArmor + ')</span>');
    if (u.buffs.evadeUp > 0) tags.push('<span class="tag buff">回避UP(' + u.buffs.evadeUp + ')</span>');
    if (u.buffs.critSmallUp > 0) tags.push('<span class="tag buff">会心小UP(' + u.buffs.critSmallUp + ')</span>');
    if (u.buffs.statusImmune > 0) tags.push('<span class="tag buff">状態異常無効(' + u.buffs.statusImmune + ')</span>');

    return `<div class="battle-unit ${active} ${dead}" onclick="openUnitDetail(${i})" style="cursor:pointer;">
      <div>${getCharaIcon(u, 44)}</div>
      <div style="font-weight:bold;">${u.name}</div>
      <div class="bar-bg"><div class="bar-fill" style="width:${hpPct}%"></div></div>
      <div>HP:${Math.max(0, u.currentHp)}</div>
      <div class="bar-bg"><div class="bar-fill mp-fill" style="width:${mpPct}%"></div></div>
      <div>MP:${u.currentMp}</div>
      <div class="status-tags">${tags.join("")}</div>
    </div>`;
  }).join("");

  const u = battle.units[battle.turnIndex];
  if (u && u.currentHp > 0) {
    document.getElementById("active-turn-label").textContent = `${u.emoji} ${u.name} のターン`;
    document.getElementById("active-ability-label").textContent = `【特性】${u.ability.name}：${u.ability.desc}`;
    document.getElementById("btn-normal").innerHTML = `✨ 通常<br><small>${u.normal.name} (+MP5)</small>`;

    const s1 = u.skill1;
    const btn1 = document.getElementById("btn-skill1");
    const limit1 = s1.maxUses ? ` 残${u.usesLeft.skill1}` : "";
    btn1.innerHTML = `💖 ${s1.name}<br><small>MP${s1.mpCost}${limit1}</small>`;
    btn1.disabled = u.currentMp < s1.mpCost || u.usesLeft.skill1 <= 0;

    const s2 = u.skill2;
    const btn2 = document.getElementById("btn-skill2");
    const limit2 = s2.maxUses ? ` 残${u.usesLeft.skill2}` : "";
    btn2.innerHTML = `🌟 ${s2.name}<br><small>MP${s2.mpCost}${limit2}</small>`;
    btn2.disabled = u.currentMp < s2.mpCost || u.usesLeft.skill2 <= 0;

    const duetBtn = document.getElementById("btn-duet");
    if (u.duetSkill) {
      const hasPartner = battle.units.some(ally => ally.id === u.duetSkill.partnerId && ally.currentHp > 0);
      if (hasPartner) {
        duetBtn.style.display = "block";
        const cdText = u.duetCd > 0 ? ` [CT残${u.duetCd}T]` : ` (MP${u.duetSkill.mpCost})`;
        duetBtn.innerHTML = `💞 魔法重奏《マギアハルモニア》：${u.duetSkill.name}<small>${cdText}</small>`;
        duetBtn.disabled = u.currentMp < u.duetSkill.mpCost || u.duetCd > 0;
      } else {
        duetBtn.style.display = "none";
      }
    } else {
      duetBtn.style.display = "none";
    }
  }
}

function handleSkillClick(key) {
  if (battle.busy) return;
  const u = battle.units[battle.turnIndex];
  if (!u || u.currentHp <= 0) return;

  if (key === "normal") {
    const aliveEnemies = battle.enemies.filter(e => e.currentHp > 0);
    if (u.normal.type === "shield_guard") {
      executeAction(u, "normal", null);
    } else if (aliveEnemies.length === 1) {
      executeAction(u, "normal", aliveEnemies[0]);
    } else {
      showTargetSelector(aliveEnemies, (targetEnemy) => {
        executeAction(u, "normal", targetEnemy);
      });
    }
    return;
  }

  const skill = u[key];
  if (!skill) return;
  if (u.currentMp < skill.mpCost) {
    return alert("MPが足りません！");
  }
  if (u.usesLeft[key] !== undefined && u.usesLeft[key] <= 0) {
    return alert("このスキルの使用回数が残っていません！");
  }

  // 1. 味方単体対象（ももこスキル1・2、わかなスキル1・2、ここねスキル1など）
  if (skill.target === "ally" || skill.target === "other_ally") {
    const aliveAllies = battle.units.filter(a => a.currentHp > 0 && (skill.target !== "other_ally" || a.id !== u.id));
    if (aliveAllies.length === 0) {
      return alert("対象にできる味方がいません！");
    }
    showTargetSelector(aliveAllies, (targetUnit) => {
      executeAction(u, key, targetUnit);
    });
    return;
  }

  // 2. 自分自身・味方全体・敵全体対象（即発動）
  if (skill.target === "self" || skill.target === "all_allies" || skill.target === "all_enemies") {
    executeAction(u, key, null);
    return;
  }

  // 3. 敵単体対象（default）
  const aliveEnemies = battle.enemies.filter(e => e.currentHp > 0);
  if (aliveEnemies.length === 1) {
    executeAction(u, key, aliveEnemies[0]);
  } else {
    showTargetSelector(aliveEnemies, (targetEnemy) => {
      executeAction(u, key, targetEnemy);
    });
  }
}

function showTargetSelector(candidates, onSelect) {
  const cmdPanel = document.getElementById("command-panel");
  const targetPanel = document.getElementById("target-selector");
  const listDiv = document.getElementById("target-list");
  if (!cmdPanel || !targetPanel || !listDiv) return;

  cmdPanel.style.display = "none";
  targetPanel.style.display = "block";
  listDiv.innerHTML = "";

  candidates.forEach(c => {
    const btn = document.createElement("button");
    btn.className = "btn-target";
    const hpText = `HP:${Math.max(0, c.currentHp)}/${c.maxHp}`;
    btn.textContent = `${c.emoji || ""} ${c.name}（${hpText}）`;
    btn.onclick = () => {
      targetPanel.style.display = "none";
      cmdPanel.style.display = "grid";
      onSelect(c);
    };
    listDiv.appendChild(btn);
  });
}

function cancelTarget() {
  const cmdPanel = document.getElementById("command-panel");
  const targetPanel = document.getElementById("target-selector");
  if (targetPanel) targetPanel.style.display = "none";
  if (cmdPanel) cmdPanel.style.display = "grid";
}

function calcDamage(attacker, power, targetEnemy) {
  // 敵の回避判定（絶対命中バフ absHit があれば必中）
  if (targetEnemy && targetEnemy.evadeRate > 0 && attacker.buffs.absHit <= 0 && Math.random() < targetEnemy.evadeRate) {
    return { dmg: 0, isCrit: false, evaded: true };
  }

  let atk = attacker.battleAtk;
  if (attacker.buffs.doping > 0) atk = Math.floor(atk * 1.7);
  if (attacker.buffs.atkUp > 0) atk = Math.floor(atk * 1.35);
  if (attacker.buffs.atkDown > 0) atk = Math.floor(atk * 0.75);
  if (attacker.ability.type === "blind_killer" && targetEnemy && targetEnemy.blindTurns > 0) {
    atk = Math.floor(atk * 1.5);
  }
  if (attacker.ability.type === "charm_killer" && targetEnemy && targetEnemy.charmTurns > 0) {
    atk = Math.floor(atk * 1.5);
  }

  let dmg = Math.floor(atk * power);
  if (targetEnemy && targetEnemy.vulnTurns > 0) {
    dmg = Math.floor(dmg * 1.3);
  }
  if (targetEnemy && targetEnemy.lostTurns > 0) {
    dmg = Math.floor(dmg * 1.4);
  }

  // ゆうひのアビリティ「空間を裂く刃物」：裂け目状態の敵にダメージ+35%
  const isYuuhiRiftBonus = attacker.ability.type === "yuuhi_passive" && targetEnemy && targetEnemy.riftTurns > 0;
  if (isYuuhiRiftBonus) {
    dmg = Math.floor(dmg * 1.35);
  }

  // あずさのアビリティ「効率的な処理」：敵の失ったHP割合に応じて最大+50%ダメージ
  if (attacker.ability.type === "azusa_passive" && targetEnemy && targetEnemy.maxHp > 0 && !battle.stage.isDamageChallenge) {
    const lostRatio = Math.max(0, (targetEnemy.maxHp - targetEnemy.currentHp) / targetEnemy.maxHp);
    dmg = Math.floor(dmg * (1 + lostRatio * 0.5));
  }

  // 会心率・会心ダメージ計算
  const bonusCrit = (attacker.buffs.optimize > 0 ? 40 : 0) + (attacker.buffs.critSmallUp > 0 ? 15 : 0);
  const critMult = attacker.buffs.optimize > 0 ? 2.2 : 1.5;
  const isCrit = Math.random() * 100 < (attacker.battleCrit + bonusCrit);
  if (isCrit) dmg = Math.floor(dmg * critMult);

  // 敵のダメージカット適用（ゆうひが裂け目状態の敵を攻撃する場合は貫通する！）
  if (targetEnemy && targetEnemy.dmgCut > 0 && !isYuuhiRiftBonus) {
    dmg = Math.floor(dmg * (1 - targetEnemy.dmgCut));
  }

  return { dmg, isCrit };
}

function executeAction(u, key, target) {
  battle.busy = true;
  u.actedCount = (u.actedCount || 0) + 1;
  const hpBefore = battle.enemies.reduce((sum, e) => sum + Math.max(0, e.currentHp), 0);
  const aliveEnemiesBefore = battle.enemies.filter(e => e.currentHp > 0).length;

  if (key === "normal") {
    if (u.normal.type === "shield_guard") {
      u.currentMp = Math.min(u.maxMp, u.currentMp + 12);
      u.buffs.shieldOnce = true;
      setLog(`${u.name}は「${u.normal.name}」を構えた！ 次の被ダメージを軽減する！（MP+12）`);
    } else if (u.normal.type === "swing_counter") {
      u.currentMp = Math.min(u.maxMp, u.currentMp + 5);
      u.buffs.counter = 2;
      const res = calcDamage(u, u.normal.power, target);
      if (res.evaded) {
        setLog(`${u.name}の「${u.normal.name}」！ かわされたがカウンター構え(2T)をとった！（MP+5）`);
      } else {
        target.currentHp -= res.dmg;
        const critText = res.isCrit ? "（会心！）" : "";
        setLog(`${u.name}の「${u.normal.name}」！ ${target.name}に ${res.dmg}ダメージ${critText}＋カウンター(2T)付与！（MP+5）`);
      }
    } else if (u.normal.type === "razor_rift") {
      u.currentMp = Math.min(u.maxMp, u.currentMp + 5);
      const res = calcDamage(u, u.normal.power, target);
      target.riftTurns = Math.max(target.riftTurns || 0, u.normal.turns || 1);
      target.riftDmg = 60 + Math.floor(u.battleAtk * 1.2);
      if (res.evaded) {
        setLog(`${u.name}の「${u.normal.name}」！ 攻撃はかわされたが、空間を切り裂き裂け目(1T)を付与した！（MP+5）`);
      } else {
        target.currentHp -= res.dmg;
        const critText = res.isCrit ? "（会心！）" : "";
        setLog(`${u.name}の「${u.normal.name}」！ ${target.name}に ${res.dmg}ダメージ${critText}＆裂け目(1T)を付与！（MP+5）`);
      }
    } else {
      u.currentMp = Math.min(u.maxMp, u.currentMp + 5);
      const res = calcDamage(u, u.normal.power, target);
      if (res.evaded) {
        setLog(`${u.name}の「${u.normal.name}」！ しかし ${target.name}に素早くかわされた！（MP+5）`);
      } else {
        target.currentHp -= res.dmg;
        const critText = res.isCrit ? "（会心！）" : "";
        let stunText = "";
        if (u.ability.type === "misumi_stun" && target.currentHp > 0 && Math.random() < 0.35) {
          target.stunTurns = 1;
          state.stats.misumiStun = true;
          saveGame();
          stunText = " 💫ブロウアップ発動！対象をスタンさせた(1T)！";
        }
        setLog(`${u.name}の「${u.normal.name}」！ ${target.name}に ${res.dmg}ダメージ${critText}！（MP+5）${stunText}`);
      }
    }

    // 【隠しギミック】ここね(c007)の通常攻撃カウント（6回で戦線離脱）
    u.normalCount = (u.normalCount || 0) + 1;
    if (u.id === "c007" && u.normalCount >= 6) {
      u.currentHp = 0;
      state.stats.kokoneTired = true;
      saveGame();
      setLog(`${u.name}は疲れてしまった…（通常攻撃を6回使用したため戦線離脱！）`);
      updateBattleUI();
      if (checkStageClear()) return;
      setTimeout(nextTurn, 1100);
      return;
    }

  } else {
    const skill = u[key];
    u.currentMp -= skill.mpCost;
    if (u.usesLeft[key] !== undefined) u.usesLeft[key]--;

    switch (skill.effect) {
      case "abs_evade":
        target.buffs.absEvade = skill.turns;
        setLog(`${u.name}の「${skill.name}」！ ${target.name}に絶対回避を付与！`);
        break;
      case "abs_hit":
        target.buffs.absHit = skill.turns;
        setLog(`${u.name}の「${skill.name}」！ ${target.name}に絶対命中を付与！`);
        break;
      case "doping":
        u.buffs.doping = skill.turns;
        setLog(`${u.name}はドーピング剤を使った！ 10ターン攻撃力大幅UP＆不眠状態になった！`);
        battle.busy = false;
        updateBattleUI();
        return;
      case "nikuman":
        u.currentHp = Math.min(u.maxHp, u.currentHp + skill.heal);
        setLog(u.name + "は肉まんを食べた！ HPが " + skill.heal + " 回復！");
        // 実績「オカワリ！」：メイリン(c002)が肉まんを2回以上使用（初期5回から2回消費＝残り3回以下）
        if (u.id === "c002" && u.usesLeft.skill2 <= 3) {
          state.stats.nikuman2 = true;
          saveGame();
        }
        break;
      case "stealth_blind":
        target.buffs.invisible = skill.turns;
        battle.enemies.forEach(e => { if (e.currentHp > 0) e.blindTurns = skill.turns; });
        setLog(u.name + "の「" + skill.name + "」！ " + target.name + "が不可視になり、敵全体が認識不可に！");
        // 実績「はずかしいよお🫣」：ももこ(c003)が自分自身に認識阻害を使用
        if (u.id === "c003" && target.id === "c003") {
          state.stats.shyMomoko = true;
          saveGame();
        }
        break;
      case "taunt_blind":
        target.buffs.taunt = skill.turns;
        battle.enemies.forEach(e => { if (e.currentHp > 0) e.blindTurns = skill.turns; });
        setLog(u.name + "の「" + skill.name + "」！ " + target.name + "に注目が集まり、敵全体が認識不可に！");
        break;
      case "dmg_cut_self":
        u.buffs.dmgCutSelf = skill.turns;
        setLog(u.name + "の「" + skill.name + "」！ 自身にダメージカットを付与！");
        break;
      case "dmg_cut_all":
        battle.units.forEach(a => { if (a.currentHp > 0) a.buffs.dmgCutAll = skill.turns; });
        setLog(u.name + "の「" + skill.name + "」！ 味方全体にダメージカットを付与！");
        break;
      case "confuse_single":
        target.confuseTurns = skill.turns;
        setLog(u.name + "の「" + skill.name + "」！ " + target.name + "は混乱状態になった！");
        break;
      case "confuse_all":
        battle.enemies.forEach(e => { if (e.currentHp > 0) e.confuseTurns = skill.turns; });
        setLog(u.name + "の「" + skill.name + "」！ 敵全体が混乱状態になった！");
        break;
      case "duet_rabbit":
        target.confuseTurns = skill.turns;
        if (skill.cooldown) u.duetCd = skill.cooldown;
        state.stats.duetCount = (state.stats.duetCount || 0) + 1;

        if (target.immuneCharm) {
          setLog("💞魔法重奏《マギアハルモニア》「" + skill.name + "」！ " + target.name + "は幻惑を無効化した！（混乱のみ付与）");
        } else {
          target.charmTurns = skill.turns;
          setLog("💞魔法重奏《マギアハルモニア》「" + skill.name + "」！ " + target.name + "に幻惑と混乱(3T)を付与！");
        }
        break;
      case "steal_stat": {
        const res = calcDamage(u, skill.power, target);
        target.currentHp -= res.dmg;
        const critText = res.isCrit ? "（会心！）" : "";

        if (Math.random() < 0.5) {
          target.atkDownTurns = skill.turns;
          u.buffs.atkUp = skill.turns;
          setLog(`${u.name}の「${skill.name}」！ ${target.name}に ${res.dmg}ダメージ${critText}！ 敵の攻撃力を奪い、自身の攻撃力がUPした(3T)！`);
        } else {
          target.vulnTurns = skill.turns;
          u.buffs.dmgCutSelf = skill.turns;
          setLog(`${u.name}の「${skill.name}」！ ${target.name}に ${res.dmg}ダメージ${critText}！ 敵の守りを奪い、敵の被ダメUP＆自身に軽減を付与(3T)！`);
        }
        break;
      }
      case "push_stat": {
        if (Math.random() < 0.5) {
          u.buffs.atkDown = skill.turns;
          target.buffs.atkUp = skill.turns;
          setLog(`${u.name}の「${skill.name}」！ 自身の攻撃力が下がる代わりに、${target.name}の攻撃力が大幅UP(3T)！`);
        } else {
          u.buffs.defDown = skill.turns;
          target.buffs.dmgCutAll = Math.max(target.buffs.dmgCutAll, 0);
          target.buffs.dmgCutSelf = skill.turns;
          setLog(`${u.name}の「${skill.name}」！ 自身の防御力が下がる代わりに、${target.name}に軽減バリアを付与(3T)！`);
        }
        break;
      }
      case "heal_atk_single": {
        const heal = skill.healBase + Math.floor(u.battleAtk * skill.healMult);
        target.currentHp = Math.min(target.maxHp, target.currentHp + heal);
        target.buffs.atkUp = skill.turns;
        setLog(`${u.name}の「${skill.name}」！ ${target.name}のHPを ${heal} 回復し、攻撃UP(3T)を付与！`);
        break;
      }
      case "heal_atk_all": {
        const heal = skill.healBase + Math.floor(u.battleAtk * skill.healMult);
        battle.units.forEach(a => {
          if (a.currentHp > 0) {
            a.currentHp = Math.min(a.maxHp, a.currentHp + heal);
            a.buffs.atkUp = skill.turns;
          }
        });
        setLog(`${u.name}の「${skill.name}」！ 味方全体のHPを ${heal} 回復し、全員に攻撃UP(3T)を付与！`);
        break;
      }
      case "execute_process": {
        // 敵にかかっているデバフの種類数をカウント
        let debuffCount = 0;
        if (target.blindTurns > 0) debuffCount++;
        if (target.confuseTurns > 0) debuffCount++;
        if (target.charmTurns > 0) debuffCount++;
        if (target.atkDownTurns > 0) debuffCount++;
        if (target.vulnTurns > 0) debuffCount++;

        const totalPower = skill.power + debuffCount * 0.4;
        const res = calcDamage(u, totalPower, target);

        if (res.evaded) {
          setLog(`${u.name}の「${skill.name}」！ しかし ${target.name}にかわされた！`);
          break;
        }

        target.currentHp -= res.dmg;
        const critText = res.isCrit ? "（会心！）" : "";
        const debuffText = debuffCount > 0 ? `【デバフ${debuffCount}個特攻】` : "";

        // 攻撃後に敵の残りHPが1000以下なら即死（ダメージチャレンジボスは対象外）
        if (!battle.stage.isDamageChallenge && target.currentHp > 0 && target.currentHp <= 1000) {
          target.currentHp = 0;
          state.stats.azusaExecute = true;
          saveGame();
          setLog(`${u.name}の「${skill.name}」${debuffText}！ ${res.dmg}ダメージ${critText}！ 残存HP1000以下を検知――対象を即死させた！`);
        } else {
          setLog(`${u.name}の「${skill.name}」${debuffText}！ ${target.name}に ${res.dmg}ダメージ${critText}！`);
        }
        break;
      }
      case "optimize_crit": {
        target.buffs.optimize = skill.turns;
        setLog(`${u.name}の「${skill.name}」！ ${target.name}の会心率と会心ダメージが大幅に上昇した(3T)！`);
        break;
      }
      case "party_invincible": {
        u.buffs.partyInvincible = skill.turns;
        setLog(`${u.name}の「${skill.name}」！ 味方全体のダメージを${skill.turns}ターン無効化する！（毎ターンMP10消費）`);
        break;
      }
      case "throw_stored": {
        const stored = u.storedDmg || 0;
        if (stored >= 1000) {
          state.stats.chisatoMaxThrow = true;
          saveGame();
        }
        // 蓄積ダメージ100ごとに倍率+0.5倍上乗せ（最大+5.0倍）
        const bonusMult = Math.min(5.0, (stored / 100) * 0.5);
        const totalPower = skill.power + bonusMult;
        const res = calcDamage(u, totalPower, target);

        if (res.evaded) {
          setLog(`${u.name}の「${skill.name}」（蓄積${stored}参照）！ しかし ${target.name}にかわされた！`);
        } else {
          target.currentHp -= res.dmg;
          const critText = res.isCrit ? "（会心！）" : "";
          setLog(`${u.name}の「${skill.name}」（蓄積${stored}参照）！ ${target.name}に ${res.dmg}ダメージ${critText}！`);
        }
        break;
      }
      case "mp_regen_all": {
        u.buffs.mpRegen = skill.turns;
        u.duetCd = skill.cooldown || skill.cd || 10;
        state.stats.duetCount = (state.stats.duetCount || 0) + 1;
        setLog(`💞魔法重奏《マギアハルモニア》「${skill.name}」！ ${skill.turns}ターンの間、毎ターン味方全体のMPを10回復！`);
        break;
      }
      case "space_cut_single": {
        const res = calcDamage(u, skill.power, target);
        target.riftTurns = Math.max(target.riftTurns || 0, skill.turns || 3);
        target.riftDmg = 60 + Math.floor(u.battleAtk * 1.2);
        if (res.evaded) {
          setLog(`${u.name}の「${skill.name}」！ 攻撃はかわされたが、空間を切り裂き裂け目(3T)を付与した！`);
        } else {
          target.currentHp -= res.dmg;
          const critText = res.isCrit ? "（会心！）" : "";
          setLog(`${u.name}の「${skill.name}」！ ${target.name}に ${res.dmg}ダメージ${critText}＆裂け目(3T)を付与！`);
        }
        break;
      }
      case "space_cut_all": {
        let msgs = [`${u.name}の「${skill.name}」！`];
        battle.enemies.forEach(e => {
          if (e.currentHp > 0) {
            const res = calcDamage(u, skill.power, e);
            e.riftTurns = Math.max(e.riftTurns || 0, skill.turns || 1);
            e.riftDmg = 60 + Math.floor(u.battleAtk * 1.2);
            if (res.evaded) {
              msgs.push(`${e.name}にかわされたが裂け目付与`);
            } else {
              e.currentHp -= res.dmg;
              const critText = res.isCrit ? "（会心！）" : "";
              msgs.push(`${e.name}に${res.dmg}${critText}＋裂け目`);
            }
          }
        });
        setLog(msgs.join(" "));
        break;
      }
      case "rose_armor_ally": {
        target.buffs.roseArmor = skill.turns || 3;
        target.buffs.roseArmorAtk = u.battleAtk;
        u.duetCd = skill.cooldown || skill.cd || 10;
        state.stats.duetCount = (state.stats.duetCount || 0) + 1;
        setLog(`💞魔法重奏《マギアハルモニア》「${skill.name}」！ ${target.name}に薔薇の鎧(3T)を付与した！`);
        break;
      }
      case "hammer_a_enemy": {
        if (Math.random() < 0.5) {
          target.atkDownTurns = skill.turns || 3;
          setLog(`${u.name}の「${skill.name}」！ ハンマーのA面で叩き、${target.name}の攻撃力を低下させた(3T)！`);
        } else {
          target.vulnTurns = skill.turns || 3;
          setLog(`${u.name}の「${skill.name}」！ ハンマーのA面で叩き、${target.name}に被ダメージUP(3T)を付与した！`);
        }
        break;
      }
      case "hammer_a_ally": {
        state.stats.misumiHitAlly = true;
        if (!state.stats.misumiHitTargets) state.stats.misumiHitTargets = {};
        state.stats.misumiHitTargets[target.id] = true;
        saveGame();

        const effectPool = ["c001", "c002", "c003", "c004", "c005", "c007", "c008", "c009", "c010", "other"];
        const resolvedId = target.id === "c006"
          ? effectPool[Math.floor(Math.random() * effectPool.length)]
          : target.id;
        const yukiPrefix = target.id === "c006" ? "【ゆきランダム発動】" : "";
        const aliveEnemies = battle.enemies.filter(e => e.currentHp > 0);

        switch (resolvedId) {
          case "c001": // わかな：味方全体回避上昇
            battle.units.forEach(a => { if (a.currentHp > 0) a.buffs.evadeUp = 3; });
            setLog(`${u.name}が${target.name}をA面で叩いた！ ${yukiPrefix}味方全体の回避率が上昇した(3T)！`);
            break;
          case "c002": { // メイリン：高倍率単体攻撃発生
            const eTarget = aliveEnemies[Math.floor(Math.random() * aliveEnemies.length)];
            if (eTarget) {
              const res = calcDamage(u, 2.2, eTarget);
              eTarget.currentHp -= res.dmg;
              const critText = res.isCrit ? "（会心！）" : "";
              setLog(`${u.name}が${target.name}をA面で叩いた！ ${yukiPrefix}跳ね返った衝撃で${eTarget.name}に ${res.dmg}ダメージ${critText}！`);
            }
            break;
          }
          case "c003": // ももこ：敵全体命中低下（認識不可）
            aliveEnemies.forEach(e => { e.blindTurns = Math.max(e.blindTurns || 0, 2); });
            setLog(`${u.name}が${target.name}をA面で叩いた！ ${yukiPrefix}敵全体の命中率が大きく低下した(2T)！`);
            break;
          case "c004": // マナ：敵全体攻撃力低下
            aliveEnemies.forEach(e => { e.atkDownTurns = Math.max(e.atkDownTurns || 0, 3); });
            setLog(`${u.name}が${target.name}をA面で叩いた！ ${yukiPrefix}敵全体の攻撃力が低下した(3T)！`);
            break;
          case "c005": { // イナバ：幻影による追撃
            let msgs = [`${u.name}が${target.name}をA面で叩いた！ ${yukiPrefix}幻影が出現して追撃！`];
            aliveEnemies.forEach(e => {
              const res = calcDamage(u, 0.95, e);
              e.currentHp -= res.dmg;
              if (Math.random() < 0.4) e.confuseTurns = Math.max(e.confuseTurns || 0, 2);
              msgs.push(`${e.name}に${res.dmg}ダメージ`);
            });
            setLog(msgs.join(" "));
            break;
          }
          case "c007": // ここね：味方全体MP5回復
            battle.units.forEach(a => {
              if (a.currentHp > 0) a.currentMp = Math.min(a.maxMp, a.currentMp + 5);
            });
            setLog(`${u.name}が${target.name}をA面で叩いた！ ${yukiPrefix}味方全体のMPが5回復した！`);
            break;
          case "c008": // あずさ：味方全体クリティカル小UP
            battle.units.forEach(a => { if (a.currentHp > 0) a.buffs.critSmallUp = 3; });
            setLog(`${u.name}が${target.name}をA面で叩いた！ ${yukiPrefix}味方全体のクリティカル率が少し上昇した(3T)！`);
            break;
          case "c009": // チサト：味方全体状態異常無効
            battle.units.forEach(a => { if (a.currentHp > 0) a.buffs.statusImmune = 3; });
            setLog(`${u.name}が${target.name}をA面で叩いた！ ${yukiPrefix}味方全体に状態異常無効(3T)を付与した！`);
            break;
          case "c010": { // ゆうひ：中倍率全体攻撃発生＋裂け目
            let msgs = [`${u.name}が${target.name}をA面で叩いた！ ${yukiPrefix}空間が歪み全体攻撃が発生！`];
            aliveEnemies.forEach(e => {
              const res = calcDamage(u, 1.15, e);
              e.riftTurns = Math.max(e.riftTurns || 0, 1);
              e.riftDmg = 60 + Math.floor(u.battleAtk * 1.2);
              if (res.evaded) {
                msgs.push(`${e.name}にかわされたが裂け目付与`);
              } else {
                e.currentHp -= res.dmg;
                msgs.push(`${e.name}に${res.dmg}ダメージ＋裂け目`);
              }
            });
            setLog(msgs.join(" "));
            break;
          }
          default: // その他（ミスミー自身など）：味方全体攻撃力UP
            battle.units.forEach(a => { if (a.currentHp > 0) a.buffs.atkUp = 3; });
            setLog(`${u.name}が${target.name}をA面で叩いた！ ${yukiPrefix}味方全体の攻撃力が上昇した(3T)！`);
            break;
        }

        if (u.ability.type === "misumi_passive") {
          u.currentMp = Math.min(u.maxMp, u.currentMp + 8);
        }
        break;
      }
      case "lost_in_thought": {
        target.lostTurns = skill.turns || 1;
        u.duetCd = skill.cooldown || skill.cd || 10;
        state.stats.duetCount = (state.stats.duetCount || 0) + 1;
        setLog(`💞魔法重奏《マギアハルモニア》「${skill.name}」！ ${target.name}は深い「迷い」に陥った（1T行動不能＋被ダメージ1.4倍）！`);
        break;
      }
    }
  }

  // ダメージチャレンジの累計ダメージ加算＆HPリセット
  if (battle.stage.isDamageChallenge) {
    const hpAfter = battle.enemies.reduce((sum, e) => sum + Math.max(0, e.currentHp), 0);
    const dealt = Math.max(0, hpBefore - hpAfter);
    battle.totalDamageDealt += dealt;
    battle.enemies.forEach(e => { e.currentHp = e.maxHp; });
  }


  // アビリティ：行動時にパーティ全体のMPを15回復
  if (u.ability.type === "kokone_passive" && u.currentHp > 0) {
    battle.units.forEach(a => {
      if (a.currentHp > 0) {
        a.currentMp = Math.min(a.maxMp, a.currentMp + 15);
      }
    });
  }

  // 実績「やった！倒せたよ！」：ここね(c007)が敵にトドメを刺して撃破した
  if (!battle.stage.isDamageChallenge && u.id === "c007") {
    const aliveEnemiesAfter = battle.enemies.filter(e => e.currentHp > 0).length;
    if (aliveEnemiesAfter < aliveEnemiesBefore) {
      state.stats.kokoneKill = true;
      saveGame();
    }
  }

  if (typeof riftLogs !== "undefined" && riftLogs.length > 0) {
    setLog(riftLogs.join(" "));
  }
  updateBattleUI();

  if (checkStageClear()) return;

  updateBattleUI();

  if (checkStageClear()) return;
  setTimeout(nextTurn, 850);
}

function checkStageClear() {
  if (battle.enemies.every(e => e.currentHp <= 0)) {
    // 第10話・管理音々の撃破ルート別実績判定
    if (!battle.stage.isEventStage && battle.stage.id === 10) {
      if (battle.enemies.some(e => (e.hyperEvadeTurns || 0) > 0)) {
        state.stats.neonDeochi = true;
      } else {
        state.stats.neonSeriousWin = true;
      }
    }

    setTimeout(() => {
      // 実績「パワー系はじめました」：ここね(c007)単騎（1人編成）でクエストをクリア
      if (battle.units.length === 1 && battle.units[0].id === "c007") {
        state.stats.kokoneSoloWin = true;
      }
      // 実績「うろうろ」：ゆき(c006)が編成されており、一度も行動(actedCount === 0)せずに勝利した
      const yukiUnit = battle.units.find(u => u.id === "c006");
      if (yukiUnit && (yukiUnit.actedCount || 0) === 0) {
        state.stats.yukiUrouroWin = true;
      }

      if (battle.stage.isTrainDungeon) {
        if (!state.clearedTrainDungeons.includes(battle.stage.id)) {
          state.clearedTrainDungeons.push(battle.stage.id);
        }
        const item = EXP_ITEMS.find(i => i.id === battle.stage.dropItemId);
        state.items[item.id] = (state.items[item.id] || 0) + battle.stage.dropCount;
        saveGame();

        const retry = confirm(
          "育成ダンジョンクリア！\n" +
          item.emoji + " " + item.name + " ×" + battle.stage.dropCount + " を獲得！（現在所持数: " + state.items[item.id] + "個）\n\n" +
          "もう一度同じダンジョンを周回しますか？"
        );

        if (retry) {
          startTrainBattle(battle.stage.id);
        } else {
          showScreen("screen-stage");
        }
        return;
      }

      const prevCleared = state.clearedStage || 0;
      const isFirstStage3Clear = !battle.stage.isEventStage && battle.stage.id === 3 && prevCleared < 3;
      const isFirstStage4Clear = !battle.stage.isEventStage && battle.stage.id === 4 && prevCleared < 4;
      const isFirstStage5Clear = !battle.stage.isEventStage && battle.stage.id === 5 && prevCleared < 5;

      state.gems += battle.stage.reward;
      if (!battle.stage.isEventStage && battle.stage.id > state.clearedStage) {
        state.clearedStage = battle.stage.id;
      }

      if (isFirstStage3Clear) {
        alert(
          `ステージクリア！ 魔導石 💎${battle.stage.reward} を獲得！\n\n` +
          `🎉【新キャラ解放】🎉\n` +
          `ガチャ＆交換所に新キャラ「❤️ イナバ」が追加されました！`
        );
      } else if (isFirstStage4Clear) {
        alert(
          `ステージクリア！ 魔導石 💎${battle.stage.reward} を獲得！\n\n` +
          `🎉【新キャラ解放】🎉\n` +
          `ガチャ＆交換所に新キャラ「💛 ここね」「💚 チサト」「🖤 ミスミー」が追加されました！`
        );
      } else if (isFirstStage5Clear) {
        alert(
          `ステージクリア！ 魔導石 💎${battle.stage.reward} を獲得！\n\n` +
          `🎉【新キャラ解放】🎉\n` +
          `ガチャ＆交換所に新キャラ「🩶 あずさ」「🧡 ゆうひ」が追加されました！`
        );
      } else {
        alert(`ステージクリア！ 魔導石 💎${battle.stage.reward} を獲得！`);
      }

      // 第5話をマナ(c004)なしでクリアした際の実績判定
      if (battle.stage.id === 5 && !battle.units.some(u => u.id === "c004")) {
        state.stats.stage5NoMana = true;
      }

      if (battle.stage.id === 3 && !state.ownedIds.includes("c005")) {
        state.ownedIds.push("c005");
        ensureCharProgress("c005");
        saveGame();
        alert("✨ 新しい魔法少女「イナバ（❤️）」が仲間になった！");
        alert("おや？イナバは魔法重奏《マギアハルモニア》が使えるようです");
        alert("わかなと入れ替えて使用してみましょう");
        showScreen("screen-party");
        return;
      }

      saveGame();
      showScreen("screen-stage");
    }, 650);
    return true;
  }
  return false;
}

function nextTurn() {
  battle.turnIndex++;


  if (battle.turnIndex >= battle.units.length) {
    enemyTurn();
    return;
  }

  const u = battle.units[battle.turnIndex];
  if (u.currentHp <= 0) {
    nextTurn();
    return;
  }

  if (u.sleepTurns > 0) {
    u.sleepTurns--;
    if (u.sleepTurns === 0) {
      const heal = 30;
      u.currentHp = Math.min(u.maxHp, u.currentHp + heal);
      setLog(u.name + "は目を覚ました！ HPが " + heal + " 回復！");
      updateBattleUI();
      setTimeout(nextTurn, 850);
    } else {
      setLog(u.name + "はぐっすり眠っている……（残り" + u.sleepTurns + "T）");
      updateBattleUI();
      setTimeout(nextTurn, 850);
    }
    return;
  }

  if (u.ability.type === "meirin_passive" && u.buffs.doping <= 0 && Math.random() < 0.05) {
    u.sleepTurns = 2;
    setLog(u.name + "は突然眠ってしまった！（睡眠状態）");
    updateBattleUI();
    setTimeout(nextTurn, 850);
    return;
  }

  if (u.ability.type === "yuki_passive" && Math.random() < 0.5) {
    setLog(u.name + "はうろうろしている…（このターンは行動しなかった）");
    updateBattleUI();
    setTimeout(nextTurn, 850);
    return;
  }

  battle.busy = false;
  updateBattleUI();
}

function applyDamageToUnit(unit, rawDmg, logPrefix, attackerEnemy, isCovering = false) {
  let evaded = false;
  let evadeMsg = "";

  // 薔薇の鎧（被弾時反射ダメージ）ヘルパー
  const triggerRoseArmor = () => {
    if (unit.buffs.roseArmor > 0 && attackerEnemy && attackerEnemy.currentHp > 0) {
      const baseAtk = unit.buffs.roseArmorAtk || unit.battleAtk;
      const roseDmg = Math.floor(baseAtk * 2.5);
      attackerEnemy.currentHp -= roseDmg;
      if (battle.stage.isDamageChallenge) {
        battle.totalDamageDealt += roseDmg;
        attackerEnemy.currentHp = attackerEnemy.maxHp;
      } else if (attackerEnemy.currentHp <= 0) {
        state.stats.yuuhiRoseKill = true;
        saveGame();
      }
      //実績「得意なんだよね、自爆」
      if (attackerEnemy.name === "管理音々") {
        state.stats.neonReflect = true;
        saveGame();
      }
      return ` 🌹薔薇の鎧が牙を剥き ${attackerEnemy.name}に ${roseDmg}ダメージ！`;
    }
    return "";
  };

  // 1. 味方全体の「全体維持（ダメージ無効化）」チェック
  const hasPartyInv = battle.units.some(a => a.currentHp > 0 && a.buffs.partyInvincible > 0);
  if (hasPartyInv) {
    let counterMsg = "";
    if (unit.buffs.counter > 0 && attackerEnemy && attackerEnemy.currentHp > 0) {
      const cMult = unit.ability.type === "chisato_passive" ? 2.0 : 1.0;
      const cDmg = Math.floor(unit.battleAtk * cMult);
      attackerEnemy.currentHp -= cDmg;
      if (battle.stage.isDamageChallenge) {
        battle.totalDamageDealt += cDmg;
        attackerEnemy.currentHp = attackerEnemy.maxHp;
      }
      //実績「ごめん、カウンターは聞いてない」
      if (attackerEnemy.name === "管理音々") {
        state.stats.neonCounter = true;
        saveGame();
      }

      counterMsg = ` ⚔️ ${unit.name}のカウンター反撃で ${cDmg}ダメージ！`;
    }
    return logPrefix + unit.name + "へのダメージは「全体維持」で無効化された！" + counterMsg + triggerRoseArmor();
  }

  // 2. チサトのアビリティ「状態維持」：MPがある限りダメージを無効化し蓄積ダメージへ計上
  if (unit.ability.type === "chisato_passive" && unit.currentMp > 0) {
    unit.storedDmg = (unit.storedDmg || 0) + rawDmg;
    let counterMsg = "";
    if (unit.buffs.counter > 0 && attackerEnemy && attackerEnemy.currentHp > 0) {
      const cDmg = Math.floor(unit.battleAtk * 2.0);
      attackerEnemy.currentHp -= cDmg;
      if (battle.stage.isDamageChallenge) {
        battle.totalDamageDealt += cDmg;
        attackerEnemy.currentHp = attackerEnemy.maxHp;
      }
      if (attackerEnemy.name === "管理音々") {
        state.stats.neonCounter = true;
        saveGame();
      }
      counterMsg = ` ⚔️ カウンター反撃で ${cDmg}ダメージ！`;
    }
    return logPrefix + `${unit.name}は「状態維持」でダメージを無効化！（蓄積: ${unit.storedDmg}）` + counterMsg + triggerRoseArmor();
  }

  if (unit.buffs.absEvade > 0) {
    evaded = true;
    evadeMsg = logPrefix + unit.name + "は絶対回避で攻撃をかわした！";
  } else if (unit.buffs.evadeUp > 0 && Math.random() < 0.35) {
    evaded = true;
    evadeMsg = logPrefix + unit.name + "は軽やかに攻撃をかわした！";
  } else if (attackerEnemy && attackerEnemy.blindTurns > 0 && Math.random() < 0.45) {
    evadeMsg = logPrefix + "敵は認識不可で攻撃を外した！";
  }

  if (evaded) {
    // 実績「すごい寝相」：メイリン(c002)が睡眠中に回避
    if (unit.id === "c002" && unit.sleepTurns > 0) {
      state.stats.sleepEvade = true;
      saveGame();
    }
    // 実績「当たらなければどうということはない」：庇ったマナ(c004)が回避
    if (isCovering && unit.id === "c004") {
      state.stats.coverEvade = true;
      saveGame();
    }
    return evadeMsg;
  }

  let dmg = rawDmg;
  if (unit.buffs.defDown > 0) dmg = Math.floor(dmg * 1.25);
  if (unit.buffs.shieldOnce) {
    dmg = Math.floor(dmg * 0.5);
    unit.buffs.shieldOnce = false;
  }
  if (unit.buffs.dmgCutSelf > 0) dmg = Math.floor(dmg * 0.6);
  if (unit.buffs.dmgCutAll > 0) dmg = Math.floor(dmg * 0.65);

  unit.currentHp -= dmg;

  // 3. 通常ダメージを受けた時のカウンター処理
  let counterText = "";
  if (unit.currentHp > 0 && unit.buffs.counter > 0 && attackerEnemy && attackerEnemy.currentHp > 0) {
    const cMult = unit.ability.type === "chisato_passive" ? 2.0 : 1.0;
    const cDmg = Math.floor(unit.battleAtk * cMult);
    attackerEnemy.currentHp -= cDmg;
    if (battle.stage.isDamageChallenge) {
      battle.totalDamageDealt += cDmg;
      attackerEnemy.currentHp = attackerEnemy.maxHp;
    }
    if (attackerEnemy.name === "管理音々") {
      state.stats.neonCounter = true;
      saveGame();
    }
    counterText = ` ⚔️ ${unit.name}のカウンター反撃で ${cDmg}ダメージ！`;
  }

  return logPrefix + unit.name + "に " + dmg + " のダメージ！" + counterText + triggerRoseArmor();
}

function enemyTurn() {
  const aliveEnemies = battle.enemies.filter(e => e.currentHp > 0);
  const aliveAllies = battle.units.filter(u => u.currentHp > 0);
  if (aliveEnemies.length === 0 || aliveAllies.length === 0) return;

  let enemyIdx = 0;

  function processNextEnemy() {
    // 全ての敵が行動し終えたら終了判定へ
    if (enemyIdx >= aliveEnemies.length) {
      if (battle.units.every(u => u.currentHp <= 0)) {
        setTimeout(() => {
          if (battle.stage.isDamageChallenge) {
            finishDamageChallenge(true);
          } else {
            alert("全滅してしまった……パーティを見直して再挑戦しよう！");
            showScreen("screen-home");
          }
        }, 800);
        return;
      }
      if (checkStageClear()) return;
      endEnemyTurnCleanup();
      return;
    }

    const enemy = aliveEnemies[enemyIdx];
    enemyIdx++;
    if (enemy.currentHp <= 0) {
      processNextEnemy();
      return;
    }

    // 迷い状態（行動不能）チェック
    if (enemy.lostTurns > 0) {
      setLog(`${enemy.name}は「迷い」に囚われて動けない！`);
      updateBattleUI();
      setTimeout(processNextEnemy, 850);
      return;
    }

    // スタン状態（行動不能）チェック
    if (enemy.stunTurns > 0) {
      setLog(`${enemy.name}はスタンしていて動けない！`);
      updateBattleUI();
      setTimeout(processNextEnemy, 850);
      return;
    }

    // 0. ダメージチャレンジ20ターン目：マインドブラスト強制終了
    if (battle.stage.isDamageChallenge && battle.turnCount >= battle.stage.maxTurns) {
      setLog(`${enemy.name}の「マインドブラスト」！！ フィールドから弾き飛ばされ、バトルが終了した！`);
      updateBattleUI();
      setTimeout(() => {
        finishDamageChallenge();
      }, 1500);
      return;
    }

    // 5ターンごとの予兆メッセージ（5T, 10T, 15T）
    const chargeHint = (battle.stage.isDamageChallenge && battle.turnCount % 5 === 0)
      ? " 【⚠️ 星野は魔力を溜めている…】"
      : "";

    const action = enemy.nextAction;
    let rawDmg = Math.floor(enemy.atk * action.mult);
    if (enemy.atkDownTurns > 0) rawDmg = Math.floor(rawDmg * 0.7);

    // 1. 幻惑状態（敵が幻惑状態の敵を攻撃する）
    const charmedTarget = battle.enemies.find(e => e.currentHp > 0 && e.charmTurns > 0);
    if (charmedTarget) {
      charmedTarget.currentHp -= rawDmg;
      setLog(enemy.name + "は幻惑に操られ、" + charmedTarget.name + "を攻撃！ " + rawDmg + " のダメージ！");
      updateBattleUI();
      setTimeout(processNextEnemy, 850);
      return;
    }

    // 2. 混乱状態（通常30%、耐性あり10%で発動）
    const confuseChance = enemy.confuseResist ? 0.10 : 0.30;
    if (enemy.confuseTurns > 0 && Math.random() < confuseChance) {
      const selfDmg = Math.max(10, Math.floor(enemy.atk * 0.5));
      enemy.currentHp -= selfDmg;

      if (battle.stage.isDamageChallenge) {
        battle.totalDamageDealt += selfDmg;
        enemy.currentHp = enemy.maxHp;
      }

      if (Math.random() < 0.5) {
        setLog(enemy.name + "は混乱で自身に " + selfDmg + " のダメージ！ しかし体勢を立て直した！");
        updateBattleUI();
      } else {
        setLog(enemy.name + "は混乱している！ 誤って自身に " + selfDmg + " のダメージを受け動けない！");
        updateBattleUI();
        setTimeout(processNextEnemy, 850);
        return;
      }
    }

    // 3-A. 溜め行動（警告メッセージを表示）
    if (action.type === "charge") {
      enemy.isCharging = true;
      const warnText = action.warn || "⚠️ 軽減を付与してダメージを防ごう！";
      setLog(enemy.name + "は「" + action.name + "」で膨大な魔力を溜めている！ " + warnText);
      updateBattleUI();
      setTimeout(processNextEnemy, 1200);
      return;
    }

    // 3-B. 軽減反射ギミック付き全体大ダメージ攻撃
    if (action.type === "all_reflectable") {
      // 溜めができていない場合は不発になる
      if (!enemy.isCharging) {
        setLog(enemy.name + "は「" + action.name + "」を放とうとしたが、魔力が溜まっておらず不発に終わった！");
        updateBattleUI();
        setTimeout(processNextEnemy, 1200);
        return;
      }

      enemy.isCharging = false;
      let msgs = [enemy.name + "の「" + action.name + "」！"];
      let totalReflectDmg = 0;

      battle.units.forEach(u => {
        if (u.currentHp <= 0) return;
        const hasReduction = u.buffs.shieldOnce || u.buffs.dmgCutSelf > 0 || u.buffs.dmgCutAll > 0;

        if (hasReduction) {
          if (u.buffs.shieldOnce) u.buffs.shieldOnce = false;
          const reflectDmg = Math.floor(rawDmg * 1.2);
          totalReflectDmg += reflectDmg;
          msgs.push(u.name + "は軽減バリアでダメージを無効化し、" + reflectDmg + "ダメージを反射！");

          // 実績「可愛くなれたよね？」：マナ(c004)でミラーリアの攻撃を反射
          if (u.id === "c004") {
            state.stats.cuteMana = true;
            saveGame();
          }

          // 実績「得意なんだよね、自爆」
          if (enemy.name === "管理音々") {
            state.stats.neonReflect = true;
            saveGame();
          }

        } else {
          msgs.push(applyDamageToUnit(u, rawDmg, "", enemy));
        }
      });

      if (totalReflectDmg > 0) {
        enemy.currentHp -= totalReflectDmg;
      }

      setLog(msgs.join(" "));
      updateBattleUI();
      setTimeout(processNextEnemy, 1200);
      return;
    }

    // 3-C. 通常の全体・単体攻撃（星野セイのスキル含む）
    enemy.isCharging = false;

    // 全体攻撃（触手 / 炎の精の招来 / 催眠の胞子）
    if (action.type === "all" || action.type === "all_mp_drain" || action.type === "all_sleep") {
      let msgs = [`${enemy.name}の「${action.name}」！`];
      battle.units.forEach(u => {
        if (u.currentHp > 0) {
          let extra = "";
          if (action.type === "all_mp_drain" && Math.random() < (action.drainChance || 0.3)) {
            u.currentMp = Math.max(0, u.currentMp - (action.mpDrain || 5));
            extra = `(MP-${action.mpDrain || 5})`;
          }
if (action.type === "all_sleep" && u.buffs.doping <= 0 && u.buffs.statusImmune <= 0 && u.sleepTurns <= 0 && !(u.ability.type === "chisato_passive" && u.currentMp > 0) && Math.random() < (action.sleepChance || 0.35)) {
            u.sleepTurns = 2;
            extra = "(睡眠付与！)";
          }
          msgs.push(applyDamageToUnit(u, rawDmg, "", enemy) + extra);
        }
      });
      setLog(msgs.join(" ") + chargeHint);
    } else {
      // 単体攻撃（近接戦闘(杖) / 射撃(グロック17) / 呪文《ビヤーキーの招来》）
      const currentAliveAllies = battle.units.filter(u => u.currentHp > 0);
      if (currentAliveAllies.length === 0) {
        processNextEnemy();
        return;
      }
      let candidates = currentAliveAllies.filter(u => u.buffs.taunt > 0);
      if (candidates.length === 0) {
        candidates = currentAliveAllies.filter(u => u.buffs.invisible <= 0);
      }
      if (candidates.length === 0) candidates = currentAliveAllies;

      // チサトのアビリティ「状態維持」：狙われやすくなる（70%の確率でターゲットを引き寄せる）
      const chisatoTarget = candidates.find(u => u.ability.type === "chisato_passive");
      if (chisatoTarget && Math.random() < 0.7) {
        candidates = [chisatoTarget];
      }

      let target = candidates[Math.floor(Math.random() * candidates.length)];
      let coverMsg = "";
      let isCovering = false;

      const mana = currentAliveAllies.find(u => u.ability.type === "cover" && u.id !== target.id);
      if (mana) {
        coverMsg = mana.name + "が" + target.name + "を庇った！ ";
        target = mana;
        isCovering = true;

        if (mana.id === "c004" && mana.buffs.invisible > 0) {
          state.stats.nurikabe = true;
          saveGame();
        }
      }

      if (action.type === "single_summon") {
        enemy.summonTurns = action.summonTurns || 3;
        coverMsg += "空からビヤーキーが招来された(3T追撃)！ ";
      }

      const res = applyDamageToUnit(target, rawDmg, `${enemy.name}の「${action.name}」！ ${coverMsg}`, enemy, isCovering);
      setLog(res + chargeHint);
    }

    // ビヤーキーの追撃処理（招来中なら敵行動の直後に追加攻撃）
    if (enemy.summonTurns > 0) {
      setTimeout(() => {
        const aliveNow = battle.units.filter(u => u.currentHp > 0);
        if (aliveNow.length > 0) {
          const followTarget = aliveNow[Math.floor(Math.random() * aliveNow.length)];
          const followDmg = Math.floor(enemy.atk * 0.6);
          const followRes = applyDamageToUnit(followTarget, followDmg, "🦇 ビヤーキーの追撃！ ", enemy);
          setLog(followRes);
          updateBattleUI();
        }
        setTimeout(processNextEnemy, 850);
      }, 850);
      return;
    }

    updateBattleUI();
    setTimeout(processNextEnemy, 850);
  }

  processNextEnemy();
}

function endEnemyTurnCleanup() {
  battle.turnCount = (battle.turnCount || 1) + 1;

  let riftLogs = [];
  battle.enemies.forEach(e => {
    if (e.currentHp > 0 && e.riftTurns > 0) {
      const slipDmg = e.riftDmg || 80;
      e.currentHp -= slipDmg;
      if (battle.stage.isDamageChallenge) {
        battle.totalDamageDealt += slipDmg;
        e.currentHp = e.maxHp;
      } else if (e.currentHp <= 0) {
        state.stats.yuuhiRiftKill = true;
        saveGame();
      }
      //実績「え、なにこれ痛ッ」
      if (e.name === "管理音々") {
        state.stats.neonRift = true;
        saveGame();
      }
      e.riftTurns--;
      riftLogs.push(`🩸 裂け目が ${e.name} を切り裂き ${slipDmg}ダメージ！`);
    }

    if (e.summonTurns > 0) e.summonTurns--;
    if (e.blindTurns > 0) e.blindTurns--;
    if (e.confuseTurns > 0) e.confuseTurns--;
    if (e.charmTurns > 0) e.charmTurns--;
    if (e.atkDownTurns > 0) e.atkDownTurns--;
    if (e.vulnTurns > 0) e.vulnTurns--;
    if (e.lostTurns > 0) e.lostTurns--;
    if (e.stunTurns > 0) e.stunTurns--;
    if (e.hyperEvadeTurns > 0) {
      e.hyperEvadeTurns--;
      if (e.hyperEvadeTurns <= 0) {
        e.evadeRate = 0;
        riftLogs.push(`⚡ ${e.name}の「超回避（99%）」が解除された！ 今なら攻撃が命中する！`);
      }
    }
    e.actionStep = (e.actionStep || 0) + 1;
    e.nextAction = pickNextEnemyAction(e, e.actionStep);
  });

  battle.units.forEach(u => {
    if (u.duetCd > 0) u.duetCd--;
    if (u.buffs.absEvade > 0) u.buffs.absEvade--;
    if (u.buffs.absHit > 0) u.buffs.absHit--;
    if (u.buffs.doping > 0) u.buffs.doping--;
    if (u.buffs.invisible > 0) u.buffs.invisible--;
    if (u.buffs.taunt > 0) u.buffs.taunt--;
    if (u.buffs.dmgCutSelf > 0) u.buffs.dmgCutSelf--;
    if (u.buffs.dmgCutAll > 0) u.buffs.dmgCutAll--;
    if (u.buffs.atkUp > 0) u.buffs.atkUp--;
    if (u.buffs.atkDown > 0) u.buffs.atkDown--;
    if (u.buffs.defDown > 0) u.buffs.defDown--;
    if (u.buffs.optimize > 0) u.buffs.optimize--;
    if (u.buffs.roseArmor > 0) u.buffs.roseArmor--;
    if (u.buffs.evadeUp > 0) u.buffs.evadeUp--;
    if (u.buffs.critSmallUp > 0) u.buffs.critSmallUp--;
    if (u.buffs.statusImmune > 0) u.buffs.statusImmune--;

    // 1. 魔法重奏「魔力循環」による全体MP10回復
    if (u.buffs.mpRegen > 0) {
      battle.units.forEach(a => {
        if (a.currentHp > 0) a.currentMp = Math.min(a.maxMp, a.currentMp + 10);
      });
      u.buffs.mpRegen--;
    }

    // 2. スキル1「全体維持」の維持コスト（毎ターンMP10消費）
    if (u.buffs.partyInvincible > 0) {
      if (u.currentMp >= 10) {
        u.currentMp -= 10;
        u.buffs.partyInvincible--;
      } else {
        u.currentMp = 0;
        u.buffs.partyInvincible = 0;
      }
    }

    // 3. アビリティ「状態維持」の維持コスト（毎ターンMP20消費、MP0で蓄積ダメージ受ける）
    if (u.ability.type === "chisato_passive" && u.currentHp > 0) {
      if (u.currentMp > 0) {
        u.currentMp = Math.max(0, u.currentMp - 20);
        if (u.currentMp === 0 && (u.storedDmg || 0) > 0) {
          u.currentHp = Math.max(0, u.currentHp - u.storedDmg);
          if (u.currentHp <= 0) {
            state.stats.chisatoBurstDown = true;
            saveGame();
          }
          setLog(`${u.name}のMPが尽きた！「状態維持」が解除され蓄積ダメージ ${u.storedDmg} を受けた！`);
          u.storedDmg = 0;
        }
      }
    }

    if (u.buffs.counter > 0) u.buffs.counter--;
  });

  if (typeof riftLogs !== "undefined" && riftLogs.length > 0) {
    setLog(riftLogs.join(" "));
  }
  updateBattleUI();

  // 裂け目などの継続ダメージで敵を全滅させた場合の勝利判定
  if (checkStageClear()) return;

  // 蓄積ダメージ等で味方が全滅していないかチェック
  if (battle.units.every(u => u.currentHp <= 0)) {
    setTimeout(() => {
      if (battle.stage.isDamageChallenge) {
        finishDamageChallenge(true);
      } else {
        alert("全滅してしまった……パーティを見直して再挑戦しよう！");
        showScreen("screen-home");
      }
    }, 1000);
    return;
  }

  // 生き残っている場合は1秒後に次のターンの味方行動へ進む
  setTimeout(() => {
    battle.turnIndex = -1;
    nextTurn();
  }, 1000);
}

function getGachaPool() {
  return CHARACTERS.filter(c => c.isGacha === true);
}

function renderGachaScreen() {
  const pool = getGachaPool();
  const resultDiv = document.getElementById("gacha-result");

  if (pool.length === 0) {
    resultDiv.innerHTML = '<div class="chara-card" style="max-width:260px; margin:0 auto; padding:16px;">' +
      '<div style="font-size:28px; margin-bottom:6px;">🚧</div>' +
      '<div style="font-weight:bold; font-size:13px; color:#8a3ffc;">新規魔法少女 準備中</div>' +
      '<div style="font-size:11px; color:#666; margin-top:6px;">' +
      'ガチャ限定キャラクターは今後のアップデートで追加予定です！<br>' +
      '今は初期メンバーの4人でクエストを進めよう！' +
      '</div></div>';
  } else {
    resultDiv.innerHTML = "";
  }
}

function pullGacha(times = 1) {
  const pool = CHARACTERS.filter(c => {
    if (!c.isGacha) return false;
    if (c.unlockStage && (state.clearedStage || 0) < c.unlockStage) return false;
    return true;
  });

  const cost = 100 * times;
  if (state.gems < cost) {
    return alert("魔導石が足りません！（必要: 💎" + cost + "）");
  }
  state.gems -= cost;

  state.stats.gachaCount = (state.stats.gachaCount || 0) + times;

  let results = [];
  for (let i = 0; i < times; i++) {
    const picked = pool[Math.floor(Math.random() * pool.length)];
    const isNew = !state.ownedIds.includes(picked.id);
    let outcome = "new";

    if (isNew) {
      state.ownedIds.push(picked.id);
      ensureCharProgress(picked.id);
      outcome = "new";
    } else {
      const p = ensureCharProgress(picked.id);
      if (p.awaken + p.dupes >= 5) {
        state.points += 10;
        outcome = "point";
      } else {
        p.dupes++;
        outcome = "dupe";
      }
    }
    results.push({ chara: picked, outcome: outcome });
  }

  saveGame();
  document.getElementById("gem-count").textContent = state.gems;

  const resultDiv = document.getElementById("gacha-result");

  if (times === 1) {
    const r = results[0];
    let tagText = "✨NEW!";
    if (r.outcome === "dupe") tagText = "✨覚醒素材 +1";
    if (r.outcome === "point") tagText = "🎫 交換ポイント +10P";

    resultDiv.innerHTML =
      '<div class="chara-card selected" style="max-width:260px; margin:0 auto;">' +
        '<div style="font-size:11px; font-weight:bold; color:#ff5ca8;">' + tagText + '</div>' +
        '<div style="margin:4px 0;">' + getCharaIcon(r.chara, 80) + '</div>' +
        '<div style="font-weight:bold; font-size:15px;">' + r.chara.name + '</div>' +
        '<div style="font-size:11px; color:#666; margin-top:4px;">特性: ' + r.chara.ability.name + '</div>' +
      '</div>';
  } else {
    let newCount = 0;
    let dupeCount = 0;
    let pointTotal = 0;

    const cardsHtml = results.map((r, idx) => {
      let tagText = "✨NEW!";
      let tagColor = "#ec4899";
      if (r.outcome === "dupe") {
        tagText = "覚醒素材+1";
        tagColor = "#8a3ffc";
        dupeCount++;
      } else if (r.outcome === "point") {
        tagText = "🎫 +10P";
        tagColor = "#d97706";
        pointTotal += 10;
      } else {
        newCount++;
      }

      return '<div class="gacha-mini-card">' +
        getCharaIcon(r.chara, 34) +
        '<div>' +
          '<div style="font-size:9px; font-weight:bold; color:' + tagColor + ';">' + (idx + 1) + '. ' + tagText + '</div>' +
          '<div style="font-weight:bold; font-size:11px;">' + r.chara.name + '</div>' +
        '</div>' +
      '</div>';
    }).join("");

    const summaryHtml =
      '<div style="background:#fff0f7; border:1px solid #ffc2e2; border-radius:8px; padding:6px; margin-bottom:8px; text-align:center; font-size:11px; font-weight:bold; color:#4a355c;">' +
        '新規: ' + newCount + '人 ／ 覚醒素材: ' + dupeCount + '個 ／ 変換: ' + pointTotal + 'P' +
      '</div>';

    resultDiv.innerHTML = summaryHtml + '<div class="gacha-grid-10">' + cardsHtml + '</div>';
    document.getElementById("gacha-modal-content").innerHTML = summaryHtml + '<div class="gacha-grid-10">' + cardsHtml + '</div>';
    document.getElementById("gacha-modal").style.display = "flex";
  }
}

function closeGachaModal() {
  document.getElementById("gacha-modal").style.display = "none";
}

const SHOP_EXP_CATALOG = [
  { itemId: "exp_s", cost: 10 },
  { itemId: "exp_m", cost: 30 },
  { itemId: "exp_l", cost: 80 }
];

const SHOP_CHARA_COST = 500;
const SHOP_TICKET_PACKS = [
  { count: 1, cost: 10, label: "1枚 (10P)" },
  { count: 5, cost: 40, label: "5枚 (40P)" },
  { count: 10, cost: 70, label: "10枚 (70P)" }
];

const FRAGMENT_SHOP_CATALOG = [
  { type: "chara", charId: "c006", name: "【限定】ゆき", emoji: "🩵", desc: "新規加入 / 覚醒素材+1", cost: 500 },
  { type: "item", itemId: "exp_s", name: "残留魔力(小)", emoji: "🔹", desc: "経験値 +50", cost: 10 },
  { type: "item", itemId: "exp_m", name: "残留魔力(中)", emoji: "🔷", desc: "経験値 +180", cost: 30 },
  { type: "item", itemId: "exp_l", name: "残留魔力(大)", emoji: "💎", desc: "経験値 +500", cost: 80 },
  { type: "gem", amount: 100, name: "魔導石 ×100", emoji: "💎", desc: "ガチャ1回分の魔導石", cost: 150 }
];

function renderShopScreen() {
  document.getElementById("shop-point-count").textContent = state.points || 0;
  document.getElementById("shop-fragment-count").textContent = state.magicFragments || 0;

  const remainAds = getRemainingAdCount();
  const adRemainEl = document.getElementById("ad-gem-remain");
  const adBtnEl = document.getElementById("btn-watch-ad");
  if (adRemainEl) adRemainEl.textContent = `本日の残り回数：あと ${remainAds} / 3 回（1回 💎500）`;
  if (adBtnEl) adBtnEl.disabled = remainAds <= 0;

  // 1. ポイント交換：スキップチケット
  const pointList = document.getElementById("shop-point-list");
  const ticketBtnsHtml = SHOP_TICKET_PACKS.map(pack => {
    const dis = (state.points || 0) < pack.cost ? "disabled" : "";
    return '<button class="btn-exchange pack" ' + dis + ' onclick="buySkipTicket(' + pack.count + ', ' + pack.cost + ')">' + pack.label + '</button>';
  }).join("");

  pointList.innerHTML =
    '<div class="shop-row">' +
      '<div><strong>🎫 スキップチケット</strong>（まとめ買いでお得！）<br><small>所持数: ' + (state.skipTickets || 0) + '枚</small></div>' +
      '<div class="shop-pack-btns">' + ticketBtnsHtml + '</div>' +
    '</div>';

  // 2. ポイント交換：キャラクター（500P・魔法の断片限定キャラと未解放キャラは除外）
  const charaList = document.getElementById("shop-chara-list");
  charaList.innerHTML = CHARACTERS.filter(c => {
    if (c.fragmentOnly) return false;
    if (c.unlockStage && (state.clearedStage || 0) < c.unlockStage) return false;
    return true;
  }).map(c => {
    const isOwned = state.ownedIds.includes(c.id);
    const p = isOwned ? ensureCharProgress(c.id) : { awaken: 0, dupes: 0 };
    const isMaxed = isOwned && (p.awaken + p.dupes >= 5);
    const statusText = !isOwned
      ? "未所持（新規加入）"
      : isMaxed
        ? "覚醒MAX（交換すると10P返還）"
        : "所持済（覚醒 " + p.awaken + "/5・素材 " + p.dupes + "）";
    const disabled = (state.points || 0) < SHOP_CHARA_COST || isMaxed ? "disabled" : "";

    return '<div class="shop-row">' +
      '<div style="display:flex; align-items:center; gap:8px;">' +
        getCharaIcon(c, 38) +
        '<div><strong>' + c.name + '</strong><br><small>' + statusText + '</small></div>' +
      '</div>' +
      '<button class="btn-exchange" ' + disabled + ' onclick="buyShopChara(\'' + c.id + '\')">' + SHOP_CHARA_COST + 'P で交換</button>' +
    '</div>';
  }).join("");

  // 3. 魔法の断片交換：限定キャラ・育成素材・魔導石
  const fragList = document.getElementById("shop-fragment-list");
  const currentFrags = state.magicFragments || 0;
  fragList.innerHTML = FRAGMENT_SHOP_CATALOG.map((entry, idx) => {
    let ownedText = "";
    let isMaxed = false;

     if (entry.type === "chara") {
      const isOwned = state.ownedIds.includes(entry.charId);
      const p = isOwned ? ensureCharProgress(entry.charId) : { awaken: 0, dupes: 0 };
      isMaxed = false; // 他キャラの汎用覚醒素材にも使えるため交換上限なし
      ownedText = !isOwned
        ? "未所持（新規加入）"
        : `所持済（覚醒 ${p.awaken}/5・汎用素材としても使用可: ${p.dupes}個）`;
    } else if (entry.type === "item") {
      ownedText = "所持数: " + ((state.items && state.items[entry.itemId]) || 0) + "個";
    } else if (entry.type === "gem") {
      ownedText = "現在所持: 💎" + state.gems;
    }

    const disabled = currentFrags < entry.cost || isMaxed ? "disabled" : "";
    const iconHtml = entry.type === "chara" ? getCharaIcon(getChara(entry.charId), 36) : "";

    return '<div class="shop-row" style="border-color:#fbcfe8;">' +
      '<div style="display:flex; align-items:center; gap:8px;">' +
        iconHtml +
        '<div><strong>' + entry.emoji + ' ' + entry.name + '</strong>（' + entry.desc + '）<br><small>' + ownedText + '</small></div>' +
      '</div>' +
      '<button class="btn-exchange" style="background:linear-gradient(90deg, #ec4899, #f59e0b);" ' + disabled + ' onclick="buyFragmentItem(' + idx + ')">✨' + entry.cost + '個 で交換</button>' +
    '</div>';
  }).join("");
}

function buySkipTicket(count, cost) {
  if ((state.points || 0) < cost) return;

  const ok = confirm(
    `【ポイント交換確認】\n\n` +
    `対象：🎫 スキップチケット ×${count}枚\n` +
    `消費ポイント：${cost}P（残り：${state.points - cost}P）\n\n` +
    `この内容で交換してよろしいですか？`
  );
  if (!ok) return;

  state.points -= cost;
  state.skipTickets = (state.skipTickets || 0) + count;
  saveGame();
  renderShopScreen();
}

function buyShopChara(charId) {
  if ((state.points || 0) < SHOP_CHARA_COST) return;
  const c = getChara(charId);
  if (!c) return;

  const isNew = !state.ownedIds.includes(charId);
  if (!isNew) {
    const p = ensureCharProgress(charId);
    if (p.awaken + p.dupes >= 5) return alert("すでに覚醒MAXです！");
  }

  const gainText = isNew ? "新規加入" : "覚醒素材 +1";
  const ok = confirm(
    `【キャラクター交換確認】\n\n` +
    `対象：${c.emoji} ${c.name}（${gainText}）\n` +
    `消費ポイント：${SHOP_CHARA_COST}P（残り：${state.points - SHOP_CHARA_COST}P）\n\n` +
    `この内容で交換してよろしいですか？`
  );
  if (!ok) return;

  if (!isNew) {
    const p = ensureCharProgress(charId);
    p.dupes++;
  } else {
    state.ownedIds.push(charId);
    ensureCharProgress(charId);
  }

  state.points -= SHOP_CHARA_COST;
  saveGame();
  alert("✨ 交換所で「" + c.name + "」を獲得しました！");
  renderShopScreen();
}

function buyFragmentItem(index) {
  const entry = FRAGMENT_SHOP_CATALOG[index];
  if (!entry || (state.magicFragments || 0) < entry.cost) return;

  if (entry.type === "chara") {
    // すでに覚醒MAXでも汎用素材としてストックできるように上限ブロックを削除
    const isOwned = state.ownedIds.includes(entry.charId);
    if (isOwned) {
      const p = ensureCharProgress(entry.charId);
      if (p.awaken + p.dupes >= 5) return alert("すでに覚醒MAXです！");
    }
  }

  const ok = confirm(
    `【魔法の断片 交換確認】\n\n` +
    `対象：${entry.emoji} ${entry.name}\n` +
    `消費：✨魔法の断片 ${entry.cost}個（残り：${state.magicFragments - entry.cost}個）\n\n` +
    `この内容で交換してよろしいですか？`
  );
  if (!ok) return;

  state.magicFragments -= entry.cost;

  if (entry.type === "chara") {
    const c = getChara(entry.charId);
    if (!state.ownedIds.includes(entry.charId)) {
      state.ownedIds.push(entry.charId);
      ensureCharProgress(entry.charId);
    } else {
      const p = ensureCharProgress(entry.charId);
      p.dupes++;
    }
    saveGame();
    alert("✨ 魔法の断片で限定キャラ「" + c.name + "」を獲得しました！");
    renderShopScreen();
    return;
  } else if (entry.type === "item") {
    state.items[entry.itemId] = (state.items[entry.itemId] || 0) + 1;
  } else if (entry.type === "gem") {
    state.gems += entry.amount;
    document.getElementById("gem-count").textContent = state.gems;
  }

  saveGame();
  renderShopScreen();
}

// ==========================================
// 育成・覚醒画面の処理
// ==========================================
function renderTrainScreen() {
  const itemBar = document.getElementById("train-item-bar");
  const list = document.getElementById("train-chara-list");
  if (!itemBar || !list) return;

  itemBar.innerHTML = EXP_ITEMS.map(item => {
    const count = (state.items && state.items[item.id]) || 0;
    return '<div>' + item.emoji + ' ' + item.name + '<br>所持: ' + count + '個</div>';
  }).join("");

  list.innerHTML = state.ownedIds.map(id => {
    const c = getChara(id);
    if (!c) return "";
    const st = getCharStats(c);
    const isMaxLv = st.lv >= st.maxLv;
    const yukiP = ensureCharProgress("c006");
    const yukiDupes = id !== "c006" ? (yukiP.dupes || 0) : 0;
    const totalAvailableDupes = st.dupes + yukiDupes;
    const canAwaken = st.awaken < 5 && totalAvailableDupes > 0;

    const expBtns = EXP_ITEMS.map(item => {
      const count = (state.items && state.items[item.id]) || 0;
      const disabled = count <= 0 || isMaxLv ? "disabled" : "";
      const shortName = item.name.replace("残留魔力", "");
      return '<button class="btn-exp" ' + disabled + ' onclick="useExpItem(\'' + id + '\', \'' + item.id + '\')">' +
        item.emoji + shortName + '(+' + item.exp + ')' +
      '</button>';
    }).join("");

    let awakenLabel = "覚醒MAX（上限Lv.100）";
    if (st.awaken < 5) {
      awakenLabel = id === "c006"
        ? `✨ 覚醒する（上限+10 / ゆき素材: ${st.dupes}）`
        : `✨ 覚醒する（上限+10 / 専用: ${st.dupes}・ゆき代用: ${yukiDupes}）`;
    }

    const totalOwnedItems = EXP_ITEMS.reduce((sum, item) => sum + ((state.items && state.items[item.id]) || 0), 0);
    const canBulk = totalOwnedItems > 0 && !isMaxLv;

    return '<div class="detail-card">' +
      '<div class="detail-header">' +
        '<span>' + getCharaIcon(c, 36) + ' ' + c.name + '</span>' +
        '<span style="margin-left:auto; color:#8a3ffc;">Lv.' + st.lv + ' / ' + st.maxLv + '（覚醒' + st.awaken + '段階）</span>' +
      '</div>' +
      '<div>HP:' + st.hp + ' / MP:' + st.mp + ' / 攻撃:' + st.atk + '</div>' +
      '<div style="font-size:10px; color:#666;">次のレベルまで: ' + (isMaxLv ? "MAX" : (st.nextExp - st.exp) + " EXP") + '</div>' +
      '<div class="train-actions">' + expBtns + '</div>' +
      '<button class="btn-bulk-exp" ' + (canBulk ? "" : "disabled") + ' onclick="bulkUseExpItems(\'' + id + '\')">⚡ 一括強化（上限までまとめて使用）</button>' +
      '<button class="btn-awaken" ' + (canAwaken ? "" : "disabled") + ' onclick="awakenChara(\'' + id + '\')">' + awakenLabel + '</button>' +
    '</div>';
  }).join("");
}

function useExpItem(charId, itemId) {
  const owned = (state.items && state.items[itemId]) || 0;
  if (owned <= 0) return;

  const c = getChara(charId);
  const p = ensureCharProgress(charId);
  const st = getCharStats(c);
  if (st.lv >= st.maxLv) return;

  const item = EXP_ITEMS.find(i => i.id === itemId);

  // 上限レベルに到達するまでに必要な最大個数を計算（無駄遣い防止）
  let remainTotalExp = 0;
  let tmpLv = p.lv;
  let tmpExp = p.exp;
  while (tmpLv < st.maxLv) {
    remainTotalExp += (tmpLv * 100) - tmpExp;
    tmpLv++;
    tmpExp = 0;
  }
  const neededMax = Math.ceil(remainTotalExp / item.exp);
  const maxUsable = Math.min(owned, neededMax);

  // 1. 個数の入力（初期値は1、上限まで必要な分が最大値）
  const input = prompt(
    `${item.emoji} ${item.name}（1個あたり +${item.exp} EXP）\n` +
    `現在の所持数：${owned}個（上限Lv.${st.maxLv}までに必要な最大数：${neededMax}個）\n\n` +
    `使用する個数を入力してください（1〜${maxUsable}）：`,
    "1"
  );

  if (input === null) return; // キャンセル時
  const count = parseInt(input, 10);

  if (isNaN(count) || count < 1 || count > maxUsable) {
    alert(`1〜${maxUsable} の間の半角数字を入力してください。`);
    return;
  }

  // 2. 使用後のレベル・経験値をシミュレーション
  let simLv = p.lv;
  let simExp = p.exp + item.exp * count;
  while (simLv < st.maxLv && simExp >= simLv * 100) {
    simExp -= simLv * 100;
    simLv++;
  }
  if (simLv >= st.maxLv) simExp = 0;

  // 3. 消費前の最終確認ダイアログ
  const ok = confirm(
    `【${c.name} の育成確認】\n\n` +
    `使用アイテム：${item.emoji} ${item.name} ×${count}個\n` +
    `レベル変化：Lv.${p.lv} → Lv.${simLv}${simLv >= st.maxLv ? "（上限到達！）" : ""}\n\n` +
    `この内容で消費してよろしいですか？`
  );

  if (!ok) return;

  // 4. 実際に消費して保存
  state.items[itemId] -= count;
  p.lv = simLv;
  p.exp = simExp;

  saveGame();
  renderTrainScreen();
}

function bulkUseExpItems(charId) {
  const c = getChara(charId);
  const p = ensureCharProgress(charId);
  const st = getCharStats(c);
  if (st.lv >= st.maxLv) return;

  // 仮のレベル・経験値でシミュレーションし、上限到達に必要な最小アイテム数を計算
  let simLv = p.lv;
  let simExp = p.exp;
  let usedCounts = { exp_s: 0, exp_m: 0, exp_l: 0 };

  // 大 → 中 → 小 の順で効率よく消費（オーバー分が少ない場合は小・中を優先）
  const order = ["exp_l", "exp_m", "exp_s"];

  for (const itemId of order) {
    const item = EXP_ITEMS.find(i => i.id === itemId);
    const available = (state.items && state.items[itemId]) || 0;

    for (let i = 0; i < available; i++) {
      if (simLv >= st.maxLv) break;

      // 残り必要経験値より大きいアイテムを使おうとした場合、小さいアイテムで足りるならスキップ
      let remainTotalExp = 0;
      let tmpLv = simLv;
      let tmpExp = simExp;
      while (tmpLv < st.maxLv) {
        remainTotalExp += (tmpLv * 100) - tmpExp;
        tmpLv++;
        tmpExp = 0;
      }
      if (itemId === "exp_l" && remainTotalExp <= 360 && ((state.items.exp_m || 0) - usedCounts.exp_m) * 180 + ((state.items.exp_s || 0) - usedCounts.exp_s) * 50 >= remainTotalExp) {
        break;
      }
      if (itemId === "exp_m" && remainTotalExp <= 100 && ((state.items.exp_s || 0) - usedCounts.exp_s) * 50 >= remainTotalExp) {
        break;
      }

      usedCounts[itemId]++;
      simExp += item.exp;
      while (simLv < st.maxLv && simExp >= simLv * 100) {
        simExp -= simLv * 100;
        simLv++;
      }
      if (simLv >= st.maxLv) simExp = 0;
    }
  }

  const totalUsed = usedCounts.exp_s + usedCounts.exp_m + usedCounts.exp_l;
  if (totalUsed === 0) return alert("使用できる育成アイテムがありません！");

  // 確認メッセージの組み立て
  let detailLines = [];
  EXP_ITEMS.forEach(item => {
    if (usedCounts[item.id] > 0) {
      detailLines.push(`・${item.emoji} ${item.name} ×${usedCounts[item.id]}個`);
    }
  });

  const ok = confirm(
    `【${c.name} の一括強化確認】\n\n` +
    `レベル変化：Lv.${p.lv} → Lv.${simLv}${simLv >= st.maxLv ? "（上限到達！）" : ""}\n\n` +
    `消費するアイテム：\n` +
    detailLines.join("\n") + `\n\n` +
    `この内容で一括使用しますか？`
  );

  if (!ok) return;

  // 実際に消費して反映
  EXP_ITEMS.forEach(item => {
    state.items[item.id] = (state.items[item.id] || 0) - usedCounts[item.id];
  });
  p.lv = simLv;
  p.exp = simExp;

  saveGame();
  renderTrainScreen();
}

function awakenChara(charId) {
  const c = getChara(charId);
  const p = ensureCharProgress(charId);
  if (p.awaken >= 5) return;

  const yukiP = ensureCharProgress("c006");
  const hasOwnDupe = p.dupes > 0;
  const hasYukiDupe = charId !== "c006" && yukiP.dupes > 0;

  if (!hasOwnDupe && !hasYukiDupe) return;

  if (hasOwnDupe) {
    const ok = confirm(`【覚醒確認】\n\n「${c.name}」の覚醒素材を1個消費して、レベル上限を+10解放しますか？`);
    if (!ok) return;
    p.dupes--;
  } else {
    const ok = confirm(
      `【汎用覚醒（ゆき素材使用）確認】\n\n` +
      `「${c.name}」の専用素材がないため、\n` +
      `🩵「ゆき」の覚醒素材を1個消費（残り: ${yukiP.dupes - 1}個）して覚醒します。\n\n` +
      `よろしいですか？`
    );
    if (!ok) return;
    yukiP.dupes--;
  }

  p.awaken++;
  saveGame();
  alert(`✨ ${c.name} の覚醒成功！（現在 ${p.awaken}/5段階・上限Lv.${50 + p.awaken * 10}）`);
  renderTrainScreen();
}

function openUnitDetail(index) {
  if (!battle || !battle.units[index]) return;
  const u = battle.units[index];

  let currentAtk = u.battleAtk;
  if (u.buffs.doping > 0) currentAtk = Math.floor(currentAtk * 1.7);
  if (u.buffs.atkUp > 0) currentAtk = Math.floor(currentAtk * 1.35);
  if (u.buffs.atkDown > 0) currentAtk = Math.floor(currentAtk * 0.75);

  let activeEffects = [];
  if (u.sleepTurns > 0) activeEffects.push("睡眠(残" + u.sleepTurns + "T)");
  if (u.buffs.absEvade > 0) activeEffects.push("絶対回避(残" + u.buffs.absEvade + "T)");
  if (u.buffs.absHit > 0) activeEffects.push("絶対命中(残" + u.buffs.absHit + "T)");
  if (u.buffs.doping > 0) activeEffects.push("攻撃大幅UP＆不眠(残" + u.buffs.doping + "T)");
  if (u.buffs.atkUp > 0) activeEffects.push("攻撃UP(残" + u.buffs.atkUp + "T)");
  if (u.buffs.invisible > 0) activeEffects.push("不可視(残" + u.buffs.invisible + "T)");
  if (u.buffs.taunt > 0) activeEffects.push("注目(残" + u.buffs.taunt + "T)");
  if (u.buffs.shieldOnce) activeEffects.push("盾構え(次ダメージ軽減)");
  if (u.buffs.dmgCutSelf > 0) activeEffects.push("ダメージ軽減(残" + u.buffs.dmgCutSelf + "T)");
  if (u.buffs.dmgCutAll > 0) activeEffects.push("全体ダメージ軽減(残" + u.buffs.dmgCutAll + "T)");
  if (u.buffs.atkDown > 0) activeEffects.push("攻撃DOWN(残" + u.buffs.atkDown + "T)");
  if (u.buffs.defDown > 0) activeEffects.push("防御DOWN(残" + u.buffs.defDown + "T)");
  if (u.buffs.optimize > 0) activeEffects.push("処理アルゴリズム：最適化(残" + u.buffs.optimize + "T)");
  if (u.buffs.counter > 0) activeEffects.push("カウンター待機(残" + u.buffs.counter + "T)");
  if (u.buffs.partyInvincible > 0) activeEffects.push("全体維持・無敵発動中(残" + u.buffs.partyInvincible + "T)");
  if (u.buffs.mpRegen > 0) activeEffects.push("魔力循環・毎TMP+10(残" + u.buffs.mpRegen + "T)");
  if (u.buffs.roseArmor > 0) activeEffects.push("薔薇の鎧・被弾反射(残" + u.buffs.roseArmor + "T)");
  if (u.ability.type === "chisato_passive") {
    activeEffects.push("状態維持・蓄積ダメージ: " + (u.storedDmg || 0));
  }

  const effectText = activeEffects.length > 0 ? activeEffects.join(" / ") : "なし";
  const duetHtml = u.duetSkill
    ? "<div><strong>魔法重奏:</strong> " + u.duetSkill.name + " [MP" + u.duetSkill.mpCost + "] - " + u.duetSkill.desc + "</div>"
    : "";

  document.getElementById("unit-detail-content").innerHTML =
    '<div style="display:flex; align-items:center; gap:10px; border-bottom:2px solid #f3e8ff; padding-bottom:8px; margin-bottom:8px;">' +
      getCharaIcon(u, 48) +
      '<div>' +
        '<div style="font-size:16px; font-weight:bold; color:#8a3ffc;">' + u.name + '（Lv.' + (u.lv || 1) + '）</div>' +
        '<div>HP: ' + Math.max(0, u.currentHp) + ' / ' + u.maxHp + '　MP: ' + u.currentMp + ' / ' + u.maxMp + '</div>' +
        '<div>現在攻撃力: ' + currentAtk + '（会心率: ' + u.battleCrit + '%）</div>' +
      '</div>' +
    '</div>' +
    '<div style="background:#fff0f7; padding:6px 8px; border-radius:8px; margin-bottom:8px; color:#b91c1c; font-weight:bold;">' +
      '【発動中の効果】<br><span style="color:#4a355c; font-weight:normal;">' + effectText + '</span>' +
    '</div>' +
    '<div><strong>通常:</strong> ' + u.normal.name + '（' + u.normal.desc + '）</div>' +
    '<div><strong>スキル1:</strong> ' + u.skill1.name + ' [MP' + u.skill1.mpCost + '] - ' + u.skill1.desc + '</div>' +
    '<div><strong>スキル2:</strong> ' + u.skill2.name + ' [MP' + u.skill2.mpCost + '] - ' + u.skill2.desc + '</div>' +
    duetHtml +
    '<div><strong>アビリティ:</strong> ' + u.ability.name + '（' + u.ability.desc + '）</div>';

  document.getElementById("unit-detail-modal").style.display = "flex";
}

function closeUnitDetail() {
  document.getElementById("unit-detail-modal").style.display = "none";
}

// ==========================================
// 実績（ミッション）画面の処理
// ==========================================
function renderAchieveScreen() {
  const list = document.getElementById("achieve-list");
  if (!list) return;

  // 未受取の達成済み実績を一番上に並べる
  const sorted = [...ACHIEVEMENTS].sort((a, b) => {
    const aClaimed = state.claimedAchievements.includes(a.id);
    const bClaimed = state.claimedAchievements.includes(b.id);
    const aDone = a.check(state);
    const bDone = b.check(state);
    const aScore = aClaimed ? 2 : (aDone ? 0 : 1);
    const bScore = bClaimed ? 2 : (bDone ? 0 : 1);
    return aScore - bScore;
  });

  list.innerHTML = sorted.map(ach => {
    const isClaimed = state.claimedAchievements.includes(ach.id);
    const isDone = ach.check(state);

    let rowClass = "achieve-row";
    let btnHtml = '<button class="btn-claim" disabled>未達成</button>';

    if (isClaimed) {
      rowClass += " claimed";
      btnHtml = '<button class="btn-claim" disabled>受取済</button>';
    } else if (isDone) {
      rowClass += " ready";
      btnHtml = '<button class="btn-claim" onclick="claimAchievement(\'' + ach.id + '\')">💎' + ach.reward + ' 受取</button>';
    }

    const isUnlocked = ach.check(state);
    const isTitleHidden = !isUnlocked && ach.hideTitle;
    const isDescHidden = !isUnlocked && ach.secret;

    const displayTitle = isTitleHidden ? "？？？" : ach.title;
    const displayDesc = isDescHidden ? "？？？" : ach.desc;

    return '<div class="' + rowClass + '">' +
      '<div>' +
        '<strong>' + displayTitle + '</strong>（報酬: 💎' + ach.reward + '）<br>' +
        '<small>' + displayDesc + '</small>' +
      '</div>' +
      btnHtml +
    '</div>';
  }).join("");
}

function claimAchievement(achId) {
  const ach = ACHIEVEMENTS.find(a => a.id === achId);
  if (!ach || state.claimedAchievements.includes(achId) || !ach.check(state)) return;

  state.claimedAchievements.push(achId);
  state.gems += ach.reward;
  saveGame();

  document.getElementById("gem-count").textContent = state.gems;
  alert("🏆 実績「" + ach.title + "」達成！\n魔導石 💎" + ach.reward + " を受け取りました！");
  renderAchieveScreen();
}

function skipTrainDungeon(trainId, times) {
  const td = TRAIN_DUNGEONS.find(t => t.id === trainId);
  if (!td || !state.clearedTrainDungeons.includes(trainId)) return;

  if ((state.skipTickets || 0) < times) {
    return alert("スキップチケットが足りません！（必要: " + times + "枚）");
  }

  state.skipTickets -= times;
  const item = EXP_ITEMS.find(i => i.id === td.dropItemId);
  const gained = td.dropCount * times;
  state.items[item.id] = (state.items[item.id] || 0) + gained;
  saveGame();

  alert(
    `⚡ スキップ完了（チケット${times}枚消費）！\n` +
    `${item.emoji} ${item.name} ×${gained} を獲得！（所持: ${state.items[item.id]}個）\n` +
    `残りチケット: ${state.skipTickets}枚`
  );
  renderStages(); openQuestCategory('train');
}

function checkNewAchievements() {
  if (typeof ACHIEVEMENTS === "undefined") return;
  if (!state.notifiedAchievements) state.notifiedAchievements = [];

  ACHIEVEMENTS.forEach(ach => {
    if (!state.notifiedAchievements.includes(ach.id) && ach.check(state)) {
      state.notifiedAchievements.push(ach.id);
      showAchievementToast(ach);
    }
  });
}

function showAchievementToast(ach) {
  const container = document.getElementById("toast-container");
  if (!container) return;

  const toast = document.createElement("div");
  toast.className = "achieve-toast";
  toast.innerHTML =
    '<div class="achieve-toast-title">🏆 実績達成！「' + ach.title + '」</div>' +
    '<div>' + ach.desc + '（報酬: 💎' + ach.reward + '）</div>';

  container.appendChild(toast);

  // 3.5秒後に自動で消去
  setTimeout(() => {
    toast.style.transition = "opacity 0.4s";
    toast.style.opacity = "0";
    setTimeout(() => toast.remove(), 400);
  }, 3500);
}

function finishDamageChallenge(isWiped = false) {
  const dmg = battle.totalDamageDealt || 0;
  // 与えたダメージに応じた「魔法の断片」獲得量計算
  let earnedFragments = 10 + Math.floor(dmg / 100) * 5;
  if (dmg >= 5000) earnedFragments += 100;
  else if (dmg >= 3000) earnedFragments += 50;
  else if (dmg >= 1500) earnedFragments += 20;

  state.magicFragments = (state.magicFragments || 0) + earnedFragments;
  saveGame();

  const headerText = isWiped
    ? "🌌 パーティが全滅したためチャレンジ終了！ 🌌"
    : "🌌 20ターン経過！ダメージチャレンジ終了！ 🌌";

  alert(
    `${headerText}\n\n` +
    `🔥 累計ダメージ：${dmg.toLocaleString()}\n` +
    `✨ 獲得「魔法の断片」：+${earnedFragments} 個\n` +
    `（現在の所持数：${state.magicFragments} 個）`
  );
  showScreen("screen-stage");
}

function startGameFromTitle() {
  showScreen("screen-home");
}

const AD_IMAGES = ["images/ad1.png", "images/ad2.png", "images/ad3.png", "images/ad4.png"];
let adCountdownTimer = null;

function getTodayDateStr() {
  const d = new Date();
  return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
}

function getRemainingAdCount() {
  const today = getTodayDateStr();
  if (!state.adWatch || state.adWatch.date !== today) {
    state.adWatch = { date: today, count: 0 };
  }
  return Math.max(0, 3 - state.adWatch.count);
}

function openAdModal() {
  if (getRemainingAdCount() <= 0) {
    return alert("本日の広告視聴上限（3回）に達しました！また明日お試しください。");
  }

  // 2種類のPNG画像からランダムで1枚選択（URLリンクなし）
  const pickedImg = AD_IMAGES[Math.floor(Math.random() * AD_IMAGES.length)];
  const frame = document.querySelector(".ad-image-frame");
  if (frame) {
    frame.innerHTML = `<img src="${pickedImg}" alt="広告画像" style="width:100%; border-radius:10px; display:block;" onerror="this.style.display='none'; this.parentElement.innerHTML='<div style=padding:40px;background:#f3e8ff;border-radius:10px;font-weight:bold;color:#8a3ffc;>✨ 魔法少女ミラクル☆メモリア ✨<br>CM再生中…</div>';">`;
  }

  const timerText = document.getElementById("ad-timer-text");
  const claimBtn = document.getElementById("btn-ad-claim");
  let sec = 5;

  timerText.textContent = `報酬受け取りまであと ${sec} 秒…`;
  claimBtn.disabled = true;
  claimBtn.textContent = `💎500 を受け取る（${sec}）`;
  document.getElementById("ad-modal").style.display = "flex";

  if (adCountdownTimer) clearInterval(adCountdownTimer);
  adCountdownTimer = setInterval(() => {
    sec--;
    if (sec > 0) {
      timerText.textContent = `報酬受け取りまであと ${sec} 秒…`;
      claimBtn.textContent = `💎500 を受け取る（${sec}）`;
    } else {
      clearInterval(adCountdownTimer);
      adCountdownTimer = null;
      timerText.textContent = "✨ 視聴完了！報酬を受け取れます";
      claimBtn.textContent = "💎500 を受け取る";
      claimBtn.disabled = false;
    }
  }, 1000);
}

function claimAdReward() {
  if (getRemainingAdCount() <= 0) return;

  state.adWatch.count++;
  state.gems += 500;
  saveGame();

  document.getElementById("ad-modal").style.display = "none";
  alert(`🎉 広告視聴報酬として 魔導石 💎500 を獲得しました！（本日の残り: ${getRemainingAdCount()}回）`);
  renderShopScreen();
}

function ensureProfile() {
  if (!state.profile) {
    state.profile = {
      name: "プレイヤー",
      iconId: state.ownedIds[0] || "c001",
      word1: "駆け出し",
      particle: "の",
      word2: "魔法少女"
    };
  }
  return state.profile;
}

function getUnlockedTitleWords() {
  const words = TITLE_WORDS.filter(item => {
    if (!item.reqAch) return true;
    const ach = ACHIEVEMENTS.find(a => a.id === item.reqAch);
    return ach ? ach.check(state) : false;
  }).map(item => item.word);

  return [...new Set(words)];
}

function renderProfileScreen() {
  const prof = ensureProfile();
  const unlockedWords = getUnlockedTitleWords();

  // 名前入力欄の反映
  const nameInput = document.getElementById("profile-name-input");
  if (nameInput) nameInput.value = prof.name;

  // 称号プルダウン（単語1・助詞・単語2）の構築
  const w1Sel = document.getElementById("profile-word1");
  const pSel = document.getElementById("profile-particle");
  const w2Sel = document.getElementById("profile-word2");

  if (w1Sel && w2Sel && pSel) {
    const optionsHtml = unlockedWords.map(w => `<option value="${w}">${w}</option>`).join("");
    w1Sel.innerHTML = optionsHtml;
    w2Sel.innerHTML = optionsHtml;

    w1Sel.value = unlockedWords.includes(prof.word1) ? prof.word1 : unlockedWords[0];
    pSel.value = prof.particle !== undefined ? prof.particle : "の";
    w2Sel.value = unlockedWords.includes(prof.word2) ? prof.word2 : unlockedWords[1] || unlockedWords[0];
  }

  // 所持キャラクターのアイコン選択一覧
  const iconListEl = document.getElementById("profile-icon-list");
  if (iconListEl) {
    iconListEl.innerHTML = state.ownedIds.map(id => {
      const c = getChara(id);
      if (!c) return "";
      const selected = prof.iconId === id ? "selected" : "";
      return `
        <div class="profile-icon-option ${selected}" onclick="selectProfileIcon('${id}')">
          <div style="display:flex; justify-content:center; margin-bottom:2px;">${getCharaIcon(c, 40)}</div>
          <div>${c.name}</div>
        </div>
      `;
    }).join("");
  }

  refreshProfilePreview();
}

function refreshProfilePreview() {
  const prof = ensureProfile();
  const iconChara = getChara(prof.iconId) || getChara(state.ownedIds[0]) || CHARACTERS[0];
  const iconWrap = document.getElementById("profile-preview-icon");
  if (iconWrap) iconWrap.innerHTML = getCharaIcon(iconChara, 62);

  const titleEl = document.getElementById("profile-preview-title");
  if (titleEl) {
    const pText = prof.particle ? ` ${prof.particle} ` : "";
    titleEl.textContent = `${prof.word1}${pText}${prof.word2}`;
  }

  const nameEl = document.getElementById("profile-preview-name");
  if (nameEl) nameEl.textContent = prof.name || "プレイヤー";

  const statsEl = document.getElementById("profile-preview-stats");
  if (statsEl) {
    const achievedCount = ACHIEVEMENTS.filter(a => a.check(state)).length;
    statsEl.textContent = `クリア: 第${state.clearedStage || 0}話 / 仲間: ${state.ownedIds.length}人 / 実績: ${achievedCount}個`;
  }
}

function updateProfileName(val) {
  const prof = ensureProfile();
  prof.name = val.trim() || "プレイヤー";
  saveGame();
  refreshProfilePreview();
}

function updateProfileTitle() {
  const prof = ensureProfile();
  const w1 = document.getElementById("profile-word1");
  const p = document.getElementById("profile-particle");
  const w2 = document.getElementById("profile-word2");
  if (w1) prof.word1 = w1.value;
  if (p) prof.particle = p.value;
  if (w2) prof.word2 = w2.value;
  saveGame();
  refreshProfilePreview();
}

function selectProfileIcon(charId) {
  const prof = ensureProfile();
  prof.iconId = charId;
  saveGame();
  renderProfileScreen();
}

loadGame();
showScreen("screen-title");
