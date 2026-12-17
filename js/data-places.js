var JH = globalThis.JH || (globalThis.JH = {});

function enemy(id, tag) {
  var m = JH.MONSTERS[id];
  return { kind: "enemy", monster: id, name: m.name, tag: tag || (m.tags.indexOf("elite") >= 0 || m.tags.indexOf("boss") >= 0 ? "凶险" : "可挑战") };
}
function rotateEnemy(ids, state, salt) {
  var n = ((state && state.day) | 0) + ((state && state.time) | 0) + (salt | 0);
  var id = ids[((n % ids.length) + ids.length) % ids.length];
  return enemy(id);
}
function explore() { return { kind: "explore", name: "四处看看", tag: "探索" }; }
function npc(id, name, tag) { return { kind: "npc", id: id, name: name, tag: tag || "交谈" }; }
function site(id, name) { return { kind: "site", id: id, name: name, tag: "看看" }; }
function sectBack(id) { return { dir: "后", to: "backhill", label: "后山", needSect: id }; }
function gatePlace(id, exits, extra) {
  extra = extra || {};
  var place = {
    id: id,
    sectId: id,
    name: function () { return JH.SECTS[id].gateName; },
    desc: function (s) { return JH.gateBlurb(s, id); },
    tags: extra.tags || ["sect", "safe"],
    danger: extra.danger || 0,
    rec: extra.rec || "入门",
    safe: extra.safe !== false,
    exits: exits.concat([sectBack(id)]),
    nearby: function (s) { return JH.gateNearby(s, id); }
  };
  if (extra.encounters) place.encounters = extra.encounters;
  if (extra.find) place.find = extra.find;
  if (extra.night) place.night = extra.night;
  return place;
}

JH.PLACES = {
  path: {
    id: "path",
    name: "镇北山道",
    desc: "镇北只有这一条土路。风从山上下来，路边没有门派的名录。再往北，山路绕了弯，才到禅武院。别的门不在这条路上。",
    tags: ["road", "safe"], danger: 0, rec: "入门", safe: true,
    exits: [
      { dir: "南", to: "town", label: "青石镇" },
      { dir: "北", to: "chanroad", label: "山路" }
    ],
    nearby: function (s) {
      return [rotateEnemy(["outer-monk", "porter"], s, 3), enemy("qiao")];
    }
  },
  chanroad: {
    id: "chanroad",
    name: "禅武山路",
    desc: "山路盘了两道弯，松风比镇上硬。这不是镇口一步就到的地方。再往上，才看见禅武院的山门。",
    tags: ["wild", "road", "low"], danger: 0, rec: "入门",
    exits: [
      { dir: "南", to: "path", label: "山道" },
      { dir: "北", to: "chanwu", label: "禅武院" }
    ],
    nearby: function (s) {
      return [rotateEnemy(["wolf", "dog"], s, 0), rotateEnemy(["outer-monk", "porter"], s, 1), explore()];
    },
    encounters: ["wolf", "dog", "outer-monk", "porter"],
    find: ["cao", "sand"]
  },
  chanwu: gatePlace("chanwu", [
    { dir: "南", to: "chanroad", label: "山路" }
  ]),
  backhill: {
    id: "backhill",
    name: "本门后山",
    desc: function (s) {
      if (!s.sect || !JH.SECTS[s.sect]) return "这片后山还不属于你。";
      return JH.SECTS[s.sect].backDesc;
    },
    tags: ["sect", "wild", "forest"], danger: 0, rec: "入门", sectBias: true,
    exits: function (s) {
      var id = s && s.sect;
      var home = id && JH.SECT_HOME && JH.SECT_HOME[id];
      return [{ dir: "回", to: home || "path", label: "山门" }];
    },
    nearby: [enemy("hillwolf"), explore()],
    encounters: ["hillwolf", "wolf"],
    find: ["sand", "cao", "yao"]
  },
  town: {
    id: "town",
    name: "青石镇",
    desc: function (s) {
      var base = "青石街巷人声不断。药铺、铁匠铺与客栈挨在一起。西市后面是云游帮的敞院，别的门派不在镇上收徒。";
      if (s.time === 0) base = "清晨的青石镇有人扫石阶。药铺、铁匠铺与客栈挨在一起。西市后面是云游帮的敞院，别的门派不在镇上收徒。";
      if (s.time === 2) base = "黄昏的街上人少了。茶棚正在收桌子，药铺的灯还亮着。西市的敞院还没关门。";
      if (s.time === 3) base = "青石镇的夜已经静了。铺门关着，只有客栈还亮一盏灯。西市深处有人还在一下一下砸掌。";
      return base + JH.rumorBrief(s);
    },
    tags: ["town", "safe"], danger: 0, rec: "入门", safe: true,
    exits: [
      { dir: "北", to: "path", label: "山道" },
      { dir: "东", to: "road", label: "官道" },
      { dir: "南", to: "southroad", label: "镇南" },
      { dir: "西", to: "court", label: "云游" }
    ],
    nearby: [
      npc("rumor", "茶棚传闻", "听听"),
      npc("liushuang", "柳听霜", "官家"),
      npc("jiangxian", "江小闲", "贵介"),
      npc("yaopu", "药铺掌柜", "买卖"),
      npc("smith", "铁匠", "买卖"),
      npc("inn", "客栈伙计", "歇脚")
    ]
  },
  court: gatePlace("yunyou", [
    { dir: "东", to: "town", label: "青石镇" }
  ], { tags: ["town", "sect", "safe"] }),
  southroad: {
    id: "southroad",
    name: "镇南土路",
    desc: "镇南一条不长的土路，白墙在坡上。金顶庵的山门就在路尽头。这条路不跟镇北的山道挨着。",
    tags: ["road", "low"], danger: 0, rec: "入门",
    exits: [
      { dir: "北", to: "town", label: "青石镇" },
      { dir: "南", to: "jinding", label: "金顶庵" }
    ],
    nearby: function (s) {
      return [rotateEnemy(["dog", "drunk", "porter"], s, 4), explore()];
    },
    encounters: ["dog", "drunk", "porter"],
    find: ["cao", "sand"]
  },
  jinding: gatePlace("jinding", [
    { dir: "北", to: "southroad", label: "土路" }
  ]),
  road: {
    id: "road",
    name: "青石镇外的官道",
    desc: function (s) {
      var base = "官道两侧古槐成荫，风过时叶声沙沙。远处酒旗隐约可见，路边灌木里常有兽影一闪。东北有一道岭，岭上是另一座山的观门。";
      if (s.time === 3) base += "夜半，饿狼和山贼头目会从灌木里窜出来。";
      if (s.flags && s.flags["road-hot"]) base += "赶车的人把你认下了。这条官道比昨天更不好走。";
      var jade = s.tasks && s.tasks.jade;
      if (jade && jade.status === "active" && !(s.flags && s.flags["jade-from-bandit"])) base += "坡下有山贼，腰里别着一块不该属于他们的玉。";
      else if (jade && jade.status === "active") base += "那块玉已经不在贼身上了。";
      var oath = s.tasks && s.tasks.oath;
      if (oath && oath.status === "active" && !(s.flags && s.flags["oath-told"])) base += "要去废垒，先上北坡，再北渡，荒原往东。";
      return base;
    },
    tags: ["wild", "road", "low"], danger: 0, rec: "入门",
    exits: [
      { dir: "西", to: "town", label: "青石镇" },
      { dir: "东", to: "forest", label: "黑风林" },
      { dir: "北", to: "slope", label: "官道北坡" },
      { dir: "东北", to: "qingwei", label: "清微" }
    ],
    nearby: function (s) {
      var list = [
        npc("helianshuo", "赫连朔", "边关"),
        rotateEnemy(["dog", "wolf"], s, 0),
        rotateEnemy(["porter", "taxhand", "outer-palm", "drunk"], s, 1),
        enemy("zhou")
      ];
      var jade = s.tasks && s.tasks.jade;
      if (jade && jade.status === "active" && !(s.flags && s.flags["jade-from-bandit"])) {
        var quarry = enemy("bandit", "寻玉");
        quarry.quest = "jade";
        list.push(quarry);
      }
      list.push(explore());
      return list;
    },
    encounters: ["dog", "wolf", "bandit", "porter", "taxhand", "drunk", "outer-palm"],
    night: "hungry-wolf",
    find: ["cao", "pelt", "yao"]
  },
  forest: {
    id: "forest",
    name: "黑风林",
    desc: function (s) {
      var base = "林缘光线发暗，枯枝交错。地面上新旧爪痕叠在一起，深处偶有狼嚎。再往北，就是更凶的苍莽林。林边有听风石。";
      if (s.time === 3) base += "夜半，饿狼和山贼头目会在林子里换一班脸。";
      return base;
    },
    tags: ["wild", "forest", "low"], danger: 0, rec: "入门",
    exits: [
      { dir: "西", to: "road", label: "官道" },
      { dir: "北", to: "woods", label: "苍莽林" }
    ],
    nearby: function (s) {
      return [
        rotateEnemy(["hungry-wolf", "bandit"], s, 0),
        rotateEnemy(["outer-soft", "outer-xiao"], s, 2),
        enemy("chen"),
        explore()
      ];
    },
    encounters: ["hungry-wolf", "bandit", "outer-soft", "outer-xiao"],
    night: "bandit-boss",
    find: ["pelt", "cao", "sand"]
  },
  slope: {
    id: "slope",
    name: "官道北坡",
    desc: "坡上视野开阔。一块青石刻着「北上苍莽」，字已经被风雨磨淡。西面的林子比官道凶得多。东边的崖是剑岳，跟岭上的观不是同一座山。",
    tags: ["wild", "road", "slope", "low"], danger: 0, rec: "入门",
    exits: [
      { dir: "南", to: "road", label: "官道" },
      { dir: "西", to: "woods", label: "苍莽林" },
      { dir: "北", to: "ferry", label: "北渡" },
      { dir: "东", to: "jianyue", label: "剑岳" }
    ],
    nearby: function (s) {
      return [
        npc("jingci", "静慈", "师太"),
        rotateEnemy(["bandit", "outer-sword", "taxhand"], s, 1),
        npc("merchant", "赶路商人", "路人"),
        enemy("he"),
        explore()
      ];
    },
    encounters: ["bandit", "dog", "outer-sword", "taxhand", "drunk"],
    night: "bandit-boss",
    find: ["sand", "yao"]
  },
  woods: {
    id: "woods",
    name: "苍莽林",
    desc: "树冠遮住天光，脚下全是厚叶子。这里的兽与人都不把过路的当回事。境界不到小成，再往深处会很疼。背阴处有时有别人不写出来的脚印。",
    tags: ["wild", "forest", "mid", "deepwood"], danger: 1, rec: "小成",
    exits: [
      { dir: "南", to: "forest", label: "黑风林" },
      { dir: "东", to: "slope", label: "北坡" },
      { dir: "西", to: "valley", label: "清溪河谷" },
      { dir: "北", to: "temple", label: "林中破庙" },
      { dir: "阴", to: "youling", label: "寒居", hidden: "found-youling" }
    ],
    nearby: function (s) {
      var list = [npc("luchenzhou", "陆沉舟", "前辈"), enemy("tiger", "凶险"), enemy("green-blade"), explore()];
      if (!(s.flags && s.flags["found-youling"])) list.push({ kind: "trace", id: "youling-trace", name: "背阴的脚印", tag: "看看" });
      return list;
    },
    encounters: ["tiger", "green-blade", "bandit-boss"],
    find: ["bone", "cao", "sand"]
  },
  valley: {
    id: "valley",
    name: "清溪河谷",
    desc: "溪水又急又浅，两岸芦苇很高。有人在这里采药，也有人靠水吃饭，下手并不客气。要去水上的人家，得摇船，岸上没有路。",
    tags: ["wild", "water", "mid", "creek"], danger: 1, rec: "小成",
    exits: [
      { dir: "东", to: "woods", label: "苍莽林" },
      { dir: "北", to: "ferry", label: "北渡" },
      { dir: "舟", to: "biyu", label: "碧屿" },
      { dir: "雾", to: "yunhe", label: "云鹤", hidden: "found-yunhe" }
    ],
    nearby: function (s) {
      var list = [npc("suqingluo", "苏青萝", "毒"), site("reed", "芦苇药荡"), enemy("snake"), enemy("pirate"), npc("herb", "采药人", "求助"), explore()];
      if (!(s.flags && s.flags["found-yunhe"])) list.push({ kind: "trace", id: "yunhe-trace", name: "雾里的鹤羽", tag: "看看" });
      return list;
    },
    encounters: ["snake", "pirate"],
    find: ["cao", "poisonbag", "yao"]
  },
  temple: {
    id: "temple",
    name: "林中破庙",
    desc: function (s) {
      var base = "庙里的泥塑神像剥落得看不出脸。香灰是冷的，檐下却常有生人的脚印。这是苍莽林往北的一条死路。";
      if (s.time === 3) base += "夜里有灰袍人摸进来翻找，不是来烧香的。";
      return base;
    },
    tags: ["wild", "ruin", "mid"], danger: 1, rec: "小成",
    exits: [{ dir: "南", to: "woods", label: "苍莽林" }],
    nearby: [npc("huichen", "慧尘", "和尚"), enemy("cult-scout"), npc("keeper", "破庙看守", "路人"), explore()],
    encounters: ["cult-scout", "green-blade"],
    find: ["page", "xiang", "sand"]
  },
  ferry: {
    id: "ferry",
    name: "北渡",
    desc: "一条破船拴在桩上。北面就是雁门荒原，风里已经有干土和铁锈的味道。西边的水路通向一座水上楼，不走荒原。",
    tags: ["road", "water", "mid"], danger: 1, rec: "小成",
    exits: [
      { dir: "南", to: "valley", label: "河谷" },
      { dir: "东南", to: "slope", label: "官道北坡" },
      { dir: "北", to: "waste", label: "雁门荒原" },
      { dir: "西", to: "biyu", label: "碧屿" }
    ],
    nearby: [enemy("ferry-blade"), explore()],
    encounters: ["ferry-blade", "pirate"],
    find: ["yao", "sand"]
  },
  waste: {
    id: "waste",
    name: "雁门荒原",
    desc: function (s) {
      var base = "过了北渡往北，风里带上干土和铁锈味。荒草没过小腿，远处有一截断掉的城墙。这里的狼与马匪都见过血。境界不到融会，会很疼。西北的风发甜，草比别处更黄。";
      if (s.time === 3) base += "夜里有荒原狼出没，干土上还会留下从东边来的新马蹄印。";
      return base;
    },
    tags: ["wild", "waste", "high"], danger: 2, rec: "融会",
    exits: [
      { dir: "南", to: "ferry", label: "北渡" },
      { dir: "东", to: "fort", label: "边关废垒" },
      { dir: "东北", to: "ravine", label: "废壑" },
      { dir: "西", to: "forbid", label: "禁地外围" },
      { dir: "西北", to: "duzhao", label: "沼西" }
    ],
    nearby: function (s) {
      var list = [npc("helianshuo", "赫连朔", "边关"), site("wall", "断墙箭垛"), enemy("waste-wolf"), enemy("rider")];
      if (JH.threadBeat && JH.threadBeat(s, "helianshuo") >= 2) list.unshift(npc("hanli", "韩砺", "马队"));
      list.push(explore());
      return list;
    },
    encounters: ["waste-wolf", "rider"],
    night: "waste-wolf",
    find: ["bone", "sand", "yao"]
  },
  fort: {
    id: "fort",
    name: "边关废垒",
    desc: "墙塌了一半，旗杆还在。伤兵靠着残墙，不肯再往北。统领仍按刀站在上面，甲没卸。硬闯他会很疼。",
    tags: ["ruin", "fort", "high"], danger: 2, rec: "融会",
    exits: [
      { dir: "西", to: "waste", label: "荒原" },
      { dir: "西南", to: "ravine", label: "废壑" },
      { dir: "北", to: "sanctum", label: "九玄石室" }
    ],
    nearby: [npc("veteran", "伤兵", "问路"), site("banner", "旗杆旧匣"), enemy("deserter"), enemy("captain", "凶险"), explore()],
    encounters: ["deserter", "captain"],
    find: ["sand", "token", "page"]
  },
  forbid: {
    id: "forbid",
    name: "禁地外围",
    desc: function (s) {
      var base = "石上刻着模糊的旧禁制。巡卫与邪修抢的是同一套残页，谁也不肯先走。北面就是九玄石室。西面有炉火的味道，不是巡卫的营。";
      if (s.time === 3) base += "夜里西边会亮起一星炉火，绝非巡卫的灯笼。";
      return base;
    },
    tags: ["forbid", "high"], danger: 2, rec: "融会",
    exits: [
      { dir: "东", to: "waste", label: "荒原" },
      { dir: "北", to: "sanctum", label: "九玄石室" },
      { dir: "西", to: "liehuo", label: "外坛" }
    ],
    nearby: [npc("yanzhao", "炎昭", "火"), npc("mingshu", "明姝", "圣女"), site("forbid-stone", "禁制残石"), enemy("cultist"), enemy("guard"), explore()],
    encounters: ["cultist", "guard"],
    find: ["page", "blood", "xiang"]
  },
  ravine: {
    id: "ravine",
    name: "废壑",
    desc: "荒原东北裂开一道深壑，风从底下往上灌。锈甲和骨殖堆在一起，有人专在这里捡死人留下的东西。",
    tags: ["wild", "ravine", "high"], danger: 2, rec: "融会",
    exits: [
      { dir: "西南", to: "waste", label: "荒原" },
      { dir: "东", to: "fort", label: "废垒" }
    ],
    nearby: [site("ravine-plate", "壑底旧甲"), enemy("scavenger", "凶险"), explore()],
    encounters: ["scavenger", "waste-wolf"],
    find: ["bone", "sand", "pelt"]
  },
  sanctum: {
    id: "sanctum",
    name: "九玄石室",
    desc: "石门里面干燥异常。石壁上刻着半行残句：「九玄不在剑上，在你走过的地方。」看字不必跟守陵人打。他在更暗的地方看着，并不出手。他守的是谁，石壁上没有写。登堂以前硬闯会很疼。",
    tags: ["boss", "forbid", "danger"], danger: 3, rec: "登堂",
    exits: [
      { dir: "南", to: "fort", label: "废垒" },
      { dir: "西", to: "forbid", label: "禁地" }
    ],
    nearby: [site("sanctum-wall", "石壁残句"), enemy("boss", "头目")],
    encounters: ["boss"],
    find: ["page"]
  },
  qingwei: gatePlace("qingwei", [
    { dir: "西南", to: "road", label: "官道" }
  ]),
  jianyue: gatePlace("jianyue", [
    { dir: "西", to: "slope", label: "北坡" }
  ]),
  biyu: gatePlace("biyu", [
    { dir: "岸", to: "valley", label: "清溪" },
    { dir: "渡", to: "ferry", label: "北渡" }
  ], { tags: ["sect", "water", "safe"] }),
  duzhao: gatePlace("duzhao", [
    { dir: "东南", to: "waste", label: "荒原" }
  ], { tags: ["sect", "wild", "poison", "high"], danger: 2, rec: "融会", safe: false, encounters: ["snake", "trial-bug"], find: ["poisonbag", "cao"], night: "snake" }),
  liehuo: gatePlace("liehuo", [
    { dir: "东", to: "forbid", label: "禁地" }
  ], { tags: ["sect", "forbid", "high"], danger: 2, rec: "融会", safe: false, encounters: ["cultist", "trial-guard"], find: ["blood", "xiang"], night: "cultist" }),
  youling: gatePlace("youling", [
    { dir: "出", to: "woods", label: "苍莽林" }
  ], { tags: ["sect", "forest", "deepwood", "mid"], danger: 1, rec: "小成", safe: false, encounters: ["hungry-wolf"], find: ["xiang", "sand"] }),
  yunhe: gatePlace("yunhe", [
    { dir: "出", to: "valley", label: "河谷" }
  ], { tags: ["sect", "water", "creek", "mid"], danger: 0, rec: "入门" })
};

JH.TRACES = {
  "youling-trace": {
    flag: "found-youling",
    text: "脚印停在背阴处，寒气比林子里更重。一条没写在路口的路，现在你看得见。",
    again: "背阴的那条路你已经认得。"
  },
  "yunhe-trace": {
    flag: "found-yunhe",
    text: "鹤羽沾着雾，不是河谷里的水鸟留下的。雾开了一线，谷口在更深的地方。",
    again: "雾里的路你已经认得。"
  }
};

JH.SITES = {
  "jx-pendant": {
    text: "台阶缝里卡着一枚旧佩。不是能卖的东西。江小闲离开的时候，把它留在了这里。",
    again: "旧佩还在台阶缝里。人已经不在镇上。"
  },
  "yan-brand": {
    text: "禁制石上新烙了一道火印。炎昭留下了。火还在，这道印不是给你的。",
    again: "火印还在石上。人还在不在，是他们的事。"
  },
  reed: {
    items: [{ id: "cao", n: 3 }, { id: "liao", n: 1 }],
    text: "芦苇根下缠着一簇还绿着的草。你割了几株，又摸到一只没开封的疗伤散。",
    again: "药荡已经被你割过，只剩下断茎。"
  },
  wall: {
    items: [{ id: "bone", n: 2 }, { id: "pelt", n: 1 }],
    text: "断墙的箭垛里卡着两截兽骨，旁边一卷被风吹干的皮。",
    again: "箭垛里空了，风还在灌。"
  },
  banner: {
    items: [{ id: "sand", n: 2 }, { id: "page", n: 1 }],
    text: "旗杆下有一只裂开的木匣。里面是铁砂，还有一张受了潮的残页。",
    again: "木匣还在，里面已经没什么可拿的。"
  },
  "ravine-plate": {
    items: [{ id: "plate", n: 1 }],
    text: "壑底的锈甲已经散了。你揭下一片还能认得形状的甲叶。可以交给铁匠，也可以回去告诉师父你看见了。",
    again: "旧甲只剩一堆看不出形状的锈片。"
  },
  "forbid-stone": {
    items: [{ id: "xiang", n: 1 }],
    text: "禁制石裂了一半。缝里没有残页，只有一截还能点的静心香。石上的字指向北面的石室，和废垒旗杆下的那张是一套。",
    again: "石缝空了。巡卫和邪修还在附近转。"
  },
  "realm-stone": {
    potential: 6,
    text: "碑上没有名字，只留着你这一境刚刚想通的那一句。你在碑前站了一会儿，气沉下去一点。",
    again: "这块碑你这一境已经看过。再破一境，它会换一句。"
  },
  "sanctum-wall": {
    items: [{ id: "page", n: 1 }],
    text: "石壁上只剩半行还能认：「九玄不在剑上，在你走过的地方。」守陵人在暗处，没有立刻动手。",
    again: "那半行字还在：「九玄不在剑上，在你走过的地方。」守陵人仍在更暗处。他守的是谁，石壁上没有写。"
  }
};

JH.WALL_LINE = {
  chanwu: "你依定脉易筋诀去看，字不刺眼。",
  qingwei: "你以粘劲去读，字自己卸开了一层。",
  jianyue: "你差点用剑去划那行字，又收住了。",
  yunyou: "石壁砸不开。你把那半行记住了。",
  youling: "字冷得像寒玉。你多看了一眼，就偏开头。",
  duzhao: "字缝里有一股甜腥。你没有凑上去。",
  liehuo: "那半行发烫。你没有再翻。",
  biyu: "你把那半行看成阵位，脚下一步自己偏了。",
  yunhe: "你纳了口气，字上的灰落下来一点。",
  jinding: "你把那半行当成一句戒，没有出声。"
};

JH.SECT_ERRAND = {
  chanwu: "慧空禅师补了一句：「看字就好。」",
  qingwei: "玄清道长说：「那行字跟推手一样，硬读会伤脉。」",
  jianyue: "沈孤崖只丢下一句：「剑先别出。」",
  yunyou: "洪铁掌哼了一声：「墙又砸不碎，看完就走。」",
  youling: "冷无痕说：「那里冷。看一眼就够。」",
  duzhao: "万蛊子笑了笑：「字缝里有甜味。别舔。」",
  liehuo: "焰无极说：「那行字会烫。别再翻一层。」",
  biyu: "沈碧落说：「把它当阵位看，别当剑谱。」",
  yunhe: "鹤无尘叮嘱：「心静了再读。」",
  jinding: "静念师太说：「当一句戒看，不必出声。」"
};

JH.NPCS = {
  master: { id: "master", role: "master" },
  rumor: { id: "rumor", role: "rumor" },
  veteran: { id: "veteran", role: "talk" },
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
  herb: {
    id: "herb", role: "talk", task: "herb",
    lines: [
      "采药人坐在石头上，小腿还肿着：「蛇若除了，这河谷才像个能采药的地方。」",
      "「再往北渡走就是荒原。你要是气血还浅，就别装成去过的人。」"
    ]
  },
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
  "一块石头底下空空的，像是刚被人翻过。",
  "刚才那个人已经不在原处。再找，要等踪迹热起来。"
];

JH.PLACE_AMBIENT = {
  town: [
    "青石镇今天没人在说狼。茶棚里说的是柜上的货、井台边的闲话，还有谁欠了谁的账。",
    "铁匠的柜子按时候换。掌套、箫、索不一定天天在，剑和刀总有一件。",
    "药铺的灯还亮着。带余伤的人，掌柜认得出。"
  ],
  path: [
    "镇北山道上不只有风。行脚的僧人和砍柴的人，都会在碑前停一下。",
    "境界碑立在道旁。数字不够的时候，它只是一块石头。"
  ],
  chanroad: [
    "山路上有狼，也有野狗，还有下山化缘的人。兽的踪迹冷得快，人走了也不会马上回来。",
    "松风比镇上硬。脚夫有时把扁担横在弯里。"
  ],
  road: [
    "官道上不只有狼和山贼。脚夫、税吏跟班、外门弟子，都在槐荫下过。",
    "断刀周若还在，刀是横着的。打退或让开，今天都不会再拦第二次。",
    "槐根边有新的脚印，和兽爪叠在一起，不是同一种活物。"
  ],
  forest: [
    "黑风林边除了饿狼，还有背药囊的人和持软剑的夜行客。",
    "听风石在林缘。风打在石上的时候，林子里的人说话都轻。"
  ],
  slope: [
    "北坡上有试剑的外门，也有自己练剑的阿禾。不是每一张脸都叫山贼。",
    "坡上的风把剑穗吹得直响。认兵石还在，人会换。"
  ],
  southroad: [
    "镇南这条土路短。醉汉和脚夫有时走到白墙下面就折回去。"
  ]
};
