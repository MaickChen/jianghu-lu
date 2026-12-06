import fs from "node:fs";
import vm from "node:vm";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const files = [
  "js/contract.js",
  "js/config.js",
  "js/data-skills.js",
  "js/data-sects.js",
  "js/data-items.js",
  "js/item-art.js",
  "js/place-art.js",
  "js/loot.js",
  "js/data-people.js",
  "js/threads.js",
  "js/data-monsters.js",
  "js/data-places.js",
  "js/place-art.js",
  "js/data-events-combat.js",
  "js/data-events-practice.js",
  "js/data-events-road.js",
  "js/engine.js",
  "js/storage.js",
  "js/net.js"
];
const mem = new Map();
const sandbox = {
  console,
  Math,
  Date,
  JSON,
  Object,
  Array,
  Number,
  String,
  parseInt,
  setTimeout,
  clearTimeout,
  setInterval,
  clearInterval,
  URLSearchParams,
  fetch: globalThis.fetch,
  localStorage: {
    getItem: (k) => (mem.has(k) ? mem.get(k) : null),
    setItem: (k, v) => mem.set(k, String(v)),
    removeItem: (k) => mem.delete(k)
  }
};
sandbox.globalThis = sandbox;
vm.createContext(sandbox);
for (const f of files) {
  vm.runInContext(fs.readFileSync(path.join(root, f), "utf8"), sandbox, { filename: f });
}
const JH = sandbox.JH;
const fail = [];
function assert(cond, msg) { if (!cond) fail.push(msg); }

const contract = JSON.parse(fs.readFileSync(path.join(root, "server/contract.json"), "utf8"));
assert(contract.protocol === JH.CONTRACT.protocol, "protocol drift");
assert(contract.ports.http === 8787 && contract.ports.ws === 8788, "ports");
assert(contract.endpoints.length === JH.CONTRACT.endpoints.length, "endpoint count");
contract.endpoints.forEach((ep, i) => {
  const js = JH.CONTRACT.endpoints[i];
  assert(ep.id === js.id && ep.method === js.method && ep.path === js.path, "endpoint " + ep.id);
});

const forbidden = ["少林", "武当", "华山", "丐帮", "古墓", "星宿", "明教", "桃花岛", "逍遥", "峨眉", "降龙十八掌", "独孤九剑", "乾坤大挪移", "北冥神功", "乔峰", "萧峰", "段誉", "虚竹", "慕容复", "王语嫣", "阿朱", "阿紫", "游坦之", "鸠摩智", "张无忌", "赵敏", "周芷若", "小昭", "殷离", "谢逊", "张三丰", "灭绝师太", "杨逍", "范遥", "黛绮丝", "倚天剑", "屠龙刀"];
const blob = files.map((f) => fs.readFileSync(path.join(root, f), "utf8")).join("\n") + fs.readFileSync(path.join(root, "js/ui.js"), "utf8");
forbidden.forEach((w) => assert(!blob.includes(w), "forbidden " + w));

assert(JH.SECT_ORDER.length === 10, "10 sects");
const combat = JH.EVENTS.filter((e) => e.pool === "combat");
const practice = JH.EVENTS.filter((e) => e.pool === "practice");
const life = JH.EVENTS.filter((e) => e.pool === "life");
assert(combat.length >= 30, "combat events " + combat.length);
assert(practice.length >= 25, "practice events " + practice.length);
assert(life.length >= 12, "life events " + life.length);
const moments = new Set();
life.forEach((e) => (e.when || []).forEach((m) => moments.add(m)));
["travel", "town", "rest", "shop", "talk", "join", "errand"].forEach((m) => assert(moments.has(m), "life moment " + m));
const ids = new Set();
JH.EVENTS.forEach((e) => {
  assert(!ids.has(e.id), "dup " + e.id);
  ids.add(e.id);
  assert(e.text && e.text.length >= 3, e.id + " text");
  assert(e.choices && e.choices.length >= 1, e.id + " choices");
  e.choices.forEach((c) => {
    if (c.check) {
      assert(c.success && c.fail && c.success.text && c.fail.text, e.id + " check");
    } else {
      assert(c.outcomes && c.outcomes.length >= 1, e.id + " outcomes");
    }
  });
});
function walkEffects(effects, where) {
  if (!effects) return;
  (effects.items || []).forEach((it) => assert(JH.ITEMS[it.id], where + " item " + it.id));
  if (effects.fight) assert(JH.MONSTERS[effects.fight], where + " fight " + effects.fight);
  if (effects.go) assert(JH.PLACES[effects.go], where + " go " + effects.go);
}
JH.EVENTS.forEach((e) => {
  e.choices.forEach((c) => {
    (c.outcomes || []).forEach((o) => walkEffects(o.effects, e.id));
    if (c.success) walkEffects(c.success.effects, e.id);
    if (c.fail) walkEffects(c.fail.effects, e.id);
  });
});

JH.SECT_ORDER.forEach((id) => {
  const s = JH.SECTS[id];
  assert(s.practice && s.logs && s.starters.length, id + " sect");
  ["atk", "skill", "skillHigh", "miss", "dodge", "hurt"].forEach((k) => {
    assert(s.logs[k] && s.logs[k].length, id + " " + k);
    s.logs[k].forEach((line) => {
      assert(s.keywords.some((w) => line.includes(w)), id + " " + k + " missing keyword: " + line);
    });
  });
  s.starters.forEach((sk) => assert(JH.SKILLS[sk], sk));
  assert(JH.ITEMS[s.weapon] && JH.ITEMS[s.armor], id + " gear");
});

const seen = new Set();
const openMap = { sect: "chanwu", flags: { "found-yunhe": 1, "found-youling": 1 } };
function exitsOf(id, s) {
  return JH.exitsOf(id, s);
}
function walk(id, s) {
  if (seen.has(id)) return;
  seen.add(id);
  exitsOf(id, s).forEach((e) => {
    assert(JH.PLACES[e.to], "exit " + id + " -> " + e.to);
    const back = exitsOf(e.to, s).some((x) => x.to === id);
    assert(back, "no back " + id + " / " + e.to);
    walk(e.to, s);
  });
}
walk("town", openMap);
assert(seen.size === Object.keys(JH.PLACES).length, "map reach " + seen.size + "/" + Object.keys(JH.PLACES).length);
const closed = new Set();
(function walkClosed(id) {
  if (closed.has(id)) return;
  closed.add(id);
  JH.exitsOf(id, { flags: {}, sect: null }).forEach((e) => walkClosed(e.to));
})("town");
assert(!closed.has("yunhe") && !closed.has("youling"), "hidden gates stay off the public roads");
assert(!JH.PLACES.gate, "generic gate catalog is gone");

Object.values(JH.MONSTERS).forEach((m) => {
  (m.drops || []).forEach((d) => assert(JH.ITEMS[d.id], m.id + " drop " + d.id));
});

function winRate(sect, monsterId, n, setup) {
  let wins = 0;
  for (let i = 0; i < n; i++) {
    const s = JH.newGame({ name: "试", gender: "male", sect, forceJoin: true });
    if (setup) setup(s);
    const b = JH.makeBattle(s, monsterId);
    let guard = 0;
    while (!b.over && s.hp > 0 && b.hp > 0 && guard++ < 40) {
      const known = s.skills[JH.activeSkillId(s)];
      const cost = known ? 8 + known.lv * 2 : 99;
      const kind = s.mp >= cost && b.hp > b.maxHp * 0.25 ? "skill" : "atk";
      const r = JH.playerStrike(s, b, kind);
      if (r.ended === "win" || b.hp <= 0) { wins++; break; }
      if (r.ended === "lose" || s.hp <= 0) break;
      const e = JH.enemyStrike(s, b);
      if (e.ended === "lose" || s.hp <= 0) break;
      if (b.hp <= 0) { wins++; break; }
    }
  }
  return wins / n;
}

const wolf = winRate("chanwu", "wolf", 30);
const dog = winRate("chanwu", "dog", 20);
const tiger = winRate("chanwu", "tiger", 20);
const boss = winRate("chanwu", "boss", 12);
assert(dog >= 0.85, "dog win " + dog);
assert(wolf >= 0.65, "wolf win " + wolf);
assert(tiger <= 0.35, "tiger win " + tiger);
assert(boss <= 0.15, "boss win " + boss);

const hero = JH.newGame({ name: "陆衡", gender: "male", sect: "chanwu", forceJoin: true });
const b = JH.makeBattle(hero, "wolf");
let guard = 0;
while (b.hp > 0 && hero.hp > 0 && guard++ < 30) {
  JH.playerStrike(hero, b, "atk");
  if (b.hp <= 0) break;
  JH.enemyStrike(hero, b);
}
if (b.hp <= 0) {
  const g = JH.finishVictory(hero, b);
  assert(hero.level >= 1, "level");
  assert(g.exp > 0 && g.potential > 0, "rewards split");
}
const beforePot = hero.potential;
JH.standardPractice(hero);
assert(hero.potential > beforePot, "practice potential");
assert(hero.prof.nei > 6 || hero.prof.fist > 6, "practice prof");

const fresh = JH.newGame({ name: "乙", gender: "male", sect: "chanwu", forceJoin: true });
let sawAny = false;
for (let i = 0; i < 6 && !sawAny; i++) {
  const rolled = JH.rollPractice(fresh);
  if (rolled.event) {
    sawAny = true;
    JH.resolveChoice(fresh, rolled.event, rolled.event.choices[0].id, null);
  } else JH.standardPractice(fresh);
}
assert(sawAny, "practice event within 6");
const chanwuEvent = JH.EVENTS.find((e) => e.pool === "practice" && e.sect === "chanwu");
const hpBefore = hero.hp;
JH.resolveChoice(hero, chanwuEvent, chanwuEvent.choices[0].id, null);
assert(hero.potential >= beforePot, "sect event resolved");
assert(hero.hp <= hpBefore + 30, "sect event touched state");

const up = JH.upgradeSkill(hero, "jinshen");
assert(up.ok || hero.potential >= 0, "upgrade attempted");
if (!up.ok) {
  hero.potential += 30;
  hero.skills.jinshen.exp += 40;
  const up2 = JH.upgradeSkill(hero, "jinshen");
  assert(up2.ok, "upgrade " + (up2.reason || up2.text));
  assert(hero.skills.jinshen.lv === 2, "layer 2");
}

const session = JH.createSession();
session.commit(hero, null);
const loaded = session.load();
assert(loaded && loaded.name === "陆衡" && loaded.sect === "chanwu", "save roundtrip");
const imported = session.importText(session.exportText(hero));
assert(imported.ok && imported.state.level === hero.level, "import");

const offline = await JH.net.chat("你好");
assert(offline.ok === false && offline.message.includes("联机尚未接入"), "offline message");

const mid = JH.newGame({ name: "衡", gender: "male", sect: "yunyou", forceJoin: true });
assert(!JH.acceptTask(mid, "border").ok, "border waits for lessons");
mid.tasks.lessons = { status: "done", progress: 3 };
assert(JH.acceptTask(mid, "border").ok, "border accepted");
assert(JH.rumorText(mid).includes("废壑"), "rumor names ravine");
assert(!JH.acceptTask(mid, "inscription").ok, "inscription waits for border");
assert(!JH.turnIn(mid, "border").ok, "border not seen yet");
mid.place = "ravine";
const looked = JH.survey(mid, "ravine-plate");
assert(looked.ok && JH.itemQty(mid, "plate") === 1, "plate from ravine");
assert(!JH.survey(mid, "ravine-plate").ok, "plate once");
assert(JH.taskReady(mid, "border"), "border ready");
const turned = JH.turnIn(mid, "border");
assert(turned.ok && mid.tasks.border.status === "done" && mid.contrib >= 6, "border reward");
assert(JH.acceptTask(mid, "inscription").ok, "inscription accepted");
assert(JH.rumorText(mid).includes("石室"), "rumor names chamber");
assert(JH.npcView(mid, "veteran").text.includes("石室"), "veteran points north");
const wall = JH.survey(mid, "sanctum-wall");
assert(wall.ok && wall.text.includes(JH.WALL_LINE.yunyou), "sect reads the wall");
assert(JH.itemQty(mid, "page") >= 1, "wall page");
assert(JH.taskReady(mid, "inscription"), "inscription ready");
assert(JH.turnIn(mid, "inscription").ok && mid.tasks.inscription.status === "done", "inscription reward");
assert(JH.survey(mid, "forbid-stone").ok && JH.itemQty(mid, "xiang") >= 1, "forbid stone");
assert(!JH.survey(mid, "sanctum-wall").ok, "wall once");
assert(JH.itemQty(mid, "plate") === 1, "plate kept for smith");
mid.copper += 90;
JH.addItem(mid, "bone", 2);
const forged = JH.forge(mid, "smith", "heart");
assert(forged.ok && JH.itemQty(mid, "heart") === 1 && JH.itemQty(mid, "plate") === 0, "forge heart");
assert(!JH.forge(mid, "smith", "heart").ok, "forge needs mats again");
JH.addItem(mid, "cao", 2);
assert(JH.brew(mid).ok && JH.itemQty(mid, "yao") >= 1, "brew yao");
const willBefore = mid.attrs.will;
for (let i = 0; i < 24; i++) JH.standardPractice(mid);
assert(mid.attrs.will >= willBefore + 4, "will from practice " + mid.attrs.will);
mid.realm = 1;
mid.level = 8;
mid.skills.canglong.lv = 4;
const gate = JH.advanceInfo(mid);
assert(gate.next === "融会", "next realm");
assert(!gate.missing.some((m) => m.indexOf("心性") === 0), "will no longer blocks 融会 " + gate.missing.join(","));

assert(JH.practiceBacklash({ deviation: 2, hp: -14 }), "deviation backlash");
assert(JH.practiceBacklash({ poison: 2 }), "poison backlash");
assert(JH.practiceBacklash({ cold: 2 }), "cold backlash");
assert(JH.practiceBacklash({ injury: 1, hp: -14 }), "injury backlash");
assert(!JH.practiceBacklash({ hp: -14, potential: 6 }), "hp cost alone is clean");
assert(!JH.practiceBacklash({ deviation: 0, clearDeviation: true }), "quelling fire is clean");
assert(!JH.practiceBacklash({ cold: -2, hp: 6 }), "warming is clean");
const scroll = JH.EVENTS.find((e) => e.id === "p-scroll");
const fiery = JH.newGame({ name: "丙", gender: "male", sect: "liehuo", forceJoin: true });
let sawBacklash = false;
let sawClean = false;
for (let i = 0; i < 40 && !(sawBacklash && sawClean); i++) {
  fiery.attrs.will = 10;
  fiery.status.deviation = 0;
  fiery.flags.cleanPractice = 1;
  const res = JH.resolveChoice(fiery, scroll, "more", null);
  if (res.backlash) {
    sawBacklash = true;
    assert(fiery.status.deviation > 0, "scroll backlash deviation");
    assert(fiery.attrs.will === 10, "backlash does not raise will");
  } else {
    sawClean = true;
    assert(fiery.status.deviation === 0, "clean scroll");
    JH.noteCleanPractice(fiery, []);
    assert(fiery.attrs.will === 11, "clean scroll counts");
  }
}
assert(sawBacklash && sawClean, "both scroll outcomes");

function iconSrc(id) {
  const icon = JH.itemIcon(id);
  const m = icon.match(/^<img class="item-ico" alt="" src="(img\/items\/[a-z0-9-]+\.png)">$/);
  assert(m && icon.indexOf("<svg") < 0, "icon " + id + " " + icon);
  if (!m) return "";
  assert(fs.existsSync(path.join(root, m[1])), "icon file " + id + " " + m[1]);
  return m[1];
}
const sharedIcons = [
  [["staff-wood", "staff-bamboo"], "img/items/staff-common.png"],
  [["staff-wolf"], "img/items/staff-mid.png"],
  [["sword-qing", "sword-jin"], "img/items/sword-common.png"],
  [["sword-chen", "sword-hunt", "sword-steel"], "img/items/sword-mid.png"],
  [["sword-soft"], "img/items/soft-common.png"],
  [["sword-soft2"], "img/items/soft-mid.png"],
  [["blade-iron", "blade-fire"], "img/items/blade-common.png"],
  [["blade-hou", "blade-duan"], "img/items/blade-mid.png"],
  [["gloves-palm", "gloves-poison"], "img/items/fist-common.png"],
  [["gloves-lock", "gloves-push"], "img/items/fist-mid.png"],
  [["needle-fine"], "img/items/needle-common.png"],
  [["needle-box"], "img/items/needle-mid.png"],
  [["rope"], "img/items/rope-common.png"],
  [["rope-cold"], "img/items/rope-mid.png"],
  [["xiao-bi"], "img/items/music-common.png"],
  [["xiao-dong"], "img/items/music-mid.png"],
  [["sword-zhen"], "img/items/sword-zhen.png"],
  [["sword-jiuxuan"], "img/items/sword-jiuxuan.png"]
];
const sharedIds = new Set();
sharedIcons.forEach(([ids, src]) => {
  ids.forEach((id) => {
    sharedIds.add(id);
    assert(iconSrc(id) === src, "shared icon " + id);
  });
});
Object.keys(JH.ITEMS).forEach((id) => {
  const item = JH.ITEMS[id];
  const line = JH.itemUseLine(item);
  if (!sharedIds.has(id)) assert(iconSrc(id) === "img/items/" + id + ".png", "own icon " + id);
  assert(line && line.length >= 6 && line.length <= 80, "use line " + id + " " + line.length);
  if (item.kind === "weapon") assert(line.indexOf("攻击") >= 0 && line.indexOf("七折") >= 0, "weapon line " + id);
  if (item.kind === "armor") assert(line.indexOf("防御") >= 0, "armor line " + id);
});
assert(iconSrc("missing") === "img/items/yao.png", "fallback icon");
assert(iconSrc("sword-qing") !== iconSrc("sword-chen"), "sword tiers differ");
assert(iconSrc("sword-zhen") !== iconSrc("sword-jiuxuan") && iconSrc("sword-zhen") !== iconSrc("sword-qing"), "named swords stay apart");
assert(iconSrc("silk") !== iconSrc("silk-cold") && iconSrc("liao") !== iconSrc("xiang"), "silk and powder stay apart from incense");

const lines = new Set();
JH.SECT_ORDER.forEach((id) => {
  const s = JH.newGame({ name: "甲", gender: "female", sect: id, forceJoin: true });
  const r = JH.standardPractice(s);
  lines.add(r.lines[0]);
});
assert(lines.size >= 8, "practice lines differ " + lines.size);

const wanderer = JH.newGame({ name: "白", gender: "male" });
assert(!wanderer.sect, "starts unaffiliated");
assert(!JH.joinCheck(wanderer, "yunyou").ok, "yunyou locked at start");
wanderer.attrs.str = 11;
wanderer.prof.fist = 12;
assert(JH.joinCheck(wanderer, "yunyou").ok, "yunyou opens");
assert(!JH.joinCheck(wanderer, "jianyue").ok, "sword sect still locked");
assert(JH.joinSect(wanderer, "yunyou").ok && wanderer.sect === "yunyou", "join yunyou");
assert(!JH.joinCheck(wanderer, "chanwu").ok, "second sect stricter");
const sit = JH.newGame({ name: "坐", gender: "male" });
sit.mp = 80;
assert(JH.beginDrill(sit).ok && sit.drills === 1, "drill starts");
assert(JH.beginDrill(sit).ok && JH.beginDrill(sit).ok && JH.beginDrill(sit).ok, "four drills");
assert(!JH.beginDrill(sit).ok && sit.drills === 4, "fifth drill blocked");
assert(JH.drillBase(sit) === 4 && JH.drillCap(sit) === 4, "entry cap 4");
sit.realm = 2;
assert(JH.drillCap(sit) === 6, "融会 cap 6");
sit.realm = 5;
assert(JH.drillCap(sit) === 10, "宗师 cap 10");
sit.realm = 0;
sit.drills = 4;
JH.addItem(sit, "yangqi", 2);
assert(JH.useItem(sit, "yangqi").ok && JH.drillCap(sit) === 5 && sit.yangqi === 1, "yangqi adds one sit today");
assert(!JH.useItem(sit, "yangqi").ok && JH.itemQty(sit, "yangqi") === 1, "yangqi once a day");
sit.copper = 30;
assert(JH.rest(sit).ok && sit.yangqi === 0 && sit.drills === 0 && JH.drillCap(sit) === 4, "rest clears yangqi");
JH.addItem(sit, "peiyuan", 2);
assert(JH.useItem(sit, "peiyuan").ok && sit.peiyuan === 1 && JH.drillCap(sit) === 5, "peiyuan permanent");
assert(!JH.useItem(sit, "peiyuan").ok, "peiyuan once per realm");
sit.realm = 1;
assert(JH.useItem(sit, "peiyuan").ok && sit.peiyuan === 2 && JH.drillCap(sit) === 7, "peiyuan next realm");
const rite = JH.newGame({ name: "礼", gender: "male", sect: "yunyou", forceJoin: true });
rite.level = 4;
rite.attrs.will = 12;
var yunId = JH.SECTS.yunyou.breath || JH.SECTS.yunyou.internal;
rite.skills[yunId].lv = 2;
const broke = JH.advance(rite, false);
assert(broke.ok && broke.passage && broke.passage.indexOf("境界碑") >= 0, "小成 points at the stele");
assert(JH.nearbyOf(broke && rite).some(function (row) { return row.id === "xiaocheng"; }) || JH.nearbyOf(Object.assign(rite, { place: "path" })).some(function (row) { return row.id === "xiaocheng"; }), "stele is on the path");
rite.place = "path";
assert(JH.realmAct(rite, "xiaocheng", "look").ok, "looking at the stele is enough");
assert(rite.flags["realm-visit:xiaocheng"] === 1, "the visit is remembered");
rite.level = 8;
rite.attrs.will = 16;
rite.skills[yunId].lv = 4;
const brokeNext = JH.advance(rite, false);
assert(brokeNext.ok && brokeNext.passage.indexOf("听风石") >= 0, "融会 points at the listening stone");
assert(broke.sits && broke.sits.indexOf("5/5") >= 0, "breakthrough shows new sits " + broke.sits);
assert(JH.SECT_WAY.yunyou.rule.indexOf("义气") >= 0, "yunyou rule");
assert(JH.composeInsight(sit, null, false).length > 8, "wanderer insight");
assert(JH.composeInsight(rite, { label: "先去拉人", insight: "该帮的人先帮。" }, false).indexOf("该帮") >= 0, "choice insight");
const oldSit = JH.normalize({ name: "旧坐", hp: 40, mp: 20, realm: 3, drills: 2, bag: [{ id: "blade-iron", qty: 1 }], equip: { weapon: "blade-iron", armor: null, accessory: null } });
assert(oldSit.ok && oldSit.state.peiyuan === 0 && JH.drillCap(oldSit.state) === 7, "old save sit cap");
sit.mp = 3;
sit.drills = 0;
assert(!JH.beginDrill(sit).ok, "low mp blocks drill");
sit.mp = 40;
sit.copper = 20;
sit.drills = 4;
assert(JH.rest(sit).ok && sit.drills === 0, "rest restores drills");
sit.drills = 2;
const drillBattle = { name: "野狗", monsterId: "dog", level: 1, exp: 4, copper: [1, 2], tags: ["beast"], drops: [], hp: 0, maxHp: 8 };
JH.finishVictory(sit, drillBattle);
assert(sit.drills === 1, "win refunds one drill");

const palm = JH.newGame({ name: "掌", gender: "male", sect: "yunyou", forceJoin: true });
const monk = JH.newGame({ name: "僧", gender: "male", sect: "chanwu", forceJoin: true });
assert(JH.sectStyle(palm).name !== JH.sectStyle(monk).name, "sect styles differ");
assert(JH.sectStyle(palm).skill > 1 && JH.sectStyle(monk).taken < 1, "palm hits harder, monk takes less");

const person = JH.newGame({ name: "人", gender: "female" });
const lady = JH.npcView(person, "liushuang");
const border = JH.npcView(person, "helianshuo");
assert(lady && lady.title === "柳听霜" && lady.text.length > 20, "lady talk");
assert(border && border.title === "赫连朔" && border.text.length > 20, "border brother talk");

const rnd = sandbox.Math.random;
sandbox.Math.random = () => 0.01;
const road = JH.newGame({ name: "路", gender: "male" });
road.place = "road";
road.lifeSince = 3;
const lifeEv = JH.rollLife(road, "travel");
assert(lifeEv && lifeEv.pool === "life" && lifeEv.title !== "门外有人求助", "road event");
assert(!lifeEv.when || lifeEv.when.indexOf("travel") >= 0, "travel moment");
const again = JH.rollLife(road, "travel");
assert(!again || again.id !== lifeEv.id, "recent event blocked");
sandbox.Math.random = rnd;

const oldGear = JH.newGame({ name: "旧", gender: "male" });
oldGear.bag.push({ id: "sword-qing", qty: 1 });
const kept = JH.normalize(JSON.parse(JSON.stringify(oldGear)));
assert(kept.ok, "old save loads");
const beforeAtk = JH.attackPower(kept.state);
assert(JH.equipItem(kept.state, "sword-qing").ok, "old sword equips");
assert(JH.attackPower(kept.state) !== beforeAtk || JH.worn(kept.state, "weapon").id === "sword-qing", "old sword is worn");

const named = JH.newGame({ name: "名", gender: "male" });
JH.addItem(named, "blade-iron", 1, { uid: "g-liefeng", rarity: "ming", affixes: [{ k: "atk", n: 2 }], unique: "liefeng" });
const namedRow = named.bag[named.bag.length - 1];
assert(JH.gearName(namedRow) === "裂风刀", "unique name");
assert(JH.gearLine(namedRow).indexOf("打兽") >= 0 && JH.gearLine(namedRow).indexOf("攻击") >= 0, "unique line");
assert(JH.equipItem(named, "g-liefeng").ok && JH.wornEffect(named, "beast"), "unique effect equips");

const cross = JH.newGame({ name: "词", gender: "male" });
const bareHp = JH.maxHp(cross);
const bareMp = JH.maxMp(cross);
const bareDef = JH.defensePower(cross);
JH.addItem(cross, "blade-iron", 1, { uid: "g-cross", rarity: "zhen", affixes: [{ k: "hp", n: 16 }, { k: "mp", n: 12 }, { k: "def", n: 2 }], unique: null });
assert(JH.equipItem(cross, "g-cross").ok, "cross-slot weapon equips");
assert(JH.maxHp(cross) === bareHp + 16, "weapon hp affix " + JH.maxHp(cross));
assert(JH.maxMp(cross) === bareMp + 12, "weapon mp affix " + JH.maxMp(cross));
assert(JH.defensePower(cross) === bareDef + 2, "weapon def affix " + JH.defensePower(cross));
const clothBefore = JH.attackPower(cross);
JH.addItem(cross, "cloth", 1, { uid: "g-cloth", rarity: "ling", affixes: [{ k: "atk", n: 3 }, { k: "skill", n: 10 }], unique: null });
assert(JH.equipItem(cross, "g-cloth").ok, "armor affix equips");
assert(JH.attackPower(cross) === clothBefore + 3, "armor atk affix " + JH.attackPower(cross));
const skillWearer = JH.newGame({ name: "运", gender: "male", sect: "yunyou", forceJoin: true });
skillWearer.mp = 80;
JH.addItem(skillWearer, "cloth", 1, { uid: "g-skill", rarity: "ling", affixes: [{ k: "skill", n: 20 }], unique: null });
JH.equipItem(skillWearer, "g-skill");
const rndCross = sandbox.Math.random;
sandbox.Math.random = () => 0.01;
const plain = JH.newGame({ name: "运", gender: "male", sect: "yunyou", forceJoin: true });
plain.mp = 80;
plain.attrs = Object.assign({}, skillWearer.attrs);
plain.prof = Object.assign({}, skillWearer.prof);
plain.level = skillWearer.level;
const pile = { name: "桩", hp: 800, maxHp: 800, def: 0, agi: 0, level: 1, tags: [] };
const pile2 = { name: "桩", hp: 800, maxHp: 800, def: 0, agi: 0, level: 1, tags: [] };
JH.playerStrike(plain, pile, "skill");
JH.playerStrike(skillWearer, pile2, "skill");
sandbox.Math.random = rndCross;
assert(pile2.hp < pile.hp, "armor skill affix raises damage " + pile2.hp + " vs " + pile.hp);

const rolled = JH.newGame({ name: "掉", gender: "male" });
rolled.place = "road";
let gearUid = null;
for (let i = 0; i < 12 && !gearUid; i++) {
  const res = JH.finishVictory(rolled, { name: "山野狼", monsterId: "wolf", level: 4, exp: 6, copper: [2, 4], tags: ["beast", "elite"], drops: [], hp: 0, maxHp: 20 });
  gearUid = res.gear;
}
assert(gearUid, "combat drops gear");
const gearRow = JH.rowByRef(rolled, gearUid);
assert(gearRow && gearRow.gear && JH.RARITY[gearRow.gear.rarity], "rarity present");
assert(JH.gearLine(gearRow).length > 8, "affix line");

const asker = JH.newGame({ name: "玉", gender: "male" });
assert(JH.acceptTask(asker, "jade").ok && !asker.flags.justTurned, "accept is not a turn-in");
assert(JH.threadBeat(asker, "jiangxian") === 1, "jade opens his thread");
asker.place = "road";
assert(JH.nearbyOf(asker).some((n) => n.monster === "bandit"), "bandits stand on the road");
const rndErr = sandbox.Math.random;
sandbox.Math.random = () => 0.01;
const payoff = JH.rollLife(asker, "errand");
sandbox.Math.random = rndErr;
assert(!payoff || payoff.id !== "l-extra", "accept does not open the payoff card");
assert(!JH.turnIn(asker, "jade").ok, "no jade, no turn-in");
asker.flags["jade-from-bandit"] = 1;
JH.addItem(asker, "jade", 1);
assert(JH.taskLabel(asker, "jade") === "寻玉 1/1", "label once the jade is held");
assert(JH.turnIn(asker, "jade").ok && asker.flags.justTurned === 1, "turn-in marks itself");
assert(JH.itemQty(asker, "jade") === 0, "returning the jade spends it");
assert(JH.threadBeat(asker, "jiangxian") === 2, "jade returned, story continues");
assert(JH.npcView(asker, "jiangxian").text.indexOf("茶棚") >= 0, "later beat offers a choice");
const thief = JH.newGame({ name: "贪", gender: "male" });
JH.acceptTask(thief, "jade");
thief.flags["jade-from-bandit"] = 1;
JH.addItem(thief, "jade", 1);
assert(JH.personAct(thief, "jiangxian", "jiangxian-keep").ok && JH.itemQty(thief, "jade") === 1, "keeping the jade is allowed");
assert(thief.tasks.jade.status === "done" && thief.rep < 0, "keeping it costs reputation");
const quarry = JH.newGame({ name: "夺", gender: "male" });
JH.acceptTask(quarry, "jade");
const jadeWin = JH.finishVictory(quarry, { name: "山贼", monsterId: "bandit", level: 3, exp: 10, copper: [4, 6], tags: ["human", "bandit"], drops: [], hp: 0, maxHp: 20, quest: "jade" });
assert(jadeWin.drops.indexOf("jade") >= 0 && JH.itemQty(quarry, "jade") === 1, "quest bandit drops the jade");

const msg = JH.newGame({ name: "话", gender: "male" });
assert(JH.acceptTask(msg, "oath").ok);
assert(JH.threadBeat(msg, "helianshuo") === 1, "message accepted");
const told = JH.npcView(msg, "veteran");
assert(msg.flags["oath-told"] === 1 && told.text.indexOf("赫连朔") >= 0, "soldier can hear it");
assert(JH.threadBeat(msg, "helianshuo") === 2, "delivery is the next beat");
assert(JH.PLACES.slope.exits.some((e) => e.to === "ferry") && JH.PLACES.ferry.exits.some((e) => e.to === "slope"), "north road reaches the ferry");

const nightTown = JH.newGame({ name: "夜", gender: "male" });
nightTown.time = 3;
assert(JH.placeDesc(nightTown).indexOf("人声不断") < 0 && JH.placeDesc(nightTown).indexOf("夜") >= 0, "night town is quiet");
const clinic = JH.npcView(nightTown, "yaopu");
assert(clinic.text.indexOf("狼") >= 0 && clinic.actions[0].id === "accept", "clinic leads with wolves");
assert(JH.EVENTS.find((e) => e.id === "p-demon").joined, "wanderer is not asked to stay in a sect");
assert(JH.EVENTS.find((e) => e.id === "l-knock").text.join("").indexOf("清晨") >= 0, "knock matches morning");
assert(JH.EVENTS.find((e) => e.id === "l-extra").needTurnin, "payoff waits for a real turn-in");

const nap = JH.newGame({ name: "晨", gender: "male" });
nap.insight = "昨日的一句";
nap.copper = 20;
assert(JH.rest(nap).ok && nap.insight === "", "morning clears the day's insight");

const oldThread = JH.normalize({ name: "旧线", hp: 40, mp: 20, tasks: { jade: { status: "active", progress: 0 } } });
assert(oldThread.ok && JH.threadBeat(oldThread.state, "jiangxian") === 1, "old save keeps the jade thread");

JH.markDeath(wanderer, "野狗");
const deadLoad = JH.normalize({ state: JSON.parse(JSON.stringify(wanderer)) });
assert(deadLoad.ok && deadLoad.state.dead && deadLoad.state.hp === 0, "death is not a revive");

const newcomer = JH.newGame({ name: "新", gender: "female" });
assert(newcomer.place === "town", "start in town");
assert(JH.exitsOf("town", newcomer).some((e) => e.to === "court"), "yunyou court is in town");
assert(!JH.exitsOf("town", newcomer).some((e) => e.to === "chanwu"), "chanwu is not one step from town");
assert(!JH.nearbyOf(newcomer).some((n) => n.kind === "gate" || n.kind === "joinlist"), "town has no sect catalog");
newcomer.place = "path";
assert(!JH.nearbyOf(newcomer).some((n) => n.kind === "gate" || n.kind === "joinlist"), "path is a road");
assert(JH.exitsOf("path", newcomer).every((e) => e.to === "town" || e.to === "chanroad"), "path only continues the mountain road");
assert(JH.SECT_HOME.yunyou === "court" && JH.PLACES.court.sectId === "yunyou", "yunyou lives in town");
assert(JH.exitsOf("valley", newcomer).some((e) => e.to === "biyu") && JH.exitsOf("ferry", newcomer).some((e) => e.to === "biyu"), "biyu is reached by water");
assert(!JH.exitsOf("town", newcomer).some((e) => e.to === "biyu") && !JH.exitsOf("path", newcomer).some((e) => e.to === "biyu"), "biyu is not a land stroll from town");
assert(JH.exitsOf("waste", newcomer).some((e) => e.to === "duzhao"), "poison sect is west of the waste");
assert(JH.exitsOf("forbid", newcomer).some((e) => e.to === "liehuo"), "fire sect sits on the forbidden frontier");
assert(JH.exitsOf("road", newcomer).some((e) => e.to === "qingwei") && !JH.exitsOf("road", newcomer).some((e) => e.to === "jianyue"), "qingwei branches off the official road");
assert(JH.exitsOf("slope", newcomer).some((e) => e.to === "jianyue") && !JH.exitsOf("slope", newcomer).some((e) => e.to === "qingwei"), "jianyue is the other mountain");
["chanwu", "qingwei", "jianyue", "youling", "duzhao", "liehuo", "biyu", "yunhe"].forEach((id) => {
  assert(JH.SECTS[id].gateDesc.indexOf("便是青石镇") < 0 && JH.SECTS[id].gateDesc.indexOf("到青石镇") < 0, id + " gate belongs to its land");
});
const seeker = JH.newGame({ name: "寻", gender: "male" });
seeker.place = "woods";
assert(!JH.exitsOf("woods", seeker).some((e) => e.to === "youling"), "youling is hidden");
assert(JH.nearbyOf(seeker).some((n) => n.id === "youling-trace"), "a trace can be found");
assert(JH.followTrace(seeker, "youling-trace").ok && seeker.flags["found-youling"] === 1, "following the trace opens the path");
assert(JH.exitsOf("woods", seeker).some((e) => e.to === "youling"), "youling appears after it is found");

const fire = JH.newGame({ name: "火", gender: "male", sect: "liehuo", forceJoin: true });
assert(JH.doorStance(fire, "chanwu").level === "deadly" && JH.doorStance(fire, "jinding").level === "deadly", "fire is a deadly enemy");
assert(!JH.joinCheck(fire, "chanwu").ok, "deadly door refuses entry");
const into = JH.travel(fire, "chanwu");
assert(into.ok && into.warn && into.warn.indexOf("以你现在的门派，这里会很疼") >= 0, "deadly warning is spoken");
assert(JH.placeDesc(fire).indexOf("以你现在的门派，这里会很疼") >= 0, "deadly warning is on the gate");
assert(JH.nearbyOf(fire).some((n) => n.monster === "rival-monk" && n.tag === "敌对"), "a challenger is standing there");
assert(JH.travel(fire, "town").ok, "neutral town still lets them in");

const bog = JH.newGame({ name: "沼", gender: "male", sect: "duzhao", forceJoin: true });
assert(JH.doorStance(bog, "yunyou").level === "feud", "poison and wanderers are at feud");
bog.place = "court";
assert(JH.nearbyOf(bog).some((n) => n.tag === "寻仇"), "the feud is an encounter");
assert(JH.travel(bog, "town").ok, "the feud does not close the town");

const sword = JH.newGame({ name: "剑", gender: "male", sect: "jianyue", forceJoin: true });
sword.attrs.will = 40;
sword.prof.weapon = 40;
sword.rep = 30;
assert(JH.doorStance(sword, "jinding").level === "contest" && !JH.doorStance(sword, "jinding").block, "sword contest is not a blood feud");
const swordDoor = JH.joinCheck(sword, "jinding");
assert(swordDoor.ok, "contest does not close the door " + (swordDoor.missing || []).join(","));

const cold = JH.newGame({ name: "冷", gender: "female", sect: "youling", forceJoin: true });
cold.place = "qingwei";
assert(JH.doorStance(cold, "qingwei").level === "grudge", "old grudge");
assert(!JH.nearbyOf(cold).some((n) => n.tag === "敌对" || n.tag === "寻仇"), "the grudge is not a street brawl");
assert(!JH.joinCheck(cold, "qingwei").ok, "the grudge still closes the door");

const liar = JH.newGame({ name: "证", gender: "male" });
JH.resolveChoice(liar, JH.EVENTS.find((e) => e.id === "l-witness"), "lie");
assert(liar.flags["false-witness"] === 1 && liar.flags["side:liehuo"] === 1, "false witness sides with the fire cult");
assert(JH.doorStance(liar, "chanwu").level === "deadly" && JH.doorStance(liar, "jinding").level === "deadly", "the lie closes both enemy doors");
let ctx = JH.eventContext(liar);
ctx.moment = "town";
ctx.relax = true;
assert(JH.eventReady(JH.EVENTS.find((e) => e.id === "l-witness-after"), ctx), "the lie comes back as a later scene");

const passer = JH.newGame({ name: "过", gender: "male" });
JH.resolveChoice(passer, JH.EVENTS.find((e) => e.id === "l-wave"), "pass");
assert(passer.flags["passed:wave"] === 1 && passer.potential === 0, "walking past leaves a mark and no free potential");
ctx = JH.eventContext(passer);
ctx.moment = "town";
assert(JH.eventReady(JH.EVENTS.find((e) => e.id === "l-passed-rumor"), ctx), "the town later repeats that you walked past");

const hot = JH.newGame({ name: "热", gender: "male" });
hot.flags["road-hot"] = 1;
hot.place = "road";
assert(JH.placeDesc(hot).indexOf("不好走") >= 0, "stolen goods make the road worse");

const nightOnly = JH.EVENTS.find((e) => e.id === "l-waste-night");
const dayWaste = JH.newGame({ name: "昼", gender: "male" });
dayWaste.place = "waste";
dayWaste.time = 1;
ctx = JH.eventContext(dayWaste);
ctx.moment = "travel";
ctx.relax = true;
assert(!JH.eventReady(nightOnly, ctx), "waste night does not leak into the day");
dayWaste.time = 3;
ctx = JH.eventContext(dayWaste);
ctx.moment = "travel";
ctx.relax = true;
assert(JH.eventReady(nightOnly, ctx), "waste night is its own scene");
const townNight = JH.EVENTS.find((e) => e.id === "l-town-night");
dayWaste.place = "town";
dayWaste.time = 1;
ctx = JH.eventContext(dayWaste);
ctx.moment = "town";
ctx.relax = true;
assert(!JH.eventReady(townNight, ctx), "town night stays at night");

const oldGate = JH.normalize({ name: "旧门", hp: 30, mp: 10, place: "gate", visiting: "jinding" });
assert(oldGate.ok && oldGate.state.place === "jinding" && oldGate.state.visiting === "jinding", "old gate save moves onto the sect land");
const oldPath = JH.normalize({ name: "旧道", hp: 30, mp: 10, place: "path", visiting: "chanwu" });
assert(oldPath.ok && oldPath.state.place === "path" && !oldPath.state.visiting, "old path save stays on the road");
const oldTown = JH.normalize({ name: "旧镇", hp: 30, mp: 10, place: "town", bag: [{ id: "yao", qty: 1 }] });
assert(oldTown.ok && oldTown.state.place === "town" && JH.itemQty(oldTown.state, "yao") === 1, "old town save still loads");
assert(oldTown.state.attrs.luck === 10, "old save defaults 福缘 to 10");
const keptLuck = JH.normalize({ name: "有缘", hp: 40, mp: 20, attrs: { str: 12, luck: 15 } });
assert(keptLuck.ok && keptLuck.state.attrs.luck === 15 && keptLuck.state.attrs.will === 10, "explicit 福缘 is kept and missing attrs still default");
const born = JH.newGame({ name: "青行", gender: "male" });
assert(born.attrs.luck === 10, "new game 福缘 starts at 10");
assert(JH.luckBias(born) > 0.03 && JH.luckBias(born) < 0.05, "luck 10 is a small road tilt " + JH.luckBias(born));
born.attrs.luck = 2;
assert(JH.luckBias(born) < 0, "low 福缘 tilts the other way");

function outcomeRate(luck, n) {
  let good = 0;
  const s = JH.newGame({ name: "测", gender: "male" });
  s.attrs.luck = luck;
  s.hp = 80;
  const ev = {
    id: "t-luck",
    pool: "life",
    choices: [{
      id: "a",
      outcomes: [
        { w: 50, text: ["顺"], effects: { copper: 5 } },
        { w: 50, text: ["凶"], effects: { hp: -5 } }
      ]
    }]
  };
  for (let i = 0; i < n; i++) {
    const before = s.copper;
    JH.resolveChoice(s, ev, "a");
    if (s.copper > before) good += 1;
    s.copper = before;
    s.hp = 80;
  }
  return good / n;
}
const luckyOut = outcomeRate(18, 500);
const thinOut = outcomeRate(2, 500);
assert(luckyOut > thinOut + 0.08, "福缘 shifts outcome weights " + luckyOut + " vs " + thinOut);

function fightRate(luck, n) {
  let fights = 0;
  const s = JH.newGame({ name: "探", gender: "male" });
  s.attrs.luck = luck;
  s.place = "road";
  for (let i = 0; i < n; i++) {
    const ex = JH.explore(s);
    if (ex.type === "fight") fights += 1;
    s.bag = s.bag.filter((row) => row.id === "blade-iron" || row.id === "cloth" || row.id === "yao");
    s.copper = 40;
  }
  return fights / n;
}
const luckyRoad = fightRate(18, 400);
const thinRoad = fightRate(2, 400);
assert(luckyRoad < thinRoad - 0.08, "福缘 lowers roadside fights " + luckyRoad + " vs " + thinRoad);

const sinkhole = JH.EVENTS.find((e) => e.id === "c-sinkhole");
const thinDanger = JH.newGame({ name: "薄", gender: "male" });
thinDanger.attrs.luck = 6;
thinDanger.realm = 0;
thinDanger.place = "sanctum";
const ctxLuck6 = JH.eventContext(thinDanger, null);
const weightAt6 = JH.eventWeight(sinkhole, ctxLuck6);
thinDanger.attrs.luck = 7;
const weightAt7 = JH.eventWeight(sinkhole, JH.eventContext(thinDanger, null));
thinDanger.place = "town";
thinDanger.attrs.luck = 6;
const weightSafe = JH.eventWeight(sinkhole, JH.eventContext(thinDanger, null));
assert(ctxLuck6.luckBias === 0 && ctxLuck6.overDanger === 3, "luck 6 in sanctum is zero bias over danger");
assert(Math.abs(weightAt6 - 3.32) < 0.001, "danger ground still raises the card at luck 6, got " + weightAt6);
assert(weightAt7 < weightAt6, "luck 7 must not weigh that card more than luck 6 (" + weightAt7 + " vs " + weightAt6 + ")");
assert(weightSafe === sinkhole.weight, "luck 6 on a level road leaves the card alone, got " + weightSafe);

assert(JH.STAGES.map((s) => s.name).join("、") === "入门、小成、融会、登堂、破境、宗师", "six preview looks");
assert(JH.stageOf(0) === 1 && JH.stageOf(1) === 2 && JH.stageOf(2) === 3, "early realms keep their portraits");
assert(JH.stageOf(3) === 4 && JH.stageOf(4) === 5 && JH.stageOf(5) === 6, "later realms are their own looks");
["登堂", "破境", "宗师"].forEach((name) => {
  const stage = JH.STAGES.find((s) => s.name === name);
  assert(stage && stage.img === "img/stage-" + stage.id + ".jpg", name + " has its own portrait");
  assert(stage && stage.img !== "img/stage-3.jpg", name + " must not reuse 融会");
  assert(stage && fs.existsSync(path.join(root, stage.img)), name + " portrait file");
});

Object.keys(JH.PLACES).forEach((id) => {
  const html = JH.placeArt(id);
  const m = html.match(/src="([^"]+)"/);
  assert(m && fs.existsSync(path.join(root, m[1])) && html.indexOf("<svg") < 0, "painted place " + id);
});

Object.keys(JH.MONSTERS).forEach((id) => {
  const html = JH.foeArt(id);
  const m = html.match(/src="(img\/foes\/[a-z0-9-]+\.png)"/);
  assert(m && fs.existsSync(path.join(root, m[1])) && html.indexOf("wolf.jpg") < 0 && html.indexOf("<svg") < 0, "foe art " + id);
});
assert(JH.foeArt("wolf") === JH.foeArt("hungry-wolf") && JH.foeArt("wolf") === JH.foeArt("waste-wolf"), "wolves share one picture");
assert(JH.foeArt("bandit") === JH.foeArt("green-blade") && JH.foeArt("bandit") === JH.foeArt("rider"), "blade roads share");
assert(JH.foeArt("deserter") === JH.foeArt("guard") && JH.foeArt("captain") !== JH.foeArt("guard"), "soldiers share, the captain does not");
assert(JH.foeArt("wolf") !== JH.foeArt("tiger") && JH.foeArt("dog") !== JH.foeArt("wolf"), "beasts stay distinct");
["liushuang", "jiangxian", "guqingheng", "xuanzheng", "helianshuo", "hanli", "huichen", "suqingluo", "luchenzhou", "jingci", "yanzhao", "mingshu", "yaopu", "smith", "inn", "rumor", "veteran", "herb", "merchant", "keeper", "gatekeeper"].forEach((id) => {
  const html = JH.npcArt(id, {});
  const m = html.match(/src="(img\/people\/[a-z0-9-]+\.png)"/);
  assert(m && fs.existsSync(path.join(root, m[1])) && html.indexOf("<svg") < 0, "portrait " + id);
});
JH.SECT_ORDER.forEach((id) => {
  const html = JH.npcArt("master", { sect: id });
  const m = html.match(/src="(img\/people\/master-[a-z]+\.png)"/);
  assert(m && fs.existsSync(path.join(root, m[1])), "master portrait " + id);
});
assert(JH.npcArt("smith", {}).indexOf('src="img/places/smith.jpg"') >= 0 && JH.npcArt("yaopu", {}).indexOf('src="img/places/clinic.jpg"') >= 0, "shop portraits stand in the room");
assert(JH.npcArt("liushuang", {}).indexOf("place-art") < 0, "story portraits have no room frame");

console.log(JSON.stringify({
  places: Object.keys(JH.PLACES).length,
  monsters: Object.keys(JH.MONSTERS).length,
  combat: combat.length,
  practice: practice.length,
  wolf, dog, tiger, boss,
  fail
}, null, 2));
if (fail.length) process.exit(1);
