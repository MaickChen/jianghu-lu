var JH = globalThis.JH || (globalThis.JH = {});

JH.QUALITY_MUL = { "凡铁": 1, "精铸": 1.22, "名器": 1.5, "传世": 1.85 };

JH.ITEMS = {
  "staff-wood": { id: "staff-wood", name: "伏魔禅杖", kind: "weapon", slot: "weapon", tag: "staff", quality: "凡铁", atk: 9, sect: "chanwu", desc: "枣木裹铁，适合砸与架。" },
  "staff-bamboo": { id: "staff-bamboo", name: "青竹棒", kind: "weapon", slot: "weapon", tag: "staff", quality: "凡铁", atk: 7, sect: "yunyou", desc: "一节青竹，棒影轻快。" },
  "staff-wolf": { id: "staff-wolf", name: "狼牙棒", kind: "weapon", slot: "weapon", tag: "staff", quality: "精铸", atk: 15, desc: "棒身嵌着狼牙，份量压手。" },
  "sword-qing": { id: "sword-qing", name: "青锋剑", kind: "weapon", slot: "weapon", tag: "sword", quality: "凡铁", atk: 8, desc: "剑身轻薄，新入门的人用着顺手。" },
  "sword-soft": { id: "sword-soft", name: "素心软剑", kind: "weapon", slot: "weapon", tag: "soft", quality: "凡铁", atk: 7, sect: "youling", desc: "剑可绕腕，专走偏锋。" },
  "sword-soft2": { id: "sword-soft2", name: "寒铁软剑", kind: "weapon", slot: "weapon", tag: "soft", quality: "精铸", atk: 13, sect: "youling", desc: "剑身冰凉，像从寒玉里抽出来。" },
  "sword-jin": { id: "sword-jin", name: "金顶剑", kind: "weapon", slot: "weapon", tag: "sword", quality: "凡铁", atk: 8, sect: "jinding", desc: "庵中发的佩剑，刃口收得很干净。" },
  "sword-steel": { id: "sword-steel", name: "精钢剑", kind: "weapon", slot: "weapon", tag: "sword", quality: "精铸", atk: 14, desc: "铁匠铺的好货，锋快而不花哨。" },
  "sword-zhen": { id: "sword-zhen", name: "镇岳剑", kind: "weapon", slot: "weapon", tag: "sword", quality: "名器", atk: 20, desc: "剑脊上有一道暗纹，握久了掌心发热。" },
  "sword-jiuxuan": { id: "sword-jiuxuan", name: "九玄古剑", kind: "weapon", slot: "weapon", tag: "sword", quality: "传世", atk: 28, desc: "石室深处的旧剑，剑鸣很低。" },
  "blade-iron": { id: "blade-iron", name: "粗铁刀", kind: "weapon", slot: "weapon", tag: "blade", quality: "凡铁", atk: 7, desc: "铁匠铺的货，份量足，略笨。" },
  "blade-fire": { id: "blade-fire", name: "焚纹刀", kind: "weapon", slot: "weapon", tag: "blade", quality: "凡铁", atk: 8, sect: "liehuo", desc: "刀身上有一缕烫金的纹，握着掌心发热。" },
  "gloves-poison": { id: "gloves-poison", name: "毒砂掌套", kind: "weapon", slot: "weapon", tag: "fist", quality: "凡铁", atk: 6, sect: "duzhao", desc: "掌套缝里藏着细砂，挨着就麻。" },
  "gloves-palm": { id: "gloves-palm", name: "棉掌套", kind: "weapon", slot: "weapon", tag: "palm", quality: "凡铁", atk: 5, desc: "薄棉护掌，推手、绵掌都方便。" },
  "xiao-bi": { id: "xiao-bi", name: "碧玉箫", kind: "weapon", slot: "weapon", tag: "music", quality: "凡铁", atk: 5, sect: "biyu", desc: "一管浅碧玉箫，音比刃先到。" },
  "needle-box": { id: "needle-box", name: "碧磷针匣", kind: "weapon", slot: "weapon", tag: "needle", quality: "精铸", atk: 12, sect: "duzhao", desc: "匣中细针泛着磷光。" },
  "rope": { id: "rope", name: "天罗索", kind: "weapon", slot: "weapon", tag: "rope", quality: "凡铁", atk: 7, sect: "youling", desc: "软索细韧，甩出去能锁腕。" },

  "cloth": { id: "cloth", name: "青布劲装", kind: "armor", slot: "armor", quality: "凡铁", def: 3, desc: "紧身短打，便于施展身法。" },
  "robe": { id: "robe", name: "僧袍", kind: "armor", slot: "armor", quality: "凡铁", def: 3, hp: 10, sect: "chanwu", desc: "宽袖僧袍，挡得住寻常拳脚。" },
  "silk": { id: "silk", name: "织丝软甲", kind: "armor", slot: "armor", quality: "精铸", def: 5, agi: 1, desc: "丝线织就，不妨碍步法。" },
  "leather": { id: "leather", name: "皮甲", kind: "armor", slot: "armor", quality: "凡铁", def: 7, desc: "兽皮叠成，沉，但扛得住爪牙。" },
  "heart": { id: "heart", name: "护心镜", kind: "armor", slot: "armor", quality: "名器", def: 11, hp: 16, desc: "一面旧铜镜护在心口，刀砍上去会滑开。" },

  "fang": { id: "fang", name: "狼牙吊坠", kind: "accessory", slot: "accessory", quality: "凡铁", atk: 1, desc: "以狼牙穿线，佩上略增气势。" },
  "jade": { id: "jade", name: "养气玉", kind: "accessory", slot: "accessory", quality: "精铸", mp: 14, desc: "温润的旧玉，内息不容易散。" },
  "charm": { id: "charm", name: "疾行符", kind: "accessory", slot: "accessory", quality: "凡铁", agi: 1, desc: "一张褪色的符，脚步会轻一点。" },
  "sachet": { id: "sachet", name: "解毒香囊", kind: "accessory", slot: "accessory", quality: "精铸", resist: "poison", desc: "香气冲，毒气不那么容易入脉。" },

  "yao": { id: "yao", name: "金创药", kind: "use", desc: "敷上可止外伤，恢复气血。", use: { heal: 48 } },
  "qi": { id: "qi", name: "回气丹", kind: "use", desc: "一粒清苦，能把散掉的内力拢回来。", use: { mp: 34 } },
  "liao": { id: "liao", name: "疗伤散", kind: "use", desc: "专治打下来的暗伤，能去掉伤势。", use: { heal: 18, clear: "injury" } },
  "du": { id: "du", name: "解毒丸", kind: "use", desc: "苦得舌头发麻，可解常见毒。", use: { clear: "poison" } },
  "xiang": { id: "xiang", name: "静心香", kind: "use", desc: "燃一缕，可压走火。心性够，有时也能压住心魔。", use: { clear: "deviation", demon: true } },
  "dan": { id: "dan", name: "续命丹", kind: "use", desc: "珍稀丹药，能在重伤时拉回一口气。", use: { heal: 120 } },
  "yangqi": { id: "yangqi", name: "养气丹", kind: "use", desc: "药铺常备的清丹。借来的一坐，睡过就散。", use: { sits: 1, flavor: "丹气清而短。今日多出来的那一坐，先存在气里" } },
  "peiyuan": { id: "peiyuan", name: "培元丹", kind: "use", desc: "难得的一粒。吃进骨头里，每一境只能有一次。", use: { perRealm: 1, flavor: "丹很沉。这一坐不是借的，是长进骨头里的" } },

  "pelt": { id: "pelt", name: "狼皮", kind: "mat", desc: "尚带余温的兽皮，可留着，也可将来换用。" },
  "bone": { id: "bone", name: "兽骨", kind: "mat", desc: "练外功到深处时，师父要看这个。" },
  "tiger": { id: "tiger", name: "虎骨", kind: "mat", desc: "猛虎的胫骨，比寻常兽骨更沉。" },
  "sand": { id: "sand", name: "铁砂", kind: "mat", desc: "掌与兵器磨到第四层时用得上。" },
  "poisonbag": { id: "poisonbag", name: "毒囊", kind: "mat", sect: "duzhao", desc: "鼓鼓的毒囊，宗里炼毒要用。" },
  "coldiron": { id: "coldiron", name: "寒铁屑", kind: "mat", sect: "youling", desc: "摸上去刺骨，幽陵弟子拿来淬软剑。" },
  "cao": { id: "cao", name: "药草", kind: "mat", desc: "山里常见的止血草。" },
  "page": { id: "page", name: "九玄残页", kind: "mat", desc: "油纸上的残句。三张可在门派拼成残纲。" },
  "blood": { id: "blood", name: "邪血晶", kind: "mat", desc: "旁门用来跳阶的东西。用了会种下心魔。" },
  "token": { id: "token", name: "门派信物", kind: "mat", desc: "师父给的信物。登堂、以及武功十层时用得上。" },
  "pill": { id: "pill", name: "破境丹", kind: "mat", desc: "集气而成的丹。破境时服。" },
  "plate": { id: "plate", name: "旧甲片", kind: "mat", desc: "废壑里揭下的残甲。铁匠能把它和兽骨打成护心镜。" },

  "manual-can": { id: "manual-can", name: "九玄总纲·残", kind: "manual", manual: "can", desc: "拼合后的残本。融会后可研读。" },
  "manual-full": { id: "manual-full", name: "九玄总纲·完本", kind: "manual", manual: "full", desc: "石室里极少见的完本。登堂后才承受得住。" }
};

JH.SHOPS = {
  clinic: {
    name: "药铺",
    heal: { cost: 22, label: "疗伤调息" },
    goods: [
      { id: "yao", price: 18 },
      { id: "qi", price: 28 },
      { id: "liao", price: 36 },
      { id: "du", price: 24 },
      { id: "xiang", price: 48 },
      { id: "yangqi", price: 32 }
    ],
    buy: [
      { id: "cao", price: 5 },
      { id: "poisonbag", price: 9 }
    ]
  },
  smith: {
    name: "铁匠铺",
    goods: [
      { id: "blade-iron", price: 46 },
      { id: "sword-qing", price: 52 },
      { id: "cloth", price: 28 },
      { id: "leather", price: 96 },
      { id: "sword-steel", price: 180 }
    ],
    buy: [
      { id: "pelt", price: 8 },
      { id: "fang", price: 4 },
      { id: "sand", price: 6 },
      { id: "bone", price: 12 },
      { id: "tiger", price: 22 }
    ],
    forge: [
      { id: "staff-wolf", cost: 36, mats: [{ id: "pelt", n: 2 }, { id: "sand", n: 1 }] },
      { id: "leather", cost: 24, mats: [{ id: "pelt", n: 3 }] },
      { id: "sword-steel", cost: 70, mats: [{ id: "sand", n: 3 }] },
      { id: "heart", cost: 90, mats: [{ id: "plate", n: 1 }, { id: "bone", n: 2 }] }
    ]
  }
};

JH.SECT_FIND = {
  chanwu: "sand",
  qingwei: "jade",
  jianyue: "sand",
  yunyou: "bone",
  youling: "coldiron",
  duzhao: "poisonbag",
  liehuo: "sand",
  biyu: "jade",
  yunhe: "cao",
  jinding: "xiang"
};

JH.TASKS = {
  wolves: {
    name: "清狼患",
    desc: "药铺掌柜请你猎三头狼。",
    need: 3,
    kind: "kill",
    ids: ["wolf", "hungry-wolf", "hillwolf", "waste-wolf"],
    rewards: { copper: 70, exp: 40, rep: 2, items: [{ id: "yao", n: 2 }, { id: "page", n: 1 }] }
  },
  lessons: {
    name: "门派功课",
    desc: "师父让你专心修炼三次。",
    need: 3,
    kind: "practice",
    rewards: { potential: 12, contrib: 6, rep: 1 }
  },
  herb: {
    name: "护药人",
    desc: "河谷的采药人求你除掉一条毒蛇。",
    need: 1,
    kind: "kill",
    ids: ["snake"],
    rewards: { copper: 40, exp: 36, rep: 1, potential: 4, items: [{ id: "liao", n: 1 }, { id: "page", n: 1 }] }
  },
  border: {
    name: "边关旧甲",
    desc: "去废壑看一眼旧甲，回来告诉师父。甲片留给铁匠也行。",
    need: 1,
    kind: "flag",
    flag: "site:ravine-plate",
    after: "lessons",
    needSect: true,
    rewards: { copper: 60, exp: 70, contrib: 6, rep: 2, potential: 6 }
  },
  inscription: {
    name: "石室残句",
    desc: "去九玄石室看墙上的半行字，回来告诉师父。守陵人先别惹。",
    need: 1,
    kind: "flag",
    flag: "site:sanctum-wall",
    after: "border",
    needSect: true,
    rewards: { copper: 80, exp: 90, contrib: 8, rep: 2, potential: 8 }
  },
  jade: {
    name: "寻玉",
    desc: "江小闲的养气玉被山贼抢走了。打跑一个，把玉带回去。",
    need: 1,
    kind: "kill",
    ids: ["bandit", "bandit-boss", "green-blade"],
    rewards: { copper: 16, exp: 28, rep: 1, items: [{ id: "jade", n: 1 }] }
  },
  oath: {
    name: "带一句话",
    desc: "告诉废垒的伤兵：赫连朔还活着。不必替他站队。",
    need: 1,
    kind: "flag",
    flag: "oath-told",
    rewards: { copper: 24, exp: 30, rep: 2, potential: 4 }
  }
};
