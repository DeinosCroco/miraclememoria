const INITIAL_CHARA_IDS = ["c001", "c002", "c003", "c004"];

let state = {
  gems: 300,
  ownedIds: [...INITIAL_CHARA_IDS],
  partyIds: [...INITIAL_CHARA_IDS],
  clearedStage: 0
};

let battle = null;
let pendingAction = null;

function saveGame() {
  localStorage.setItem("miramemo_save_v2", JSON.stringify(state));
}

function loadGame() {
  const saved = localStorage.getItem("miramemo_save_v2");
  if (saved) {
    state = JSON.parse(saved);
  }
  // 初期4人が未所持の場合は自動で追加（セーブデータ引き継ぎ対策）
  INITIAL_CHARA_IDS.forEach(id => {
    if (!state.ownedIds.includes(id)) {
      state.ownedIds.push(id);
    }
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
  }).join("");
}

function renderPartyEdit() {
  const list = document.getElementById("party-edit-list");
  list.innerHTML = state.ownedIds.map(id => {
    const c = getChara(id);
    if (!c) return "";
    const isSelected = state.partyIds.includes(id);
    return `<div class="detail-card ${isSelected ? "selected" : ""}" onclick="toggleParty('${id}')">
      <div class="detail-header">
        <span>${getCharaIcon(c, 36)} ${c.name}</span>
        <span style="margin-left:auto; font-size:11px; color:#ff5ca8;">${isSelected ? "【編成中】" : "タップで編成"}</span>
      </div>
      <div>HP:${c.hp} / MP:${c.mp} / 攻撃:${c.atk}</div>
      <div><strong>通常:</strong> ${c.normal.name}（${c.normal.desc}）</div>
      <div><strong>スキル1:</strong> ${c.skill1.name} [MP${c.skill1.mpCost}] - ${c.skill1.desc}</div>
      <div><strong>スキル2:</strong> ${c.skill2.name} [MP${c.skill2.mpCost}] - ${c.skill2.desc}</div>
      ${c.duetSkill ? `<div><strong>魔法重奏:</strong> ${c.duetSkill.name} [MP${c.duetSkill.mpCost}] - ${c.duetSkill.desc}</div>` : ""}
      <div><strong>アビリティ:</strong> ${c.ability.name}（${c.ability.desc}）</div>
    </div>`;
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
    return `<div class="stage-item">
      <div>
        <strong>${st.name}</strong><br>
        <small>敵: ${st.enemies.map(e => e.name).join("・")} / 報酬: 💎${st.reward}</small>
      </div>
      <button class="btn-main" style="padding:8px 14px; font-size:13px;" 
        ${unlocked ? `onclick="startBattle(${st.id})"` : "disabled"}>
        ${unlocked ? "出撃" : "未解放"}
      </button>
    </div>`;
  }).join("");
}

function pickNextEnemyAction(stage) {
  return stage.actions[Math.floor(Math.random() * stage.actions.length)];
}

function startBattle(stageId) {
  const st = STAGES.find(s => s.id === stageId);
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
      nextAction: pickNextEnemyAction(e)
    })),
    units: state.partyIds.map(id => {
      const c = getChara(id);
      let atk = c.atk;
      let crit = c.crit || 10;
      if (c.ability.type === "meirin_passive") {
        atk = Math.floor(atk * 1.25);
        crit = Math.max(0, crit - 10);
      }
      return {
        ...c,
        maxHp: c.hp,
        currentHp: c.hp,
        maxMp: c.mp,
        currentMp: c.mp,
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
    if (hasForesight && e.currentHp > 0 && e.nextAction) {
      const typeText = e.nextAction.type === "all" ? "全体" : "単体";
      intentHtml = `<div class="enemy-intent">🕰️ ${e.nextAction.name}(${typeText})</div>`;
    }

    let eTags = [];
    if (e.blindTurns > 0) eTags.push(`<span class="tag debuff">認識不可(${e.blindTurns})</span>`);
    if (e.confuseTurns > 0) eTags.push(`<span class="tag debuff">混乱(${e.confuseTurns})</span>`);
    if (e.charmTurns > 0) eTags.push(`<span class="tag debuff">幻惑(${e.charmTurns})</span>`);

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

    return `<div class="battle-unit ${active} ${dead}">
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

  return { dmg, isCrit };
}

function executeAction(u, key, target) {
  battle.busy = true;

  if (key === "normal") {
    u.currentMp = Math.min(u.maxMp, u.currentMp + 5);
    if (u.normal.type === "shield_guard") {
      u.buffs.shieldOnce = true;
      setLog(`${u.name}は「${u.normal.name}」を構えた！ 次の被ダメージを軽減する！（MP+5）`);
    } else {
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
        break;
      case "stealth_blind":
        target.buffs.invisible = skill.turns;
        battle.enemies.forEach(e => { if (e.currentHp > 0) e.blindTurns = skill.turns; });
        setLog(u.name + "の「" + skill.name + "」！ " + target.name + "が不可視になり、敵全体が認識不可に！");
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
        target.charmTurns = skill.turns;
        target.confuseTurns = skill.turns;
        if (skill.cooldown) u.duetCd = skill.cooldown;
        setLog("💞魔法重奏《マギアハルモニア》「" + skill.name + "」！ " + target.name + "に幻惑と混乱(3T)を付与！");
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
      alert("ステージクリア！ 魔導石 💎" + battle.stage.reward + " を獲得！");
      state.gems += battle.stage.reward;
      if (battle.stage.id > state.clearedStage) state.clearedStage = battle.stage.id;

      if (battle.stage.id === 3 && !state.ownedIds.includes("c005")) {
        state.ownedIds.push("c005");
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

function applyDamageToUnit(unit, rawDmg, logPrefix, attackerEnemy) {
  if (unit.buffs.absEvade > 0) {
    return logPrefix + unit.name + "は絶対回避で攻撃をかわした！";
  }

  if (attackerEnemy && attackerEnemy.blindTurns > 0 && Math.random() < 0.45) {
    return logPrefix + "敵は認識不可で攻撃を外した！";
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

    const charmedTarget = battle.enemies.find(e => e.currentHp > 0 && e.charmTurns > 0);
    if (charmedTarget) {
      charmedTarget.currentHp -= rawDmg;
      setLog(enemy.name + "は幻惑に操られ、" + charmedTarget.name + "を攻撃！ " + rawDmg + " のダメージ！");
      updateBattleUI();
      setTimeout(processNextEnemy, 850);
      return;
    }

    if (enemy.confuseTurns > 0 && Math.random() < 0.5) {
      const selfDmg = Math.floor(rawDmg * 0.8);
      enemy.currentHp -= selfDmg;
      setLog(enemy.name + "は混乱している！ 誤って自身に " + selfDmg + " のダメージ！");
      updateBattleUI();
      setTimeout(processNextEnemy, 850);
      return;
    }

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

      const mana = currentAliveAllies.find(u => u.ability.type === "cover" && u.id !== target.id);
      if (mana) {
        coverMsg = mana.name + "が" + target.name + "を庇った！ ";
        target = mana;
      }

      const res = applyDamageToUnit(target, rawDmg, enemy.name + "の「" + action.name + "」！ " + coverMsg, enemy);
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
    e.nextAction = pickNextEnemyAction(e);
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

function pullGacha() {
  const pool = getGachaPool();
  if (pool.length === 0) {
    alert("ガチャキャラクターは今後のアップデートで実装予定です！魔導石は大切に保管しておこう。");
    return;
  }

  if (state.gems < 100) return alert("魔導石が足りません！");
  state.gems -= 100;

  const picked = pool[Math.floor(Math.random() * pool.length)];
  const isNew = !state.ownedIds.includes(picked.id);
  if (isNew) state.ownedIds.push(picked.id);

  saveGame();
  document.getElementById("gem-count").textContent = state.gems;

  const newTag = isNew ? "✨NEW!" : "（所持済み）";
  document.getElementById("gacha-result").innerHTML = '<div class="chara-card selected" style="max-width:260px; margin:0 auto;">' +
    '<div style="font-size:11px; font-weight:bold; color:#ff5ca8;">' + newTag + '</div>' +
    '<div style="margin:4px 0;">' + getCharaIcon(picked, 80) + '</div>' +
    '<div style="font-weight:bold; font-size:15px;">' + picked.name + '</div>' +
    '<div style="font-size:11px; color:#666; margin-top:4px;">特性: ' + picked.ability.name + '</div>' +
    '</div>';
}

loadGame();
showScreen("screen-home");
