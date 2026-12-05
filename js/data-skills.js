var JH = globalThis.JH || (globalThis.JH = {});

/** Martial skills. Layers 1–10. Only names from the game brief. */
JH.SKILLS = {
  dingmai: { id: "dingmai", name: "定脉易筋诀", sect: "chanwu", cat: "nei", role: "internal", weaponTags: ["any"], ratio: 1.05, proc: null, desc: "禅武院入门心法。脉定而后劲生，先慢后厚。" },
  jinshen: { id: "jinshen", name: "金身罗汉拳", sect: "chanwu", cat: "fist", role: "external", weaponTags: ["fist", "staff"], ratio: 1.24, proc: "jinshen", desc: "刚猛拳架。运功时有机会以金身反震，收回少许气血。", starter: true },
  chanstick: { id: "chanstick", name: "伏魔禅棍谱", sect: "chanwu", cat: "weapon", role: "external", weaponTags: ["staff"], ratio: 1.28, proc: "bleed", desc: "棍法沉、架、砸。小成后可向师父请教。", learn: { realm: 1, contrib: 4 } },

  chunyang: { id: "chunyang", name: "纯阳养息功", sect: "qingwei", cat: "nei", role: "internal", weaponTags: ["any"], ratio: 1.04, proc: null, desc: "清微观心法。养息愈纯，卸劲愈快。" },
  tuishou: { id: "tuishou", name: "混元推手", sect: "qingwei", cat: "palm", role: "external", weaponTags: ["palm", "fist"], ratio: 1.18, proc: "drain", desc: "以粘劲化力，运功时可牵动对方内息。", starter: true },
  ruansword: { id: "ruansword", name: "玄岳软剑谱", sect: "qingwei", cat: "weapon", role: "external", weaponTags: ["sword", "soft"], ratio: 1.26, proc: "pierce", desc: "柔剑走偏锋。小成后传授。", learn: { realm: 1, contrib: 4 } },

  zixia: { id: "zixia", name: "紫霞聚气功", sect: "jianyue", cat: "nei", role: "internal", weaponTags: ["any"], ratio: 1.06, proc: null, desc: "剑岳心法。气聚则剑稳，气散则招险。" },
  xianfeng: { id: "xianfeng", name: "险峰剑谱", sect: "jianyue", cat: "weapon", role: "external", weaponTags: ["sword"], ratio: 1.3, proc: "bleed", desc: "奇险剑招，胜在一破。", starter: true },
  pojing: { id: "pojing", name: "破尽九式", sect: "jianyue", cat: "weapon", role: "external", weaponTags: ["sword"], ratio: 1.42, proc: "pierce", desc: "九式只求破绽。融会后方授，走剑途时更凶。", learn: { realm: 2, contrib: 8 } },

  canglong: { id: "canglong", name: "苍龙十八掌", sect: "yunyou", cat: "palm", role: "external", weaponTags: ["palm", "fist"], ratio: 1.32, proc: "shock", desc: "帮中不立别派心法，内劲都在这十八掌里。", starter: true, breath: true },
  zhubang: { id: "zhubang", name: "驱邪竹棒诀", sect: "yunyou", cat: "weapon", role: "external", weaponTags: ["staff"], ratio: 1.22, proc: "bleed", desc: "棒影密集，专打邪祟与山贼。", learn: { realm: 1, contrib: 3 } },

  suxinnei: { id: "suxinnei", name: "素心合修诀", sect: "youling", cat: "nei", role: "internal", weaponTags: ["any"], ratio: 1.05, proc: null, desc: "幽陵心法。心愈冷，剑愈轻。" },
  suxinsword: { id: "suxinsword", name: "素心剑法", sect: "youling", cat: "weapon", role: "external", weaponTags: ["sword", "soft"], ratio: 1.26, proc: "pierce", desc: "剑尖如针，专点间隙。", starter: true },
  suoxian: { id: "suoxian", name: "天罗索网", sect: "youling", cat: "weapon", role: "external", weaponTags: ["rope"], ratio: 1.2, proc: "lock", desc: "软索成网，锁住去路。", learn: { realm: 1, contrib: 4 } },

  shimai: { id: "shimai", name: "蚀脉散功术", sect: "duzhao", cat: "nei", role: "internal", weaponTags: ["any"], ratio: 1.08, proc: "drain", desc: "以毒蚀脉。进境快，与数门正道心法不能同修。" },
  baigu: { id: "baigu", name: "百蛊淬掌", sect: "duzhao", cat: "palm", role: "external", weaponTags: ["palm", "fist"], ratio: 1.28, proc: "poison", desc: "掌上淬蛊，运功可令伤口中毒。", starter: true },
  needle: { id: "needle", name: "碧磷细针", sect: "duzhao", cat: "weapon", role: "external", weaponTags: ["needle"], ratio: 1.22, proc: "poison", desc: "细针无声，见血封喉。", learn: { realm: 1, contrib: 4 } },

  qiankun: { id: "qiankun", name: "乾坤移劲诀", sect: "liehuo", cat: "nei", role: "internal", weaponTags: ["any"], ratio: 1.12, proc: "shift", desc: "挪移来劲。可作心法，也可在战中借力。" },
  shenghuo: { id: "shenghuo", name: "圣火奇兵术", sect: "liehuo", cat: "weapon", role: "external", weaponTags: ["blade", "sword"], ratio: 1.28, proc: "burn", desc: "兵刃上裹着一缕炽气。", starter: true },
  liehuojin: { id: "liehuojin", name: "烈火劲", sect: "liehuo", cat: "fist", role: "external", weaponTags: ["fist", "palm", "blade"], ratio: 1.36, proc: "burn", desc: "强练之劲。威力大，也最容易走火。", learn: { realm: 1, contrib: 4 } },

  wuzhuan: { id: "wuzhuan", name: "奇门五转式", sect: "biyu", cat: "nei", role: "internal", weaponTags: ["any"], ratio: 1.08, proc: null, desc: "阵法即心法。五转通了，步位就是内息。" },
  luoying: { id: "luoying", name: "落英掌", sect: "biyu", cat: "palm", role: "external", weaponTags: ["palm", "fist"], ratio: 1.18, proc: null, desc: "掌影如落花，看着散，其实有位。", starter: true },
  xiao: { id: "xiao", name: "潮生箫曲", sect: "biyu", cat: "music", role: "external", weaponTags: ["music"], ratio: 1.24, proc: "sound", desc: "以箫音乱人内息，能穿一部分防御。", learn: { realm: 1, contrib: 5 } },
  tanzi: { id: "tanzi", name: "弹指飞砾", sect: "biyu", cat: "fist", role: "external", weaponTags: ["fist", "hidden"], ratio: 1.16, proc: "pierce", desc: "弹指出石，专打穴道与兵器脱手的空档。", learn: { realm: 2, contrib: 6 } },

  guiyuan: { id: "guiyuan", name: "归元纳息功", sect: "yunhe", cat: "nei", role: "internal", weaponTags: ["any"], ratio: 1.05, proc: null, desc: "云鹤谷心法。纳息归元，心境决定快慢。" },
  lianyi: { id: "lianyi", name: "涟漪步", sect: "yunhe", cat: "qing", role: "passive", weaponTags: ["any"], ratio: 0.55, proc: "dodgebuff", desc: "步法。运功时不求杀伤，只让身法轻一截。", learn: { realm: 1, contrib: 4 } },
  zheme: { id: "zheme", name: "折梅擒拿手", sect: "yunhe", cat: "fist", role: "external", weaponTags: ["fist", "palm"], ratio: 1.22, proc: "lock", desc: "擒拿锁腕，专抓扑势。", starter: true },

  jindingnei: { id: "jindingnei", name: "金顶纯阳功", sect: "jinding", cat: "nei", role: "internal", weaponTags: ["any"], ratio: 1.06, proc: null, desc: "金顶心法。纯则回复快，破戒则真气回流变慢。" },
  duannian: { id: "duannian", name: "断念剑法", sect: "jinding", cat: "weapon", role: "external", weaponTags: ["sword"], ratio: 1.26, proc: "pierce", desc: "一剑断念，招式凛而决。", starter: true },
  mianzhang: { id: "mianzhang", name: "金顶绵掌", sect: "jinding", cat: "palm", role: "external", weaponTags: ["palm", "fist"], ratio: 1.16, proc: "drain", desc: "绵掌不刚，专化来力。", learn: { realm: 1, contrib: 4 } },

  jiuxuan: { id: "jiuxuan", name: "九玄总纲", sect: null, cat: "nei", role: "internal", weaponTags: ["any"], ratio: 1.22, proc: "shift", desc: "残本可在融会后研读，完本更完整。与蚀脉散功术、烈火劲不能同修。", manual: true }
};

JH.CONFLICTS = [
  ["shimai", "jindingnei"],
  ["shimai", "dingmai"],
  ["shimai", "chunyang"],
  ["liehuojin", "guiyuan"],
  ["jiuxuan", "shimai"],
  ["jiuxuan", "liehuojin"]
];

JH.POT_COST = [0, 10, 18, 30, 46, 66, 92, 124, 160, 210];
JH.EXP_NEED_SKILL = [0, 16, 28, 42, 60, 80, 100, 130, 160, 200];

JH.layerName = function (lv) {
  var cn = "零一二三四五六七八九十";
  lv = lv | 0;
  if (lv >= 1 && lv <= 10) return cn[lv] + "层";
  return String(lv) + "层";
};
