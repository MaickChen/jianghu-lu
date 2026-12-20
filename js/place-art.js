var JH = globalThis.JH || (globalThis.JH = {});

(function () {
  var FILE = {
    gate: "gate", path: "path", backhill: "backhill", town: "town", road: "road",
    forest: "forest", slope: "slope", woods: "woods", valley: "valley", temple: "temple",
    ferry: "ferry", waste: "waste", fort: "fort", ravine: "ravine", forbid: "forbid",
    sanctum: "sanctum", court: "court", chanroad: "slope", chanwu: "gate",
    southroad: "road", jinding: "jinding", qingwei: "qingwei", jianyue: "jianyue",
    biyu: "biyu", duzhao: "duzhao", liehuo: "liehuo", yunhe: "yunhe", youling: "youling"
  };
  var ROOMS = { clinic: 1, smith: 1, inn: 1 };

  function picture(file) {
    return "<img class=\"place-art\" alt=\"\" src=\"img/places/" + file + ".png\">";
  }

  JH.placeBadge = function (id) {
    return "<img class=\"place-badge\" alt=\"\" src=\"img/badges/" + id + ".png\" onerror=\"this.remove()\">";
  };

  JH.placeArt = function (id) {
    return picture(FILE[id] || "road");
  };

  JH.roomArt = function (id) {
    return ROOMS[id] ? picture(id) : "";
  };

  var PORTRAIT = {
    liushuang: "liushuang", jiangxian: "jiangxian", guqingheng: "guqingheng",
    xuanzheng: "xuanzheng", helianshuo: "helianshuo", hanli: "hanli",
    huichen: "huichen", suqingluo: "suqingluo", luchenzhou: "luchenzhou",
    jingci: "jingci", yanzhao: "yanzhao", mingshu: "mingshu",
    yaopu: "yaopu", smith: "smith", inn: "inn", rumor: "rumor",
    veteran: "veteran", herb: "herb", merchant: "merchant",
    keeper: "keeper", gatekeeper: "gatekeeper"
  };
  var MASTER = {
    chanwu: "master-chanwu", qingwei: "master-qingwei", jianyue: "master-jianyue",
    yunyou: "master-yunyou", youling: "master-youling", duzhao: "master-duzhao",
    liehuo: "master-liehuo", biyu: "master-biyu", yunhe: "master-yunhe",
    jinding: "master-jinding"
  };
  var FOE = {
    dog: "dog",
    wolf: "wolf", "hungry-wolf": "wolf", hillwolf: "wolf", "waste-wolf": "wolf",
    tiger: "tiger", snake: "snake", "trial-bug": "bug",
    bandit: "bandit", "green-blade": "bandit", pirate: "bandit",
    "ferry-blade": "bandit", rider: "bandit",
    "bandit-boss": "bandit-boss",
    scavenger: "scavenger",
    deserter: "soldier", guard: "soldier", captain: "captain",
    "cult-scout": "cultist", cultist: "cultist",
    boss: "tomb",
    "trial-guard": "liehuo", "rival-fire": "liehuo",
    "rival-monk": "chanwu", "outer-monk": "chanwu",
    "rival-nun": "jinding",
    "rival-poison": "duzhao",
    "rival-palm": "yunyou", "outer-palm": "yunyou",
    "rival-sword": "jianyue", "outer-sword": "jianyue",
    "outer-soft": "youling",
    "outer-xiao": "biyu",
    porter: "porter", drunk: "drunk", taxhand: "taxhand",
    zhou: "zhou", chen: "chen", qiao: "qiao", he: "he",
    peiheng: "peiheng", lougan: "lougan", yechi: "yechi",
    "hs-hate": "hs-hate", "hs-pursuit": "soldier", "hs-rider": "bandit",
    "fallen-nun": "jinding", "gq-hate": "gq-hate", "lu-hate": "lu-hate",
    "hx-seeker": "cultist", "ls-hand": "taxhand"
  };

  function bust(file) {
    return "<img class=\"npc-bust\" alt=\"\" src=\"img/people/" + file + ".png\">";
  }

  JH.npcArt = function (id, state) {
    var file = "";
    if (id === "master") {
      var sect = state && state.sect;
      file = sect && MASTER[sect] ? MASTER[sect] : "";
    } else file = PORTRAIT[id] || "";
    if (!file) return "";
    var room = id === "yaopu" ? "clinic" : id === "smith" ? "smith" : id === "inn" ? "inn" : "";
    if (room) return "<div class=\"room-with-npc\">" + picture(room) + bust(file) + "</div>";
    return "<div class=\"npc-bust-wrap\">" + bust(file) + "</div>";
  };

  JH.foeArt = function (id) {
    var file = FOE[id];
    if (!file) return "";
    return "<img alt=\"\" src=\"img/foes/" + file + ".png\">";
  };
})();
