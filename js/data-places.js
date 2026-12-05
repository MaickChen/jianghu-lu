var JH = globalThis.JH || (globalThis.JH = {});

function enemy(id, tag) {
  var m = JH.MONSTERS[id];
  return { kind: "enemy", monster: id, name: m.name, tag: tag || (m.tags.indexOf("elite") >= 0 || m.tags.indexOf("boss") >= 0 ? "凶险" : "可挑战") };
}
function explore() { return { kind: "explore", name: "四处看看", tag: "探索" }; }
function npc(id, name, tag) { return { kind: "npc", id: id, name: name, tag: tag || "交谈" }; }

JH.PLACES = {
  gate: {
    id: "gate",
    name: function (s) {
      var id = s.visiting || s.sect;
      return id && JH.SECTS[id] ? JH.SECTS[id].gateName : "空着的山门";
    },
    desc: function (s) {
      var id = s.visiting || s.sect;
      if (!id || !JH.SECTS[id]) return "山门关着。回山道，从名录里选一门再上来。";
      var sect = JH.SECTS[id];
      var check = JH.joinCheck(s, id);
      var tail = s.sect === id ? "你已经是这里的人。" : (check.ok ? "守门人打量了你一会儿，点头道：门槛，你够了。" : "守门人摇头：" + check.missing.join("；") + "。");
      return sect.gateDesc + tail;
    },
    tags: ["sect", "safe"], danger: 0, rec: "入门", safe: true,
    exits: [
      { dir: "南", to: "path", label: "山道" },
      { dir: "后", to: "backhill", label: "后山" }
    ],
    nearby: function (s) {
      var id = s.visiting || s.sect;
      if (!id || !JH.SECTS[id]) return [ { kind: "joinlist", name: "拜师名录", tag: "门槛" } ];
      if (s.sect === id) return [npc("master", "师父·" + JH.SECTS[id].master, "请安")];
      var rows = [npc("gatekeeper", "守门人", "问门槛")];
      var join = JH.JOIN[id];
      var check = JH.joinCheck(s, id);
      if (join && join.trial && !(s.trials && s.trials[id])) rows.push({ kind: "trial", id: id, name: "接受试炼", tag: "试炼" });
      if (check.ok) rows.push({ kind: "join", id: id, name: "请求拜师", tag: "拜师" });
      return rows;
    }
  },
  path: {
    id: "path",
    name: "镇北山道",
    desc: "青石镇往北的土路分出许多小路，通向各派驻在附近的山门。门上都写着门槛，不够格的人可以看，不能进。",
    tags: ["road", "safe"], danger: 0, rec: "入门", safe: true,
    exits: [
      { dir: "南", to: "town", label: "青石镇" },
      { dir: "北", to: "gate", label: "当前山门" }
    ],
    nearby: function () {
      var rows = [{ kind: "joinlist", name: "拜师名录", tag: "门槛" }];
      JH.SECT_ORDER.forEach(function (id) {
        rows.push({ kind: "gate", id: id, name: JH.SECTS[id].name, tag: "山门" });
      });
      return rows;
    }
  },
  backhill: {
    id: "backhill",
    name: "本门后山",
    desc: function (s) {
      if (!s.sect || !JH.SECTS[s.sect]) return "这片后山还不属于你。";
      return JH.SECTS[s.sect].backDesc;
    },
    tags: ["sect", "wild", "forest"], danger: 0, rec: "入门", sectBias: true,
    exits: [{ dir: "回", to: "gate", label: "山门" }],
    nearby: [enemy("hillwolf"), explore()],
    encounters: ["hillwolf", "wolf"],
    find: ["sand", "cao", "yao"]
  },
  town: {
    id: "town",
    name: "青石镇",
    desc: "青石街巷人声不断。药铺、铁匠铺与客栈挨在一起，酒香和药味混成一团。这里可以疗伤、买药、住店。",
    tags: ["town", "safe"], danger: 0, rec: "入门", safe: true,
    exits: [
      { dir: "北", to: "path", label: "山道" },
      { dir: "东", to: "road", label: "官道" }
    ],
    nearby: [
      npc("yaopu", "药铺掌柜", "买卖"),
      npc("smith", "铁匠", "买卖"),
      npc("inn", "客栈伙计", "歇脚")
    ]
  },
  road: {
    id: "road",
    name: "青石镇外的官道",
    desc: "官道两侧古槐成荫，风过时叶声沙沙。远处酒旗隐约可见，路边灌木里常有兽影一闪。",
    tags: ["wild", "road", "low"], danger: 0, rec: "入门",
    exits: [
      { dir: "西", to: "town", label: "青石镇" },
      { dir: "东", to: "forest", label: "黑风林" },
      { dir: "北", to: "slope", label: "官道北坡" }
    ],
    nearby: [enemy("dog", "可挑战"), enemy("wolf"), explore()],
    encounters: ["dog", "wolf", "bandit"],
    night: "hungry-wolf",
    find: ["cao", "pelt", "yao"]
  },
  forest: {
    id: "forest",
    name: "黑风林",
    desc: "林缘光线发暗，枯枝交错。地面上新旧爪痕叠在一起，深处偶有狼嚎。再往北，就是更凶的苍莽林。",
    tags: ["wild", "forest", "low"], danger: 0, rec: "入门",
    exits: [
      { dir: "西", to: "road", label: "官道" },
      { dir: "北", to: "woods", label: "苍莽林" }
    ],
    nearby: [enemy("hungry-wolf"), enemy("bandit"), explore()],
    encounters: ["hungry-wolf", "bandit", "bandit-boss"],
    night: "bandit-boss",
    find: ["pelt", "cao", "sand"]
  },
  slope: {
    id: "slope",
    name: "官道北坡",
    desc: "坡上视野开阔。一块青石刻着「北上苍莽」，字已经被风雨磨淡。西面的林子比官道凶得多。",
    tags: ["wild", "road", "low"], danger: 0, rec: "入门",
    exits: [
      { dir: "南", to: "road", label: "官道" },
      { dir: "西", to: "woods", label: "苍莽林" }
    ],
    nearby: [enemy("bandit"), npc("merchant", "赶路商人", "路人"), explore()],
    encounters: ["bandit", "dog"],
    night: "bandit-boss",
    find: ["sand", "yao"]
  },
  woods: {
    id: "woods",
    name: "苍莽林",
    desc: "树冠遮住天光，脚下全是厚叶子。这里的兽与人都不把过路的当回事。推荐至少到了小成再深入。",
    tags: ["wild", "forest", "mid"], danger: 1, rec: "小成",
    exits: [
      { dir: "南", to: "forest", label: "黑风林" },
      { dir: "东", to: "slope", label: "北坡" },
      { dir: "西", to: "valley", label: "清溪河谷" },
      { dir: "北", to: "temple", label: "林中破庙" }
    ],
    nearby: [enemy("tiger", "凶险"), enemy("green-blade"), explore()],
    encounters: ["tiger", "green-blade", "bandit-boss"],
    find: ["bone", "cao", "sand"]
  },
  valley: {
    id: "valley",
    name: "清溪河谷",
    desc: "溪水又急又浅，两岸芦苇很高。有人在这里采药，也有人靠水吃饭，下手并不客气。",
    tags: ["wild", "water", "mid"], danger: 1, rec: "小成",
    exits: [
      { dir: "东", to: "woods", label: "苍莽林" },
      { dir: "北", to: "ferry", label: "北渡" }
    ],
    nearby: [enemy("snake"), enemy("pirate"), npc("herb", "采药人", "求助"), explore()],
    encounters: ["snake", "pirate"],
    find: ["cao", "poisonbag", "yao"]
  },
  temple: {
    id: "temple",
    name: "林中破庙",
    desc: "庙里的神像已经看不出脸。香灰是冷的，檐下却常有生人的脚印。",
    tags: ["wild", "ruin", "mid"], danger: 1, rec: "小成",
    exits: [{ dir: "南", to: "woods", label: "苍莽林" }],
    nearby: [enemy("cult-scout"), npc("keeper", "破庙看守", "路人"), explore()],
    encounters: ["cult-scout", "green-blade"],
    find: ["page", "xiang", "sand"]
  },
  ferry: {
    id: "ferry",
    name: "北渡",
    desc: "一条破船拴在桩上。北面就是雁门荒原，风里已经有干土和铁锈的味道。",
    tags: ["road", "water", "mid"], danger: 1, rec: "小成",
    exits: [
      { dir: "南", to: "valley", label: "河谷" },
      { dir: "北", to: "waste", label: "雁门荒原" }
    ],
    nearby: [enemy("ferry-blade"), explore()],
    encounters: ["ferry-blade", "pirate"],
    find: ["yao", "sand"]
  },
  waste: {
    id: "waste",
    name: "雁门荒原",
    desc: "荒草没过小腿，远处有一截断掉的城墙。这里的狼与马匪都见过血。境界不到融会，会很疼。",
    tags: ["wild", "waste", "high"], danger: 2, rec: "融会",
    exits: [
      { dir: "南", to: "ferry", label: "北渡" },
      { dir: "东", to: "fort", label: "边关废垒" },
      { dir: "西", to: "forbid", label: "禁地外围" }
    ],
    nearby: [enemy("waste-wolf"), enemy("rider"), explore()],
    encounters: ["waste-wolf", "rider"],
    night: "waste-wolf",
    find: ["bone", "sand", "yao"]
  },
  fort: {
    id: "fort",
    name: "边关废垒",
    desc: "墙塌了一半，旗杆还在。废垒里的人甲都没卸干净，问都不问就动手。",
    tags: ["ruin", "fort", "high"], danger: 2, rec: "融会",
    exits: [
      { dir: "西", to: "waste", label: "荒原" },
      { dir: "北", to: "sanctum", label: "九玄石室" }
    ],
    nearby: [enemy("deserter"), enemy("captain"), explore()],
    encounters: ["deserter", "captain"],
    find: ["sand", "token", "page"]
  },
  forbid: {
    id: "forbid",
    name: "禁地外围",
    desc: "石上刻着旧禁制，字已经模糊。巡卫与邪修都在这一带出没，像在等同一件东西。",
    tags: ["forbid", "high"], danger: 2, rec: "融会",
    exits: [
      { dir: "东", to: "waste", label: "荒原" },
      { dir: "北", to: "sanctum", label: "九玄石室" }
    ],
    nearby: [enemy("cultist"), enemy("guard"), explore()],
    encounters: ["cultist", "guard"],
    find: ["page", "blood", "xiang"]
  },
  sanctum: {
    id: "sanctum",
    name: "九玄石室",
    desc: "石门里面很干，墙上有人用剑刻过字，只剩「九玄」两个还能认出。守陵人不会让你白拿东西。推荐登堂以后再来。",
    tags: ["boss", "forbid", "danger"], danger: 3, rec: "登堂",
    exits: [
      { dir: "南", to: "fort", label: "废垒" },
      { dir: "西", to: "forbid", label: "禁地" }
    ],
    nearby: [enemy("boss", "头目")],
    encounters: ["boss"],
    find: ["page"]
  }
};

JH.NPCS = {
  master: { id: "master", role: "master" },
  yaopu: { id: "yaopu", role: "shop", shop: "clinic", task: "wolves" },
  smith: { id: "smith", role: "shop", shop: "smith" },
  inn: { id: "inn", role: "inn" },
  merchant: {
    id: "merchant", role: "talk",
    lines: [
      "商人擦了擦汗：「北面的林子不太平。我还是折回镇上过夜。」",
      "「公子若往苍莽林去，最好先在镇上把药备足。」"
    ]
  },
  herb: { id: "herb", role: "talk", task: "herb" },
  keeper: {
    id: "keeper", role: "talk",
    lines: [
      "看守人坐在门槛上：「庙是空的。夜里来的那些灰袍，不是来烧香的。」",
      "「再往北渡走，就是荒原。你要是气血还浅，就别装成去过的人。」"
    ]
  }
};

JH.FLAVOR = [
  "你在附近走了一圈，只有风穿过草叶。",
  "地上有一串脚印，走到一半就没了。",
  "你停下来听了听，远处什么都没有。",
  "一块石头底下空空的，像是刚被人翻过。"
];
