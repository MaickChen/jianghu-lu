var JH = globalThis.JH || (globalThis.JH = {});

JH.clamp = function (n, a, b) { return Math.max(a, Math.min(b, n)); };
function rand(n) { return Math.floor(Math.random() * n); }
function randBetween(a, b) { return a + rand(b - a + 1); }
function itemOf(id) { return id ? JH.ITEMS[id] : null; }

function affixOf(state, slot, key) {
  if (!JH.worn) return 0;
  var piece = JH.worn(state, slot);
  return piece && piece.affix ? (piece.affix[key] || 0) : 0;
}

JH.expNeed = function (level) { return 28 + (level - 1) * 16; };

JH.internalLevel = function (state) {
  var sect = state.sect && JH.SECTS[state.sect];
  if (!sect) return 1;
  var id = sect.breath || sect.internal;
  if (!id || !state.skills[id]) return 1;
  return state.skills[id].lv || 1;
};

JH.neiMul = function (state) {
  var lv = JH.internalLevel(state);
  if (state.skills.jiuxuan) lv += state.skills.jiuxuan.lv * 0.5;
  if (state.flags && state.flags.fullScript) lv += 1;
  return 0.72 + lv * 0.07 + (state.prof.nei || 0) * 0.0025;
};

JH.maxHp = function (state) {
  var realmBonus = [0, 24, 50, 80, 120, 170][state.realm] || 0;
  var hp = 104 + state.attrs.con * 5 + (state.level - 1) * (15 + Math.floor(state.attrs.con / 12)) + realmBonus;
  var armor = JH.worn ? JH.worn(state, "armor") : itemOf(state.equip && state.equip.armor);
  if (armor && armor.hp) hp += armor.hp;
  hp += affixOf(state, "weapon", "hp") + affixOf(state, "accessory", "hp");
  if (state.status && state.status.injury > 0) hp = Math.round(hp * 0.86);
  return Math.max(1, hp);
};

JH.maxMp = function (state) {
  var realmBonus = [0, 12, 28, 48, 70, 100][state.realm] || 0;
  var mp = 46 + state.attrs.int * 3 + (state.level - 1) * 7 + JH.internalLevel(state) * 5 + realmBonus;
  var acc = JH.worn ? JH.worn(state, "accessory") : itemOf(state.equip && state.equip.accessory);
  if (acc && acc.mp) mp += acc.mp;
  mp += affixOf(state, "weapon", "mp") + affixOf(state, "armor", "mp");
  return Math.max(1, mp);
};

JH.clampVitals = function (state) {
  state.hp = JH.clamp(state.hp | 0, 0, JH.maxHp(state));
  state.mp = JH.clamp(state.mp | 0, 0, JH.maxMp(state));
};

function healAmount(state, n) {
  if (state.sect === "jinding" && state.status.precept > 0) return Math.max(1, Math.round(n * 0.7));
  return n;
}

JH.pushLog = function (state, line) {
  state.log = state.log || [];
  state.log.push(line);
  if (state.log.length > 12) state.log = state.log.slice(-12);
};

function rollAttrs(sect) {
  var w = sect.weights;
  var attrs = { str: 8, agi: 8, con: 8, int: 8, will: 8, luck: 10 };
  var keys = Object.keys(w);
  var sum = keys.reduce(function (s, k) { return s + w[k]; }, 0);
  var left = 22;
  keys.forEach(function (k) {
    var add = Math.floor(22 * w[k] / sum);
    attrs[k] += add;
    left -= add;
  });
  keys.sort(function (a, b) { return w[b] - w[a]; });
  attrs[keys[0]] += left;
  return attrs;
}
JH.previewAttrs = rollAttrs;

JH.luckOf = function (state) {
  if (!state || !state.attrs || state.attrs.luck == null || state.attrs.luck === "") return 10;
  return state.attrs.luck | 0;
};

// 10 is the shared start. A few points above a thin 6 already tilts the road;
// each further point moves fortune and danger a little, and the tilt caps.
JH.luckBias = function (state) {
  return JH.clamp((JH.luckOf(state) - 6) * 0.01, -0.1, 0.12);
};

JH.luckOutcomeMul = function (state, effects) {
  var e = effects || {};
  var harm = (e.hp && e.hp < 0) || e.injury || e.poison || e.deviation || e.fight || (e.cold && e.cold > 0);
  var boon = (e.copper && e.copper > 0) || (e.items && e.items.length) || (e.exp && e.exp > 0);
  var bias = JH.luckBias(state);
  if (harm && !boon) return Math.max(0.5, 1 - bias * 3.2);
  if (boon && !harm) return 1 + bias * 3.2;
  return 1;
};

JH.attackPower = function (state) {
  var weapon = (JH.worn && JH.worn(state, "weapon")) || { atk: 2, quality: "凡铁" };
  var qmul = JH.QUALITY_MUL[weapon.quality] || 1;
  var atk = (weapon.atk * qmul + state.attrs.str * 0.75 + state.prof.weapon * 0.12) * JH.neiMul(state) * 0.92;
  var acc = JH.worn ? JH.worn(state, "accessory") : itemOf(state.equip.accessory);
  if (acc && acc.atk) atk += acc.atk;
  atk += affixOf(state, "armor", "atk");
  if (JH.hasTrait(state, "meng")) atk += 2;
  return Math.max(1, Math.round(atk));
};

JH.defensePower = function (state) {
  var armor = JH.worn ? JH.worn(state, "armor") : itemOf(state.equip.armor);
  var def = ((armor && armor.def) || 0) + state.attrs.con * 0.35 + affixOf(state, "weapon", "def") + affixOf(state, "accessory", "def");
  if (JH.hasTrait(state, "hou")) def += 3;
  return Math.round(def);
};

JH.hasTrait = function (state, id) {
  return !!state && (state.traits || []).indexOf(id) >= 0;
};

JH.sectStyle = function (state) {
  return state && state.sect && JH.SECT_STYLE ? JH.SECT_STYLE[state.sect] : null;
};

JH.stageOf = function (realm) {
  var n = (realm | 0) + 1;
  if (n < 1) n = 1;
  var max = JH.STAGES && JH.STAGES.length ? JH.STAGES.length : 6;
  if (n > max) n = max;
  return n;
};

JH.mpCost = function (skill) {
  if (!skill) return 8;
  return 8 + (skill.lv || 1) * 2;
};

JH.activeSkillId = function (state) {
  if (state.activeSkill && state.skills[state.activeSkill]) return state.activeSkill;
  var sect = state.sect && JH.SECTS[state.sect];
  return sect ? sect.mainSkill : null;
};

JH.itemQty = function (state, id) {
  return (state.bag || []).reduce(function (sum, row) {
    return sum + (row && row.id === id ? (row.qty || 0) : 0);
  }, 0);
};

JH.addItem = function (state, id, n, gear) {
  if (!JH.ITEMS[id] || !n) return null;
  if (gear) {
    state.bag.push({ id: id, qty: 1, gear: gear });
    return gear.uid || null;
  }
  var row = state.bag.find(function (x) { return x.id === id && !x.gear; });
  if (row) row.qty = Math.min(99, row.qty + n);
  else state.bag.push({ id: id, qty: Math.min(99, n) });
  return null;
};

JH.removeItem = function (state, id, n) {
  var row = state.bag.find(function (x) { return x.id === id && !x.gear; }) || state.bag.find(function (x) { return x.id === id; });
  if (!row || row.qty < n) return false;
  row.qty -= n;
  if (row.qty <= 0) {
    state.bag = state.bag.filter(function (x) { return x !== row; });
  }
  if (state.equip) {
    ["weapon", "armor", "accessory"].forEach(function (slot) {
      var ref = state.equip[slot];
      if (!ref) return;
      if (row.gear && ref === row.gear.uid) state.equip[slot] = null;
      else if (!row.gear && ref === id && JH.itemQty(state, id) <= 0) state.equip[slot] = null;
    });
  }
  return true;
};

function gainExp(state, n) {
  var lines = [];
  if (!n || n <= 0) return lines;
  state.exp += n;
  var guard = 0;
  while (state.level < 40 && state.exp >= JH.expNeed(state.level) && guard++ < 40) {
    state.exp -= JH.expNeed(state.level);
    var beforeHp = JH.maxHp(state);
    var beforeMp = JH.maxMp(state);
    state.level += 1;
    var sectGrow = state.sect && JH.SECTS[state.sect];
    var w = sectGrow ? sectGrow.weights : { str: 1.3, agi: 1, con: 1.2, int: 0.9, will: 1 };
    var keys = Object.keys(w).sort(function (a, b) { return w[b] - w[a]; });
    state.attrs[keys[0]] += 1;
    if (state.level % 2 === 0) state.attrs[keys[1]] += 1;
    state.hp += JH.maxHp(state) - beforeHp;
    state.mp += JH.maxMp(state) - beforeMp;
    lines.push("你的气血与内力一起长了一截，到了第 " + state.level + " 级。");
    var nextVisit = JH.proveVisit ? JH.proveVisit(state) : null;
    if (nextVisit && JH.realmNumbers && !(state.flags && (state.flags["realm-prove:" + nextVisit.id] || state.flags["realm-visit:" + nextVisit.id]))) {
      var nums = JH.realmNumbers(state);
      var close = nums.shortcut || (nums.req && state.level >= Math.max(1, nums.req.level - 1));
      if (close && !(state.flags && state.flags["realm-level-said:" + nextVisit.id])) {
        if (!state.flags) state.flags = {};
        state.flags["realm-level-said:" + nextVisit.id] = 1;
        lines.push(nextVisit.pointer);
      }
    }
  }
  JH.clampVitals(state);
  return lines;
}
JH.gainExp = gainExp;

function conflictsWith(state, skillId) {
  for (var i = 0; i < JH.CONFLICTS.length; i++) {
    var pair = JH.CONFLICTS[i];
    if (pair[0] !== skillId && pair[1] !== skillId) continue;
    var other = pair[0] === skillId ? pair[1] : pair[0];
    if (state.skills[other]) return JH.SKILLS[other].name;
  }
  return null;
}
JH.conflictsWith = conflictsWith;

JH.canUpgrade = function (state, skillId) {
  var known = state.skills[skillId];
  var meta = JH.SKILLS[skillId];
  if (!known || !meta) return { ok: false, reason: "你还没有这门功夫。" };
  if (known.lv >= 10) return { ok: false, reason: "这门功夫已到十层。" };
  var cost = JH.POT_COST[known.lv];
  var need = JH.EXP_NEED_SKILL[known.lv];
  var mats = [];
  if (known.lv === 3) mats.push({ id: "sand", n: 2 });
  if (known.lv === 6) mats.push({ id: "bone", n: 2 });
  if (known.lv === 9) mats.push({ id: "token", n: 1 });
  if (known.exp < need) return { ok: false, reason: "熟练还差 " + (need - known.exp) + "。", cost: cost, need: need, mats: mats };
  if (state.potential < cost) return { ok: false, reason: "潜能不足，需要 " + cost + "。", cost: cost, need: need, mats: mats };
  for (var i = 0; i < mats.length; i++) {
    if (JH.itemQty(state, mats[i].id) < mats[i].n) {
      return { ok: false, reason: "还缺" + JH.ITEMS[mats[i].id].name + " ×" + mats[i].n + "。", cost: cost, need: need, mats: mats };
    }
  }
  return { ok: true, reason: "可提升到" + JH.layerName(known.lv + 1) + "，耗潜能 " + cost + "。", cost: cost, need: need, mats: mats };
};

JH.upgradeSkill = function (state, skillId) {
  var info = JH.canUpgrade(state, skillId);
  if (!info.ok) return info;
  var known = state.skills[skillId];
  state.potential -= info.cost;
  known.exp -= info.need;
  if (known.exp < 0) known.exp = 0;
  info.mats.forEach(function (m) { JH.removeItem(state, m.id, m.n); });
  known.lv += 1;
  return { ok: true, text: JH.SKILLS[skillId].name + "到了" + JH.layerName(known.lv) + "。" };
};

JH.canLearn = function (state, skillId) {
  var meta = JH.SKILLS[skillId];
  if (!meta) return { ok: false, reason: "没有这门功夫。" };
  if (state.skills[skillId]) return { ok: false, reason: "已经学过。" };
  if (meta.manual) return { ok: false, reason: "这门要靠秘籍，不能口头请教。" };
  if (meta.sect && meta.sect !== state.sect) return { ok: false, reason: "不是本门的功夫。" };
  var blocked = conflictsWith(state, skillId);
  if (blocked) return { ok: false, reason: "与" + blocked + "不能同修。" };
  var gate = meta.learn;
  if (!gate) return { ok: false, reason: "这门功夫另有机缘。" };
  if (state.realm < gate.realm) return { ok: false, reason: "境界未到" + JH.REALMS[gate.realm].name + "。" };
  if ((state.contrib || 0) < gate.contrib) return { ok: false, reason: "贡献还差 " + (gate.contrib - state.contrib) + "。" };
  return { ok: true, reason: "可以请教。耗贡献 " + gate.contrib + "。", contrib: gate.contrib };
};

JH.learnSkill = function (state, skillId) {
  var info = JH.canLearn(state, skillId);
  if (!info.ok) return info;
  state.contrib -= info.contrib;
  state.skills[skillId] = { lv: 1, exp: 0 };
  return { ok: true, text: "你学会了" + JH.SKILLS[skillId].name + "。" };
};

JH.joinCheck = function (state, sectId) {
  var sect = JH.SECTS[sectId];
  var req = JH.JOIN[sectId];
  if (!sect || !req) return { ok: false, missing: ["没有这一门。"] };
  if (state.sect === sectId) return { ok: false, missing: ["已是本门中人。"] };
  var extra = state.sect ? (req.switchAdd || 4) : 0;
  var missing = [];
  function lack(key, label, group) {
    if (req[key] == null) return;
    var have = group === "prof" ? (state.prof[key] || 0) : state.attrs[key];
    var want = req[key] + extra;
    if (have < want) {
      missing.push(group === "prof" ? (label + "熟练尚不足（" + have + "/" + want + "）") : (label + "尚不足（" + have + "/" + want + "）"));
    }
  }
  lack("str", "力量", "attr");
  lack("agi", "身法", "attr");
  lack("con", "根骨", "attr");
  lack("int", "悟性", "attr");
  lack("will", "心性", "attr");
  lack("fist", "拳脚", "prof");
  lack("weapon", "兵器", "prof");
  lack("qing", "轻功", "prof");
  lack("nei", "内功", "prof");
  if (req.rep != null) {
    var needRep = req.rep + (state.sect ? extra : 0);
    if ((state.rep || 0) < needRep) missing.push("声望尚不足（" + state.rep + "/" + needRep + "）");
  }
  if (req.trial && !(state.trials && state.trials[sectId])) missing.push("尚未通过试炼（" + req.trialName + "）");
  if (JH.doorStance) {
    var stance = JH.doorStance(state, sectId);
    if (stance && stance.block) missing.push(stance.line);
  }
  if (state.sect && sect.internal) {
    var blocked = conflictsWith(state, sect.internal);
    if (blocked) missing.push("与已学的" + blocked + "相冲");
  }
  return { ok: missing.length === 0, missing: missing, switched: !!state.sect };
};

JH.joinSect = function (state, sectId, opts) {
  opts = opts || {};
  var sect = JH.SECTS[sectId];
  if (!sect) return { ok: false, text: "没有这一门。" };
  if (!opts.force) {
    var check = JH.joinCheck(state, sectId);
    if (!check.ok) return { ok: false, text: check.missing.join("；") };
  }
  var switched = !!state.sect && state.sect !== sectId;
  state.sect = sectId;
  state.visiting = sectId;
  if (!state.trials) state.trials = {};
  if (switched) state.rep -= 3;
  else if (sect.align === "side") state.rep -= 2;
  else if (sect.align === "orthodox") state.rep += 1;
  sect.starters.forEach(function (id) {
    if (!state.skills[id]) state.skills[id] = { lv: 1, exp: 0 };
  });
  if (!state.activeSkill) state.activeSkill = sect.mainSkill;
  if (JH.itemQty(state, sect.weapon) < 1) JH.addItem(state, sect.weapon, 1);
  if (JH.itemQty(state, sect.armor) < 1) JH.addItem(state, sect.armor, 1);
  (sect.spare || []).forEach(function (id) { if (JH.itemQty(state, id) < 1) JH.addItem(state, id, 1); });
  if (!state.equip.weapon) state.equip.weapon = sect.weapon;
  JH.pushLog(state, (switched ? "你改投" : "你拜入") + sect.name + "，师父是" + sect.master + "。");
  var worn = JH.worn ? JH.worn(state, "weapon") : null;
  var wornId = worn ? worn.id : state.equip.weapon;
  var hint = "";
  if (sect.weapon && wornId && wornId !== sect.weapon && JH.itemQty(state, sect.weapon) > 0) {
    hint = "行囊里有本门兵器，换上才顺招。";
  }
  return { ok: true, text: (switched ? "你改投入" : "你拜入") + sect.name + "。入门功夫和物事都在行囊里。" + hint };
};

JH.markDeath = function (state, killer) {
  if (state.dead) return state;
  state.dead = true;
  state.hp = 0;
  state.killer = killer || "不测";
  state.losses = (state.losses || 0) + 1;
  var sectName = state.sect && JH.SECTS[state.sect] ? JH.SECTS[state.sect].name : "散人";
  state.epitaph = {
    name: state.name,
    sectName: sectName,
    realmName: (JH.REALMS[state.realm] || JH.REALMS[0]).name,
    level: state.level,
    killer: state.killer
  };
  return state;
};

JH.proveVisit = function (state) {
  var next = ((state && state.realm) | 0) + 1;
  var found = null;
  (JH.REALM_VISITS || []).forEach(function (v) {
    if (v && v.realm === next) found = v;
  });
  return found;
};

JH.visitDone = function (state, id) {
  return !!(state && state.flags && (state.flags["realm-prove:" + id] || state.flags["realm-visit:" + id]));
};

JH.realmNumbers = function (state) {
  if (!state || !state.sect) return { ok: false, missing: ["尚未拜师"], next: null, shortcut: false, req: null };
  if (state.realm >= 5) return { ok: false, missing: ["已是宗师。"], next: null, shortcut: false, req: null };
  var req = JH.REALM_REQ[state.realm + 1];
  var missing = [];
  var nei = JH.internalLevel(state);
  if (state.level < req.level) missing.push("等级 " + state.level + "/" + req.level);
  if (nei < req.nei) missing.push("心法 " + nei + "/" + req.nei + " 层");
  if (state.attrs.will < req.will) missing.push("心性 " + state.attrs.will + "/" + req.will);
  if (req.item && JH.itemQty(state, req.item) < 1) missing.push("需要" + JH.ITEMS[req.item].name);
  var side = state.sect === "duzhao" || state.sect === "liehuo" || state.swordPath === "jian";
  var shortcut = false;
  if (side && JH.itemQty(state, "blood") > 0 && missing.length) {
    var close = state.level >= req.level - 2 && nei >= Math.max(1, req.nei - 1);
    if (close) shortcut = true;
  }
  return {
    ok: missing.length === 0,
    missing: missing,
    next: JH.REALMS[state.realm + 1].name,
    shortcut: shortcut,
    req: req
  };
};

JH.advanceInfo = function (state) {
  var info = JH.realmNumbers(state);
  if (!info.next) return info;
  var visit = JH.proveVisit(state);
  info.prove = visit;
  info.proved = !!(visit && JH.visitDone(state, visit.id));
  if (visit && !info.proved) {
    info.missing = info.missing.slice();
    info.missing.push("先到" + JH.placeName(state, visit.place) + "印证（" + visit.name + "）");
    info.ok = false;
  }
  return info;
};

JH.gateLine = function (state) {
  if (!state || !state.sect || (state.realm | 0) >= 5) return "";
  var info = JH.advanceInfo(state);
  if (!info || !info.req || !info.next) return "";
  var req = info.req;
  var bits = "下一境" + info.next + "要等级 " + req.level + "、心法 " + req.nei + " 层、心性 " + req.will;
  if (req.item && JH.ITEMS[req.item]) bits += "、" + JH.ITEMS[req.item].name;
  if (info.prove && !info.proved) {
    bits += "。先到" + JH.placeName(state, info.prove.place) + "的" + info.prove.name + "印证";
    if (info.shortcut) bits += "。邪物跳得过数字，跳不过这一步";
    else bits += "，数字够了才能进";
  }
  else if (info.prove && info.proved && info.ok) bits += "。印证已经做了，可以进";
  else if (info.prove && info.proved) bits += "。印证已经做了";
  return bits + "。";
};

JH.advance = function (state, shortcut) {
  var info = JH.advanceInfo(state);
  if (info.prove && !info.proved) {
    return { ok: false, text: "先到" + JH.placeName(state, info.prove.place) + "，在" + info.prove.name + "印证。数字够了也不能直接进。" };
  }
  if (!shortcut && !info.ok) return { ok: false, text: info.missing.join("，") };
  if (shortcut) {
    if (!info.shortcut) return { ok: false, text: "现在还不能用邪物跳阶。" };
    JH.removeItem(state, "blood", 1);
    state.status.demon = true;
  } else if (info.req.item) {
    JH.removeItem(state, info.req.item, 1);
  }
  state.realm += 1;
  var passage = (JH.REALM_PASSAGE && JH.REALM_PASSAGE[state.realm]) || "";
  var upcoming = JH.proveVisit(state);
  if (upcoming && upcoming.pointer) passage += upcoming.pointer;
  var sits = "今日还能坐 " + JH.drillsLeft(state) + "/" + JH.drillCap(state) + " 回。";
  if (state.realm === 1 && JH.itemQty(state, "token") < 1) JH.addItem(state, "token", 1);
  if (state.realm === 1) JH.addItem(state, "page", 1);
  state.hp = JH.maxHp(state);
  state.mp = JH.maxMp(state);
  if (!shortcut && state.sect !== "duzhao" && state.sect !== "liehuo") state.rep += 2;
  var extra = shortcut ? "邪血入体，心魔也跟着种下了。" : "";
  if (state.realm === 1 && !shortcut) extra = "师父将一枚门派信物和一张残页交到你手里。";
  return { ok: true, text: "你进到了" + JH.REALMS[state.realm].name + "。" + extra, passage: passage, sits: sits, realmName: JH.REALMS[state.realm].name };
};

function tickTaskKill(state, monsterId) {
  Object.keys(JH.TASKS).forEach(function (id) {
    var t = JH.TASKS[id];
    var st = state.tasks[id];
    if (!st || st.status !== "active" || t.kind !== "kill") return;
    if (id === "jade") return;
    if (t.ids.indexOf(monsterId) >= 0 && st.progress < t.need) st.progress += 1;
  });
}

function tickTaskPractice(state) {
  var st = state.tasks.lessons;
  var t = JH.TASKS.lessons;
  if (st && st.status === "active" && st.progress < t.need) st.progress += 1;
}

JH.taskReady = function (state, id) {
  var t = JH.TASKS[id];
  var cur = state.tasks && state.tasks[id];
  if (!t || !cur || cur.status !== "active") return false;
  if (id === "jade") return !!(state.flags && state.flags["jade-from-bandit"] && JH.itemQty(state, "jade") >= 1);
  if (t.kind === "flag") return !!(state.flags && state.flags[t.flag]) || cur.progress >= t.need;
  if (t.kind === "item") return JH.itemQty(state, t.item) >= t.need;
  return cur.progress >= t.need;
};

JH.taskLabel = function (state, id) {
  var t = JH.TASKS[id];
  var cur = state.tasks[id];
  if (id === "jade" && cur.status === "active") {
    var holding = !!(state.flags && state.flags["jade-from-bandit"] && JH.itemQty(state, "jade") >= 1);
    return "寻玉 " + (holding ? "1/1" : "0/1");
  }
  var n = cur.progress || 0;
  if (t.kind === "flag" && state.flags && state.flags[t.flag]) n = t.need;
  if (t.kind === "item") n = Math.min(t.need, JH.itemQty(state, t.item));
  if (n > t.need) n = t.need;
  return t.name + " " + n + "/" + t.need;
};

JH.acceptTask = function (state, id) {
  var t = JH.TASKS[id];
  if (!t) return { ok: false, text: "没有这件事。" };
  if (t.needSect && !state.sect) return { ok: false, text: "这件事要拜了师才派得下来。" };
  if (t.after) {
    var prev = state.tasks[t.after];
    if (!prev || prev.status !== "done") return { ok: false, text: "先把「" + JH.TASKS[t.after].name + "」做完。" };
  }
  var cur = state.tasks[id];
  if (cur && cur.status === "done") return { ok: false, text: "这件事已经了了。" };
  if (cur && cur.status === "active") return { ok: false, text: "你已经接下了。" };
  state.tasks[id] = { status: "active", progress: 0 };
  if (JH.syncThreads) JH.syncThreads(state);
  return { ok: true, text: "你应下了「" + t.name + "」。" + t.desc };
};

JH.turnIn = function (state, id) {
  var t = JH.TASKS[id];
  var cur = state.tasks[id];
  if (!t || !cur || cur.status !== "active") return { ok: false, text: "你还没接下这件事。" };
  if (id === "jade") {
    if (!state.flags || !state.flags["jade-from-bandit"] || JH.itemQty(state, "jade") < 1) {
      return { ok: false, text: "养气玉不在你身上。没有玉，江小闲收不了这个情。" };
    }
    JH.removeItem(state, "jade", 1);
  } else if (t.kind === "item") {
    if (JH.itemQty(state, t.item) < t.need) return { ok: false, text: "还缺" + JH.ITEMS[t.item].name + "。" };
    JH.removeItem(state, t.item, t.need);
  } else if (t.kind === "flag") {
    if (!JH.taskReady(state, id)) return { ok: false, text: "你还没亲眼见到。" };
  } else if (cur.progress < t.need) return { ok: false, text: "还差 " + (t.need - cur.progress) + "。" };
  cur.status = "done";
  var r = t.rewards;
  if (r.copper) state.copper += r.copper;
  if (r.rep) state.rep += r.rep;
  if (r.potential) state.potential += r.potential;
  if (r.contrib) state.contrib += r.contrib;
  var lines = gainExp(state, r.exp || 0);
  (r.items || []).forEach(function (it) { JH.addItem(state, it.id, it.n); });
  if (!state.flags) state.flags = {};
  state.flags.justTurned = 1;
  if (JH.syncThreads) JH.syncThreads(state);
  var doneText = "「" + t.name + "」有了着落。" + (lines[0] || "");
  if (id === "jade") doneText = "你把养气玉放回江小闲手里。他握了一会儿，才把谢意和一点铜钱递过来。" + (lines[0] || "");
  if (r.potential) doneText += "潜能 +" + r.potential + "。";
  return { ok: true, text: doneText };
};

function placeOf(id) { return JH.PLACES[id]; }

JH.placeName = function (state, id) {
  var p = placeOf(id || state.place);
  if (!p) return "";
  return typeof p.name === "function" ? p.name(state) : p.name;
};

JH.placeDesc = function (state, id) {
  var p = placeOf(id || state.place);
  if (!p) return "";
  var text = typeof p.desc === "function" ? p.desc(state) : p.desc;
  var here = id || state.place;
  (JH.REALM_VISITS || []).forEach(function (v) {
    if (!v || v.place !== here || !JH.realmVisitVisible(state, v)) return;
    if (JH.visitDone(state, v.id)) return;
    if (v.seen) text += v.seen;
  });
  return text;
};

JH.realmVisitById = function (id) {
  var found = null;
  (JH.REALM_VISITS || []).forEach(function (v) { if (v && v.id === id) found = v; });
  return found;
};

JH.canProve = function (state) {
  var num = JH.realmNumbers(state);
  return !!(num && (num.ok || num.shortcut));
};

JH.realmVisitVisible = function (state, visit) {
  if (!state || !visit) return false;
  var realm = state.realm | 0;
  if (realm >= visit.realm) return true;
  if (realm + 1 !== visit.realm) return false;
  return JH.canProve(state);
};

JH.realmAct = function (state, id, choiceId) {
  var visit = JH.realmVisitById(id);
  if (!visit) return { ok: false, text: "这里没什么要做的。" };
  var realm = state.realm | 0;
  var proving = realm + 1 === visit.realm;
  var reflecting = realm >= visit.realm;
  if (!proving && !reflecting) return { ok: false, text: "这一境还远。" };
  if (!state.flags) state.flags = {};
  if (JH.visitDone(state, id)) {
    if (proving) return { ok: false, text: "印证已经做了。回门派就能进这一境。" };
    return { ok: false, text: visit.again || "你已经在这里站过。" };
  }
  if (proving) {
    var num = JH.realmNumbers(state);
    if (!num.ok && !num.shortcut) return { ok: false, text: "印证还早。" + (num.missing || []).join("，") };
  }
  var choice = (visit.choices || []).filter(function (c) { return c.id === choiceId; })[0];
  if (!choice) return { ok: false, text: "你没有选。" };
  if (proving && !choice.prove) {
    var lookKey = "realm-look:" + id;
    if ((state.flags[lookKey] | 0) === (state.day | 0)) {
      return { ok: false, text: "你今天已经看过了。要印证，就得真正站进去。" };
    }
    state.flags[lookKey] = state.day | 0;
  }
  var okRoll = true;
  if (choice.check) {
    var stat = state.attrs[choice.check.stat] || 0;
    okRoll = stat + rand(6) >= choice.check.dc;
  }
  if (!okRoll && proving) {
    var failKey = "realm-fail:" + id;
    if ((state.flags[failKey] | 0) === (state.day | 0)) {
      return { ok: false, text: (choice.failText || "这一下没接上。") + "今日再试，气也不稳。" };
    }
    state.flags[failKey] = state.day | 0;
  }
  if (proving) {
    if (okRoll && choice.prove) {
      state.flags["realm-prove:" + id] = 1;
      state.flags["realm-visit:" + id] = 1;
    }
  } else if (reflecting) {
    state.flags["realm-visit:" + id] = 1;
    if (okRoll) state.flags["realm-prove:" + id] = 1;
  }
  var effects = okRoll ? (choice.effects || {}) : (choice.fail || {});
  var lines = JH.applyEffects(state, effects);
  var spoken = okRoll ? choice.text : (choice.failText || choice.text);
  if (okRoll && proving && choice.prove) spoken += "这一境的印证做了。回门派就能进。";
  if (choice.insight && okRoll) state.insight = JH.composeInsight(state, { label: choice.label, insight: choice.insight }, !!effects.deviation);
  else if (!okRoll) state.insight = JH.composeInsight(state, null, true);
  if (JH.pushNote) JH.pushNote(state, spoken, visit.place, "realm:" + id);
  return { ok: true, text: spoken + (lines.length ? lines.join("") : "") };
};

JH.foeDayLock = function (monsterId) {
  var m = JH.MONSTERS[monsterId];
  if (!m) return false;
  var tags = m.tags || [];
  return tags.indexOf("boss") >= 0 || tags.indexOf("named") >= 0 || tags.indexOf("chief") >= 0;
};

JH.foeStatus = function (state, monsterId) {
  if (!state || !monsterId) return "";
  var day = state.day | 0;
  var time = state.time | 0;
  var locked = state.foeDay && state.foeDay[monsterId];
  if (locked != null && (locked | 0) === day) return "day";
  var cool = state.foeCool && state.foeCool[monsterId];
  if (cool && (cool.day | 0) === day && (cool.time | 0) === time) return "cool";
  return "";
};

JH.markFoeFought = function (state, monsterId, won) {
  if (!state || !monsterId) return;
  if (!state.foeCool) state.foeCool = {};
  state.foeCool[monsterId] = { day: state.day | 0, time: state.time | 0 };
  if (won && JH.foeDayLock(monsterId)) {
    if (!state.foeDay) state.foeDay = {};
    state.foeDay[monsterId] = state.day | 0;
  }
};

JH.foeAwayText = function (state, monsterId) {
  var m = JH.MONSTERS[monsterId];
  var status = JH.foeStatus(state, monsterId);
  if (status === "day") {
    if (m && m.away) return m.away;
    return (m ? m.name : "对方") + "今日不再应战。";
  }
  if (m && (m.tags || []).indexOf("beast") >= 0) return "踪迹已冷。这一时辰里，它不会再在原处等你。";
  return "人已走开。这一时辰里，再点也找不到刚才那一个。";
};

JH.spareFoe = function (state, monsterId) {
  var m = JH.MONSTERS[monsterId];
  if (!m) return { ok: false, text: "这里没有这个人。" };
  if (JH.foeStatus(state, monsterId)) return { ok: false, text: JH.foeAwayText(state, monsterId) };
  if (!state.flags) state.flags = {};
  state.flags["spared:" + monsterId] = state.day | 0;
  if (!state.foeDay) state.foeDay = {};
  state.foeDay[monsterId] = state.day | 0;
  if (!state.foeCool) state.foeCool = {};
  state.foeCool[monsterId] = { day: state.day | 0, time: state.time | 0 };
  if (m.spareItem && JH.ITEMS[m.spareItem] && !state.flags["spared-item:" + monsterId]) {
    state.flags["spared-item:" + monsterId] = 1;
    JH.addItem(state, m.spareItem, 1);
  }
  var text = m.spare || (m.name + "看了你一眼，自己走了。今日不会再拦你。");
  if (JH.pushNote) JH.pushNote(state, "你放过了" + m.name + "。今日他不会再应战。", state.place, m.id, true);
  if (JH.onNamedResolved) JH.onNamedResolved(state, monsterId, "spare");
  JH.pushLog(state, text);
  return { ok: true, text: text };
};

JH.nearbyOf = function (state) {
  var p = placeOf(state.place);
  if (!p) return [];
  var list = typeof p.nearby === "function" ? p.nearby(state) : (p.nearby || []).slice();
  list = list.map(function (n) { return Object.assign({}, n); });
  if (state.flags && state.flags["jade-kept"]) list = list.filter(function (n) { return n.id !== "jiangxian"; });
  (JH.REALM_VISITS || []).forEach(function (v) {
    if (!v || v.place !== state.place || !JH.realmVisitVisible(state, v)) return;
    var done = JH.visitDone(state, v.id);
    var proving = ((state.realm | 0) + 1) === v.realm;
    list.push({ kind: "realm", id: v.id, name: v.name, tag: done ? (proving ? "已印证" : "已看") : (proving ? "印证" : v.tag) });
  });
  if (state.time === 3 && p.night && !list.some(function (x) { return x.monster === p.night; })) {
    var night = JH.MONSTERS[p.night];
    if (night) list.push({ kind: "enemy", monster: p.night, name: night.name, tag: "夜行" });
  }
  list.forEach(function (n) {
    if (n.kind !== "enemy") return;
    var status = JH.foeStatus(state, n.monster);
    if (!status) return;
    var foe = JH.MONSTERS[n.monster];
    var human = foe && (foe.tags || []).indexOf("beast") < 0;
    n.tag = status === "day" || human ? "人已走开" : "踪迹已冷";
    n.cooled = status;
  });
  if (JH.storyAdjust) list = JH.storyAdjust(state, list);
  return list;
};

JH.doorStance = function (state, sectId) {
  if (!state || !sectId || !JH.SECTS[sectId]) return null;
  if (state.sect === sectId) return null;
  var rank = { contest: 1, accounts: 2, grudge: 3, feud: 4, deadly: 5 };
  var best = null;
  function consider(level) {
    if (!level || !rank[level]) return;
    if (!best || rank[level] > rank[best]) best = level;
  }
  var rivals = JH.RIVALS || {};
  if (state.sect && rivals[state.sect]) consider(rivals[state.sect][sectId]);
  var flags = state.flags || {};
  Object.keys(rivals).forEach(function (id) {
    if (!flags["side:" + id]) return;
    if (rivals[id]) consider(rivals[id][sectId]);
  });
  if (flags["bar:" + sectId]) consider("feud");
  if (flags["bar-hard:" + sectId]) consider("deadly");
  if (!best && flags["door-snub:" + sectId]) {
    return { block: true, level: "grudge", line: "门口的人刁难你。这扇门今天不为你开。" };
  }
  if (!best) return null;
  var copy = {
    deadly: { block: true, level: "deadly", line: "以你现在的门派，这里会很疼。" },
    feud: { block: true, level: "feud", line: "这里的人认得你的来路，不请你进去。" },
    grudge: { block: true, level: "grudge", line: "旧怨还在。他们不会在门口动手，这扇门也不会为你开。" },
    accounts: { block: true, level: "accounts", line: "旧账没清。他们不跟你打，也不收你。" },
    contest: { block: false, level: "contest", line: "剑上的高低可以比。这不是血仇。" }
  };
  return copy[best];
};

JH.placeSect = function (id) {
  var p = placeOf(id);
  return p && p.sectId ? p.sectId : null;
};

JH.exitsOf = function (id, state) {
  var p = placeOf(id);
  if (!p) return [];
  var list = typeof p.exits === "function" ? p.exits(state || {}) : (p.exits || []);
  return list.filter(function (e) {
    if (!e || !e.to) return false;
    if (e.hidden && !(state && state.flags && state.flags[e.hidden])) return false;
    if (e.needSect && (!state || state.sect !== e.needSect)) return false;
    return true;
  });
};

JH.gateBlurb = function (state, id) {
  var sect = JH.SECTS[id];
  if (!sect) return "";
  var stance = JH.doorStance(state, id);
  var tail;
  if (state.sect === id) tail = "你已经是这里的人。";
  else if (stance && stance.block) tail = stance.line;
  else {
    var check = JH.joinCheck(state, id);
    tail = check.ok ? "守门人打量了你一会儿，点头道：门槛，你够了。" : "守门人摇头：" + check.missing.join("；") + "。";
    if (stance && stance.line) tail = stance.line + tail;
  }
  var text = state.sect === id ? sect.gateDesc : String(sect.gateDesc).split("师父").join("守门人");
  if (JH.gateExtra) text += JH.gateExtra(state, id);
  return text + tail;
};

JH.gateNearby = function (state, id) {
  var sect = JH.SECTS[id];
  if (!sect) return [];
  var home = [];
  if (state.sect === id) {
    home.push({ kind: "npc", id: "master", name: "师父·" + sect.master, tag: "请安" });
    if (id === "jianyue") home.push({ kind: "npc", id: "guqingheng", name: "顾清衡", tag: "剑" });
    if (id === "qingwei") home.push({ kind: "npc", id: "xuanzheng", name: "玄正", tag: "名门" });
    return home;
  }
  var stance = JH.doorStance(state, id);
  var rows = [];
  if (id === "jianyue") rows.push({ kind: "npc", id: "guqingheng", name: "顾清衡", tag: "剑" });
  if (id === "qingwei") rows.push({ kind: "npc", id: "xuanzheng", name: "玄正", tag: "名门" });
  var foe = JH.RIVAL_FOE && JH.RIVAL_FOE[id];
  if (stance && foe && (stance.level === "deadly" || stance.level === "feud" || stance.level === "contest")) {
    var tag = stance.level === "contest" ? "比剑" : (stance.level === "deadly" ? "敌对" : "寻仇");
    rows.push({ kind: "enemy", monster: foe.monster, name: foe.name, tag: tag });
  }
  rows.push({ kind: "npc", id: "gatekeeper", name: "守门人", tag: stance && stance.block ? "拒绝" : "问门槛" });
  if (stance && stance.block) return rows;
  var join = JH.JOIN[id];
  var check = JH.joinCheck(state, id);
  if (join && join.trial && !(state.trials && state.trials[id])) rows.push({ kind: "trial", id: id, name: "接受试炼", tag: "试炼" });
  if (check.ok) rows.push({ kind: "join", id: id, name: "请求拜师", tag: "拜师" });
  return rows;
};

JH.followTrace = function (state, id) {
  var t = JH.TRACES && JH.TRACES[id];
  if (!t) return { ok: false, text: "这里没有特别的痕迹。" };
  if (!state.flags) state.flags = {};
  if (state.flags[t.flag]) return { ok: true, text: t.again || "这条路你已经认得。" };
  state.flags[t.flag] = 1;
  return { ok: true, text: t.text };
};

JH.travel = function (state, to) {
  if (state.dead) return { ok: false, text: "这一世已经结束了。" };
  if (to === "gate") {
    var legacy = state.visiting || state.sect;
    to = (legacy && JH.SECT_HOME && JH.SECT_HOME[legacy]) || "path";
  }
  if (to === "backhill") {
    var home = state.sect && JH.SECT_HOME && JH.SECT_HOME[state.sect];
    if (!state.sect || !home) return { ok: false, text: "这不是你的后山。" };
    if (state.place !== "backhill" && state.place !== home) return { ok: false, text: "守门人拦住你：「后山不对外开放。」" };
  }
  var p = placeOf(to);
  if (!p) return { ok: false, text: "那边没有路。" };
  state.place = to;
  var dawn = "";
  if (Math.random() < 0.55) {
    if (JH.passHour(state) === "dawn") dawn = "一路走到天亮。";
    if (state.status.poison > 0) {
      state.hp = Math.max(1, state.hp - 5);
      state.status.poison -= 1;
    }
    if (state.status.cold > 0) state.status.cold -= 1;
  }
  state.visiting = p.sectId || null;
  var name = JH.placeName(state, to);
  JH.pushLog(state, "你到了" + name + "。");
  if (JH.ambientNote) JH.ambientNote(state);
  var warn = null;
  var stance = p.sectId && JH.doorStance(state, p.sectId);
  if (stance && stance.level === "deadly") warn = "以你现在的门派，这里会很疼。";
  else if (stance && stance.block && !state.flags["warned:door:" + to]) {
    state.flags["warned:door:" + to] = 1;
    warn = stance.line;
  }
  if ((p.danger || 0) > state.realm && !state.flags["warned:" + to]) {
    state.flags["warned:" + to] = 1;
    var realmWarn = "此处凶险，以你现在的境界硬闯会很疼。";
    warn = warn ? (warn + realmWarn) : realmWarn;
  }
  return { ok: true, name: name, warn: warn, dawn: dawn };
};

JH.passHour = function (state) {
  var prev = state.time | 0;
  state.time = (prev + 1) % 4;
  if (state.time === 0) {
    state.day = (state.day | 0) + 1;
    if (state.day < 1) state.day = 1;
    return "dawn";
  }
  return "hour";
};

JH.ambientNote = function (state) {
  var table = JH.PLACE_AMBIENT && JH.PLACE_AMBIENT[state.place];
  if (!table || !table.length || !JH.pushNote) return;
  var line = table[Math.abs(((state.day | 0) + (state.time | 0)) % table.length)];
  JH.pushNote(state, line, state.place, "ambient:" + state.place, true);
};

JH.pickEncounter = function (state, ids) {
  if (!ids || !ids.length) return null;
  var mem = state.encounterMem || {};
  var weighted = [];
  ids.forEach(function (id) {
    if (!JH.MONSTERS[id]) return;
    var w = 1;
    if (JH.foeStatus(state, id)) w *= 0.02;
    if (mem.place === state.place && mem.id === id) w *= 0.22;
    weighted.push({ id: id, w: w });
  });
  var open = weighted.filter(function (row) { return row.w > 0.05; });
  var pool = open.length ? open : [];
  if (!pool.length) return null;
  var total = pool.reduce(function (s, row) { return s + row.w; }, 0);
  var roll = Math.random() * total;
  var chosen = pool[pool.length - 1].id;
  for (var i = 0; i < pool.length; i++) {
    roll -= pool[i].w;
    if (roll <= 0) { chosen = pool[i].id; break; }
  }
  state.encounterMem = { place: state.place, id: chosen };
  return chosen;
};

JH.smithStock = function (state) {
  var stock = JH.SMITH_STOCK;
  if (!stock) return (JH.SHOPS.smith && JH.SHOPS.smith.goods) || [];
  var day = (state && state.day) | 0;
  var time = (state && state.time) | 0;
  var realm = (state && state.realm) | 0;
  var rep = Math.max(0, (state && state.rep) | 0);
  var turn = day + time + Math.floor(rep / 8) + realm;
  function pickBand(list, bias) {
    var mids = list.filter(function (g) { return g.tier === "mid"; });
    var starts = list.filter(function (g) { return g.tier !== "mid"; });
    var preferMid = realm >= 1 ? ((turn + bias) % 3 !== 0) : ((turn + bias) % 2 === 0);
    var band = (preferMid && mids.length) ? mids : (starts.length ? starts : list);
    return band[Math.abs(turn + bias) % band.length];
  }
  var out = [pickBand(stock.sword, 0), pickBand(stock.blade, 1), pickBand(stock.armor, 2)];
  var used = {};
  out.forEach(function (g) { if (g) used[g.id] = 1; });
  var extras = stock.extra || [];
  var n = realm >= 1 ? 4 : 3;
  var guard = 0;
  var i = 0;
  while (out.length < 3 + n && guard < extras.length * 2) {
    var g = extras[Math.abs(turn + i * 2) % extras.length];
    i += 1;
    guard += 1;
    if (!g || used[g.id]) continue;
    if (realm < 1 && g.tier === "mid" && (turn + i) % 3 === 0) continue;
    out.push(g);
    used[g.id] = 1;
  }
  return out.filter(Boolean);
};

JH.shopGoods = function (state, shopId) {
  var shop = JH.SHOPS[shopId];
  if (!shop) return [];
  if (shopId === "smith") return JH.smithStock(state);
  return shop.goods || [];
};

JH.explore = function (state) {
  var p = placeOf(state.place);
  if (!p || p.safe) return { type: "text", text: "这里不必再搜。" };
  var bias = JH.luckBias(state);
  var over = Math.max(0, (p.danger || 0) - (state.realm || 0));
  var fightAt = JH.clamp(0.34 - bias * 1.7 + over * 0.045, 0.1, 0.62);
  var lootAt = JH.clamp(0.62 + bias * 1.35, fightAt + 0.16, 0.9);
  var r = Math.random();
  var hotRoad = state.flags && state.flags["road-hot"] && (p.tags || []).indexOf("road") >= 0 && p.encounters && p.encounters.length;
  if (hotRoad && Math.random() < JH.clamp(0.58 - bias * 1.5, 0.22, 0.78)) {
    var hotId = p.encounters.indexOf("bandit") >= 0 ? "bandit" : p.encounters[0];
    return { type: "fight", monsterId: hotId, text: "有人在路边认出了你。这一架躲不开。" };
  }
  if (r < fightAt && p.encounters && p.encounters.length) {
    var picked = JH.pickEncounter(state, p.encounters);
    if (!picked) {
      var cold = "这一带刚才的踪迹已经冷了。换个时辰，或换条路，才容易遇见别的。";
      JH.pushLog(state, cold);
      return { type: "text", text: cold };
    }
    return { type: "fight", monsterId: picked, text: "你拨开眼前的东西，正与" + JH.MONSTERS[picked].name + "打了个照面。" };
  }
  if (r < lootAt) {
    var findMul = JH.clamp(1 + bias * 1.6, 0.72, 1.4);
    var table = [
      { id: "yao", p: 0.35 },
      { id: "sand", p: 0.28 },
      { id: "cao", p: 0.3 },
      { id: "pelt", p: 0.18 }
    ];
    if (p.sectBias && JH.SECT_FIND[state.sect]) table.push({ id: JH.SECT_FIND[state.sect], p: 0.55 });
    (p.find || []).forEach(function (fid) { table.push({ id: fid, p: 0.22 }); });
    var hits = table.filter(function (t) { return JH.ITEMS[t.id] && Math.random() < Math.min(0.92, t.p * findMul); });
    if (hits.length) {
      var hit = hits[rand(hits.length)];
      JH.addItem(state, hit.id, 1);
      JH.pushLog(state, "你找到了" + JH.ITEMS[hit.id].name + "。");
      return { type: "loot", text: "你找到了" + JH.ITEMS[hit.id].name + "。", item: hit.id };
    }
    var coin = randBetween(4, 12) + Math.max(0, Math.round(bias * 22));
    state.copper += coin;
    return { type: "loot", text: "你在石缝里摸出 " + coin + " 文铜钱。" };
  }
  state.prof.qing += 1;
  var line = JH.FLAVOR[rand(JH.FLAVOR.length)];
  JH.pushLog(state, line);
  return { type: "text", text: line };
};

JH.buy = function (state, shopId, itemId) {
  var shop = JH.SHOPS[shopId];
  if (!shop) return { ok: false, text: "这里不卖东西。" };
  var goods = JH.shopGoods ? JH.shopGoods(state, shopId) : shop.goods;
  var good = goods.find(function (g) { return g.id === itemId; });
  if (!good) return { ok: false, text: "没有这件东西。" };
  if (state.copper < good.price) return { ok: false, text: "铜钱不够。" };
  state.copper -= good.price;
  JH.addItem(state, itemId, 1);
  return { ok: true, text: "你买下了" + JH.ITEMS[itemId].name + "。" };
};

JH.clinic = function (state) {
  var cost = JH.SHOPS.clinic.heal.cost;
  if (state.copper < cost) return { ok: false, text: "铜钱不够疗伤。" };
  state.copper -= cost;
  state.status.injury = 0;
  state.status.poison = 0;
  state.hp = JH.maxHp(state);
  state.mp = Math.max(state.mp, Math.round(JH.maxMp(state) * 0.8));
  JH.clampVitals(state);
  return { ok: true, text: "掌柜替你敷了药，又让你躺了片刻。伤势平了。" };
};

JH.DRILL_CAP = 4;

JH.drillBase = function (state) {
  var realm = (state && state.realm) | 0;
  if (realm >= 5) return 10;
  if (realm < 0) realm = 0;
  return 4 + realm;
};

JH.drillCap = function (state) {
  var perm = Math.min(6, Math.max(0, (state && state.peiyuan) | 0));
  var today = state && state.yangqi ? 1 : 0;
  return JH.drillBase(state) + perm + today;
};

JH.drillsLeft = function (state) {
  return Math.max(0, JH.drillCap(state) - ((state && state.drills) | 0));
};

JH.canDrill = function (state) {
  if (((state && state.drills) | 0) >= JH.drillCap(state)) {
    return { ok: false, text: "今日能坐的次数用完了，不是内力干了。住店或喝热汤，才能把这一日的气找回。路上打赢，不会把坐数退回来。" };
  }
  var cost = 12;
  if (((state && state.mp) | 0) < cost) {
    return { ok: false, text: "内力不够，运不起这一坐。先歇一歇，或用回气丹。" };
  }
  return { ok: true, cost: cost };
};

JH.wayLine = function (state) {
  var sect = state && state.sect;
  var book = sect && JH.SECT_WAY && JH.SECT_WAY[sect];
  if (book && book.way) return book.way;
  var list = JH.WANDER_WAY || ["先站桩，再出拳。"];
  var i = (((state && state.drills) | 0) + ((state && state.practiceCount) | 0)) % list.length;
  return list[i];
};

JH.composeInsight = function (state, choice, backlash) {
  if (backlash) return "心浮则气逆。这一坐你看见了走火的边。";
  if (choice && choice.insight) return choice.insight;
  var way = JH.wayLine(state);
  if (choice && choice.label) return "你取了「" + choice.label + "」。" + way;
  return way;
};

JH.beginDrill = function (state) {
  var gate = JH.canDrill(state);
  if (!gate.ok) return gate;
  state.drills = (state.drills | 0) + 1;
  state.mp = Math.max(0, state.mp - gate.cost);
  return gate;
};

JH.rest = function (state) {
  if (state.copper < 10) return { ok: false, text: "住店要 10 文，你不够。" };
  state.copper -= 10;
  state.day = (state.day | 0) + 1;
  state.time = 0;
  state.drills = 0;
  state.yangqi = 0;
  state.insight = "";
  var mh = JH.maxHp(state);
  var mm = JH.maxMp(state);
  state.hp = Math.max(state.hp, Math.round(mh * 0.72));
  state.mp = Math.max(state.mp, Math.round(mm * 0.55));
  if (state.status.injury > 0) state.status.injury -= 1;
  if (state.status.deviation > 0) state.status.deviation -= 1;
  state.status.cold = 0;
  state.status.mood = JH.clamp(state.status.mood + 8, 0, 100);
  JH.clampVitals(state);
  return { ok: true, text: "你在客栈睡到清晨。气血补到大约七成，内力回来一点，今日的气也回来了。" };
};

JH.meal = function (state) {
  if (state.copper < 18) return { ok: false, text: "热汤要 18 文，你不够。" };
  state.copper -= 18;
  state.day = (state.day | 0) + 1;
  state.time = 0;
  state.drills = 0;
  state.yangqi = 0;
  state.insight = "";
  state.hp = Math.max(state.hp, Math.round(JH.maxHp(state) * 0.92));
  state.mp = Math.max(state.mp, Math.round(JH.maxMp(state) * 0.75));
  if (state.status.injury > 0) state.status.injury -= 1;
  if (state.status.deviation > 0) state.status.deviation -= 1;
  state.status.cold = 0;
  state.status.mood = JH.clamp(state.status.mood + 14, 0, 100);
  JH.clampVitals(state);
  return { ok: true, text: "你喝了一碗热汤，在炕上睡到清晨。人缓过来大半，今日的气也回来了。" + JH.rumorBrief(state) };
};

JH.brew = function (state) {
  if (JH.itemQty(state, "cao") < 2) return { ok: false, text: "两株药草才能换一瓶金创。" };
  JH.removeItem(state, "cao", 2);
  JH.addItem(state, "yao", 1);
  return { ok: true, text: "掌柜把药草收进抽屉，递给你一瓶金创药。" };
};

function rumorPair(brief, text) { return { brief: brief, text: text }; }

function errandRumor(state) {
  var stone = state.tasks && state.tasks.inscription;
  var border = state.tasks && state.tasks.border;
  if (stone && stone.status === "active") {
    return rumorPair("茶棚都在说九玄石室：墙上还有半行字，守陵人先别惹。", "茶客朝北抬了抬下巴：「废垒再往北就是九玄石室。墙上还有半行字。守陵人守着更深的地方，看字的人，他未必动手。」");
  }
  if (stone && stone.status === "done") {
    return rumorPair("石室的字你已经看过。守陵人还在，登堂以前不必硬闯。", "「石室的字已经有人看过了。」茶客压低声音：「守陵人还在。登堂以前，别为了那把剑去送死。」");
  }
  if (border && border.status === "done") {
    return rumorPair("旧甲的事了了。师父还有一句，关于废垒北面的石室。", "「旧甲的事镇上已经知道了。」茶客又说：「废垒北面的石室还有半行字。回山门问你师父，他下一句就是这个。」");
  }
  if (border && border.status === "active") {
    return rumorPair("茶棚都在说废壑：旧甲还在壑底。", "茶客把声音压得很低：「雁门荒原东北裂着一道废壑，旧甲就在壑底。师父要的是你亲眼去看，甲片可以留给镇上的铁匠。」");
  }
  if (state.sect && state.tasks && state.tasks.lessons && state.tasks.lessons.status === "done" && !(border && (border.status === "active" || border.status === "done"))) {
    return rumorPair("功课做完了。师父要你去荒原东北的废壑看一眼旧甲。", "「你这功课做得差不多了吧。」茶客用下巴往北一指：「荒原东北的废壑里埋着边关的旧甲。回山门问师父，他正等你领这件差事。」");
  }
  return null;
}

function rumorLines(state) {
  var stories = JH.storyRumors ? JH.storyRumors(state) : [];
  if (stories && stories.length) {
    var poolStory = stories.slice();
    var errand = errandRumor(state);
    if (errand) poolStory.push(errand);
    var si = Math.abs(((state.day | 0) * 3 + (state.time | 0) + ((state.wins | 0) % 5))) % poolStory.length;
    return poolStory[si];
  }
  var errandOnly = errandRumor(state);
  if (errandOnly) return errandOnly;
  var pool = [];
  if (state.kills && state.kills.zhou) pool.push(rumorPair("茶棚说断刀周今天收了刀。", "茶客压低声音：「断刀周被人打退了。今天他不挡官道。刀还在，人先养着。」"));
  else if (state.flags && state.flags["spared:zhou"]) pool.push(rumorPair("有人看见断刀周被让过路。", "茶客说：「官道上那个断刀的，今天有人没跟他打。刀还在，人自己走了。」"));
  if (state.kills && state.kills.chen) pool.push(rumorPair("黑风林的药味淡了。", "「药囊陈今天不在林边。有人说他收了伤，今日不再应战。」"));
  else if (state.flags && state.flags["spared:chen"]) pool.push(rumorPair("林边有人得过一包药草。", "茶客说：「黑风林那个背药囊的，把药给了个不肯动手的人。」"));
  if (state.flags && state.flags["town-clerk"]) pool.push(rumorPair("药铺掌柜看人顺眼些。", "「药铺的秤你帮着扶过。掌柜现在见你会点一下头。」"));
  if (state.flags && state.flags["town-iou"]) pool.push(rumorPair("客栈柜上多了一张你经手的欠条。", "茶客用下巴点客栈：「那张欠条是你送去的。伙计记得你的脸。」"));
  if (state.flags && state.flags["town-smith-hand"]) pool.push(rumorPair("铁匠学徒的手还缠着布。", "「铁匠铺的学徒砸了手，是你递的水。锤还在响，人记得。」"));
  if (state.status && state.status.injury > 0) pool.push(rumorPair("你身上还有余伤。", "茶客看了你一眼：「伤还在骨头里。药铺或客栈，比再去路上硬撑有用。」"));
  var hour = state.time | 0;
  if (hour === 0) pool.push(rumorPair("清晨的街上人还少。", "茶客打着哈欠：「清晨狼少。官道上先是脚夫和赶路的人。」"));
  if (hour === 1) pool.push(rumorPair("正午的茶棚最吵。", "「正午官道不只有狼。税吏的跟班、外门的弟子，都在路上晃。」"));
  if (hour === 2) pool.push(rumorPair("黄昏的铺子开始收。", "茶客收杯子：「黄昏别在林子里找同一个人打第二次。踪迹冷得快。」"));
  if (hour === 3) pool.push(rumorPair("夜里镇门还开着，铺子关了。", "「深夜官道上的脸会换。白天打退的人，今夜多半不在原处。」"));
  if (!state.sect) {
    pool.push(rumorPair("白身在镇上也能听见门里的事。", "茶客看了你一眼：「你还是白身。云游帮在镇西。官道上除了狼，还有闲人和外门。」"));
    pool.push(rumorPair("镇北新立了境界碑。", "「镇北山道有块新碑。等级和心性够了可以去站。不够，就当没看见。」"));
    pool.push(rumorPair("黑风林边有块听风石。", "茶客朝东一指：「黑风林边的听风石，是融会之前要去的地方。数字不够，去了也只是听风。」"));
  } else {
    pool.push(rumorPair("传闻说，苍莽林西是清溪河谷，北渡再往北才是雁门荒原。", "茶客掰着指头说：「黑风林北面是苍莽林，林西是清溪河谷。再往北渡，才到雁门荒原。路上的脸，不只有狼。」"));
    pool.push(rumorPair("外门的人也下山。", "茶客说：「外门弟子现在也在官道和林子里。云游的、禅武的、剑岳的，不必等到结仇才看见。」"));
    pool.push(rumorPair("铁匠今日的货换过了。", "「铁匠柜上的货按时候换。剑和刀总有，掌套、箫、索、软剑也不是没有。入门那一件，不是柜上最沉的。」"));
  }
  if (!pool.length) pool.push(rumorPair("镇上今天没什么新话。", "茶客给你倒了杯凉茶，没再多说。"));
  var i = Math.abs(((state.day | 0) * 3 + (state.time | 0) + ((state.wins | 0) % 5))) % pool.length;
  return pool[i];
}

JH.rumorBrief = function (state) {
  var hit = rumorLines(state);
  return hit.brief || "";
};

JH.rumorText = function (state) {
  var hit = rumorLines(state);
  return hit.text || "";
};

JH.survey = function (state, id) {
  var site = JH.SITES && JH.SITES[id];
  if (!site) return { ok: false, text: "这里没什么特别的。" };
  var seenKey = id === "realm-stone" ? ("site:realm-stone:" + (state.realm | 0)) : ("site:" + id);
  if (state.flags[seenKey]) return { ok: false, text: site.again || "你已经翻过这里了。" };
  state.flags[seenKey] = 1;
  var names = [];
  (site.items || []).forEach(function (it) {
    if (!JH.ITEMS[it.id]) return;
    JH.addItem(state, it.id, it.n || 1);
    names.push(JH.ITEMS[it.id].name + (it.n > 1 ? "×" + it.n : ""));
  });
  var text = site.text || "你找到了一些东西。";
  if (id === "sanctum-wall" && state.sect && JH.WALL_LINE && JH.WALL_LINE[state.sect]) {
    text += JH.WALL_LINE[state.sect];
  }
  if (site.potential) {
    state.potential += site.potential;
    text += "潜能 +" + site.potential + "。";
  }
  if (names.length) text += "获得：" + names.join("、") + "。";
  JH.pushLog(state, names.length ? "你在这里找到了" + names.join("、") + "。" : text);
  return { ok: true, text: text };
};

function shopOffer(shop, kind, itemId) {
  var list = (shop && shop[kind]) || [];
  return list.find(function (g) { return g.id === itemId; }) || null;
}

JH.sell = function (state, shopId, itemId) {
  var shop = JH.SHOPS[shopId];
  var offer = shopOffer(shop, "buy", itemId);
  if (!offer) return { ok: false, text: "这里不收这个。" };
  if (JH.itemQty(state, itemId) < 1) return { ok: false, text: "你没有这个。" };
  if (!JH.removeItem(state, itemId, 1)) return { ok: false, text: "你没有这个。" };
  state.copper += offer.price;
  return { ok: true, text: "你卖出了" + JH.ITEMS[itemId].name + "，得了 " + offer.price + " 文。" };
};

JH.forgeInfo = function (state, shopId, itemId) {
  var shop = JH.SHOPS[shopId];
  var recipe = shopOffer(shop, "forge", itemId);
  if (!recipe || !JH.ITEMS[itemId]) return { ok: false, text: "打不了这个。" };
  if (state.copper < recipe.cost) return { ok: false, text: "铜钱不够，要 " + recipe.cost + " 文。", recipe: recipe };
  var missing = [];
  (recipe.mats || []).forEach(function (m) {
    if (JH.itemQty(state, m.id) < m.n) missing.push(JH.ITEMS[m.id].name + "×" + m.n);
  });
  if (missing.length) return { ok: false, text: "材料还缺" + missing.join("、") + "。", recipe: recipe };
  return { ok: true, text: "可以打造" + JH.ITEMS[itemId].name + "。", recipe: recipe };
};

JH.forge = function (state, shopId, itemId) {
  var info = JH.forgeInfo(state, shopId, itemId);
  if (!info.ok) return info;
  state.copper -= info.recipe.cost;
  info.recipe.mats.forEach(function (m) { JH.removeItem(state, m.id, m.n); });
  JH.addItem(state, itemId, 1);
  state.flags["forge:" + itemId] = 1;
  return { ok: true, text: "铁匠把" + JH.ITEMS[itemId].name + "推到你面前。" };
};

JH.masterHeal = function (state) {
  if (state.flags.masterHeal === state.time) return { ok: false, text: "这一时辰你已经请师父看过伤了。" };
  state.flags.masterHeal = state.time;
  state.hp = Math.max(state.hp, Math.round(JH.maxHp(state) * 0.6));
  state.mp = Math.max(state.mp, Math.round(JH.maxMp(state) * 0.5));
  if (state.status.injury > 0) state.status.injury -= 1;
  JH.clampVitals(state);
  return { ok: true, text: "师父替你把乱掉的息顺了顺。不算痊愈，能走路了。" };
};

function bestItem(state, battle) {
  var hpR = state.hp / JH.maxHp(state);
  var mpR = state.mp / JH.maxMp(state);
  function has(id) { return JH.itemQty(state, id) > 0; }
  if (hpR < 0.55 && has("dan")) return "dan";
  if (hpR < 0.6 && has("yao")) return "yao";
  if (state.status.poison > 0 && has("du")) return "du";
  if (state.status.injury >= 2 && has("liao")) return "liao";
  if ((state.status.deviation > 0 || state.status.demon) && has("xiang")) return "xiang";
  if (mpR < 0.35 && has("qi")) return "qi";
  if (hpR < 0.95 && has("yao")) return "yao";
  if (has("qi")) return "qi";
  if (has("liao")) return "liao";
  if (has("du")) return "du";
  if (has("xiang")) return "xiang";
  if (has("dan")) return "dan";
  return null;
}
JH.bestCombatItem = bestItem;

JH.useItem = function (state, id, battle) {
  var meta = JH.ITEMS[id];
  if (!meta || meta.kind !== "use" && meta.kind !== "manual" && meta.kind !== "mat") {
    return { ok: false, text: "这东西不能这样用。" };
  }
  if (JH.itemQty(state, id) <= 0) return { ok: false, text: "你没有这个。" };
  if (meta.kind === "mat") {
    if (id === "page") return { ok: false, text: "集齐三张后，可在门派页拼合。" };
    return { ok: false, text: "这是材料，提升武功时会自己用掉。" };
  }
  if (meta.kind === "manual") return JH.readManual(state, id);
  var use = meta.use || {};
  if (use.sits && state.yangqi) return { ok: false, text: "养气丹一日只借一坐。今日这粒已经吃过了。" };
  var takenAt = state.peiyuanAt == null ? -1 : (state.peiyuanAt | 0);
  if (use.perRealm && takenAt === (state.realm | 0)) {
    return { ok: false, text: "这一境的培元丹已经吃过了。破一境，才能再吃一粒。" };
  }
  if (use.heal && state.hp >= JH.maxHp(state) && !use.clear && !use.mp && !use.sits && !use.perRealm) {
    return { ok: false, text: "气血充盈，不必用药。" };
  }
  JH.removeItem(state, id, 1);
  var bits = [];
  if (use.sits) {
    state.yangqi = 1;
    bits.push(use.flavor || "丹气清而短，今日多出来的那一坐，先存在气里");
  }
  if (use.perRealm) {
    state.peiyuan = Math.min(6, (state.peiyuan | 0) + 1);
    state.peiyuanAt = state.realm | 0;
    bits.push(use.flavor || "这丹不借坐，是把一坐长进骨头里。这一境，只能吃一粒");
  }
  if (use.heal) {
    var h = healAmount(state, use.heal);
    var hpGain = Math.min(h, JH.maxHp(state) - state.hp);
    state.hp += h;
    if (hpGain > 0) bits.push("气血回来了" + hpGain + "点");
  }
  if (use.mp) {
    var mpGain = Math.min(use.mp, JH.maxMp(state) - state.mp);
    state.mp += use.mp;
    if (mpGain > 0) bits.push("内力拢回来" + mpGain + "点");
  }
  if (use.clear === "injury") { state.status.injury = 0; bits.push("伤势消了"); }
  if (use.clear === "poison") { state.status.poison = 0; bits.push("毒解了"); }
  if (use.clear === "deviation") {
    state.status.deviation = 0;
    bits.push("走火被压住");
    if (use.demon && state.status.demon) {
      if (state.attrs.will >= 16 || Math.random() < 0.45) {
        state.status.demon = false;
        bits.push("心魔也安静了");
      } else bits.push("心魔还在");
    }
  }
  JH.clampVitals(state);
  return { ok: true, text: "你用了" + meta.name + "，" + (bits.join("，") || "没什么感觉") + "。" };
};

JH.readManual = function (state, itemId) {
  var item = JH.ITEMS[itemId];
  if (!item || item.kind !== "manual") return { ok: false, text: "这不是秘籍。" };
  var blocked = conflictsWith(state, "jiuxuan");
  if (blocked) return { ok: false, text: "九玄总纲与" + blocked + "不能同修。" };
  if (item.manual === "can" && state.realm < 2) return { ok: false, text: "融会之前，总纲看不懂。" };
  if (item.manual === "full" && state.realm < 3) return { ok: false, text: "登堂之后才能承受完本。" };
  JH.removeItem(state, itemId, 1);
  if (!state.skills.jiuxuan) state.skills.jiuxuan = { lv: item.manual === "full" ? 3 : 1, exp: 0 };
  else if (item.manual === "full") state.skills.jiuxuan.lv = Math.max(state.skills.jiuxuan.lv, 3);
  if (item.manual === "full") state.flags.fullScript = 1;
  return { ok: true, text: "你把" + item.name + "记进心里。" };
};

JH.combinePages = function (state) {
  if (JH.itemQty(state, "page") < 3) return { ok: false, text: "残页不足三张。" };
  JH.removeItem(state, "page", 3);
  JH.addItem(state, "manual-can", 1);
  return { ok: true, text: "三页拼成一部九玄总纲残本。" };
};

JH.equipItem = function (state, ref) {
  var row = JH.rowByRef ? JH.rowByRef(state, ref) : null;
  var id = row ? row.id : ref;
  var meta = JH.ITEMS[id];
  if (!meta || !meta.slot) return { ok: false, text: "这个不能装备。" };
  if (!row && JH.itemQty(state, id) <= 0) return { ok: false, text: "你没有这个。" };
  var stored = row && row.gear ? row.gear.uid : id;
  var label = JH.gearName ? JH.gearName(row || { id: id }) : meta.name;
  if (state.equip[meta.slot] === stored) {
    state.equip[meta.slot] = null;
    JH.clampVitals(state);
    return { ok: true, text: "你卸下了" + label + "。" };
  }
  state.equip[meta.slot] = stored;
  JH.clampVitals(state);
  return { ok: true, text: "你装备了" + label + "。" };
};

JH.discardItem = function (state, ref) {
  var row = JH.rowByRef ? JH.rowByRef(state, ref) : null;
  if (row && row.gear) {
    var name = JH.gearName(row);
    state.bag = state.bag.filter(function (x) { return x !== row; });
    ["weapon", "armor", "accessory"].forEach(function (slot) {
      if (state.equip[slot] === row.gear.uid) state.equip[slot] = null;
    });
    return { ok: true, text: "你丢弃了" + name + "。" };
  }
  var id = row ? row.id : ref;
  var meta = JH.ITEMS[id];
  if (!meta) return { ok: false, text: "没有这件东西。" };
  if (!JH.removeItem(state, id, 1)) return { ok: false, text: "你没有这个。" };
  return { ok: true, text: "你丢弃了" + meta.name + "。" };
};

JH.eventContext = function (state, monster) {
  var p = placeOf(state.place) || {};
  return {
    sect: state.sect,
    placeTags: p.tags || [],
    enemyTags: monster ? (monster.tags || []) : [],
    time: state.time,
    realm: state.realm,
    level: state.level,
    injury: !!(state.status && state.status.injury > 0),
    demon: !!(state.status && state.status.demon),
    poison: !!(state.status && state.status.poison > 0),
    cold: !!(state.status && state.status.cold > 0),
    flags: state.flags || {},
    cooldowns: state.cooldowns || {},
    eventClock: state.eventClock || 0,
    battleCount: state.battleCount || 0,
    practiceCount: state.practiceCount || 0,
    lastEvent: state.lastEvent || null,
    recentEvents: state.recentEvents || [],
    luckBias: JH.luckBias(state),
    overDanger: Math.max(0, ((p && p.danger) || 0) - (state.realm || 0)),
    sect: state.sect,
    justTurned: !!(state.flags && state.flags.justTurned),
    threadBeats: (function () {
      var map = {};
      if (state.threads) Object.keys(state.threads).forEach(function (id) { map[id] = state.threads[id].beat | 0; });
      return map;
    })()
  };
};

function eventReady(e, ctx) {
  if (e.once && ctx.flags[e.id]) return false;
  if (e.joined && !ctx.sect) return false;
  if (e.when && ctx.moment && e.when.indexOf(ctx.moment) < 0) return false;
  if (e.minRealm != null && (ctx.realm || 0) < e.minRealm) return false;
  if (e.maxRealm != null && (ctx.realm || 0) > e.maxRealm) return false;
  if ((ctx.recentEvents || []).indexOf(e.id) >= 0) return false;
  if (ctx.lastEvent && ctx.lastEvent === e.id) return false;
  var cd = e.cooldown || 4;
  if (ctx.cooldowns[e.id] != null && (ctx.eventClock - ctx.cooldowns[e.id]) < cd) return false;
  if (e.sect && e.sect !== ctx.sect) return false;
  if (e.phase && ctx.phase && e.phase.indexOf(ctx.phase) < 0) return false;
  if (e.need === "injury" && !ctx.injury) return false;
  if (e.need === "demon" && !ctx.demon) return false;
  if (e.need === "poison" && !ctx.poison) return false;
  if (e.need === "cold" && !ctx.cold) return false;
  if (e.needTurnin && !ctx.justTurned) return false;
  if (e.needFlag && !(ctx.flags && ctx.flags[e.needFlag])) return false;
  if (e.unlessFlag && ctx.flags && ctx.flags[e.unlessFlag]) return false;
  if (e.skipTags && e.skipTags.some(function (t) { return (ctx.enemyTags || []).indexOf(t) >= 0; })) return false;
  if (e.thread) {
    var beat = (ctx.threadBeats && ctx.threadBeats[e.thread]) || 0;
    if (e.minBeat != null && beat < e.minBeat) return false;
    if (e.maxBeat != null && beat > e.maxBeat) return false;
    if (e.minBeat == null && !beat) return false;
  }
  if (ctx.onlyThread && !e.thread) return false;
  if (e.placeTags && !e.placeTags.some(function (t) { return (ctx.placeTags || []).indexOf(t) >= 0; })) return false;
  if (ctx.townOnly && (!e.placeTags || e.placeTags.indexOf("town") < 0)) return false;
  if (e.timeNot != null && e.timeNot === ctx.time && (e.timeStrict || !ctx.relax)) return false;
  if (e.time != null && e.time !== ctx.time && (e.timeStrict || !ctx.relax)) return false;
  if (!ctx.relax) {
    if (e.enemyTags && !e.enemyTags.some(function (t) { return ctx.enemyTags.indexOf(t) >= 0; })) return false;
  }
  return true;
}
JH.eventReady = eventReady;

function eventWeight(e, ctx) {
  var w = e.weight || 1;
  if (e.early && (ctx.battleCount < 5 || ctx.practiceCount < 4)) w *= 2;
  if (e.sect && e.sect === ctx.sect) w *= 2.5;
  if (e.thread && ctx.threadBeats && ctx.threadBeats[e.thread]) w *= 5;
  if (!ctx.relax && e.placeTags && e.placeTags.some(function (t) { return ctx.placeTags.indexOf(t) >= 0; })) w *= 2.2;
  if (ctx.moment === "town" && e.placeTags && e.placeTags.indexOf("town") >= 0) w *= 3;
  if (ctx.moment === "town" && (!e.placeTags || e.placeTags.indexOf("town") < 0)) w *= 0.2;
  if (!ctx.relax && e.enemyTags && e.enemyTags.some(function (t) { return ctx.enemyTags.indexOf(t) >= 0; })) w *= 2.2;
  if (e.time != null && e.time === ctx.time) w *= 1.5;
  var bias = ctx.luckBias || 0;
  if ((bias || ctx.overDanger) && (e.pool === "life" || e.pool === "combat")) {
    var tone = eventTone(e);
    if (bias && tone === "danger") w *= Math.max(0.55, 1 - bias * 2.5);
    else if (bias && tone === "fortune") w *= 1 + bias * 2.5;
    if (tone === "danger" && ctx.overDanger) w *= 1 + ctx.overDanger * 0.22 * Math.max(0.45, 1 - bias * 4);
  }
  return w;
}
JH.eventWeight = eventWeight;

function toneOf(effects) {
  if (!effects) return 0;
  var score = 0;
  if (effects.fight) score -= 2;
  if (effects.hp && effects.hp <= -8) score -= 1;
  if (effects.injury || effects.poison || effects.deviation) score -= 1;
  if ((effects.copper && effects.copper > 0) || (effects.items && effects.items.length)) score += 1;
  return score;
}

function eventTone(e) {
  var score = 0;
  (e.choices || []).forEach(function (c) {
    (c.outcomes || []).forEach(function (o) { score += toneOf(o.effects); });
    if (c.success) score += toneOf(c.success.effects);
    if (c.fail) score += toneOf(c.fail.effects);
  });
  if (score <= -2) return "danger";
  if (score >= 2) return "fortune";
  return "mixed";
}

JH.pickEvent = function (pool, ctx) {
  var list = JH.EVENTS.filter(function (e) { return e.pool === pool && eventReady(e, ctx); });
  if (!list.length) return null;
  var total = list.reduce(function (s, e) { return s + eventWeight(e, ctx); }, 0);
  var roll = Math.random() * total;
  for (var i = 0; i < list.length; i++) {
    roll -= eventWeight(list[i], ctx);
    if (roll <= 0) return list[i];
  }
  return list[list.length - 1];
};

JH.noteEvent = function (state, ev) {
  state.eventClock = (state.eventClock || 0) + 1;
  state.cooldowns[ev.id] = state.eventClock;
  if (ev.once) state.flags[ev.id] = 1;
  state.lastEvent = ev.id;
  state.recentEvents = state.recentEvents || [];
  state.recentEvents.push(ev.id);
  if (state.recentEvents.length > 12) state.recentEvents = state.recentEvents.slice(-12);
};

JH.rollLife = function (state, moment) {
  if (!state || state.dead) return null;
  var n = state.lifeSince || 0;
  if (n === 0 && state.lastEvent) { state.lifeSince = 1; return null; }
  var chance = { travel: 0.28, town: 0.24, rest: 0.3, talk: 0.12, join: 0.4, errand: 0.35 }[moment] || 0.3;
  if (n >= 4) chance = Math.max(chance, 0.5);
  var openThread = state.threads && Object.keys(state.threads).some(function (id) {
    var row = state.threads[id];
    return row && row.beat > 0 && !row.closed;
  });
  if (state.lastLifeWild && openThread) chance = Math.min(chance, 0.34);
  if (Math.random() > chance) {
    state.lifeSince = n + 1;
    if (state.flags) delete state.flags.justTurned;
    return null;
  }
  var ctx = JH.eventContext(state, null);
  ctx.moment = moment;
  ctx.relax = false;
  var ev = null;
  if (openThread) {
    ctx.onlyThread = true;
    ev = JH.pickEvent("life", ctx);
    ctx.onlyThread = false;
  }
  if (!ev && !(state.lastLifeWild && openThread)) {
    ev = JH.pickEvent("life", ctx);
    if (!ev && n >= 2 && moment !== "town") {
      ctx.relax = true;
      ev = JH.pickEvent("life", ctx);
    }
    if (!ev && n >= 2 && moment === "town") {
      ctx.relax = true;
      ctx.townOnly = true;
      ev = JH.pickEvent("life", ctx);
    }
  }
  if (state.flags) delete state.flags.justTurned;
  if (!ev) {
    state.lifeSince = n + 1;
    return null;
  }
  state.lifeSince = 0;
  state.lastLifeWild = !ev.thread;
  JH.noteEvent(state, ev);
  return ev;
};

JH.planCombatEvent = function (state, monster) {
  var seen = state.battleCount || 0;
  state.battleCount = seen + 1;
  var n = state.battlesSinceEvent || 0;
  var want = false;
  if (seen === 0) want = Math.random() < 0.8;
  else if (n >= 4) want = true;
  else if (n >= 2) want = Math.random() < (seen < 4 ? 0.7 : 0.5);
  if (!want) {
    state.battlesSinceEvent = n + 1;
    return { event: null, phase: null };
  }
  var phases = ["before", "mid", "after"];
  for (var i = phases.length - 1; i > 0; i--) {
    var j = rand(i + 1);
    var tmp = phases[i]; phases[i] = phases[j]; phases[j] = tmp;
  }
  var ctx = JH.eventContext(state, monster);
  var p;
  for (p = 0; p < phases.length; p++) {
    ctx.phase = phases[p];
    ctx.relax = false;
    var ev = JH.pickEvent("combat", ctx);
    if (ev) {
      state.battlesSinceEvent = 0;
      JH.noteEvent(state, ev);
      return { event: ev, phase: phases[p] };
    }
  }
  for (p = 0; p < phases.length; p++) {
    ctx.phase = phases[p];
    ctx.relax = true;
    var ev2 = JH.pickEvent("combat", ctx);
    if (ev2) {
      state.battlesSinceEvent = 0;
      JH.noteEvent(state, ev2);
      return { event: ev2, phase: phases[p] };
    }
  }
  state.battlesSinceEvent = n + 1;
  return { event: null, phase: null };
};

JH.rollPractice = function (state) {
  var n = state.practicesSinceEvent || 0;
  var c = state.practiceCount || 0;
  var want = false;
  if (c === 0) want = Math.random() < 0.65;
  else if (n >= 3) want = true;
  else if (n >= 2) want = Math.random() < 0.8;
  else if (c === 1) want = Math.random() < 0.55;
  state.practiceCount = c + 1;
  tickTaskPractice(state);
  if (want) {
    var ctx = JH.eventContext(state, null);
    ctx.phase = "practice";
    ctx.relax = false;
    var ev = JH.pickEvent("practice", ctx);
    if (!ev) {
      ctx.relax = true;
      ev = JH.pickEvent("practice", ctx);
    }
    if (ev) {
      state.practicesSinceEvent = 0;
      JH.noteEvent(state, ev);
      return { event: ev };
    }
  }
  state.practicesSinceEvent = n + 1;
  return { event: null };
};

function applyFlag(state, flag) {
  if (!flag || !flag.k) return;
  state.flags[flag.k] = flag.v;
  if (flag.k === "swordPath") state.swordPath = flag.v;
}

JH.applyEffects = function (state, effects, battle) {
  effects = effects || {};
  var lines = [];
  if (effects.hp) {
    var d = effects.hp > 0 ? healAmount(state, effects.hp) : effects.hp;
    state.hp += d;
  }
  if (effects.mp) state.mp += effects.mp;
  if (effects.exp) lines = lines.concat(gainExp(state, effects.exp));
  if (effects.potential) {
    state.potential += effects.potential;
    lines.push("潜能 +" + effects.potential + "。");
  }
  if (effects.copper) state.copper = Math.max(0, state.copper + effects.copper);
  if (effects.luck) {
    if (!state.attrs) state.attrs = {};
    var beforeLuck = state.attrs.luck == null ? 10 : (state.attrs.luck | 0);
    var nextLuck = JH.clamp(beforeLuck + (effects.luck | 0), 1, 24);
    state.attrs.luck = nextLuck;
    if (nextLuck !== beforeLuck) lines.push(nextLuck > beforeLuck ? "福缘厚了一分。" : "福缘薄了一分。");
  }
  if (effects.rep) {
    var r = effects.rep;
    if (r > 0 && state.status.precept > 0) r = Math.ceil(r / 2);
    state.rep += r;
  }
  if (effects.enyi) {
    state.enyi = Math.max(0, (state.enyi | 0) + effects.enyi);
    lines.push(effects.enyi > 0 ? "你记下了一份恩义。" : "有一份恩义散了。");
  }
  if (effects.contrib) state.contrib += effects.contrib;
  if (effects.mood) state.status.mood = JH.clamp(state.status.mood + effects.mood, 0, 100);
  if (effects.prof) {
    Object.keys(effects.prof).forEach(function (k) {
      state.prof[k] = Math.max(0, (state.prof[k] || 0) + effects.prof[k]);
    });
  }
  if (effects.skillExp) {
    var sid = JH.activeSkillId(state);
    if (sid && state.skills[sid]) state.skills[sid].exp += effects.skillExp;
  }
  (effects.items || []).forEach(function (it) {
    if (JH.ITEMS[it.id]) {
      JH.addItem(state, it.id, it.n || 1);
      lines.push("获得" + JH.ITEMS[it.id].name + "。");
    }
  });
  if (effects.injury) state.status.injury += effects.injury;
  if (effects.poison) state.status.poison += effects.poison;
  if (effects.cold) state.status.cold = Math.max(0, state.status.cold + effects.cold);
  if (effects.deviation) state.status.deviation += effects.deviation;
  if (effects.healInjury) state.status.injury = Math.max(0, state.status.injury - effects.healInjury);
  if (effects.clearPoison) state.status.poison = 0;
  if (effects.clearCold) state.status.cold = 0;
  if (effects.clearDeviation) state.status.deviation = 0;
  if (Object.prototype.hasOwnProperty.call(effects, "demon")) state.status.demon = !!effects.demon;
  if (effects.precept) {
    state.status.precept += effects.precept;
    if (state.gender === "male" && state.sect === "jinding") state.rep -= 1;
  }
  applyFlag(state, effects.flag);
  applyFlag(state, effects.flags);
  if (effects.mark) {
    var marks = Array.isArray(effects.mark) ? effects.mark : [effects.mark];
    marks.forEach(function (k) { if (k) applyFlag(state, { k: k, v: 1 }); });
  }
  if (effects.pass) state.flags["passed:" + effects.pass] = 1;
  if (effects.clearFlag) delete state.flags[effects.clearFlag];
  if (effects.buff) {
    state.buffs = state.buffs || [];
    state.buffs.push({
      id: effects.buff.id || "b",
      name: effects.buff.name || "增益",
      battles: effects.buff.battles || 1,
      dmgMul: effects.buff.dmgMul || 0,
      hit: effects.buff.hit || 0,
      dodge: effects.buff.dodge || 0
    });
  }
  if (battle && effects.enemyHp) battle.hp = Math.max(0, battle.hp - effects.enemyHp);
  if (battle && effects.enemyHeal) battle.hp = Math.min(battle.maxHp, battle.hp + effects.enemyHeal);
  var revived = false;
  if (battle && effects.revive) {
    battle.hp = Math.max(1, Math.round(battle.maxHp * effects.revive));
    battle.over = null;
    revived = true;
  }
  var go = null;
  if (effects.go && placeOf(effects.go)) {
    state.place = effects.go;
    go = effects.go;
    JH.pushLog(state, "你到了" + JH.placeName(state) + "。");
  }
  if (JH.storySettle) JH.storySettle(state);
  JH.clampVitals(state);
  var defeated = state.hp <= 0;
  if (defeated) state.hp = 0;
  return {
    lines: lines,
    followFight: effects.fight || null,
    cancelFight: !!effects.cancelFight,
    defeated: defeated,
    go: go,
    revived: revived
  };
};

JH.checkOdds = function (state, event, choice) {
  if (!choice || !choice.check) return null;
  var stat = state.attrs[choice.check.stat] || 10;
  var bonus = 0;
  if (choice.check.stat === "agi") bonus = Math.floor(state.prof.qing / 25);
  if (choice.check.stat === "int") bonus = Math.floor((state.prof.nei + state.attrs.int) / 40);
  if (choice.check.stat === "con") bonus = Math.floor(state.prof.nei / 30);
  if (choice.check.stat === "will") bonus = Math.floor(state.status.mood / 50);
  if (event && event.pool === "life" && choice.check.stat !== "luck") bonus += Math.round(JH.luckBias(state) * 12);
  var need = choice.check.dc - stat - bonus;
  var wins = 6 - Math.max(0, need);
  if (wins < 0) wins = 0;
  if (wins > 6) wins = 6;
  return wins / 6;
};

JH.resolveChoice = function (state, event, choiceId, battle) {
  var choice = (event.choices || []).find(function (c) { return c.id === choiceId; });
  if (!choice) return { texts: ["你没有做出选择。"], extra: [], followFight: null, cancelFight: false, defeated: false };
  var branch;
  if (choice.check) {
    var stat = state.attrs[choice.check.stat] || 10;
    var bonus = 0;
    if (choice.check.stat === "agi") bonus = Math.floor(state.prof.qing / 25);
    if (choice.check.stat === "int") bonus = Math.floor((state.prof.nei + state.attrs.int) / 40);
    if (choice.check.stat === "con") bonus = Math.floor(state.prof.nei / 30);
    if (choice.check.stat === "will") bonus = Math.floor(state.status.mood / 50);
    if (event && event.pool === "life" && choice.check.stat !== "luck") bonus += Math.round(JH.luckBias(state) * 12);
    var ok = stat + bonus + rand(6) >= choice.check.dc;
    branch = ok ? choice.success : choice.fail;
  } else {
    var list = choice.outcomes || [];
    var weights = list.map(function (o) {
      return Math.max(0.05, (o.w || 1) * JH.luckOutcomeMul(state, o.effects));
    });
    var total = weights.reduce(function (s, w) { return s + w; }, 0);
    var roll = Math.random() * total;
    branch = list[0];
    for (var i = 0; i < list.length; i++) {
      roll -= weights[i];
      if (roll <= 0) { branch = list[i]; break; }
    }
  }
  var effects = branch.effects || {};
  var applied = JH.applyEffects(state, effects, battle);
  return {
    texts: branch.text || [],
    extra: applied.lines,
    followFight: applied.followFight,
    cancelFight: applied.cancelFight,
    defeated: applied.defeated,
    go: applied.go,
    revived: applied.revived,
    backlash: JH.practiceBacklash(effects),
    insight: choice.insight || "",
    choiceLabel: choice.label || ""
  };
};

JH.practiceBacklash = function (effects) {
  if (!effects) return false;
  if (effects.deviation > 0) return true;
  if (effects.poison > 0) return true;
  if (effects.cold > 0) return true;
  if (effects.injury > 0) return true;
  return false;
};

function noteCleanPractice(state, lines) {
  state.flags.cleanPractice = (state.flags.cleanPractice || 0) + 1;
  if (state.flags.cleanPractice % 2 === 0) {
    state.attrs.will += 1;
    lines.push("心性稳了一分。");
  }
}
JH.noteCleanPractice = noteCleanPractice;

JH.standardPractice = function (state) {
  if (!state.sect || !JH.SECTS[state.sect]) {
    state.prof.fist += 3 + rand(2);
    state.prof.weapon += 3 + rand(2);
    state.prof.qing += 2;
    state.prof.nei += 2;
    var pot0 = 5 + Math.round(state.attrs.int * 0.15);
    state.potential += pot0;
    var linesW = ["你在空地上把拳脚和兵器又走了一遍。招式还粗，手脚却比昨日熟一点。", "潜能 +" + pot0 + "。"];
    noteCleanPractice(state, linesW);
    JH.clampVitals(state);
    return { lines: linesW, potential: pot0, hpLoss: 0, bad: false };
  }
  var pot = 7 + Math.round(state.attrs.int * 0.22);
  var lines = [];
  var hpLoss = 0;
  var bad = false;
  var sect = state.sect;
  var focus = JH.SECTS[sect].focus || [];
  focus.forEach(function (k) { state.prof[k] = (state.prof[k] || 0) + 3 + rand(3); });
  var sid = JH.activeSkillId(state);
  if (sid && state.skills[sid]) state.skills[sid].exp += 6 + rand(5);
  var internalId = JH.SECTS[sect].breath || JH.SECTS[sect].internal;
  if (internalId && state.skills[internalId] && internalId !== sid) state.skills[internalId].exp += 5;

  if (sect === "chanwu") {
    pot += 1;
    if (Math.random() < 0.08) { hpLoss = 6; lines.push("木人桩震得你虎口发麻，架子倒是更稳了。"); }
    else lines.push("你按定脉易筋诀入定，气息一层层沉下去。");
    if (state.status.injury > 0) state.status.injury -= 1;
  } else if (sect === "qingwei") {
    var lv = JH.internalLevel(state);
    if (lv < 3) { pot = Math.round(pot * 0.72); lines.push("推手尚生，劲在腕间打转，进境不快。"); }
    else { pot = Math.round(pot * 1.4); lines.push("粘劲已顺，力道被你卸开，进境忽然快了。"); }
  } else if (sect === "jianyue") {
    if (state.swordPath === "jian") {
      pot = Math.round(pot * 1.25);
      if (Math.random() < 0.2) { hpLoss = 12; state.status.injury += 1; bad = true; lines.push("你强记崖上险招，脚下一滑，小腿被石棱割开。"); }
      else lines.push("你把险招拆开再合上，剑意更锋，也更危险。");
    } else if (state.swordPath === "qi") {
      state.prof.nei += 3;
      pot = Math.round(pot * 0.95);
      lines.push("你弃了险招，只以紫霞聚气功温养剑心。");
    } else lines.push("你在崖边拆招，剑与气两途都还没选定。");
  } else if (sect === "yunyou") {
    pot += 2;
    state.prof.fist += 2;
    if (Math.random() < 0.12) { hpLoss = 8; lines.push("一掌砸在石锁上，反震得胸口发闷。"); }
    else lines.push("你对着石锁把苍龙十八掌一掌掌砸实，掌风虎虎。");
  } else if (sect === "youling") {
    var roll = state.attrs.con + rand(6);
    if (roll >= 13) { pot = Math.round(pot * 1.35); lines.push("寒玉榻冷得刺骨，你却把素心合修诀运转得更纯。"); }
    else { pot = Math.round(pot * 0.8); hpLoss = 10; state.status.cold += 2; bad = true; lines.push("寒气侵入经脉，你牙关打颤，只得提前收功。"); }
  } else if (sect === "duzhao") {
    pot = Math.round(pot * 1.5);
    state.rep -= 1;
    if (Math.random() < 0.3) {
      hpLoss = 14; state.status.poison += 2; state.status.deviation += 1; bad = true;
      lines.push("毒气反噬，你眼前发黑，经脉像被虫咬。");
    } else lines.push("你以毒淬体，进境快得邪门，气息里带上了一股甜腥。");
  } else if (sect === "liehuo") {
    pot = Math.round(pot * 1.3);
    if (Math.random() < 0.24) {
      state.status.deviation += 2; hpLoss = 12; bad = true;
      lines.push("秘卷上的字像火。你强行再看一层，真气忽然逆走。");
    } else lines.push("你按乾坤移劲诀把一缕炽气压进丹田。危险，可也扎实。");
  } else if (sect === "biyu") {
    if (state.attrs.int < 13) { pot = Math.round(pot * 0.7); lines.push("阵图在你眼前缠成一团，悟性还差一分。"); }
    else { pot = Math.round(pot * 1.2); state.prof.nei += 2; lines.push("箫声与阵位渐渐重合，你心里一亮。"); }
  } else if (sect === "yunhe") {
    pot = Math.round(pot * (0.55 + state.status.mood / 100));
    state.prof.qing += 2;
    if (state.status.mood < 40) lines.push("心境浮躁，纳息总在中途散掉。");
    else lines.push("你踏着涟漪步纳息，呼吸又轻又长。");
    state.status.mood = JH.clamp(state.status.mood + 2, 0, 100);
  } else if (sect === "jinding") {
    if (state.status.precept > 0) { pot = Math.round(pot * 0.65); lines.push("戒律已破，功课做得再齐，真气也回流得慢。"); }
    else { pot += 1; state.rep += 1; lines.push("你把断念剑法一式式练完，心如止水。"); }
  }
  state.potential += pot;
  state.contrib += 1;
  if (!bad) noteCleanPractice(state, lines);
  if (["chanwu", "qingwei", "jinding", "yunhe", "biyu"].indexOf(sect) >= 0) {
    state.mp = Math.min(JH.maxMp(state), state.mp + healAmount(state, 4));
  }
  if (hpLoss) state.hp = Math.max(1, state.hp - hpLoss);
  JH.clampVitals(state);
  lines.push("潜能 +" + pot + "。");
  return { lines: lines, potential: pot, hpLoss: hpLoss, bad: bad };
};

function logPack(book, key) {
  if (!book) return [];
  var pack = book[key];
  if ((!pack || !pack.length) && key === "skillHigh") pack = book.skill;
  if (!pack || !pack.length) pack = book.atk;
  return pack || [];
}

function combatLine(state, key, foe, battle) {
  var lines = [];
  function add(book) {
    logPack(book, key).forEach(function (line) {
      if (line && lines.indexOf(line) < 0) lines.push(line);
    });
  }
  var tags = (battle && battle.tags) || [];
  if (tags.indexOf("beast") >= 0) add(JH.BEAST_LOGS);
  else if (tags.indexOf("named") >= 0) add(JH.NAMED_LOGS);
  else if (tags.indexOf("disciple") >= 0) add(JH.DISCIPLE_LOGS);
  else if (tags.indexOf("wanderer") >= 0) add(JH.WANDERER_LOGS);
  else if (tags.indexOf("soldier") >= 0) add(JH.SOLDIER_LOGS);
  else if (tags.indexOf("cult") >= 0) add(JH.CULT_LOGS);
  else if (tags.indexOf("bandit") >= 0) add(JH.BANDIT_LOGS);
  var place = placeOf(state.place);
  var ptags = (place && place.tags) || [];
  if (JH.PLACE_LOGS) {
    ptags.forEach(function (t) { if (JH.PLACE_LOGS[t]) add(JH.PLACE_LOGS[t]); });
  }
  var weapon = (JH.worn && JH.worn(state, "weapon")) || null;
  var wtag = weapon && weapon.tag;
  if (wtag && JH.WEAPON_LOGS && JH.WEAPON_LOGS[wtag]) add(JH.WEAPON_LOGS[wtag]);
  var book = state.sect && JH.SECTS[state.sect] ? JH.SECTS[state.sect].logs : JH.WANDER_LOGS;
  add(book);
  if (!lines.length) lines = (JH.WANDER_LOGS[key] || JH.WANDER_LOGS.atk).slice();
  var recent = (battle && battle.recentLines) || [];
  var pool = lines.filter(function (line) { return recent.indexOf(line) < 0; });
  if (!pool.length) {
    var last = recent.length ? recent[recent.length - 1] : "";
    pool = lines.filter(function (line) { return line !== last; });
  }
  if (!pool.length) pool = lines;
  var chosen = pool[rand(pool.length)];
  if (battle) {
    battle.recentLines = recent.concat([chosen]).slice(-8);
    battle.lastLine = chosen;
  }
  return chosen.replaceAll("{foe}", foe);
}

function buffMods(state) {
  var dmg = 0, hit = 0, dodge = 0;
  (state.buffs || []).forEach(function (b) {
    dmg += b.dmgMul || 0;
    hit += b.hit || 0;
    dodge += b.dodge || 0;
  });
  return { dmg: dmg, hit: hit, dodge: dodge };
}

function applyProc(state, battle, skill, dmg) {
  var lines = [];
  var lv = skill.lv || 1;
  if (skill.proc === "jinshen") {
    var h = healAmount(state, 4 + lv);
    state.hp += h;
    lines.push("金身一振，你收回一口气血。");
  } else if (skill.proc === "poison") {
    battle.poison = (battle.poison || 0) + 2;
    dmg += 4;
    lines.push("毒劲渗进伤口，" + battle.name + "的动作萎了一萎。");
  } else if (skill.proc === "drain") {
    state.mp = Math.min(JH.maxMp(state), state.mp + 6);
    lines.push("你粘住它的劲，牵走了一缕内息。");
  } else if (skill.proc === "shift") {
    battle.shift = 0.35;
    lines.push("你把这一击挪开半寸，下一记来劲会轻一些。");
  } else if (skill.proc === "sound") {
    dmg += Math.round(battle.def * 0.5);
    lines.push("箫音一绕，它的防御像被阵脚带歪了。");
  } else if (skill.proc === "bleed") {
    battle.bleed = (battle.bleed || 0) + 2;
    lines.push("伤口撕开，血顺着" + battle.name + "的动作往下走。");
  } else if (skill.proc === "pierce") {
    dmg += 4 + lv;
    lines.push("这一下又细又准，像针一样钻进去。");
  } else if (skill.proc === "burn") {
    dmg += 6;
    lines.push("炽气贴着伤口一烫，" + battle.name + "痛得一缩。");
  } else if (skill.proc === "shock") {
    dmg += 5;
    lines.push("掌风如龙，余劲还在它骨头里震。");
  } else if (skill.proc === "lock") {
    dmg += battle.agi > state.attrs.agi ? 6 : 3;
    lines.push("你锁住它的去势，再一引，它自己失去了重心。");
  } else if (skill.proc === "dodgebuff") {
    state.buffs.push({ id: "step", name: "步法轻灵", battles: 2, dmgMul: 0, hit: 0, dodge: 0.1 });
    lines.push("你这一步只求闪，身法轻了一截。");
  }
  return { dmg: dmg, lines: lines };
}

JH.monsterMark = function (m) {
  if (!m) return "可战";
  if (m.tags.indexOf("boss") >= 0) return "头目";
  if (m.tags.indexOf("elite") >= 0) return "强敌·有机缘";
  if (m.tags.indexOf("poison") >= 0) return "带毒";
  if (m.tags.indexOf("cult") >= 0) return "邪气";
  if (m.tags.indexOf("soldier") >= 0) return "甲厚";
  if (m.tags.indexOf("named") >= 0) return "有名";
  if (m.tags.indexOf("disciple") >= 0) return "外门";
  if (m.tags.indexOf("wanderer") >= 0) return "闲人";
  if (m.tags.indexOf("bandit") >= 0) return "抢钱";
  if (m.id === "boss") return "守墓";
  if (m.tags.indexOf("beast") >= 0) return m.level >= 7 ? "凶兽" : "有皮";
  return "可战";
};

JH.monsterTell = function (m) {
  if (!m) return "";
  if (m.tags.indexOf("boss") >= 0) return "这是头目。赢了，往往有一份不能两全的机缘。";
  if (m.tags.indexOf("elite") >= 0) return "比寻常的凶。打倒它，常常能摸到一件改命的东西。";
  if (m.tags.indexOf("poison") >= 0) return "皮薄，可伤口会发甜。别光顾着砍。";
  if (m.tags.indexOf("cult") >= 0) return "邪气会往心里钻。身上可能有残页。";
  if (m.tags.indexOf("soldier") >= 0) return "甲厚，打得慢。身上也许有信物。";
  if (m.tags.indexOf("named") >= 0) return "有名有姓的人。打退或放过之后，今日不会再应战。";
  if (m.tags.indexOf("disciple") >= 0) return "外门弟子，用的是那一门的路数。败了，门里会记你一眼。";
  if (m.tags.indexOf("wanderer") >= 0) return "路上的闲人。招式散，话多，不是木桩。";
  if (m.tags.indexOf("bandit") >= 0) return "他们为钱动手，也更容易掉钱和兵器。";
  if (m.tags.indexOf("beast") >= 0 && m.level >= 7) return "凶兽。皮和骨都比野狗值钱，爪也更狠。";
  if (m.tags.indexOf("beast") >= 0) return "野兽。爪牙利，铜钱少，身上也许有皮。";
  return "寻常对手，没有特别的花头。";
};

JH.makeBattle = function (state, monsterId) {
  var m = JH.MONSTERS[monsterId];
  var hp = Math.round(m.hp * (0.94 + Math.random() * 0.12));
  state.fights = (state.fights || 0) + 1;
  return {
    monsterId: monsterId,
    name: m.name,
    glyph: m.glyph,
    wolf: !!m.wolf,
    hp: hp,
    maxHp: hp,
    atk: m.atk,
    def: m.def,
    agi: m.agi,
    level: m.level,
    tags: m.tags.slice(),
    exp: m.exp,
    copper: m.copper,
    drops: m.drops,
    intro: m.intro,
    tell: JH.monsterTell(m),
    mark: JH.monsterMark(m),
    over: null,
    turn: 0,
    bleed: 0,
    poison: 0,
    shift: 0,
    rewarded: false,
    punished: false
  };
};

function endCommon(state) {
  state.buffs = (state.buffs || []).map(function (b) {
    return { id: b.id, name: b.name, battles: b.battles - 1, dmgMul: b.dmgMul, hit: b.hit, dodge: b.dodge };
  }).filter(function (b) { return b.battles > 0; });
  JH.passHour(state);
}

JH.playerStrike = function (state, battle, kind) {
  var lines = [];
  if (battle.over) return { lines: lines, ended: battle.over };
  if (state.status.poison > 0) {
    var pd = 3 + state.status.poison * 2;
    var poisonAcc = JH.worn ? JH.worn(state, "accessory") : itemOf(state.equip.accessory);
    if (poisonAcc && poisonAcc.resist === "poison") pd = Math.round(pd * 0.6);
    state.hp -= pd;
    state.status.poison -= 1;
    lines.push("毒劲发作，你的气血又掉了一截。（-" + pd + "）");
    if (state.hp <= 0) return { lines: lines, ended: "lose" };
  }
  if (battle.bleed > 0) {
    var bleedDmg = 3 + battle.bleed;
    battle.hp -= bleedDmg;
    battle.bleed -= 1;
    lines.push(battle.name + "的伤口还在渗血。（-" + bleedDmg + "）");
    if (battle.hp <= 0) return { lines: lines, ended: "win" };
  }
  if (battle.poison > 0) {
    battle.hp -= 4;
    battle.poison -= 1;
    lines.push("蚀劲还在" + battle.name + "体内走。（-4）");
    if (battle.hp <= 0) return { lines: lines, ended: "win" };
  }
  var calm = JH.wornEffect && JH.wornEffect(state, "calm");
  var devChance = (state.status.deviation > 0 || state.status.demon)
    ? 0.18 + (state.status.demon ? 0.12 : 0) + state.status.deviation * 0.04 : 0;
  if (calm) devChance *= 0.45;
  if (devChance && Math.random() < devChance) {
    state.status.deviation = Math.max(0, state.status.deviation - 1);
    if (Math.random() < 0.5) {
      lines.push("真气忽然逆走，你这一招打空了，心口发烫。");
      return { lines: lines, ended: null };
    }
    state.hp -= 6 + state.level;
    lines.push("走火入魔，劲力反震自身，你喉头一甜。");
    if (state.hp <= 0) return { lines: lines, ended: "lose" };
    return { lines: lines, ended: null };
  }
  if (kind === "item" || kind.indexOf("item:") === 0) {
    var id = kind === "item" ? bestItem(state) : kind.slice(5);
    if (!id || !JH.ITEMS[id] || JH.itemQty(state, id) <= 0) { lines.push("你摸了摸怀里，没有能用的药。"); return { lines: lines, ended: null }; }
    var used = JH.useItem(state, id, battle);
    lines.push(used.text);
    return { lines: lines, ended: state.hp <= 0 ? "lose" : null };
  }

  var skill = null;
  var skillMode = kind === "skill";
  if (skillMode) {
    var sid = JH.activeSkillId(state);
    var meta = JH.SKILLS[sid];
    var known = state.skills[sid];
    if (!meta || !known || state.mp <= 0) {
      lines.push("内力空了，你只能用最普通的攻势。");
      skillMode = false;
    } else {
      var cost = 8 + known.lv * 2;
      if (state.mp < cost) {
        lines.push("内力不足，这一招只得改成寻常攻势。");
        skillMode = false;
      } else {
        state.mp -= cost;
        skill = { id: meta.id, lv: known.lv, proc: meta.proc, ratio: meta.ratio, cat: meta.cat, weaponTags: meta.weaponTags, role: meta.role };
      }
    }
  }

  var weapon = (JH.worn && JH.worn(state, "weapon")) || { atk: 2, tag: "fist", quality: "凡铁", name: "空手" };
  var qmul = JH.QUALITY_MUL[weapon.quality] || 1;
  var tagOk = true;
  if (skill && skill.weaponTags && skill.weaponTags.indexOf("any") < 0 && skill.weaponTags.indexOf(weapon.tag) < 0) tagOk = false;
  var prof = state.prof.weapon;
  if (skill && (skill.cat === "fist" || skill.cat === "palm")) prof = state.prof.fist;
  if (skill && skill.cat === "qing") prof = state.prof.qing;
  var mods = buffMods(state);
  var atk = (weapon.atk * qmul + state.attrs.str * 0.75 + prof * 0.12) * JH.neiMul(state);
  var wornAcc = JH.worn ? JH.worn(state, "accessory") : itemOf(state.equip.accessory);
  if (wornAcc && wornAcc.atk) atk += wornAcc.atk;
  atk += affixOf(state, "armor", "atk");
  var skillBonus = (weapon.skillMul || 0) + affixOf(state, "armor", "skillMul") + affixOf(state, "accessory", "skillMul");
  if (skillBonus && skill) atk *= 1 + skillBonus;
  if (skill) atk *= (skill.ratio || 1.15) * (1 + (skill.lv - 1) * 0.1) * (1 + Math.min(0.15, (state.skills[skill.id].exp || 0) / 400));
  else atk *= 0.92;
  atk *= 1 + mods.dmg;
  atk *= 0.9 + Math.random() * 0.22;
  if (!tagOk) atk *= 0.7;
  if (state.swordPath === "jian" && skill && (skill.id === "xianfeng" || skill.id === "pojing")) atk *= 1.08;
  if (state.swordPath === "qi" && skill) atk *= 0.96;
  if (state.sect === "jinding" && state.status.precept > 0 && skill) atk *= 0.97;
  var style = JH.sectStyle(state);
  if (style && skill && style.skill) atk *= style.skill;
  if (style && style.wounded && battle.maxHp && battle.hp < battle.maxHp * 0.55) atk *= 1 + style.wounded;
  if (JH.wornEffect && JH.wornEffect(state, "beast") && battle.tags.indexOf("beast") >= 0) atk *= 1.2;
  if (JH.wornEffect && JH.wornEffect(state, "human") && battle.tags.indexOf("human") >= 0 && battle.tags.indexOf("beast") < 0) atk *= 1.12;
  if (JH.hasTrait(state, "meng")) atk += 2;
  var gap = battle.level - state.level;
  if (gap >= 2) atk *= Math.max(0.52, 1 - (gap - 1) * 0.07);
  var hit = 0.84 + (prof - battle.agi) / 280 + (skill ? skill.lv * 0.01 : 0) + mods.hit;
  if (!tagOk) hit *= 0.7;
  if (style && style.cleanHit && !state.status.precept) hit += style.cleanHit;
  if (style && style.moodHit && state.status.mood >= 60) hit += 0.05;
  hit = JH.clamp(hit, 0.42, 0.96);
  var key = "atk";
  if (skill) key = skill.lv >= 6 ? "skillHigh" : "skill";
  if (!tagOk && skill) lines.push("兵刃不合，招式发不开。");
  if (Math.random() > hit) {
    lines.push(combatLine(state, "miss", battle.name, battle));
    state.prof.weapon += 1;
    return { lines: lines, ended: null };
  }
  var defCut = battle.def * 0.4;
  if (style && style.ignoreDef) defCut *= 1 - style.ignoreDef;
  if (JH.wornEffect && JH.wornEffect(state, "ripple")) defCut *= 0.72;
  var dmg = Math.max(1, Math.round(atk - defCut));
  if (style && style.burn && skill) {
    dmg += style.burn;
    lines.push("炽气贴着这一击烫过去。");
  }
  if (skill && tagOk && skill.proc && Math.random() < Math.min(0.45, 0.08 + skill.lv * 0.03)) {
    var proc = applyProc(state, battle, skill, dmg);
    dmg = proc.dmg;
    lines = lines.concat(proc.lines);
  }
  if (state.swordPath === "jian" && skill && Math.random() < 0.08) {
    state.hp -= 6;
    lines.push("剑途的险劲回了一点到你自己腕上。");
  }
  battle.hp -= dmg;
  if (style && style.skillHp && skill) {
    state.hp -= style.skillHp;
    lines.push("掌力反震到自己胸口。");
  }
  if (skill && JH.wornEffect && JH.wornEffect(state, "skillHeal")) {
    state.hp += 3;
    lines.push("饮血的劲收回一点气血。");
  }
  if (style && style.poisonOnSkill && skill && Math.random() < style.poisonOnSkill) {
    battle.poison = (battle.poison || 0) + 2;
    lines.push("蚀劲沾上了" + battle.name + "的伤口。");
  }
  var book = state.sect && JH.SECTS[state.sect] ? JH.SECTS[state.sect].logs : JH.WANDER_LOGS;
  var mainLine = combatLine(state, (key === "skillHigh" && !(book.skillHigh || []).length) ? "skill" : key, battle.name, battle) + "（-" + dmg + "）";
  if (lines.length && lines[0].indexOf("兵刃不合") === 0) lines.splice(1, 0, mainLine);
  else lines.unshift(mainLine);
  if (skill) state.skills[skill.id].exp += 4;
  else {
    var trainId = JH.activeSkillId(state);
    if (trainId && state.skills[trainId]) state.skills[trainId].exp += 2;
  }
  if (skill && (skill.cat === "fist" || skill.cat === "palm")) state.prof.fist += 2;
  else if (skill && skill.cat === "qing") state.prof.qing += 2;
  else state.prof.weapon += 2;
  if (skill && skill.cat === "nei") state.prof.nei += 2;
  JH.clampVitals(state);
  if (battle.hp <= 0) return { lines: lines, ended: "win" };
  if (state.hp <= 0) return { lines: lines, ended: "lose" };
  return { lines: lines, ended: null };
};

JH.enemyStrike = function (state, battle) {
  var lines = [];
  if (battle.over || battle.hp <= 0) return { lines: lines, ended: battle.over };
  var wornAgi = 0;
  if (JH.worn) {
    ["weapon", "armor", "accessory"].forEach(function (slot) {
      var piece = JH.worn(state, slot);
      if (piece && piece.agi) wornAgi += piece.agi;
    });
  }
  var agi = state.attrs.agi + wornAgi - (state.status.cold || 0) * 2;
  var mods = buffMods(state);
  var dodge = (agi + state.prof.qing * 0.35 - battle.agi) / 140 + mods.dodge;
  var styleTaken = JH.sectStyle(state);
  if (styleTaken && styleTaken.dodge) dodge += styleTaken.dodge;
  var cap = 0.12 + JH.internalLevel(state) * 0.025 + state.prof.qing / 800;
  dodge = JH.clamp(dodge, 0.03, cap);
  if (Math.random() < dodge) {
    lines.push(combatLine(state, "dodge", battle.name, battle));
    state.prof.qing += 1;
    return { lines: lines, ended: null };
  }
  var armor = JH.worn ? JH.worn(state, "armor") : itemOf(state.equip.armor);
  var def = ((armor && armor.def) || 0) + state.attrs.con * 0.32 + affixOf(state, "weapon", "def") + affixOf(state, "accessory", "def");
  if (JH.hasTrait(state, "hou")) def += 3;
  var dmg = battle.atk + battle.level * 0.8 - def;
  var gap = battle.level - state.level;
  if (gap >= 2) dmg *= 1 + (gap - 1) * 0.11;
  if (gap <= -2) dmg *= Math.max(0.72, 1 + gap * 0.04);
  if (battle.shift) { dmg *= 1 - battle.shift; battle.shift = 0; }
  dmg = Math.max(1, Math.round(dmg * (0.88 + Math.random() * 0.24)));
  if (styleTaken && styleTaken.taken) dmg = Math.max(1, Math.round(dmg * styleTaken.taken));
  if (styleTaken && styleTaken.coldHurt && state.status.cold) dmg += 2;
  state.hp -= dmg;
  lines.push(combatLine(state, "hurt", battle.name, battle) + "（-" + dmg + "）");
  if (!battle.lingered && state.hp > 0 && state.hp < JH.maxHp(state) * 0.48) {
    var hardHit = (battle.level || 0) >= (state.level || 1) || (battle.tags || []).indexOf("elite") >= 0 || (battle.tags || []).indexOf("boss") >= 0 || (battle.tags || []).indexOf("chief") >= 0 || (battle.tags || []).indexOf("named") >= 0;
    if (hardHit && Math.random() < 0.34) {
      battle.lingered = true;
      state.status.injury = Math.min(3, (state.status.injury | 0) + 1);
      lines.push("劲吃进骨头里，留下一块余伤。这一下不是当场见血，是回去才疼。药铺、疗伤散，或去客栈睡一觉，才养得回来。");
    }
  }
  if (styleTaken && styleTaken.healOnHurt) {
    state.hp += styleTaken.healOnHurt;
    lines.push("金身挡住一截，你收回一点气血。");
  }
  if (JH.wornEffect && JH.wornEffect(state, "hurtHeal")) {
    state.hp += 3;
    lines.push("回春的衣料把伤托住了一点。");
  }
  if (styleTaken && styleTaken.mpOnHit) {
    state.mp = Math.min(JH.maxMp(state), state.mp + styleTaken.mpOnHit);
    lines.push("来劲被你卸开，内息倒回来一点。");
  }
  if (battle.tags.indexOf("poison") >= 0 && Math.random() < 0.3) {
    state.status.poison += 1;
    lines.push("你觉得伤口发甜，像是中了毒。");
  }
  if (battle.tags.indexOf("cult") >= 0 && Math.random() < 0.15) {
    state.status.deviation += 1;
    lines.push("一缕阴气顺着伤口往心里钻。");
  }
  if (state.hp <= 0) return { lines: lines, ended: "lose" };
  return { lines: lines, ended: null };
};

JH.fleeChance = function (state, battle) {
  return JH.clamp(0.36 + state.attrs.agi / 100 + state.prof.qing / 400 - battle.level * 0.02, 0.16, 0.88);
};

JH.tryFlee = function (state, battle) {
  var c = JH.fleeChance(state, battle);
  if (Math.random() < c) {
    return { ok: true, lines: ["你卖个破绽，抽身退出战圈。" + battle.name + "没有追上来。"] };
  }
  return { ok: false, lines: [battle.name + "卡住了去路，这一下没能脱身。"] };
};

function rollDrops(state, battle) {
  var place = placeOf(state.place);
  var got = [];
  (battle.drops || []).forEach(function (d) {
    var p = d.p;
    var it = JH.ITEMS[d.id];
    if (it && it.sect && it.sect === state.sect && place && place.sectBias) p = Math.min(0.9, p * 1.8);
    p = Math.min(0.92, p * (1 + JH.luckBias(state) * 1.5));
    if (Math.random() < p) got.push(d.id);
  });
  if (place && place.sectBias && Math.random() < 0.4) {
    var bonus = JH.SECT_FIND[state.sect];
    if (bonus) got.push(bonus);
  }
  return got;
}

JH.finishVictory = function (state, battle) {
  if (battle.rewarded) return battle.rewardCache;
  battle.rewarded = true;
  battle.over = "win";
  endCommon(state);
  var exp = battle.exp;
  var copper = randBetween(battle.copper[0], battle.copper[1]);
  var styleWin = JH.sectStyle(state);
  if (styleWin && styleWin.beastExp && battle.tags.indexOf("beast") >= 0) exp = Math.round(exp * styleWin.beastExp);
  if (styleWin && styleWin.humanCopper && battle.tags.indexOf("human") >= 0) copper = Math.round(copper * styleWin.humanCopper);
  if (JH.hasTrait(state, "tan")) copper += 8;
  var potential = Math.max(1, Math.round(battle.level / 3));
  state.copper += copper;
  state.potential += potential;
  state.wins = (state.wins || 0) + 1;
  state.kills[battle.monsterId] = (state.kills[battle.monsterId] || 0) + 1;
  tickTaskKill(state, battle.monsterId);
  var questJade = battle.quest === "jade" && state.tasks && state.tasks.jade && state.tasks.jade.status === "active" && !(state.flags && state.flags["jade-from-bandit"]);
  state.prof.weapon += 1;
  if (JH.hasTrait(state, "yao")) state.hp += 6;
  var levelLines = gainExp(state, exp);
  var needNext = state.level < 40 ? JH.expNeed(state.level) - state.exp : 0;
  var drops = rollDrops(state, battle);
  if (questJade) {
    if (!state.flags) state.flags = {};
    state.flags["jade-from-bandit"] = 1;
    state.tasks.jade.progress = 1;
    if (drops.indexOf("jade") < 0) drops.push("jade");
  }
  drops.forEach(function (id) { JH.addItem(state, id, 1); });
  var gearDrop = JH.rollCombatGear ? JH.rollCombatGear(state, battle) : null;
  var gearUid = null;
  var lines = [battle.name + "倒地不起。你收势而立，气息还没平。"];
  lines.push("经验 " + exp + "，潜能 " + potential + "，铜钱 " + copper + "。");
  if (needNext > 0) lines.push("距下一级还差 " + needNext + " 经验。");
  if (drops.length) lines.push("获得：" + drops.map(function (id) { return JH.ITEMS[id].name; }).join("、") + "。");
  if (questJade) lines.push("山贼腰上的养气玉滚到你脚边。");
  if (gearDrop) {
    gearUid = JH.addItem(state, gearDrop.base, 1, gearDrop);
    lines.push("地上还有一件" + JH.gearName({ id: gearDrop.base, gear: gearDrop }) + "。");
  }
  var eliteDrop = (battle.tags || []).indexOf("elite") >= 0 || (battle.tags || []).indexOf("boss") >= 0;
  var takenDrop = state.peiyuanAt == null ? -1 : (state.peiyuanAt | 0);
  if (JH.ITEMS.peiyuan && eliteDrop && JH.itemQty(state, "peiyuan") < 1 && takenDrop !== (state.realm | 0) && Math.random() < 0.22) {
    JH.addItem(state, "peiyuan", 1);
    lines.push("地上还有一粒培元丹。");
  }
  if (!battle.lingered) {
    var hardEnd = state.hp < JH.maxHp(state) * 0.42 || (battle.level || 0) >= (state.level || 1) + 1 || (battle.tags || []).indexOf("elite") >= 0 || (battle.tags || []).indexOf("boss") >= 0 || (battle.tags || []).indexOf("chief") >= 0;
    if (hardEnd && Math.random() < (state.hp < JH.maxHp(state) * 0.35 ? 0.5 : 0.28)) {
      battle.lingered = true;
      state.status.injury = Math.min(3, (state.status.injury | 0) + 1);
      lines.push("这一架留下了余伤。药铺、疗伤散，或去客栈睡一觉，才养得回来。");
    }
  }
  var foeMeta = JH.MONSTERS[battle.monsterId];
  if (foeMeta && foeMeta.eye && (battle.tags || []).indexOf("disciple") >= 0) {
    if (!state.flags) state.flags = {};
    state.flags["eye:" + foeMeta.eye] = (state.flags["eye:" + foeMeta.eye] | 0) + 1;
    lines.push(foeMeta.eyeLine || "这一门的人会记得你这一架。");
  }
  if (foeMeta && (foeMeta.tags || []).indexOf("named") >= 0 && JH.pushNote) {
    JH.pushNote(state, "你打退了" + foeMeta.name + "。今日他不会再应战。", state.place, foeMeta.id, true);
  }
  var suoEnded = state.flags && state.flags["suo-end"];
  if (JH.onNamedResolved) JH.onNamedResolved(state, battle.monsterId, "kill");
  if (battle.monsterId === "lougan" && !suoEnded && state.flags && state.flags["suo-end"] === "protect") {
    var suoNote = (state.notes || []).filter(function (n) { return n.who === "suqingluo"; }).pop();
    if (suoNote && suoNote.text) lines.push(suoNote.text);
  }
  JH.markFoeFought(state, battle.monsterId, true);
  lines = lines.concat(levelLines);
  if (state.pendingTrial && JH.JOIN[state.pendingTrial] && JH.JOIN[state.pendingTrial].trial === battle.monsterId) {
    state.trials[state.pendingTrial] = true;
    lines.push(JH.SECTS[state.pendingTrial].name + "的试炼，你过了。");
    state.pendingTrial = null;
  }
  JH.pushLog(state, "你胜过了" + battle.name + "。");
  var spike = JH.rollSpike(state, battle);
  var result = { lines: lines, drops: drops, exp: exp, copper: copper, potential: potential, spike: spike, gear: gearUid };
  battle.rewardCache = result;
  return result;
};

JH.starterOffers = function () {
  return [
    { kind: "item", id: "dan", name: "续命丹", line: "重伤时拉回一口气。这一世先保命。" },
    { kind: "item", id: "jade", name: "养气玉", line: "内力上限更高，坐得更久。" },
    { kind: "trait", id: "meng", name: "手沉", line: "攻击 +2。这一世都在。" }
  ];
};

JH.rollSpike = function (state, battle) {
  var tags = battle.tags || [];
  var elite = tags.indexOf("elite") >= 0 || tags.indexOf("boss") >= 0;
  if (!elite && (state.wins % 3) !== 0) return null;
  var opts = [];
  ["meng", "hou", "qing", "yao", "tan"].forEach(function (id) {
    if (JH.hasTrait(state, id)) return;
    opts.push({ kind: "trait", id: id, name: JH.TRAITS[id].name, line: JH.TRAITS[id].line });
  });
  var midBySect = {
    yunyou: "gloves-lock",
    chanwu: "staff-wolf",
    jianyue: "sword-chen",
    jinding: "sword-chen",
    youling: "sword-soft2",
    duzhao: "needle-box",
    liehuo: "blade-hou",
    biyu: "xiao-dong",
    qingwei: "gloves-push",
    yunhe: "silk-cold"
  };
  var gear = (state.sect && midBySect[state.sect]) || "blade-hou";
  if (JH.itemQty(state, gear) > 0) {
    var alts = ["sword-chen", "blade-hou", "staff-wolf", "sword-soft2", "gloves-lock", "xiao-dong", "rope-cold", "needle-box", "silk-cold", "sword-hunt"];
    for (var a = 0; a < alts.length; a++) {
      if (JH.itemQty(state, alts[a]) < 1) { gear = alts[a]; break; }
    }
  }
  if (JH.STARTER_GEAR && JH.STARTER_GEAR[gear]) gear = "blade-hou";
  var takenAt = state.peiyuanAt == null ? -1 : (state.peiyuanAt | 0);
  var canPeiyuan = !!(JH.ITEMS.peiyuan && JH.itemQty(state, "peiyuan") < 1 && takenAt !== (state.realm | 0));
  var rare = elite ? "pill" : "page";
  if (canPeiyuan && (elite || Math.random() < 0.34)) rare = "peiyuan";
  [gear, rare, "liao"].forEach(function (id) {
    if (!JH.ITEMS[id]) return;
    opts.push({ kind: "item", id: id, name: JH.ITEMS[id].name, line: JH.itemUseLine(JH.ITEMS[id]) });
  });
  for (var i = opts.length - 1; i > 0; i--) {
    var j = rand(i + 1);
    var tmp = opts[i];
    opts[i] = opts[j];
    opts[j] = tmp;
  }
  return opts.slice(0, 3);
};

JH.applyOffer = function (state, offer) {
  if (!offer) return { ok: false, text: "没有这份机缘。" };
  if (offer.kind === "trait") {
    state.traits = state.traits || [];
    if (state.traits.indexOf(offer.id) < 0) state.traits.push(offer.id);
    if (offer.id === "qing") state.attrs.agi += 2;
  } else if (offer.kind === "item" && JH.ITEMS[offer.id]) {
    JH.addItem(state, offer.id, 1);
  }
  return { ok: true, text: "你收下了" + offer.name + "。" };
};

JH.defeat = function (state, battle) {
  var killer = battle && battle.name ? battle.name : (state.killer || "不测");
  if (battle) battle.over = "lose";
  JH.markDeath(state, killer);
  return { lines: [state.name + "被" + killer + "击倒。这一世就此作罢，进度不留。"], dead: true };
};

JH.npcView = function (state, id) {
  if (id === "gatekeeper") {
    var gid = state.visiting || JH.placeSect(state.place);
    var sectg = gid && JH.SECTS[gid];
    var req = gid && JH.JOIN[gid];
    if (!sectg || !req) return { title: "守门人", text: "这扇门今天没有人值守。", actions: [] };
    var stance = JH.doorStance(state, gid);
    if (stance && stance.block) return { title: "守门人", text: sectg.name + "的守门人拦住你。" + stance.line, actions: [] };
    var check = JH.joinCheck(state, gid);
    var text = sectg.name + "的门槛：" + req.blurb + (check.ok ? "你已经够格。" : "眼下还差：" + check.missing.join("；") + "。");
    if (stance && stance.line) text += stance.line;
    return { title: "守门人", text: text, actions: [] };
  }
  if (JH.peopleView) {
    var person = JH.peopleView(state, id);
    if (person) return person;
  }
  var npc = JH.NPCS[id];
  if (!npc) return { title: "路人", text: "对方看了你一眼。", actions: [] };
  if (npc.role === "rumor") {
    var rumorActs = [];
    var rumorLead = JH.rumorText(state);
    if (JH.rumorActs) rumorActs = rumorActs.concat(JH.rumorActs(state));
    if (state.flags && state.flags["huichen-bundle"] && !state.flags["huichen-delivered"] && !state.flags["hx-carry"]) {
      rumorActs.push({ id: "deliver-bundle", label: "替慧尘放下这包" });
    }
    if (state.flags && state.flags["letter-carried"] && !state.flags["letter-hooked"]) {
      rumorLead += "柜上还压着你交来的那封没头的信。";
      rumorActs.push({ id: "leave-letter", label: "让他把没头的信收下" });
    }
    var storyOn = JH.storyRumors && JH.storyRumors(state).length;
    if (!storyOn && JH.threadEntries) {
      var hooked = JH.threadEntries(state)[0];
      if (hooked) rumorLead += "他随口说起你卷进的事：「" + hooked.name + "那边，你自己有数就行。我这里只是听闻。」";
    }
    return { title: "茶棚传闻", text: rumorLead, actions: rumorActs };
  }
  if (id === "veteran") {
    if (JH.veteranView) {
      var veteranStory = JH.veteranView(state);
      if (veteranStory) return veteranStory;
    }
    var stoneSeen = state.tasks && state.tasks.inscription;
    var borderSeen = state.tasks && state.tasks.border;
    var sawPlate = !!(state.flags && state.flags["site:ravine-plate"]);
    var lineV;
    if (stoneSeen && stoneSeen.status === "done") lineV = "伤兵靠着旗杆：「字你看过了？守陵人还在。我这条腿，是不打算再去了。」";
    else if (stoneSeen && stoneSeen.status === "active") lineV = "伤兵朝北努了努嘴：「石室就在废垒北面。墙上有字。人可以看，东西他不让拿。统领还在上头，硬闯会疼。」";
    else if ((borderSeen && borderSeen.status === "done") || sawPlate) lineV = "伤兵拍了拍残甲：「再往北，禁地和石室抢的是同一套残页。统领还在，硬闯会疼。石室的字，看一眼也许还活得成。」";
    else lineV = "伤兵摇头：「废壑的风你都没闻过，就别问石室。」";
    if (state.tasks && state.tasks.oath && state.tasks.oath.status === "active" && !state.flags["oath-told"]) {
      state.flags["oath-told"] = 1;
      lineV += "你把赫连朔的话带到了。他坐了很久，没问你站哪一边。他的腿是他自己的伤。";
      if (JH.syncThreads) JH.syncThreads(state);
    } else if (state.flags && state.flags["oath-told"] && !(stoneSeen && (stoneSeen.status === "active" || stoneSeen.status === "done"))) {
      lineV = "伤兵靠着残墙，木拐拄着。「话我听见了。再往北那间石室是前人留下的，里头的字你看与不看，跟我这条废腿没干系。」";
    }
    return { title: "伤兵", text: lineV, actions: [] };
  }
  if (npc.role === "talk") {
    var line = (npc.lines && npc.lines.length) ? npc.lines[rand(npc.lines.length)] : "对方看了你一眼。";
    var actions = [];
    if (npc.task) {
      var cur = state.tasks[npc.task];
      var task = JH.TASKS[npc.task];
      if (!cur) actions.push({ id: "accept", label: "应下「" + task.name + "」" });
      else if (cur.status === "active" && cur.progress >= task.need) actions.push({ id: "turnin", label: "交差" });
      else if (cur.status === "active") line += "（" + task.name + " " + cur.progress + "/" + task.need + "）";
      else line += "「上次的事，谢了。」";
    }
    return { title: id === "herb" ? "采药人" : "路人", text: id === "herb" && !state.tasks.herb ? "采药人靠在树上，小腿肿着：「河谷里有条毒蛇，我过不去。你若除了它，我有疗伤的药。」" : line, actions: actions };
  }
  if (npc.role === "inn") {
    return {
      title: "客栈",
      text: "伙计指了指柜上的账：「住店 10 文，睡到清晨。气血若不到七成，会补到七成上下，内力也回来一点。热汤 18 文，人会缓得更透，今日的坐数也回来了。」",
      actions: [{ id: "meal", label: "热汤（18文）" }, { id: "rest", label: "住店（10文）" }]
    };
  }
  if (npc.role === "shop") {
    var actions2 = [{ id: "shop", label: "看看货物" }];
    if (npc.shop === "clinic") {
      actions2.push({ id: "heal", label: "疗伤（22文）" });
      actions2.push({ id: "brew", label: "两株药草换金创" });
    }
    if (npc.shop === "smith") {
      actions2.push({ id: "forge", label: "打造" });
    }
    if (JH.SHOPS[npc.shop] && JH.SHOPS[npc.shop].buy) actions2.push({ id: "sell", label: "卖材料" });
    var text = npc.shop === "clinic"
      ? "掌柜放下药秤：「金创、回气、疗伤散都有。药草我收，两株也能换一瓶金创。带伤的话，躺一会儿也行。」"
      : "铁匠把铁锤往砧上一顿：「今日柜上的货会换。剑、刀、甲总有一件。掌套、软剑、箫、索、针，材料够了也能打到行中那一档。入门给的那件，不是这里最沉的。」";
    if (npc.task && npc.shop === "clinic") {
      var cur2 = state.tasks[npc.task];
      var task2 = JH.TASKS[npc.task];
      if (!cur2) {
        text = "掌柜没先拿药。「官道和林子里的狼把采药的人咬怕了。你若猎三头，我再跟你把货一样样说。不猎也行，铺子还开着。」";
        actions2 = [{ id: "accept", label: "应下清狼患" }, { id: "shop", label: "看看货物" }, { id: "heal", label: "疗伤（22文）" }, { id: "brew", label: "两株药草换金创" }];
        if (JH.SHOPS[npc.shop] && JH.SHOPS[npc.shop].buy) actions2.push({ id: "sell", label: "卖材料" });
      } else if (cur2.status === "active" && cur2.progress >= task2.need) {
        text = "掌柜仍先提狼：「三头够了。交差之后，我还是这个卖药的。」";
        actions2 = [{ id: "turnin", label: "交差" }].concat(actions2);
      } else if (cur2.status === "active") {
        text = "掌柜先提狼：「还差 " + (task2.need - cur2.progress) + " 头。官道和黑风林都有。」说完才指了指身后的柜子。";
      } else {
        text = "掌柜点头：「狼的事谢了。」他这才把药秤放下，「金创、回气、疗伤散都有。往后我仍是卖药的，没有下一桩英雄的事。」";
      }
    } else if (npc.task) {
      var cur3 = state.tasks[npc.task];
      var task3 = JH.TASKS[npc.task];
      if (!cur3) actions2.push({ id: "accept", label: "接下" + task3.name });
      else if (cur3.status === "active" && cur3.progress >= task3.need) actions2.push({ id: "turnin", label: "交差" });
      else if (cur3.status === "active") text += "还差 " + (task3.need - cur3.progress) + "。";
    }
    return { title: JH.SHOPS[npc.shop].name, text: text, actions: actions2, shop: npc.shop };
  }
  var sect = state.sect && JH.SECTS[state.sect];
  if (!sect) return { title: "路人", text: "对方看了你一眼。", actions: [] };
  var textm = sect.master + "看着你：「功课做了没有？」";
  if (state.gender === "female" && state.sect === "jinding") textm = "静念师太说：「女弟子的功课，一样不能少。」";
  if (state.gender === "male" && state.sect === "jinding") textm = "静念师太说：「俗家弟子住外院，戒律并不比庵里松。」";
  var actionsm = [];
  var les = state.tasks.lessons;
  if (!les) actionsm.push({ id: "accept:lessons", label: "领功课" });
  else if (les.status === "active" && les.progress >= JH.TASKS.lessons.need) actionsm.push({ id: "turnin:lessons", label: "交差" });
  else if (les.status === "active") textm += "（功课 " + les.progress + "/3）";
  var border = state.tasks.border;
  if (les && les.status === "done" && !border) {
    textm = sect.master + "说：「功课够了。荒原东北的废壑里有边关旧甲，那是门里的旧事，不是你的命运。你去看一眼再回来也行，不去也不耽误你走路。甲片留给铁匠也行。」";
    actionsm.push({ id: "accept:border", label: "领差事·边关旧甲" });
  } else if (border && border.status === "active") {
    textm = sect.master + (JH.taskReady(state, "border")
      ? "说：「废壑的旧甲，你看见了？」"
      : "说：「废壑在雁门荒原东北。看见旧甲再回来。」");
    if (JH.taskReady(state, "border")) actionsm.push({ id: "turnin:border", label: "交差·边关旧甲" });
  } else if (border && border.status === "done") {
    var stone = state.tasks.inscription;
    if (!stone) {
      textm = sect.master + "说：「旧甲的事了了。废垒再往北是九玄石室，墙上还有半行字。看字就行。守陵人在更暗处，先别惹。他守的是谁，我没有交代。看一眼就回来也行，不去也不耽误你走路。」";
      if (JH.SECT_ERRAND && JH.SECT_ERRAND[state.sect]) textm += " " + JH.SECT_ERRAND[state.sect];
      actionsm.push({ id: "accept:inscription", label: "领差事·石室残句" });
    } else if (stone.status === "active") {
      textm = sect.master + (JH.taskReady(state, "inscription")
        ? "说：「石室的字，你看见了？」"
        : "说：「从废垒北上就是石室。看墙，别先动手。」");
      if (JH.taskReady(state, "inscription")) actionsm.push({ id: "turnin:inscription", label: "交差·石室残句" });
    } else {
      textm = sect.master + "说：「字你看过了。守陵人还在石室里。登堂以前，不必为了那把剑去送死。」";
    }
  }
  actionsm.push({ id: "heal", label: "请师父看伤" });
  if (JH.masterAside) {
    var aside = JH.masterAside(state);
    if (aside) textm += aside;
  }
  return { title: "师父·" + sect.master, text: textm, actions: actionsm, task: "lessons" };
};

JH.newGame = function (opts) {
  var state = {
    version: 1,
    created: true,
    dead: false,
    mode: opts.mode === "online" ? "online" : "local",
    name: opts.name,
    gender: opts.gender === "female" ? "female" : "male",
    sect: null,
    visiting: null,
    trials: {},
    pendingTrial: null,
    killer: "",
    epitaph: null,
    level: 1,
    exp: 0,
    potential: 0,
    copper: 40,
    rep: 0,
    contrib: 0,
    realm: 0,
    attrs: { str: 10, agi: 10, con: 10, int: 10, will: 10, luck: 10 },
    prof: { fist: 8, weapon: 6, qing: 5, nei: 5 },
    skills: {},
    activeSkill: null,
    equip: { weapon: "blade-iron", armor: "cloth", accessory: null },
    bag: [],
    place: "town",
    time: 1,
    day: 1,
    flags: {},
    foeCool: {},
    foeDay: {},
    encounterMem: null,
    cooldowns: {},
    eventClock: 0,
    battlesSinceEvent: 0,
    practicesSinceEvent: 0,
    battleCount: 0,
    practiceCount: 0,
    fights: 0,
    kills: {},
    drills: 0,
    threads: {},
    seen: {},
    notes: [],
    yangqi: 0,
    peiyuan: 0,
    peiyuanAt: -1,
    insight: "",
    enyi: 0,
    traits: [],
    recentEvents: [],
    lifeSince: 0,
    status: { injury: 0, poison: 0, cold: 0, deviation: 0, demon: false, mood: 55, precept: 0 },
    buffs: [],
    tasks: {},
    log: [],
    swordPath: null,
    wins: 0,
    losses: 0,
    lastEvent: null
  };
  JH.addItem(state, "blade-iron", 1);
  JH.addItem(state, "cloth", 1);
  JH.addItem(state, "yao", 2);
  state.hp = JH.maxHp(state);
  state.mp = JH.maxMp(state);
  JH.pushLog(state, "你还是白身，先在青石镇落脚。拳脚和一柄粗铁刀，就是当下的本钱。");
  if (opts.forceJoin && opts.sect && JH.SECTS[opts.sect]) JH.joinSect(state, opts.sect, { force: true });
  return state;
};

JH.normalize = function (raw) {
  if (!raw || typeof raw !== "object") return { ok: false, error: "这份文件不像是本游戏的存档。" };
  var state = raw.state && typeof raw.state === "object" ? raw.state : raw;
  if (!state || typeof state.name !== "string") {
    return { ok: false, error: "存档里没有可用的姓名。" };
  }
  if (state.sect && !JH.SECTS[state.sect]) {
    return { ok: false, error: "存档里的门派对不上。" };
  }
  if (!state.sect) state.sect = null;
  state.name = String(state.name).slice(0, 8);
  state.gender = state.gender === "female" ? "female" : "male";
  state.mode = state.mode === "online" ? "online" : "local";
  state.level = JH.clamp(state.level | 0, 1, 40);
  state.realm = JH.clamp(state.realm | 0, 0, 5);
  state.time = JH.clamp(state.time | 0, 0, 3);
  state.day = Math.max(1, state.day | 0 || 1);
  state.foeCool = state.foeCool && typeof state.foeCool === "object" ? state.foeCool : {};
  Object.keys(state.foeCool).forEach(function (id) {
    var row = state.foeCool[id];
    if (!row || typeof row !== "object" || !JH.MONSTERS[id]) delete state.foeCool[id];
  });
  state.foeDay = state.foeDay && typeof state.foeDay === "object" ? state.foeDay : {};
  Object.keys(state.foeDay).forEach(function (id) {
    if (!JH.MONSTERS[id]) delete state.foeDay[id];
    else state.foeDay[id] = state.foeDay[id] | 0;
  });
  state.encounterMem = state.encounterMem && typeof state.encounterMem === "object" ? state.encounterMem : null;
  state.exp = Math.max(0, state.exp | 0);
  state.potential = Math.max(0, state.potential | 0);
  state.copper = Math.max(0, state.copper | 0);
  state.rep = state.rep | 0;
  state.contrib = Math.max(0, state.contrib | 0);
  state.attrs = Object.assign({ str: 10, agi: 10, con: 10, int: 10, will: 10, luck: 10 }, state.attrs || {});
  ["str", "agi", "con", "int", "will", "luck"].forEach(function (k) {
    if (state.attrs[k] == null || state.attrs[k] === "") state.attrs[k] = 10;
    else state.attrs[k] = state.attrs[k] | 0;
  });
  state.prof = Object.assign({ fist: 0, weapon: 0, qing: 0, nei: 0 }, state.prof || {});
  state.skills = state.skills && typeof state.skills === "object" ? state.skills : {};
  Object.keys(state.skills).forEach(function (id) {
    if (!JH.SKILLS[id]) { delete state.skills[id]; return; }
    var sk = state.skills[id];
    sk.lv = JH.clamp(sk.lv | 0, 1, 10);
    sk.exp = Math.max(0, sk.exp | 0);
  });
  state.bag = Array.isArray(state.bag) ? state.bag.filter(function (x) { return x && JH.ITEMS[x.id] && x.qty > 0; }) : [];
  state.bag.forEach(function (x) { x.qty = JH.clamp(x.qty | 0, 1, 99); });
  state.equip = Object.assign({ weapon: null, armor: null, accessory: null }, state.equip || {});
  ["weapon", "armor", "accessory"].forEach(function (slot) {
    var ref = state.equip[slot];
    if (!ref) return;
    var row = JH.rowByRef ? JH.rowByRef(state, ref) : null;
    if (!row && JH.itemQty(state, ref) <= 0) state.equip[slot] = null;
  });
  state.status = Object.assign({ injury: 0, poison: 0, cold: 0, deviation: 0, demon: false, mood: 55, precept: 0 }, state.status || {});
  state.buffs = Array.isArray(state.buffs) ? state.buffs : [];
  state.flags = state.flags && typeof state.flags === "object" ? state.flags : {};
  state.cooldowns = state.cooldowns && typeof state.cooldowns === "object" ? state.cooldowns : {};
  state.tasks = state.tasks && typeof state.tasks === "object" ? state.tasks : {};
  state.yangqi = state.yangqi ? 1 : 0;
  state.peiyuan = JH.clamp(state.peiyuan | 0, 0, 6);
  state.peiyuanAt = state.peiyuanAt == null ? -1 : (state.peiyuanAt | 0);
  state.insight = typeof state.insight === "string" ? state.insight.slice(0, 120) : "";
  state.enyi = Math.max(0, state.enyi | 0);
  state.threads = state.threads && typeof state.threads === "object" ? state.threads : {};
  state.seen = state.seen && typeof state.seen === "object" ? state.seen : {};
  state.notes = Array.isArray(state.notes) ? state.notes.filter(function (n) { return n && n.text; }).slice(-24) : [];
  if (state.flags && state.flags.justTurned) delete state.flags.justTurned;
  if (JH.syncThreads) JH.syncThreads(state);
  state.drills = JH.clamp(state.drills | 0, 0, JH.drillCap ? JH.drillCap(state) : 4);
  state.traits = Array.isArray(state.traits) ? state.traits.filter(function (id) { return JH.TRAITS && JH.TRAITS[id]; }) : [];
  state.recentEvents = Array.isArray(state.recentEvents) ? state.recentEvents.slice(-12) : [];
  state.lifeSince = Math.max(0, state.lifeSince | 0);
  state.bag.forEach(function (row) {
    if (!row.gear || typeof row.gear !== "object") { delete row.gear; return; }
    if (!row.gear.uid || !JH.RARITY || !JH.RARITY[row.gear.rarity]) { delete row.gear; return; }
    row.qty = 1;
    row.gear.affixes = Array.isArray(row.gear.affixes) ? row.gear.affixes.filter(function (a) {
      return a && JH.AFFIXES && JH.AFFIXES[a.k] && typeof a.n === "number";
    }) : [];
    if (row.gear.unique && (!JH.UNIQUES || !JH.UNIQUES[row.gear.unique])) row.gear.unique = null;
  });
  state.kills = state.kills && typeof state.kills === "object" ? state.kills : {};
  state.log = Array.isArray(state.log) ? state.log.slice(-12) : [];
  if (state.place === "gate") {
    var legacyHome = state.visiting || state.sect;
    state.place = (legacyHome && JH.SECT_HOME && JH.SECT_HOME[legacyHome]) || "path";
  }
  if (!placeOf(state.place)) state.place = "town";
  state.visiting = JH.placeSect(state.place);
  state.trials = state.trials && typeof state.trials === "object" ? state.trials : {};
  state.dead = !!state.dead;
  if (!state.dead && state.sect && (!state.activeSkill || !state.skills[state.activeSkill])) {
    state.activeSkill = JH.SECTS[state.sect].mainSkill;
  }
  state.created = true;
  state.version = 1;
  if (state.hp <= 0 || state.dead) {
    JH.markDeath(state, state.killer || (state.epitaph && state.epitaph.killer) || "不测");
    state.hp = 0;
  } else {
    JH.clampVitals(state);
  }
  return { ok: true, state: state };
};
