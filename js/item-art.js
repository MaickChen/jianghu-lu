var JH = globalThis.JH || (globalThis.JH = {});

(function () {
  var INK = "#1a1410";

  function frame(inner) {
    return "<svg class=\"item-ico\" viewBox=\"0 0 64 64\" aria-hidden=\"true\"><rect x=\"2\" y=\"2\" width=\"60\" height=\"60\" rx=\"10\" fill=\"#f6efe0\" stroke=\"" + INK + "\" stroke-width=\"1.4\"/>" + inner + "</svg>";
  }

  var LEAD = {
    yao: "金创药，敷外伤。",
    qi: "回气丹，把散掉的内力拢回来。",
    liao: "疗伤散，治打出来的暗伤。",
    du: "解毒丸，解常见的毒。",
    xiang: "静心香，压走火。",
    dan: "续命丹，重伤时拉回一口气。",
    yangqi: "养气丹。今日多坐一回，一日只此一粒。",
    peiyuan: "培元丹。一日的坐数永久加一，每一境只吃一粒。",
    pelt: "狼皮。铁匠收购。三张打皮甲，两张加铁砂打狼牙棒。",
    bone: "兽骨。武功升到七层时要用。也可配旧甲片打护心镜。",
    tiger: "虎骨。比兽骨更沉，铁匠出高价收。",
    sand: "铁砂。武功升到四层时要用。铁匠也能用来打剑。",
    poisonbag: "毒囊。药铺收购。毒沼宗炼毒时用得上。",
    coldiron: "寒铁屑。幽陵派拿来淬软剑。",
    cao: "药草。两株可换一瓶金创，药铺也收。",
    page: "九玄残页。三张在门派拼成残纲。宗师进阶也要一张。",
    blood: "邪血晶。旁门可用来少掉一点进阶门槛，会种下心魔。",
    token: "门派信物。登堂，以及武功升到十层时要用。",
    pill: "破境丹。破境时服用，本身不能当伤药。",
    plate: "废壑旧甲。配两根兽骨，铁匠打成护心镜。",
    "manual-can": "残本秘籍。融会之后才能研读。",
    "manual-full": "完本秘籍。登堂之后才能承受。"
  };

  var TAG = {
    sword: "剑",
    soft: "软剑",
    blade: "刀",
    staff: "棍棒",
    fist: "拳套",
    palm: "掌套",
    music: "箫",
    needle: "针",
    rope: "软索"
  };

  JH.qualityLabel = function (q) {
    if (q === "凡铁" || q === "凡品") return "凡品";
    if (q === "精铸" || q === "灵品") return "灵品";
    if (q === "珍品") return "珍品";
    if (q === "名器" || q === "传世") return "名器";
    return q || "凡品";
  };

  JH.traitIcon = function (id) {
    var mark = id === "meng" ? "掌" : id === "hou" ? "皮" : id === "qing" ? "步" : id === "yao" ? "药" : "眼";
    return frame("<text x=\"32\" y=\"40\" text-anchor=\"middle\" font-size=\"22\" fill=\"" + INK + "\" font-family=\"serif\">" + mark + "</text>");
  };

  var FILE = {
    "staff-wood": "staff-common",
    "staff-bamboo": "staff-common",
    "staff-wolf": "staff-mid",
    "sword-qing": "sword-common",
    "sword-jin": "sword-common",
    "sword-chen": "sword-mid",
    "sword-hunt": "sword-mid",
    "sword-steel": "sword-mid",
    "sword-soft": "soft-common",
    "sword-soft2": "soft-mid",
    "blade-iron": "blade-common",
    "blade-fire": "blade-common",
    "blade-hou": "blade-mid",
    "blade-duan": "blade-mid",
    "gloves-poison": "fist-common",
    "gloves-palm": "fist-common",
    "gloves-lock": "fist-mid",
    "gloves-push": "fist-mid",
    "needle-fine": "needle-common",
    "needle-box": "needle-mid",
    rope: "rope-common",
    "rope-cold": "rope-mid",
    "xiao-bi": "music-common",
    "xiao-dong": "music-mid",
    "sword-zhen": "sword-zhen",
    "sword-jiuxuan": "sword-jiuxuan",
    cloth: "cloth",
    robe: "robe",
    silk: "silk",
    "silk-cold": "silk-cold",
    leather: "leather",
    heart: "heart",
    fang: "fang",
    jade: "jade",
    charm: "charm",
    sachet: "sachet",
    yao: "yao",
    qi: "qi",
    liao: "liao",
    du: "du",
    xiang: "xiang",
    dan: "dan",
    yangqi: "yangqi",
    peiyuan: "peiyuan",
    pelt: "pelt",
    bone: "bone",
    tiger: "tiger",
    sand: "sand",
    poisonbag: "poisonbag",
    coldiron: "coldiron",
    cao: "cao",
    page: "page",
    blood: "blood",
    token: "token",
    pill: "pill",
    plate: "plate",
    "manual-can": "manual-can",
    "manual-full": "manual-full"
  };

  function iconFile(id) {
    if (FILE[id]) return FILE[id];
    var item = JH.ITEMS && JH.ITEMS[id];
    if (!item) return "yao";
    var mid = item.quality && item.quality !== "凡铁" && item.quality !== "凡品";
    var tier = mid ? "mid" : "common";
    if (item.kind === "weapon") {
      if (item.tag === "staff") return "staff-" + tier;
      if (item.tag === "soft") return "soft-" + tier;
      if (item.tag === "blade") return "blade-" + tier;
      if (item.tag === "fist" || item.tag === "palm") return "fist-" + tier;
      if (item.tag === "needle") return "needle-" + tier;
      if (item.tag === "rope") return "rope-" + tier;
      if (item.tag === "music") return "music-" + tier;
      if (item.quality === "名器") return "sword-zhen";
      if (item.quality === "传世") return "sword-jiuxuan";
      return "sword-" + tier;
    }
    if (item.kind === "armor") {
      if (item.id && FILE[item.id]) return FILE[item.id];
      return "cloth";
    }
    if (item.kind === "accessory") return "jade";
    if (item.kind === "manual") return item.manual === "full" ? "manual-full" : "manual-can";
    if (item.kind === "mat") return "cao";
    return "yao";
  }

  JH.itemIcon = function (id) {
    return "<img class=\"item-ico\" alt=\"\" src=\"img/items/" + iconFile(id) + ".png\">";
  };

  JH.itemUseLine = function (item) {
    if (!item) return "";
    if (item.kind === "weapon") {
      var kind = TAG[item.tag] || "兵器";
      var sect = item.sect && JH.SECTS && JH.SECTS[item.sect] ? JH.SECTS[item.sect].name + "常用。" : "";
      return kind + "。底子攻击 " + item.atk + "，" + JH.qualityLabel(item.quality) + "。" + sect + "武功对不上这种兵器时，伤害和命中大约七折。";
    }
    if (item.kind === "armor") {
      var line = "衣甲。防御 +" + (item.def || 0);
      if (item.hp) line += "，气血上限 +" + item.hp;
      if (item.agi) line += "，身法 +" + item.agi;
      if (item.quality) line += "。" + JH.qualityLabel(item.quality);
      return line + "。";
    }
    if (item.kind === "accessory") {
      var acc = "饰品。";
      if (item.atk) acc += "攻击 +" + item.atk + "。";
      if (item.mp) acc += "内力上限 +" + item.mp + "。";
      if (item.agi) acc += "身法 +" + item.agi + "。";
      if (item.resist === "poison") acc += "佩上后，中毒掉的气血会少一截。";
      if (item.quality) acc += JH.qualityLabel(item.quality) + "。";
      return acc;
    }
    var lead = LEAD[item.id] || item.desc || item.name;
    if (item.kind === "use" && item.use) {
      if (item.use.heal) lead += "回复气血 " + item.use.heal + "。";
      if (item.use.mp) lead += "回复内力 " + item.use.mp + "。";
      if (item.use.clear === "injury") lead += "并去掉伤势。";
      if (item.use.clear === "poison") lead += "";
      if (item.use.demon) lead += "心性够时，有时也能压住心魔。";
    }
    return lead;
  };
})();
