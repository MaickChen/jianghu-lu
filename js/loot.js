var JH = globalThis.JH || (globalThis.JH = {});

JH.RARITY = {
  fan: { name: "凡品", cls: "rar-fan" },
  ling: { name: "灵品", cls: "rar-ling" },
  zhen: { name: "珍品", cls: "rar-zhen" },
  ming: { name: "名器", cls: "rar-ming" }
};

JH.AFFIXES = {
  atk: { name: "锋利", line: function (n) { return "攻击 +" + n; } },
  def: { name: "坚重", line: function (n) { return "防御 +" + n; } },
  hp: { name: "生息", line: function (n) { return "气血上限 +" + n; } },
  mp: { name: "纳气", line: function (n) { return "内力上限 +" + n; } },
  agi: { name: "迅捷", line: function (n) { return "身法 +" + n; } },
  skill: { name: "运功", line: function (n) { return "运功伤害更高（+" + n + "%）"; } }
};

JH.UNIQUES = {
  liefeng: { base: "blade-hou", name: "裂风刀", line: "打兽时这一击更深", effect: "beast" },
  huichun: { base: "robe", name: "回春袍", line: "挨打时收回一点气血", effect: "hurtHeal" },
  yinxue: { base: "staff-wolf", name: "饮血棒", line: "运功打中，收回一点气血", effect: "skillHeal" },
  zhenxin: { base: "heart", name: "镇心镜", line: "走火不那么容易发作", effect: "calm" },
  qingyu: { base: "charm", name: "轻羽符", line: "身法更高", effect: "agi" },
  ruanying: { base: "sword-soft2", name: "绕影软剑", line: "对人时这一击更深", effect: "human" },
  hanlin: { base: "needle-box", name: "寒磷针", line: "见血更细，攻击更高", effect: "edge" },
  luanxi: { base: "xiao-dong", name: "乱息洞箫", line: "音能再穿一截防", effect: "ripple" }
};

var BASES = {
  sword: ["sword-chen", "sword-steel", "sword-hunt", "sword-qing"],
  blade: ["blade-hou", "blade-duan", "blade-fire", "blade-iron"],
  staff: ["staff-wolf", "staff-bamboo", "staff-wood"],
  fist: ["gloves-lock", "gloves-push", "gloves-palm", "gloves-poison"],
  soft: ["sword-soft2", "sword-soft"],
  music: ["xiao-dong", "xiao-bi"],
  needle: ["needle-box", "needle-fine"],
  rope: ["rope-cold", "rope"],
  armor: ["leather", "silk-cold", "cloth", "silk", "robe", "heart"],
  acc: ["fang", "jade", "charm", "sachet"]
};

var SECT_BIAS = {
  chanwu: ["staff", "armor"],
  yunyou: ["staff", "fist"],
  jianyue: ["sword"],
  jinding: ["sword", "armor"],
  youling: ["soft", "rope", "sword"],
  qingwei: ["fist", "sword"],
  duzhao: ["fist", "needle"],
  liehuo: ["blade"],
  biyu: ["music", "fist"],
  yunhe: ["acc", "armor"]
};

var nextUid = 1;

function pick(list) { return list[Math.floor(Math.random() * list.length)]; }

function rollRange(min, max, level) {
  var span = max - min;
  var bias = Math.min(span, Math.floor((level || 1) / 4));
  return min + Math.floor(Math.random() * (span + 1)) + bias;
}

JH.rowByRef = function (state, ref) {
  if (!state || !ref) return null;
  var byUid = (state.bag || []).find(function (row) { return row.gear && row.gear.uid === ref; });
  if (byUid) return byUid;
  return (state.bag || []).find(function (row) { return row.id === ref && !row.gear; })
    || (state.bag || []).find(function (row) { return row.id === ref; })
    || null;
};

JH.gearName = function (row) {
  if (!row) return "";
  var base = JH.ITEMS[row.id];
  if (!base) return "";
  if (row.gear && row.gear.unique && JH.UNIQUES[row.gear.unique]) return JH.UNIQUES[row.gear.unique].name;
  if (!row.gear || !row.gear.rarity || row.gear.rarity === "fan") return base.name;
  return JH.RARITY[row.gear.rarity].name + "·" + base.name;
};

JH.gearLine = function (row) {
  var base = row && JH.ITEMS[row.id];
  if (!base) return "";
  if (!row.gear) return JH.itemUseLine(base);
  var bits = [];
  (row.gear.affixes || []).forEach(function (affix) {
    var meta = JH.AFFIXES[affix.k];
    if (meta) bits.push(meta.line(affix.n));
  });
  var unique = row.gear.unique && JH.UNIQUES[row.gear.unique];
  if (unique) bits.push(unique.line);
  var rar = JH.RARITY[row.gear.rarity] ? JH.RARITY[row.gear.rarity].name : "凡品";
  var kind = base.kind === "weapon" ? "兵器" : base.kind === "armor" ? "衣甲" : "饰品";
  if (!bits.length) bits.push(JH.itemUseLine(base));
  var body = bits.join("，").replace(/。+$/, "");
  return rar + kind + "。" + body + "。";
};

function bonusOf(row) {
  var bonus = { atk: 0, def: 0, hp: 0, mp: 0, agi: 0, skillMul: 0 };
  if (!row || !row.gear) return bonus;
  (row.gear.affixes || []).forEach(function (affix) {
    if (affix.k === "skill") bonus.skillMul += affix.n / 100;
    else if (bonus[affix.k] != null) bonus[affix.k] += affix.n;
  });
  var unique = row.gear.unique && JH.UNIQUES[row.gear.unique];
  if (unique && unique.effect === "agi") bonus.agi += 2;
  if (unique && unique.effect === "edge") bonus.atk += 2;
  return bonus;
}

JH.worn = function (state, slot) {
  var ref = state && state.equip && state.equip[slot];
  if (!ref) return null;
  var row = JH.rowByRef(state, ref);
  if (!row) return null;
  var base = JH.ITEMS[row.id];
  if (!base) return null;
  var bonus = bonusOf(row);
  return {
    id: base.id,
    name: JH.gearName(row),
    tag: base.tag,
    quality: base.quality,
    kind: base.kind,
    slot: base.slot,
    resist: base.resist,
    atk: (base.atk || 0) + bonus.atk,
    def: (base.def || 0) + bonus.def,
    hp: (base.hp || 0) + bonus.hp,
    mp: (base.mp || 0) + bonus.mp,
    agi: (base.agi || 0) + bonus.agi,
    skillMul: bonus.skillMul,
    affix: bonus,
    unique: row.gear && row.gear.unique,
    rarity: (row.gear && row.gear.rarity) || "fan",
    row: row
  };
};

JH.wornEffect = function (state, effect) {
  var slots = ["weapon", "armor", "accessory"];
  for (var i = 0; i < slots.length; i++) {
    var worn = JH.worn(state, slots[i]);
    if (!worn || !worn.unique) continue;
    var unique = JH.UNIQUES[worn.unique];
    if (unique && unique.effect === effect) return true;
  }
  return false;
};

function chooseBase(state, battle) {
  var tags = (battle && battle.tags) || [];
  var keys = [];
  if (tags.indexOf("bandit") >= 0 || tags.indexOf("soldier") >= 0) keys.push("blade", "sword", "armor");
  else if (tags.indexOf("beast") >= 0) keys.push("armor", "acc", "staff");
  else if (tags.indexOf("cult") >= 0) keys.push("acc", "needle", "blade");
  else if (tags.indexOf("disciple") >= 0) keys.push("sword", "fist", "staff", "soft");
  else keys.push("sword", "blade", "armor", "acc", "fist");
  var bias = state && state.sect && SECT_BIAS[state.sect];
  if (bias) keys = keys.concat(bias);
  var early = ((state && state.realm) || 0) === 0 && ((state && state.level) || 1) < 5;
  var pool = [];
  keys.forEach(function (key) {
    (BASES[key] || []).forEach(function (id) {
      if (!JH.ITEMS[id]) return;
      if (!early && JH.STARTER_GEAR && JH.STARTER_GEAR[id] && JH.WEAPON_NEXT && JH.WEAPON_NEXT[id]) return;
      pool.push(id);
    });
  });
  if (!pool.length) pool = early ? ["blade-iron", "cloth"] : ["blade-hou", "sword-chen", "leather"];
  return pick(pool);
}

function placeNamedGear(state) {
  var place = JH.PLACES && JH.PLACES[state.place];
  var tags = (place && place.tags) || [];
  var table = JH.PLACE_NAMED_GEAR || {};
  var rank = {
    creek: 1, water: 2, forest: 2, deepwood: 2, slope: 2,
    ravine: 2, waste: 2, fort: 2, forbid: 2, ruin: 2,
    road: 5, wild: 6
  };
  var best = null;
  var bestRank = 99;
  tags.forEach(function (tag) {
    var id = table[tag];
    if (!id || !JH.ITEMS[id]) return;
    var n = rank[tag] == null ? 4 : rank[tag];
    if (n < bestRank) {
      bestRank = n;
      best = id;
    }
  });
  return best;
}

function rollAffix(level, used) {
  var keys = Object.keys(JH.AFFIXES).filter(function (key) { return used.indexOf(key) < 0; });
  var key = pick(keys);
  var span = key === "hp" ? [6, 16] : key === "mp" ? [4, 12] : key === "skill" ? [8, 16] : key === "agi" ? [1, 1] : key === "atk" ? [1, 3] : [1, 2];
  return { k: key, n: rollRange(span[0], span[1], level) };
}

JH.rollCombatGear = function (state, battle) {
  var place = JH.PLACES && JH.PLACES[state.place];
  var danger = place && place.danger || 0;
  var tags = (battle && battle.tags) || [];
  var elite = tags.indexOf("elite") >= 0;
  var boss = tags.indexOf("boss") >= 0;
  var early = ((state && state.realm) || 0) === 0 && ((state && state.level) || 1) < 5;
  var chance = (early ? 0.22 : 0.42) + danger * 0.12 + (elite ? 0.28 : 0) + (boss ? 0.4 : 0);
  if (JH.luckBias) chance += JH.luckBias(state) * 0.55;
  if (Math.random() > Math.min(0.9, chance)) return null;
  var roll = Math.random() + danger * 0.08 + ((state.realm || 0) * 0.05) + (elite ? 0.12 : 0) + (boss ? 0.2 : 0);
  if (early) roll -= 0.28;
  var rarity = "fan";
  if (roll > 0.97) rarity = "ming";
  else if (roll > 0.88) rarity = "zhen";
  else if (roll > 0.62) rarity = "ling";
  var unique = null;
  var base = chooseBase(state, battle);
  var uniqueChance = boss ? 0.35 : elite ? 0.16 : (early ? 0.02 : 0.07);
  if (rarity === "ming" || Math.random() < uniqueChance) {
    var ids = Object.keys(JH.UNIQUES);
    unique = pick(ids);
    base = JH.UNIQUES[unique].base;
    rarity = "ming";
  } else {
    var named = placeNamedGear(state);
    if (named && Math.random() < (early ? 0.34 : 0.5)) {
      base = named;
      rarity = "fan";
    } else if (JH.STARTER_GEAR && JH.STARTER_GEAR[base] && JH.WEAPON_NEXT && JH.WEAPON_NEXT[base] && (rarity !== "fan" || !early)) {
      base = JH.WEAPON_NEXT[base];
    }
  }
  var count = rarity === "fan" ? 0 : rarity === "ling" ? 1 : 2;
  if (unique) count = Math.max(1, count);
  var affixes = [];
  var used = [];
  for (var i = 0; i < count; i++) {
    var affix = rollAffix((battle && battle.level) || 1, used);
    used.push(affix.k);
    affixes.push(affix);
  }
  nextUid += 1;
  return { uid: "g" + nextUid + "-" + Math.floor(Math.random() * 1000), base: base, rarity: rarity, affixes: affixes, unique: unique };
};
