var JH = globalThis.JH || (globalThis.JH = {});

(function () {
  var INK = "#1a1410";
  var RED = "#9b2d20";
  var GOLD = "#8a6a32";
  var TEAL = "#3a5a62";
  var GREEN = "#2c5a3c";

  function frame(inner) {
    return "<svg class=\"item-ico\" viewBox=\"0 0 64 64\" aria-hidden=\"true\"><rect x=\"2\" y=\"2\" width=\"60\" height=\"60\" rx=\"10\" fill=\"#f6efe0\" stroke=\"" + INK + "\" stroke-width=\"1.4\"/>" + inner + "</svg>";
  }
  function s(d, color, w) {
    return "<path d=\"" + d + "\" fill=\"none\" stroke=\"" + (color || INK) + "\" stroke-width=\"" + (w || 1.8) + "\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/>";
  }
  function f(d, color) {
    return "<path d=\"" + d + "\" fill=\"" + (color || INK) + "\"/>";
  }
  function c(cx, cy, r, color, w) {
    return "<circle cx=\"" + cx + "\" cy=\"" + cy + "\" r=\"" + r + "\" fill=\"none\" stroke=\"" + (color || INK) + "\" stroke-width=\"" + (w || 1.6) + "\"/>";
  }
  function dot(cx, cy, r, color) {
    return "<circle cx=\"" + cx + "\" cy=\"" + cy + "\" r=\"" + r + "\" fill=\"" + (color || INK) + "\"/>";
  }

  var ART = {
    "staff-wood": s("M32 10 V50") + c(32, 18, 5) + c(32, 30, 5) + s("M24 50 H40", GOLD, 2),
    "staff-bamboo": s("M32 8 V52", GREEN, 2.4) + s("M26 18 H38 M26 28 H38 M26 38 H38", GREEN, 1.4),
    "staff-wolf": f("M28 12 H36 V40 H28 Z") + f("M24 16 L28 20 L28 14 Z") + f("M40 22 L36 26 L36 18 Z") + f("M24 32 L28 36 L28 28 Z") + s("M26 46 H38", GOLD, 2),
    "sword-qing": f("M30 8 L34 8 L33 42 L31 42 Z", TEAL) + s("M24 42 H40 M32 42 V52") + s("M28 14 H36", TEAL, 1),
    "sword-soft": s("M32 10 C38 18 26 26 32 34 C38 42 26 48 32 54", TEAL, 2),
    "sword-soft2": s("M32 10 C40 18 24 26 32 34 C40 42 24 48 32 54", TEAL, 2.4) + s("M22 30 H28 M36 38 H42", TEAL, 1.2),
    "sword-jin": f("M30 8 L34 8 L33 40 L31 40 Z") + s("M22 40 H42", GOLD, 2) + s("M32 40 V52") + f("M30 16 H34 V22 H30 Z", GOLD),
    "sword-chen": f("M30 8 L34 8 L33 44 L31 44 Z") + s("M18 44 H46 M32 44 V54", GOLD, 1.6) + s("M32 14 V40", INK, 1.4),
    "sword-hunt": f("M31 10 L33 10 L33 40 L31 40 Z", TEAL) + s("M24 40 H40 M32 40 V54") + s("M28 16 L36 22 M36 16 L28 22", TEAL, 1.1),
    "sword-steel": f("M29 8 L35 8 L34 44 L30 44 Z") + s("M20 44 H44 M32 44 V54") + s("M32 12 V40", "#d9d3c4", 1.2),
    "sword-zhen": f("M30 6 L34 6 L33 46 L31 46 Z") + s("M32 10 V42", GOLD, 1.4) + s("M18 46 H46 M32 46 V56"),
    "sword-jiuxuan": f("M30 6 L34 6 L33 48 L31 48 Z") + s("M32 8 V44", RED, 1.2) + f("M32 18 L35 22 L32 20 L29 22 Z", RED) + s("M18 48 H46 M32 48 V56", GOLD, 1.6),
    "blade-iron": f("M34 8 C44 22 36 36 28 44 L22 38 C32 32 38 18 30 8 Z") + s("M24 42 L14 56", INK, 3) + s("M20 40 H34", GOLD, 2.4),
    "blade-fire": f("M36 8 C46 22 38 36 28 44 L22 38 C34 30 40 16 30 8 Z") + s("M30 16 C36 26 32 34 26 40", RED, 1.6) + s("M24 42 L14 56", RED, 3) + s("M18 40 H34", RED, 2.2),
    "blade-hou": f("M32 8 C46 20 40 36 30 46 L20 38 C32 30 36 18 28 8 Z") + s("M22 40 L12 56", INK, 3.4) + s("M18 38 H36", GOLD, 2.6),
    "blade-duan": f("M34 12 C42 22 36 34 28 42 L24 36 C32 30 36 20 30 12 Z") + s("M26 40 L16 54", INK, 2.6) + s("M30 18 L38 24", GOLD, 1.4),
    "gloves-poison": s("M24 40 C24 28 28 22 32 22 C36 22 40 28 40 40") + s("M26 24 L24 16 M32 22 L32 12 M38 24 L42 16") + dot(28, 34, 1.4, GREEN) + dot(34, 36, 1.4, GREEN) + dot(38, 32, 1.4, GREEN),
    "gloves-palm": s("M22 42 C22 28 26 20 32 20 C38 20 42 28 42 42 Z") + s("M26 24 L24 14 M32 20 V12 M38 24 L42 14"),
    "gloves-lock": s("M20 44 C20 26 26 18 32 18 C38 18 44 26 44 44 Z") + s("M24 22 L20 12 M32 18 V10 M40 22 L46 12") + s("M24 34 H40", GOLD, 1.6),
    "gloves-push": s("M22 44 C22 28 26 18 32 18 C38 18 42 28 42 44 Z", TEAL, 1.8) + s("M26 24 L22 14 M32 18 V10 M38 24 L44 14", TEAL, 1.4),
    "xiao-bi": s("M12 32 H52", TEAL, 3) + dot(22, 32, 1.2, "#f6efe0") + dot(30, 32, 1.2, "#f6efe0") + dot(38, 32, 1.2, "#f6efe0") + dot(46, 32, 1.2, "#f6efe0"),
    "xiao-dong": s("M10 34 H54", INK, 3.2) + dot(20, 34, 1.3, "#f6efe0") + dot(28, 34, 1.3, "#f6efe0") + dot(36, 34, 1.3, "#f6efe0") + dot(44, 34, 1.3, "#f6efe0") + s("M16 28 H22 M42 28 H48", GOLD, 1.2),
    "needle-fine": s("M22 24 H42 V44 H22 Z") + s("M28 20 V38 M32 16 V38", INK, 1.2),
    "needle-box": s("M18 22 H46 V46 H18 Z") + s("M24 18 V40 M32 14 V40 M40 18 V40", GREEN, 1.4),
    "rope": s("M32 16 C44 16 46 28 34 30 C20 32 18 44 32 46", TEAL, 2) + c(32, 30, 4, TEAL),
    "rope-cold": s("M32 14 C46 16 48 28 34 32 C18 36 16 46 32 50", TEAL, 2.4) + c(32, 32, 4, TEAL) + s("M22 24 H28 M38 40 H44", TEAL, 1.2),
    "cloth": s("M22 18 L32 14 L42 18 L46 46 H18 L22 18 Z") + s("M26 18 V28 M38 18 V28"),
    "robe": s("M16 20 L32 14 L48 20 L52 50 H12 Z") + s("M24 20 V34 M40 20 V34") + s("M20 36 H44", GOLD, 1.2),
    "silk": s("M24 18 L32 14 L40 18 L44 48 H20 Z") + s("M24 26 H40 M24 32 H40 M24 38 H40", TEAL, 1) + s("M28 22 V44 M36 22 V44", TEAL, 1),
    "silk-cold": s("M22 16 L32 12 L42 16 L48 50 H16 Z") + s("M22 24 H42 M22 30 H42 M22 36 H42 M22 42 H42", TEAL, 1.3) + s("M26 20 V46 M32 18 V48 M38 20 V46", TEAL, 1.2),
    "leather": s("M22 16 H42 V48 H22 Z") + s("M22 24 H42 M22 32 H42 M22 40 H42") + s("M32 16 V48", GOLD, 1.2),
    "heart": c(32, 30, 12, GOLD, 2) + c(32, 30, 6, RED, 1.4) + s("M20 48 H44"),
    "fang": f("M30 16 L34 16 L36 36 L28 36 Z") + s("M24 16 H40", GOLD, 1.4) + s("M32 12 V16"),
    "jade": c(32, 32, 12, TEAL, 2.2) + c(32, 32, 4, TEAL, 1.4),
    "charm": s("M24 14 H40 V46 H24 Z") + s("M28 22 H36 M30 28 H34 M28 36 H36", RED, 1.3),
    "sachet": s("M24 24 H40 L44 48 H20 Z", GREEN, 1.8) + s("M28 24 C30 16 34 16 36 24", GREEN, 1.6) + dot(32, 34, 1.6, GREEN),
    "yao": s("M26 18 H38 V24 H26 Z") + s("M24 24 H40 V48 H24 Z") + s("M24 32 H40", RED, 1.4),
    "qi": c(32, 34, 10, TEAL, 2) + s("M32 24 V28", TEAL, 1.4),
    "liao": s("M20 22 H44 L40 48 H24 Z") + s("M24 30 H40 M26 36 H38", GOLD, 1.2),
    "du": c(32, 34, 10, GREEN, 2) + s("M26 34 H38", GREEN, 1.4),
    "xiang": s("M32 44 V18", GOLD, 2) + s("M32 18 C28 12 36 10 32 6", TEAL, 1.3) + s("M24 46 H40"),
    "dan": c(32, 34, 12, RED, 2.2) + c(32, 34, 4, GOLD, 1.4),
    "yangqi": s("M22 28 H42 V46 H22 Z", TEAL, 1.8) + c(32, 36, 5, TEAL, 1.6) + s("M32 16 C28 20 36 22 32 26", TEAL, 1.3),
    "peiyuan": s("M24 22 H40 L44 30 V48 H20 V30 Z", GOLD, 1.8) + c(32, 36, 5, RED, 1.8) + s("M26 22 C28 14 36 14 38 22", GOLD, 1.4),
    "pelt": s("M18 22 C14 30 16 44 28 50 C40 56 52 46 50 32 C48 18 36 14 26 16 C22 16 20 18 18 22 Z", GOLD, 2) + s("M24 28 C30 34 36 26 44 34", INK, 1.4) + s("M30 40 C34 48 40 46 42 40", INK, 1.3) + dot(28, 26, 1.2) + dot(36, 24, 1.1),
    "bone": s("M22 40 C16 36 16 26 24 26 C28 18 36 18 40 26 C48 26 48 36 42 40 C36 46 28 46 22 40 Z"),
    "tiger": s("M20 42 C14 36 16 24 26 24 C30 14 38 14 42 24 C50 24 50 38 42 44 C34 50 26 50 20 42 Z", GOLD, 2) + s("M28 30 H34 M30 36 H38", RED, 1.3),
    "sand": dot(24, 40, 3, GOLD) + dot(34, 42, 4, GOLD) + dot(44, 38, 2.5, GOLD) + dot(30, 32, 2, GOLD) + dot(40, 30, 1.6, GOLD),
    "poisonbag": s("M24 22 H40 L44 48 H20 Z", GREEN, 1.8) + s("M30 22 C32 14 36 14 36 22", GREEN) + s("M32 48 V56", GREEN, 1.4) + dot(32, 56, 1.5, GREEN),
    "coldiron": f("M18 40 L28 18 L32 28 Z", TEAL) + f("M30 42 L44 20 L46 32 Z", TEAL) + f("M26 48 L36 34 L40 48 Z", TEAL),
    "cao": s("M32 48 C32 36 24 28 22 16", GREEN, 1.8) + s("M32 48 C32 34 42 26 44 14", GREEN, 1.8) + s("M22 16 C28 18 30 22 32 24 M44 14 C38 18 36 22 32 26", GREEN, 1.4),
    "page": s("M20 14 H40 L44 18 V50 H20 Z") + s("M24 24 H38 M24 30 H36 M24 36 H38", GOLD, 1.2),
    "blood": f("M32 12 L44 32 L32 52 L20 32 Z", RED) + s("M32 20 V44", "#f6efe0", 1.2),
    "token": s("M20 18 H44 V46 H20 Z", GOLD, 1.8) + s("M26 28 H38 M28 34 H36", RED, 1.4),
    "pill": c(32, 34, 11, GOLD, 2) + s("M22 34 H42", RED, 1.6),
    "plate": s("M16 22 C24 14 40 14 48 24 V40 C40 48 24 48 16 40 Z") + s("M22 28 H42 M24 34 H40", GOLD, 1.2),
    "manual-can": s("M18 16 H40 V50 H18 Z") + s("M40 16 L46 20 V54 H24") + s("M24 26 H34 M24 32 H32", GOLD, 1.2),
    "manual-full": s("M16 14 H42 V52 H16 Z") + s("M42 14 L50 18 V56 H22") + f("M20 20 H38 V24 H20 Z", GOLD) + s("M22 32 H36 M22 38 H34", RED, 1.2)
  };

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

  JH.itemIcon = function (id) {
    return frame(ART[id] || s("M22 22 H42 V42 H22 Z"));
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
