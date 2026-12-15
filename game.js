const INITIAL_CHARA_IDS = ["c001", "c002", "c003", "c004"];

let state = {
  gems: 300,
  points: 0,
  ownedIds: [...INITIAL_CHARA_IDS],
  partyIds: [...INITIAL_CHARA_IDS],
  clearedStage: 0
};

let battle = null;
let pendingAction = null;

function saveGame() {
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
  if (!state.claimedAchievements) state.claimedAchievements = [];
  if (!state.stats) state.stats = { gachaCount: 0, duetCount: 0 };
  if (!state.clearedTrainDungeons) state.clearedTrainDungeons = [];
  if (state.skipTickets === undefined) state.skipTickets = 5;

  INITIAL_CHARA_IDS.forEach(id => {
    if (!state.ownedIds.includes(id)) {
      state.ownedIds.push(id);
    }
    ensureCharProgress(id);
  });
}

function showScreen(screenId) {
  document.querySelectorAll(".screen").forEach(s => s.classList.remove("active"));
  document.getElementById(screenId).classList.add("active");
  document.getElementById("gem-count").textContent = state.gems;

  if (screenId === "screen-home") renderHome();
  if (screenId === "screen-stage") renderStages();
  if (screenId === "screen-party") renderPartyEdit();
  if (screenId === "screen-gacha") renderGachaScreen();
  if (screenId === "screen-train") renderTrainScreen();
  if (screenId === "screen-shop") renderShopScreen();
  if (screenId === "screen-achieve") renderAchieveScreen();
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
function renderStages() {
  const list = document.getElementById("stage-list");
  list.innerHTML = STAGES.map(st => {
    const unlocked = st.id <= state.clearedStage + 1;
    const btnAttr = unlocked ? `onclick="startBattle(${st.id}, false)"` : "disabled";
    const btnText = unlocked ? "出撃" : "未解放";
    const enemyNames = st.enemies.map(e => e.name).join("・");
    const recHtml = st.recommended
      ? `<div style="font-size:11px; color:#ff5ca8; font-weight:bold; margin-top:2px;">✨ 推奨キャラ：${st.recommended}</div>`
      : "";

    return `<div class="stage-item">
      <div>
        <strong>${st.name}</strong>${recHtml}
        <small>敵: ${enemyNames} / 報酬: 💎${st.reward}</small>
      </div>
      <button class="btn-main" style="padding:8px 14px; font-size:13px;" ${btnAttr}>${btnText}</button>
    </div>`;
  }).join("");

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
    enemies: st.enemies.map((e, idx) => ({
      ...e,
      uid: idx,
      maxHp: e.hp,
      currentHp: e.hp,
      blindTurns: 0,
      confuseTurns: 0,
      charmTurns: 0,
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
          dmgCutAll: 0
        },
        sleepTurns: 0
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
    const pct = Math.max(0, (e.currentHp / e.maxHp) * 100);

    let intentHtml = "";
    if (e.currentHp > 0 && e.nextAction) {
      if (e.isCharging) {
        intentHtml = `<div class="enemy-intent" style="background:#fee2e2; color:#b91c1c; border-color:#ef4444;">⚠️ 次ターン大技発動！軽減を貼ろう！</div>`;
      } else if (hasForesight) {
        const typeText = e.nextAction.type === "charge"
          ? "溜め"
          : (e.nextAction.type === "all" || e.nextAction.type === "all_reflectable") ? "全体" : "単体";
        intentHtml = `<div class="enemy-intent">🕰️ ${e.nextAction.name}(${typeText})</div>`;
      }
    }

    let eTags = [];
    if (e.dmgCut > 0) eTags.push('<span class="tag buff">ダメカット' + Math.round(e.dmgCut * 100) + '%</span>');
    if (e.immuneCharm) eTags.push('<span class="tag">幻惑無効</span>');
    if (e.confuseResist) eTags.push('<span class="tag">混乱耐性</span>');
    if (e.blindTurns > 0) eTags.push('<span class="tag debuff">認識不可(' + e.blindTurns + ')</span>');
    if (e.confuseTurns > 0) eTags.push('<span class="tag debuff">混乱(' + e.confuseTurns + ')</span>');
    if (e.charmTurns > 0) eTags.push('<span class="tag debuff">幻惑(' + e.charmTurns + ')</span>');

    return `<div class="enemy-card ${dead}">
      ${intentHtml}
      <div class="enemy-name">${e.name}</div>
      <div class="status-tags">${eTags.join("")}</div>
      <div class="enemy-emoji">${e.emoji}</div>
      <div class="bar-bg"><div class="bar-fill enemy-fill" style="width:${pct}%"></div></div>
      <div class="bar-text">${Math.max(0, e.currentHp)}/${e.maxHp}</div>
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
    if (u.sleepTurns > 0) tags.push(`<span class="tag debuff">睡眠(${u.sleepTurns})</span>`);
    if (u.buffs.absEvade > 0) tags.push(`<span class="tag buff">絶対回避</span>`);
    if (u.buffs.absHit > 0) tags.push(`<span class="tag buff">絶対命中</span>`);
    if (u.buffs.doping > 0) {
      tags.push(`<span class="tag buff">攻撃UP</span>`);
      tags.push(`<span class="tag buff">不眠</span>`);
    }
    if (u.buffs.invisible > 0) tags.push(`<span class="tag buff">不可視</span>`);
    if (u.buffs.taunt > 0) tags.push(`<span class="tag buff">注目</span>`);
    if (u.buffs.shieldOnce || u.buffs.dmgCutSelf > 0 || u.buffs.dmgCutAll > 0) {
      tags.push(`<span class="tag buff">軽減</span>`);
    }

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
  if (!battle || battle.busy) return;
  const u = battle.units[battle.turnIndex];
  if (!u || u.currentHp <= 0) return;

  const aliveEnemies = battle.enemies.filter(e => e.currentHp > 0);

  if (key === "normal") {
    if (u.normal.type === "shield_guard" || aliveEnemies.length === 1) {
      executeAction(u, "normal", aliveEnemies[0] || null);
    } else {
      pendingAction = { unit: u, key: "normal", targetType: "enemy" };
      showTargetSelector(u.normal.name, "enemy");
    }
    return;
  }

  const skill = u[key];
  const usesLeft = u.usesLeft[key] !== undefined ? u.usesLeft[key] : 999;
  const cdLeft = key === "duetSkill" ? u.duetCd : 0;
  if (u.currentMp < skill.mpCost || usesLeft <= 0 || cdLeft > 0) return;

  if (skill.target === "ally") {
    pendingAction = { unit: u, key: key, targetType: "ally" };
    showTargetSelector(skill.name, "ally");
  } else if ((skill.target === "enemy" || key === "duetSkill") && aliveEnemies.length > 1) {
    pendingAction = { unit: u, key: key, targetType: "enemy" };
    showTargetSelector(skill.name, "enemy");
  } else {
    executeAction(u, key, aliveEnemies[0] || null);
  }
}

function showTargetSelector(skillName, type) {
  document.getElementById("command-panel").style.display = "none";
  const selector = document.getElementById("target-selector");
  selector.style.display = "block";
  document.getElementById("target-prompt").textContent = `「${skillName}」の対象を選択`;

  const btns = document.getElementById("target-buttons");
  if (type === "ally") {
    btns.innerHTML = battle.units.map((ally, idx) => {
      if (ally.currentHp <= 0) return "";
      return `<button class="target-btn" onclick="selectTarget(${idx})">${ally.emoji} ${ally.name}</button>`;
    }).join("");
  } else {
    btns.innerHTML = battle.enemies.map((enemy, idx) => {
      if (enemy.currentHp <= 0) return "";
      return `<button class="target-btn" onclick="selectTarget(${idx})">${enemy.emoji} ${enemy.name}</button>`;
    }).join("");
  }
}

function cancelTarget() {
  pendingAction = null;
  document.getElementById("target-selector").style.display = "none";
  document.getElementById("command-panel").style.display = "block";
}

function selectTarget(idx) {
  if (!pendingAction) return;
  const { unit, key, targetType } = pendingAction;
  cancelTarget();
  const targetObj = targetType === "ally" ? battle.units[idx] : battle.enemies[idx];
  executeAction(unit, key, targetObj);
}

function calcDamage(attacker, power, targetEnemy) {
  let atk = attacker.battleAtk;
  if (attacker.buffs.doping > 0) atk = Math.floor(atk * 1.7);

  if (attacker.ability.type === "blind_killer" && targetEnemy && targetEnemy.blindTurns > 0) {
    atk = Math.floor(atk * 1.5);
  }
  if (attacker.ability.type === "charm_killer" && targetEnemy && targetEnemy.charmTurns > 0) {
    atk = Math.floor(atk * 1.5);
  }

  let dmg = Math.floor(atk * power);
  const isCrit = Math.random() * 100 < attacker.battleCrit;
  if (isCrit) dmg = Math.floor(dmg * 1.5);

  // 敵のダメージカット適用（反射ダメージには影響しない）
  if (targetEnemy && targetEnemy.dmgCut > 0) {
    dmg = Math.floor(dmg * (1 - targetEnemy.dmgCut));
  }

  return { dmg, isCrit };
}

function executeAction(u, key, target) {
  battle.busy = true;

  if (key === "normal") {
    if (u.normal.type === "shield_guard") {
      u.currentMp = Math.min(u.maxMp, u.currentMp + 12);
      u.buffs.shieldOnce = true;
      setLog(`${u.name}は「${u.normal.name}」を構えた！ 次の被ダメージを軽減する！（MP+12）`);
    } else {
      u.currentMp = Math.min(u.maxMp, u.currentMp + 5);
      const res = calcDamage(u, u.normal.power, target);
      target.currentHp -= res.dmg;
      const critText = res.isCrit ? "（会心！）" : "";
      setLog(`${u.name}の「${u.normal.name}」！ ${target.name}に ${res.dmg}ダメージ${critText}！（MP+5）`);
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
    }
  }

  updateBattleUI();

  if (checkStageClear()) return;
  setTimeout(nextTurn, 850);
}

function checkStageClear() {
  if (battle.enemies.every(e => e.currentHp <= 0)) {
    setTimeout(() => {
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

      alert("ステージクリア！ 魔導石 💎" + battle.stage.reward + " を獲得！");
      state.gems += battle.stage.reward;
      if (battle.stage.id > state.clearedStage) state.clearedStage = battle.stage.id;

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

  battle.busy = false;
  updateBattleUI();
}

function applyDamageToUnit(unit, rawDmg, logPrefix, attackerEnemy, isCovering = false) {
  let evaded = false;
  let evadeMsg = "";

  if (unit.buffs.absEvade > 0) {
    evaded = true;
    evadeMsg = logPrefix + unit.name + "は絶対回避で攻撃をかわした！";
  } else if (attackerEnemy && attackerEnemy.blindTurns > 0 && Math.random() < 0.45) {
    evaded = true;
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
  if (unit.buffs.shieldOnce) {
    dmg = Math.floor(dmg * 0.5);
    unit.buffs.shieldOnce = false;
  }
  if (unit.buffs.dmgCutSelf > 0) dmg = Math.floor(dmg * 0.6);
  if (unit.buffs.dmgCutAll > 0) dmg = Math.floor(dmg * 0.65);

  unit.currentHp -= dmg;
  return logPrefix + unit.name + "に " + dmg + " のダメージ！";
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
          alert("全滅してしまった……パーティを見直して再挑戦しよう！");
          showScreen("screen-home");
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

    const action = enemy.nextAction;
    const rawDmg = Math.floor(enemy.atk * action.mult);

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
      // 自傷ダメージは敵の基本攻撃力の50%に固定（大技の倍率を乗せない）
      const selfDmg = Math.max(10, Math.floor(enemy.atk * 0.5));
      enemy.currentHp -= selfDmg;

      // 自傷しても50%の確率でそのまま行動を続行する（完全ハメ防止）
      if (Math.random() < 0.5) {
        setLog(enemy.name + "は混乱で自身に " + selfDmg + " のダメージ！ しかし体勢を立て直した！");
        updateBattleUI();
        // return せずそのまま下の攻撃処理へ進む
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

    // 3-C. 通常の全体・単体攻撃
    enemy.isCharging = false;
    if (action.type === "all") {
      let msgs = [enemy.name + "の「" + action.name + "」！"];
      battle.units.forEach(u => {
        if (u.currentHp > 0) {
          msgs.push(applyDamageToUnit(u, rawDmg, "", enemy));
        }
      });
      setLog(msgs.join(" "));
    } else {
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

      const res = applyDamageToUnit(target, rawDmg, enemy.name + "の「" + action.name + "」！ " + coverMsg, enemy, isCovering);
      setLog(res);
    }

    updateBattleUI();
    setTimeout(processNextEnemy, 850);
  }

  processNextEnemy();
}

function endEnemyTurnCleanup() {
  battle.enemies.forEach(e => {
    if (e.blindTurns > 0) e.blindTurns--;
    if (e.confuseTurns > 0) e.confuseTurns--;
    if (e.charmTurns > 0) e.charmTurns--;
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
  });

  battle.turnIndex = -1;
  nextTurn();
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
  const pool = getGachaPool();
  if (pool.length === 0) {
    alert("ガチャキャラクターは今後のアップデートで実装予定です！魔導石は大切に保管しておこう。");
    return;
  }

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

function renderShopScreen() {
  document.getElementById("shop-point-count").textContent = state.points;

  const itemList = document.getElementById("shop-item-list");
  itemList.innerHTML = SHOP_EXP_CATALOG.map(entry => {
    const item = EXP_ITEMS.find(i => i.id === entry.itemId);
    const owned = state.items[item.id] || 0;
    const disabled = state.points < entry.cost ? "disabled" : "";
    return '<div class="shop-row">' +
      '<div><strong>' + item.emoji + ' ' + item.name + '</strong>（' + item.desc + '）<br><small>所持数: ' + owned + '個</small></div>' +
      '<button class="btn-exchange" ' + disabled + ' onclick="buyShopItem(\'' + item.id + '\', ' + entry.cost + ')">' + entry.cost + 'P で交換</button>' +
    '</div>';
  }).join("");

  const ticketBtnsHtml = SHOP_TICKET_PACKS.map(pack => {
    const dis = state.points < pack.cost ? "disabled" : "";
    return '<button class="btn-exchange pack" ' + dis + ' onclick="buySkipTicket(' + pack.count + ', ' + pack.cost + ')">' + pack.label + '</button>';
  }).join("");

  itemList.innerHTML +=
    '<div class="shop-row">' +
      '<div><strong>🎫 スキップチケット</strong>（まとめ買いでお得！）<br><small>所持数: ' + (state.skipTickets || 0) + '枚</small></div>' +
      '<div class="shop-pack-btns">' + ticketBtnsHtml + '</div>' +
    '</div>';

  const charaList = document.getElementById("shop-chara-list");
  charaList.innerHTML = CHARACTERS.map(c => {
    const isOwned = state.ownedIds.includes(c.id);
    const p = isOwned ? ensureCharProgress(c.id) : { awaken: 0, dupes: 0 };
    const isMaxed = isOwned && (p.awaken + p.dupes >= 5);
    const statusText = !isOwned
      ? "未所持（新規加入）"
      : isMaxed
        ? "覚醒MAX（交換すると10P返還）"
        : "所持済（覚醒 " + p.awaken + "/5・素材 " + p.dupes + "）";
    const disabled = state.points < SHOP_CHARA_COST || isMaxed ? "disabled" : "";

    return '<div class="shop-row">' +
      '<div style="display:flex; align-items:center; gap:8px;">' +
        getCharaIcon(c, 38) +
        '<div><strong>' + c.name + '</strong><br><small>' + statusText + '</small></div>' +
      '</div>' +
      '<button class="btn-exchange" ' + disabled + ' onclick="buyShopChara(\'' + c.id + '\')">' + SHOP_CHARA_COST + 'P で交換</button>' +
    '</div>';
  }).join("");
}

function buyShopItem(itemId, cost) {
  if (state.points < cost) return;
  const item = EXP_ITEMS.find(i => i.id === itemId);
  if (!item) return;

  const ok = confirm(
    `【交換確認】\n\n` +
    `対象：${item.emoji} ${item.name} ×1個\n` +
    `消費ポイント：${cost}P（残り：${state.points - cost}P）\n\n` +
    `この内容で交換してよろしいですか？`
  );
  if (!ok) return;

  state.points -= cost;
  state.items[itemId] = (state.items[itemId] || 0) + 1;
  saveGame();
  renderShopScreen();
}

function buySkipTicket(count, cost) {
  if (state.points < cost) return;

  const ok = confirm(
    `【交換確認】\n\n` +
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
  if (state.points < SHOP_CHARA_COST) return;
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
    const canAwaken = st.awaken < 5 && st.dupes > 0;

    const expBtns = EXP_ITEMS.map(item => {
      const count = (state.items && state.items[item.id]) || 0;
      const disabled = count <= 0 || isMaxLv ? "disabled" : "";
      const shortName = item.name.replace("残留魔力", "");
      return '<button class="btn-exp" ' + disabled + ' onclick="useExpItem(\'' + id + '\', \'' + item.id + '\')">' +
        item.emoji + shortName + '(+' + item.exp + ')' +
      '</button>';
    }).join("");

    const awakenLabel = st.awaken >= 5
      ? "覚醒MAX（上限Lv.100）"
      : "✨ 覚醒する（上限+10 / 同キャラ所持: " + st.dupes + "）";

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
  const p = ensureCharProgress(charId);
  if (p.awaken >= 5 || p.dupes <= 0) return;
  p.dupes--;
  p.awaken++;
  saveGame();
  alert("覚醒成功！ レベル上限が +10 解放されました！");
  renderTrainScreen();
}

function openUnitDetail(index) {
  if (!battle || !battle.units[index]) return;
  const u = battle.units[index];

  let currentAtk = u.battleAtk;
  if (u.buffs.doping > 0) currentAtk = Math.floor(currentAtk * 1.7);

  let activeEffects = [];
  if (u.sleepTurns > 0) activeEffects.push("睡眠(残" + u.sleepTurns + "T)");
  if (u.buffs.absEvade > 0) activeEffects.push("絶対回避(残" + u.buffs.absEvade + "T)");
  if (u.buffs.absHit > 0) activeEffects.push("絶対命中(残" + u.buffs.absHit + "T)");
  if (u.buffs.doping > 0) activeEffects.push("攻撃大幅UP＆不眠(残" + u.buffs.doping + "T)");
  if (u.buffs.invisible > 0) activeEffects.push("不可視(残" + u.buffs.invisible + "T)");
  if (u.buffs.taunt > 0) activeEffects.push("注目(残" + u.buffs.taunt + "T)");
  if (u.buffs.shieldOnce) activeEffects.push("盾構え(次ダメージ軽減)");
  if (u.buffs.dmgCutSelf > 0) activeEffects.push("ダメージカット(残" + u.buffs.dmgCutSelf + "T)");
  if (u.buffs.dmgCutAll > 0) activeEffects.push("全体ダメージカット(残" + u.buffs.dmgCutAll + "T)");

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

    const isHidden = ach.secret && !isDone && !isClaimed;
    const displayTitle = (isHidden && ach.hideTitle) ? "？？？" : ach.title;
    const displayDesc = isHidden ? "？？？" : ach.desc;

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
  renderStages();
}

loadGame();
showScreen("screen-home");
