var JH = globalThis.JH || (globalThis.JH = {});

JH.SECT_ORDER = ["chanwu", "qingwei", "jianyue", "yunyou", "youling", "duzhao", "liehuo", "biyu", "yunhe", "jinding"];

JH.SECT_HOME = {
  yunyou: "court",
  chanwu: "chanwu",
  jinding: "jinding",
  qingwei: "qingwei",
  jianyue: "jianyue",
  biyu: "biyu",
  duzhao: "duzhao",
  liehuo: "liehuo",
  yunhe: "yunhe",
  youling: "youling"
};

JH.RIVALS = {
  chanwu: { liehuo: "deadly" },
  jinding: { liehuo: "deadly", jianyue: "contest" },
  liehuo: { chanwu: "deadly", jinding: "deadly" },
  yunyou: { duzhao: "feud" },
  duzhao: { yunyou: "feud", yunhe: "accounts" },
  qingwei: { youling: "grudge" },
  youling: { qingwei: "grudge" },
  yunhe: { duzhao: "accounts" },
  jianyue: { jinding: "contest" }
};

JH.RIVAL_FOE = {
  liehuo: { monster: "rival-fire", name: "烈火弟子" },
  chanwu: { monster: "rival-monk", name: "禅武弟子" },
  jinding: { monster: "rival-nun", name: "金顶弟子" },
  duzhao: { monster: "rival-poison", name: "毒沼弟子" },
  yunyou: { monster: "rival-palm", name: "云游弟子" },
  jianyue: { monster: "rival-sword", name: "剑岳弟子" }
};

function logs(atk, skill, skillHigh, miss, dodge, hurt) {
  return { atk: atk, skill: skill, skillHigh: skillHigh, miss: miss, dodge: dodge, hurt: hurt };
}

JH.SECTS = {
  chanwu: {
    id: "chanwu", name: "禅武院", master: "慧空禅师",
    temper: "禅武刚猛，棍拳并重，先稳后厚。",
    risk: "低", riskNote: "打坐与桩功都稳，很少走火。",
    align: "orthodox", practice: "打坐",
    practiceHint: "晨钟入定，再去桩上把架子砸稳。很少走火。",
    focus: ["nei", "fist"], internal: "dingmai", breath: null, mainSkill: "jinshen",
    starters: ["dingmai", "jinshen"], weapon: "staff-wood", armor: "robe",
    weights: { str: 1.4, agi: 0.85, con: 1.25, will: 1.15, int: 0.9 },
    keywords: ["轰", "架", "金身"],
    gateName: "禅武院山门",
    gateDesc: "山门前两棵老松压着石阶。这条山路从镇北绕了两道弯才到，不是镇口一步的事。慧空禅师让你先把架子站稳。晨钟三遍敲完前，谁也不许起身。山门外却有师兄嘀咕：门里的规矩是活的，当面的那一套，路上不一定管用。",
    backDesc: "后山有一排木人桩，桩上的坑都是师兄们砸出来的。下去是山路，不是市集。",
    intro: "院中先练桩，再练拳与棍。劲要从脚底起来，不图快。",
    logs: logs(
      ["你沉腰坐胯，一拳轰在{foe}胸口，拳风把尘土都掀起来。", "禅杖横架，你顺势砸下，杖头正中{foe}肩骨。", "你以金身护住门户，再进半步，一击短而沉。"],
      ["你把定脉易筋诀注入双臂，金身一震，这一击又厚三分。", "杖影如墙，你轰开{foe}的扑势，架得没有缝。"],
      ["金身已至深处，你一拳轰出，隐有钟声，{foe}连退数步。", "你架住杀招，反手一杖，劲力从杖头灌进{foe}骨里。"],
      ["你一拳轰出，{foe}矮身滑过，只被拳风掀起毛发。", "杖势太直，被{foe}让过。金身虽稳，这一击却落了空。"],
      ["你横杖一架，{foe}的劲卸在杖上，人只退了半步。", "{foe}扑到面前，你以金身硬接，肩头一沉，到底没被扑倒。"],
      ["{foe}破开你的架子，一击打在肋上，金身被震得发麻。", "你急架不及，被{foe}带得气血一荡，嘴角渗出血来。"]
    )
  },
  qingwei: {
    id: "qingwei", name: "清微观", master: "玄清道长",
    temper: "柔以克刚，剑掌并用，前慢后快。",
    risk: "低", riskNote: "层数浅时进境慢，心法通了会忽然变快。",
    align: "orthodox", practice: "推手",
    practiceHint: "与人推手，以粘劲化力。层数浅时很慢，通了就快。",
    focus: ["nei", "weapon"], internal: "chunyang", breath: null, mainSkill: "tuishou",
    starters: ["chunyang", "tuishou"], weapon: "gloves-palm", spare: ["sword-qing"], armor: "cloth",
    weights: { str: 0.8, agi: 1.2, con: 1.0, will: 1.15, int: 1.25 },
    keywords: ["化", "粘", "卸"],
    gateName: "清微观山门",
    gateDesc: "观门在官道东北的东岭上，石阶的苔是湿的。这不是剑岳那座崖。玄清道长说，柔劲要在岭上用熟。观里的长辈玄正，袖子里却藏着一缕不似清修的甜香。",
    backDesc: "后山有一块平石，是观里推手的地方，石面被掌心磨得发亮。岭下是官道，风从东面来。",
    intro: "先养息，再推手。力不从自己身上起，从对方身上借。",
    logs: logs(
      ["你以掌心去化{foe}的来势，只轻轻一粘，那股力就偏了。", "剑身一卸，你贴着{foe}的攻势转了半圈，刃已在侧。", "你不争先手，粘住{foe}的腕，把劲化到空处。"],
      ["纯阳养息功转了一圈，你粘劲更长，卸开的力又送了回去。", "你化开扑势，掌心一粘，{foe}自己的劲撞回了身上。"],
      ["粘劲已纯，你几乎不用力，只一卸，{foe}的攻势就散了。", "你化到极处，剑尖只一点，{foe}整个人的力都被引偏。"],
      ["你想去粘{foe}的腕，它快了半分，这一下化了个空。", "卸劲卸早了，{foe}的第二下已经到了，你只得侧身。"],
      ["你掌心一粘，把{foe}的扑势化到旁边，衣角只被擦破。", "{foe}攻来，你以剑身卸力，人滑开半步，并未受伤。"],
      ["{foe}的劲太直，你没能卸尽，肩头还是挨了一下。", "粘手落空，{foe}撞进怀里，你气血一滞。"]
    )
  },
  jianyue: {
    id: "jianyue", name: "剑岳门", master: "沈孤崖",
    temper: "奇险剑意。可走剑途，也可走气途。",
    risk: "中", riskNote: "剑途进境快，也会伤到自己。气途更稳。",
    align: "neutral", practice: "拆招",
    practiceHint: "崖边拆招。选定剑途会更险，气途则只温养剑心。",
    focus: ["weapon", "nei"], internal: "zixia", breath: null, mainSkill: "xianfeng",
    starters: ["zixia", "xianfeng"], weapon: "sword-qing", armor: "cloth",
    weights: { str: 1.0, agi: 1.3, con: 0.9, will: 0.95, int: 1.2 },
    keywords: ["破", "拆", "无招"],
    gateName: "剑岳山门",
    gateDesc: "山门开在北坡东边的崖上，风一过，剑穗就响。崖是另一座山，不跟清微的东岭挨着。沈孤崖说，剑可以险，心不能乱。门下却有人把剑谱抄歪了，还反过来说别人小气，逼得同门在崖上分高下。",
    backDesc: "后山就是练剑的崖。石上有许多只划了一半的剑痕。回去是北坡，不是镇里。",
    intro: "拆招是本分。把招拆开，才知道哪里能破，哪里该收。",
    logs: logs(
      ["你一剑走险，专破{foe}的旧势，刃光又薄又快。", "你边打边拆，{foe}的攻势被你拆得支离破碎。", "这一剑已近无招，只剩一个破字，直取{foe}空门。"],
      ["紫霞聚气功贯到剑尖，你拆开{foe}的防御，一剑破入。", "你不守死招，无招可守，只一破，{foe}便露出破绽。"],
      ["破尽之意已成，你拆掉{foe}所有的退路，剑只走最险的那一寸。", "无招胜有招。你这一剑看起来平平，却正好破在{foe}换气的一瞬。"],
      ["你求破太急，剑走空了，{foe}从剑身旁边擦了过去。", "这一招拆得太满，反而没了落点，{foe}让开了。"],
      ["你侧身拆开{foe}的扑击，剑背一挡，人已经出去了。", "{foe}攻到面前，你以无招的那一退让过，只觉风擦过脸颊。"],
      ["{foe}不吃你这一破，硬撞上来，你虎口被震开。", "拆招拆晚了半拍，{foe}的劲已经印在你胸口。"]
    )
  },
  yunyou: {
    id: "yunyou", name: "云游帮", master: "洪铁掌",
    temper: "刚猛掌棒，把力气砸进骨头里。",
    risk: "低", riskNote: "砸掌会震得手痛，很少伤及经脉。",
    align: "orthodox", practice: "砸掌",
    practiceHint: "对着石锁砸掌。掌心要热，内劲才沉得下去。",
    focus: ["fist", "nei"], internal: null, breath: "canglong", mainSkill: "canglong",
    starters: ["canglong"], weapon: "gloves-palm", spare: ["staff-bamboo"], armor: "cloth",
    weights: { str: 1.45, agi: 0.9, con: 1.25, will: 1.05, int: 0.75 },
    keywords: ["龙", "砸", "棒影"],
    gateName: "云游帮聚义处",
    gateDesc: "聚义处就在青石镇西市后面的敞院里。石锁、酒碗、来往的脚夫。洪铁掌说，该帮的人先帮，掌可以后砸，义气不能后补。夜里还有人一下一下砸着石锁。外头传，对收钱卖人的，帮里也会侧目。",
    backDesc: "后院石锁一排，掌印深深陷进石头里。出了院门就是青石镇的街。",
    intro: "没有别派心法。内劲都在掌上，一掌一掌砸实。",
    logs: logs(
      ["你一掌砸出，掌风如龙抬头，正中{foe}前胸。", "青竹棒甩开，棒影叠了三层，{foe}被逼得连退。", "你沉掌下砸，像把一条龙按进{foe}的攻势里。"],
      ["苍龙十八掌的劲贯下来，你砸碎{foe}的防守，棒影还在回响。", "你低喝一声，掌出如龙，把{foe}整个人砸得一晃。"],
      ["龙形已成，你这一砸又沉又直，{foe}的骨头都在响。", "棒影铺天盖地，你一掌接一掌，{foe}再也抬不起头。"],
      ["你一掌砸空，风倒是很大，{foe}已经从掌边溜走。", "棒影太密，反而慢了，{foe}从缝里钻了出去。"],
      ["你以棒影封住{foe}的扑势，侧身让过，只被带得衣角一翻。", "{foe}冲到面前，你掌心一沉，把那股力砸偏了。"],
      ["{foe}从棒影的缝里撞进来，你肩头挨了结实一下。", "这一掌没砸实，{foe}的反击已经印在你胸口。"]
    )
  },
  youling: {
    id: "youling", name: "幽陵派", master: "冷无痕",
    temper: "轻灵绝情，软剑、长索、针影。",
    risk: "中", riskNote: "寒玉榻能加快，但要熬得住寒气。",
    align: "neutral", practice: "寒玉",
    practiceHint: "卧寒玉榻可加快修炼，寒气入体就会受伤。",
    focus: ["weapon", "qing"], internal: "suxinnei", breath: null, mainSkill: "suxinsword",
    starters: ["suxinnei", "suxinsword"], weapon: "sword-soft", armor: "silk",
    weights: { str: 0.8, agi: 1.4, con: 0.85, will: 1.05, int: 1.15 },
    keywords: ["影", "针", "连环"],
    gateName: "幽陵寒居",
    gateDesc: "寒居藏在苍莽林背阴的坡里，路口连牌子都没有。冷无痕性子冷僻，话少，逼人卧在寒玉榻上。静不住的人会被寒玉送出去。弟子却常在寒意里想起不该记的名字。",
    backDesc: "后山的风比别处更冷。一块寒玉半埋在土里，靠近就起鸡皮。出去仍是那片林。",
    intro: "剑要轻，心要冷。针影与软索，都是为了不给对方第二息。",
    logs: logs(
      ["你身形一闪，只剩一抹影，剑尖如针，点在{foe}的间隙上。", "软剑连环递出，一刺未完，第二刺已经到了。", "你绕到{foe}侧后，针一样的剑尖连点三处。"],
      ["素心剑法展开，影与针叠在一起，连环不给{foe}换气。", "你以快打快，剑影如针，{foe}的攻势被你一寸寸切断。"],
      ["连环已至化境，你人影还在左边，针尖已经从右边到了。", "影分三处，你每一刺都像针，{foe}无从招架。"],
      ["你的影晃了一下，{foe}没被骗到，针尖只擦过皮毛。", "连环断了一拍，{foe}从剑影里退了出去。"],
      ["你以一抹残影让过{foe}的扑击，衣袖只被爪风掀起。", "{foe}扑空，你已经在三步之外，像一根没入鞘的针。"],
      ["{foe}不理你的影子，一击打在真身上，你气血一沉。", "针尖被挡开，{foe}顺势撞上，你连退两步。"]
    )
  },
  duzhao: {
    id: "duzhao", name: "毒沼宗", master: "万蛊子",
    temper: "阴毒速成。前期快，声望差，有反噬。",
    risk: "高", riskNote: "炼毒进境快，失败会中毒，声望也会掉。",
    align: "side", practice: "炼毒",
    practiceHint: "以毒淬体，进境快。鼎一旦倒灌，就是反噬。",
    focus: ["nei", "fist"], internal: "shimai", breath: null, mainSkill: "baigu",
    starters: ["shimai", "baigu"], weapon: "gloves-poison", armor: "cloth",
    weights: { str: 1.1, agi: 1.0, con: 0.95, will: 0.75, int: 1.25 },
    keywords: ["毒", "蚀", "萎"],
    gateName: "毒沼寨门",
    gateDesc: "寨门外面是一潭发绿的水，在雁门荒原西边。风把甜腥送到荒草里。万蛊子说，先问这一口毒对你有没有好处，炼了就要受反噬。鼎边却有人私下加料，留纸条说加了进境更快。同门中了毒，也有人冷言：这里本来就这样。",
    backDesc: "后山架着一口小鼎，鼎边的草都黄了。东边才是荒原。",
    intro: "正道嫌慢。这里用毒把经脉蚀开，快，也伤自己。",
    logs: logs(
      ["你一掌拍上，毒劲渗进{foe}的伤口，那一块皮肉慢慢萎下去。", "蚀脉的劲顺着掌心出去，{foe}的动作忽然滞了一滞。", "掌风带着甜腥，{foe}中了毒，呼吸已经乱了。"],
      ["百蛊淬掌展开，毒与蚀一起压上，{foe}的气势眼看萎了。", "你催动蚀脉散功术，{foe}中掌的地方发黑，力道卸了一半。"],
      ["毒已入骨，你每一掌都在蚀它的劲，{foe}渐渐萎靡，连扑都慢了。", "蚀脉大成，{foe}的内息被你掌心一引，整个人萎了下去。"],
      ["毒掌拍空，腥风只擦过{foe}的皮毛，它没被蚀到。", "你催毒过急，这一掌萎了自己的力，{foe}反而让开了。"],
      ["你侧身让过{foe}的扑击，袖中毒砂洒出，自己倒没受伤。", "{foe}咬来，你以掌封住，毒劲把那口劲蚀偏了。"],
      ["{foe}不怕你这一掌的毒，硬撞上来，你自己的气血先乱了。", "蚀人不成，余毒反回来，你指尖一阵发麻。"]
    )
  },
  liehuo: {
    id: "liehuo", name: "烈火教", master: "焰无极",
    temper: "刚猛挪移。秘卷强练，容易走火。",
    risk: "高", riskNote: "强练见效快，真气容易逆走。",
    align: "side", practice: "强练",
    practiceHint: "按秘卷再翻一层就更强，也更容易走火。",
    focus: ["nei", "weapon"], internal: "qiankun", breath: null, mainSkill: "shenghuo",
    starters: ["qiankun", "shenghuo"], weapon: "blade-fire", armor: "cloth",
    weights: { str: 1.3, agi: 1.05, con: 0.9, will: 0.8, int: 1.15 },
    keywords: ["挪", "震", "炽"],
    gateName: "烈火教外坛",
    gateDesc: "外坛的铜炉昼夜不熄，就在禁地外围的西侧。焰无极立下规矩：心里想要的，嘴里就照实说，装正派的人火里待不久。灰袍人却在官道上借钱，等日后来收。教里有少年打心底不想接那盏火。",
    backDesc: "后山有一块被烧黑的石台，是强练秘卷的地方。出去就是禁地外围。",
    intro: "先学挪劲，再把炽气压进兵刃。快，而且烫。",
    logs: logs(
      ["你把来劲一挪，炽气顺刀震出，{foe}被烫得一缩。", "刀身上的火光一震，你劈在{foe}的空门上。", "你不硬接，挪开半步，炽热的刀风已经扫过{foe}。"],
      ["乾坤移劲诀转开，你挪来{foe}的力，再以炽气震回去。", "圣火奇兵术展开，刀刃一震，{foe}的毛发都卷了。"],
      ["挪移已熟，你借{foe}的扑势，炽光一震，把它自己的力送了回去。", "这一刀又挪又震，炽气灌进伤口，{foe}痛得连退。"],
      ["你挪早了，炽气打在空处，{foe}从刀光旁边掠过。", "震劲用老，这一刀慢了，{foe}已经不在原处。"],
      ["你侧身一挪，{foe}扑了个空，炽风只掀起你的衣角。", "{foe}攻到胸口，你以挪劲把那一击震偏，自己只退了一步。"],
      ["挪移没接上，{foe}的劲结结实实震在你肩上。", "炽气一乱，你自己先被反震，{foe}的攻击又到了。"]
    )
  },
  biyu: {
    id: "biyu", name: "碧屿居", master: "沈碧落",
    temper: "奇门音律。阵图与箫，看悟性。",
    risk: "中", riskNote: "悟性不够时，同样的功课进境会少一截。",
    align: "orthodox", practice: "推演",
    practiceHint: "推演阵图、校正音律。悟性差一寸，就慢一寸。",
    focus: ["nei", "weapon"], internal: "wuzhuan", breath: null, mainSkill: "luoying",
    starters: ["wuzhuan", "luoying"], weapon: "gloves-palm", spare: ["xiao-bi"], armor: "cloth",
    weights: { str: 0.75, agi: 1.15, con: 0.95, will: 1.05, int: 1.5 },
    keywords: ["虚实", "箫", "阵"],
    gateName: "碧屿码头",
    gateDesc: "窄船停在水上楼边。这里走陆路到不了，只能从清溪或北渡摇过来。沈碧落吹箫推演阵图，先看位置再动手。后山用七个石子摆过点位，专看你会不会站到只是手感好的地方。",
    backDesc: "后山用石子摆着一座残阵，风过的时候像有人在吹箫。离开要再上船。",
    intro: "步位就是阵。箫声一乱，对手就分不清哪一脚是实的。",
    logs: logs(
      ["你按阵位踏出一步，虚实一换，掌已经印在{foe}肩上。", "箫声忽然拔高，{foe}的耳朵一乱，你的掌到了。", "你以阵法逼开{foe}的去路，虚处是空的，实处才下手。"],
      ["奇门五转式展开，箫音与掌影叠在一起，{foe}踩进了你的阵。", "你吹出半声箫，阵位一转，{foe}的扑势落在虚处。"],
      ["阵已纯熟，虚实难辨，箫声一起，{foe}自己走进了死位。", "你几乎不费力，只让箫声绕着阵走，{foe}的劲全打在空处。"],
      ["阵脚踏错了半寸，虚实颠倒，这一掌打空了。", "箫声断了一下，{foe}从阵的缝里钻了出去。"],
      ["你踏着阵位侧开，{foe}扑进虚处，你的衣袖只被风带起。", "箫声一转，{foe}的攻击偏了，你人还站在原来的石上。"],
      ["{foe}不吃这一套虚实，硬闯进来，你被带得阵脚大乱。", "箫没来得及送到嘴边，{foe}已经撞上你的肩。"]
    )
  },
  yunhe: {
    id: "yunhe", name: "云鹤谷", master: "鹤无尘",
    temper: "飘逸纳息。步法与心境，决定快慢。",
    risk: "低", riskNote: "心境好则快，心浮就怎么练都散。",
    align: "orthodox", practice: "纳息",
    practiceHint: "纳息与步法一起练。心境越好，进境越快。",
    focus: ["qing", "nei"], internal: "guiyuan", breath: null, mainSkill: "zheme",
    starters: ["guiyuan", "zheme"], weapon: "gloves-palm", armor: "cloth",
    weights: { str: 0.85, agi: 1.35, con: 0.95, will: 1.3, int: 1.1 },
    keywords: ["闪", "锁", "引"],
    gateName: "云鹤谷口",
    gateDesc: "谷口的雾不散。鹤无尘隐世，不入名录，要人心静纳息。谷里明明没养鹤，雾中却常传出鹤鸣。前人留下的内力在谷里暗暗涌动。客商催着带路的时候，这一坐就左右为难。",
    backDesc: "后山一条小溪，是谷里纳息的地方，脚步踩上去几乎没有声音。雾还在谷口外面。",
    intro: "先把气纳回来，再谈出手。能闪，才能锁，能锁，才能引。",
    logs: logs(
      ["你脚下微微一闪，已经绕到{foe}身侧，顺手锁住它的攻势。", "你不正面接，先引{foe}扑空，再一记擒拿锁上。", "折梅擒拿手递出，你锁住{foe}的前肢，力道往旁边一引。"],
      ["归元纳息功一转，你的闪更轻，锁也更稳，{foe}被你引得失去重心。", "你引着{foe}的劲走了两步，忽然锁死，它自己的力反了回来。"],
      ["闪、锁、引已经分不清先后。你一触即走，{foe}的每一扑都被你带走。", "你把{foe}的力引到极处，再锁住退路，它几乎是自己摔倒的。"],
      ["你闪得太早，锁没锁上，{foe}从你指边溜走。", "这一引没引动，{foe}停在半路，你的手抓了个空。"],
      ["你侧身一闪，{foe}扑空，爪风只擦过你的袖。", "{foe}冲到面前，你以步法引开那一击，人已在三步外。"],
      ["{foe}的速度比你想的快，这一闪没闪开，肩上吃了一记。", "锁手被挣开，{foe}顺势一撞，你的内息散了一瞬。"]
    )
  },
  jinding: {
    id: "jinding", name: "金顶庵", master: "静念师太",
    temper: "刚柔女剑，戒律即功课。",
    risk: "低", riskNote: "守戒则稳。破戒之后，回复与声望都会变差。",
    align: "orthodox", practice: "功课",
    practiceHint: "按时辰做功课。破戒之后，真气回流会变慢。",
    focus: ["weapon", "nei"], internal: "jindingnei", breath: null, mainSkill: "duannian",
    starters: ["jindingnei", "duannian"], weapon: "sword-jin", armor: "cloth",
    weights: { str: 1.0, agi: 1.2, con: 1.0, will: 1.35, int: 1.05 },
    keywords: ["决", "凛", "斩"],
    gateName: "金顶庵山门",
    gateDesc: "白墙很干净，在镇南土路的尽头。静念师太让人先对灯行礼再拔剑，允许俗家弟子住外院。门规是能不伤人就不伤，要斩的时候不许手软。戒律一旦破了，回复和声望都会钝一截。北坡上，静慈会把破戒的门人死死按住。",
    backDesc: "后山有一处石坪，是庵中练剑的地方，地上没有多余的脚印。北面那条短土路才回得了青石镇。",
    intro: "剑要决，心要凛。功课做完，那一斩才干净。",
    logs: logs(
      ["你一剑很决，刃光凛凛，斩在{foe}露出的空门上。", "断念剑法展开，你不犹豫，一斩下去，{foe}的势被切断。", "你心念一凛，剑走直线，这一斩又快又干净。"],
      ["金顶纯阳功贯到剑上，你这一斩又决又稳，{foe}连退。", "你目光凛然，剑势已决，一斩破开{foe}的防守。"],
      ["斩已无回转。你心如止水，剑光一凛，{foe}的去路被你切成两段。", "这一剑决得极干净，凛然无烟火气，{foe}却已经受伤。"],
      ["你心念微动，这一斩偏了寸许，{foe}让了开去。", "剑势不够凛，{foe}从刃边滑过，你这一斩落了空。"],
      ["你侧剑一封，身形凛然不动，{foe}的扑击被你斩偏。", "{foe}冲到面前，你以一个决断的退步让过，剑仍指着它。"],
      ["{foe}比你的剑更快，这一斩没送出去，你肩上先吃了一记。", "你心念一乱，剑势不再凛，{foe}撞进怀里。"]
    )
  }
};

JH.REALMS = [
  { id: "rumen", name: "入门", stage: 1 },
  { id: "xiaocheng", name: "小成", stage: 2 },
  { id: "ronghui", name: "融会", stage: 3 },
  { id: "dengtang", name: "登堂", stage: 4 },
  { id: "pojing", name: "破境", stage: 5 },
  { id: "zongshi", name: "宗师", stage: 6 }
];

JH.REALM_PASSAGE = [
  "",
  "你站桩站到腿麻，忽然明白：拳不是从拳头上出去的，是从站稳的那只脚出去的。",
  "外家的筋骨和内里的一口气，在你身上接上了。以前它们各练各的。",
  "你知道哪一件兵器是自己的。拿错的那一下，费的不是招，是整口气。",
  "意走到的地方，气才肯去。你不再用蛮力把气推着跑。",
  "你把这些年忍过的、让过的、不该出的那一掌，合成一件事。这件事没有名字，可你做得成。"
];

JH.REALM_VISITS = [
  null,
  {
    id: "xiaocheng",
    realm: 1,
    place: "path",
    name: "境界碑",
    tag: "小成",
    seen: "道旁新立着一块境界碑。",
    pointer: "镇北山道的境界碑可以印证小成。等级、心法、心性够了，还要在碑前站过，才进得了这一境。",
    proveLead: "碑上没有名字。小成这一境，要在这里自己站一遍。数字不够，站了也不算印证。",
    again: "碑还在。这一境你已经站过。",
    lead: "碑上没有名字。靠近地面的那一句，是你站桩时想通的：拳从站稳的那只脚出去。",
    choices: [
      { id: "stand", label: "在碑前站一遍", prove: true, text: "你把那一句站进腿里。气沉到脚底，肩松了一寸。", effects: { potential: 8, prof: { fist: 2 } }, insight: "小成这一境，拳从站稳的脚出去。" },
      { id: "look", label: "看一眼就走", text: "你记下了碑的位置。这句话还在，你没有再站。", effects: { potential: 3 } }
    ]
  },
  {
    id: "ronghui",
    realm: 2,
    place: "forest",
    name: "听风石",
    tag: "融会",
    seen: "林边有一块听风石，风打在石面上。",
    pointer: "黑风林边的听风石可以印证融会。要到十级、心法五层、心性十六，还要在石上把筋骨和气接过一次。",
    proveLead: "听风石上的风还是两路。融会要在这里接上。等级不到十、心法不到五层、心性不到十六，接了也不算。",
    again: "石头还在接风。这一境你已经试过。",
    lead: "黑风林边的石头被风打出一层湿痕。外家的筋骨和内里的一口气，以前各走各的，在这里能试着接上。接不上，气会逆一点。",
    choices: [
      { id: "join", label: "让筋骨接上气", prove: true, check: { stat: "will", dc: 12 }, text: "风从石面走进肩里。筋骨和气接到一处，你出拳时不用再分两次。", failText: "你接早了。气在肩里逆了一下，你不得不停手。这就是融会没接上的样子。", effects: { potential: 10, prof: { nei: 3 } }, fail: { potential: 3, deviation: 2, hp: -10 }, insight: "外家和内里接到一处，才叫融会。" },
      { id: "listen", label: "只听风", text: "你坐在石侧，只听风怎么打。没有硬接，也听见了它们原来是两路。", effects: { potential: 4 }, insight: "还没接上。可你听清了它们是两路。" }
    ]
  },
  {
    id: "dengtang",
    realm: 3,
    place: "slope",
    name: "认兵石",
    tag: "登堂",
    seen: "坡上的石头刻着几种兵器的空形。",
    pointer: "官道北坡的认兵石可以印证登堂。信物之外，还要在石上认过自己的兵器。",
    proveLead: "石上的空形还空着。登堂之前，要在这里认一次自己的兵器。信物不在身上，认了也不算印证。",
    again: "空形还在石上。你这一境已经认过。",
    lead: "官道北坡的石上刻着刀、剑、拳的空形。登堂以后，拿错的那一下费的不是招，是整口气。",
    choices: [
      { id: "own", label: "只认自己的兵器", prove: true, text: "你只在自己惯用的那一形上停住。别的空形看过，没有去填。", effects: { potential: 8, prof: { weapon: 3 } }, insight: "登堂认的是自己的兵器，不是所有兵器。" },
      { id: "all", label: "每种都摸一下", prove: true, text: "你把三种空形都走了一遍。手熟了一点，气也散掉一截。", effects: { potential: 6, prof: { weapon: 2, fist: 2 }, hp: -8 }, insight: "什么都摸，气就散。登堂不是这样省的。" }
    ]
  },
  {
    id: "pojing",
    realm: 4,
    place: "ravine",
    name: "意气缝",
    tag: "破境",
    seen: "壑边裂着一条细缝，里面有风。",
    pointer: "边关废壑的意气缝可以印证破境。丹药之外，还要把意送进去一次。送偏了，走火会比入门时重。",
    proveLead: "缝里的风比外面冷。破境要在这里把意送进去一次。破境丹不在身上，送了也不算印证。",
    again: "缝还在。这一境的风你已经试过。",
    lead: "废壑边上裂开一条细缝。意走到的地方，气才肯去。缝里的风比外面冷，送偏了会整股逆回来。",
    choices: [
      { id: "send", label: "把意送进缝里", prove: true, check: { stat: "will", dc: 16 }, text: "意先到，气跟着走进缝里。你退出来的时候，不必再把气推着跑。", failText: "意没有走到，气自己挤了进去，又整股逆回来。这一下比入门时的走火重。", effects: { potential: 14, prof: { nei: 4 } }, fail: { potential: 2, deviation: 4, hp: -18 }, insight: "破境是意先到，气才肯去。" },
      { id: "watch", label: "站在缝外看", text: "你站在缝外。风从里面出来，打在脸上，你没有把意送进去。", effects: { potential: 5 }, insight: "缝外也能看见。这一境你还没走进去。" }
    ]
  },
  {
    id: "zongshi",
    realm: 5,
    place: "sanctum",
    name: "无名处",
    tag: "宗师",
    seen: "石室更深的暗处没有字。守陵人仍在，不必打。",
    pointer: "九玄石室深处可以印证宗师。残页之外，还要在无名处把那件事做完，或亲自放下。守陵人不会因此动手。",
    proveLead: "暗处没有字。宗师这一境，要在这里把那件事做完，或亲自放下。残页不在身上，做了也不算印证。",
    again: "暗处还在。这件事你已经做过，或已经放下。",
    lead: "石壁的字到这里就没了。暗处没有名字。你这些年忍过的、让过的、不该出的那一掌，可以在这里合成一件事，也可以就这样放下。守陵人在更暗的地方，没有出手。",
    choices: [
      { id: "do", label: "把那件事做完", prove: true, text: "你没有出那一掌。事情还是做完了。做完以后，没有人来贺，你自己知道。", effects: { potential: 16, prof: { nei: 4 } }, insight: "宗师这一件事没有名字，可你做得成。" },
      { id: "leave", label: "不做也行", prove: true, text: "你从暗处退出来。事情还散着。路没有因此断。", effects: { potential: 4 }, insight: "不做也行。这件事不逼你。" }
    ]
  }
];

JH.SECT_WAY = {
  chanwu: {
    way: "苦要自己受完。桩稳了，拳才有地方落。",
    rite: "慧空禅师让你在桩前站到腿抖。钟敲过三遍，他才点头，收你做弟子。",
    rule: "苦要自己受完。没有受完，不许问下一招。"
  },
  qingwei: {
    way: "以静制动。对方不动，你也不抢。",
    rite: "玄清道长与你推了三手。你每一下都想抢，都被化开。他这才允你入门。",
    rule: "对方不动，你也不动。劲来了，再还给他。"
  },
  jianyue: {
    way: "剑可以险，心不能乱。心乱的那一剑，不算数。",
    rite: "沈孤崖把剑放在你掌心，让你先听剑，再看崖。你听完，他才让你拜。",
    rule: "剑可以险，心不能乱。心乱的那一剑，不算剑岳门的剑。"
  },
  yunyou: {
    way: "该帮的人先帮。掌可以后砸，义气不能后补。",
    rite: "洪铁掌在石锁上拍了一掌，又把一碗酒推到你面前。你接了，这门就算进了。",
    rule: "该帮的人，先帮。掌可以后砸，义气不能后补。"
  },
  youling: {
    way: "话少，气要静。静不住，寒就入脉。",
    rite: "冷无痕把你带到寒玉榻边，没有说话，只让你坐下。你坐住了，她才点头。",
    rule: "话少。气要静。静不住的人，寒玉会把他送出去。"
  },
  duzhao: {
    way: "先问这一口毒对你有没有好处。有好处再炼，炼了就要受反噬。",
    rite: "万蛊子看了你的脉，笑了一下，把一只小鼎转到你面前。你没有躲，他便收了你。",
    rule: "先问这一口毒对你有没有好处。有好处再炼。炼了，就要受它的反噬。"
  },
  liehuo: {
    way: "心里想要的，嘴里照实说。装出来的正派，火里待不久。",
    rite: "焰无极让你当着众人说，你为什么要进这扇门。你说完，火堆才让开一条路。",
    rule: "心里想要的，嘴里就照实说。装正派的人，火里待不久。"
  },
  biyu: {
    way: "先看位置，再动手。看不懂的局，不许硬破。",
    rite: "沈碧落吹了一声箫，问你听见的是音，还是阵。你答得出来，她才让你留下。",
    rule: "先看位置，再动手。看不懂的局，不许硬破。"
  },
  yunhe: {
    way: "路可以慢。心若被拴住，轻功也是重的。",
    rite: "鹤无尘在谷口等你，不考你的拳，只问你今天心静不静。你答了，他便带你进去。",
    rule: "路可以慢。心若被名利拴住，轻功也是重的。"
  },
  jinding: {
    way: "能不伤人，就不伤。要斩的时候，不许手软。",
    rite: "静念师太让你先对一盏灯行礼，再拔剑。礼完了，她才允你住下。",
    rule: "能不伤人，就不伤。要斩的时候，不许手软。"
  }
};

JH.WANDER_WAY = [
  "先站桩，再出拳。桩不稳，拳是空的。",
  "外练筋骨，内练一口气。两样分开练，都长不大。",
  "兵器不顺手，就先放下。硬用，费的是自己的气。",
  "以意导气。意乱了，气不会听你的。",
  "心浮的时候别坐死。再坐，就容易走火。"
];

JH.REALM_REQ = [
  null,
  { level: 4, nei: 2, will: 10 },
  { level: 10, nei: 5, will: 16 },
  { level: 13, nei: 6, will: 18, item: "token" },
  { level: 18, nei: 8, will: 22, item: "pill" },
  { level: 24, nei: 10, will: 26, item: "page" }
];

JH.STAGES = [
  { id: 1, name: "入门", img: "img/stage-1.jpg" },
  { id: 2, name: "小成", img: "img/stage-2.jpg" },
  { id: 3, name: "融会", img: "img/stage-3.jpg" },
  { id: 4, name: "登堂", img: "img/stage-4.jpg" },
  { id: 5, name: "破境", img: "img/stage-5.jpg" },
  { id: 6, name: "宗师", img: "img/stage-6.jpg" }
];

JH.TIME_NAMES = ["清晨", "正午", "黄昏", "深夜"];

JH.SECT_STYLE = {
  chanwu: { name: "金身", blurb: "挨打时收回一点气血。打兽更有进境。", taken: 0.88, healOnHurt: 4, beastExp: 1.25 },
  yunyou: { name: "猛掌", blurb: "运功更重，也震自己。打人多得铜钱。", skill: 1.3, skillHp: 5, humanCopper: 1.5 },
  jianyue: { name: "险锋", blurb: "对方气血不满时，剑伤更深。自己也更脆。", wounded: 0.35, taken: 1.12 },
  qingwei: { name: "卸劲", blurb: "来劲更轻，内息会倒回一点。", taken: 0.84, mpOnHit: 3 },
  youling: { name: "冷剑", blurb: "身法更高。身上有寒气时，挨打更疼。", dodge: 0.05, coldHurt: true },
  duzhao: { name: "蚀", blurb: "运功容易让对方中毒。", poisonOnSkill: 0.5 },
  liehuo: { name: "炽", blurb: "运功带着灼伤，打得更狠。", skill: 1.18, burn: 4 },
  biyu: { name: "阵", blurb: "你看穿一截防御。", ignoreDef: 0.4 },
  yunhe: { name: "轻", blurb: "更好闪。心境好的时候，也更准。", dodge: 0.05, moodHit: true },
  jinding: { name: "决", blurb: "心定就打得准。破戒则钝一截。", cleanHit: 0.06 }
};

JH.TRAITS = {
  meng: { name: "手沉", line: "攻击 +2。这一世都在。" },
  hou: { name: "厚皮", line: "防御 +3。这一世都在。" },
  qing: { name: "脚轻", line: "身法 +2。这一世都在。" },
  yao: { name: "药香", line: "每场胜利回复一点气血。" },
  tan: { name: "眼尖", line: "赢了多得一点铜钱。" }
};

/** Entry thresholds. switchAdd raises every number when leaving one sect for another. */
JH.JOIN = {
  yunyou: { str: 11, fist: 12, switchAdd: 4, blurb: "帮里先看你肯不肯把力气砸实。" },
  chanwu: { str: 12, con: 11, fist: 16, switchAdd: 4, blurb: "拳架要稳，根骨要受得住桩。" },
  qingwei: { int: 13, will: 12, nei: 16, weapon: 12, switchAdd: 4, blurb: "内息不顺，推手就无从谈起。" },
  jianyue: { agi: 12, int: 12, weapon: 26, switchAdd: 5, blurb: "兵器要熟，步子要灵。" },
  youling: { agi: 13, will: 12, qing: 20, switchAdd: 5, blurb: "身法轻、轻功熟，才进得了寒居。" },
  biyu: { int: 15, nei: 18, switchAdd: 6, blurb: "悟性不够，阵图与箫都是白看。" },
  yunhe: { agi: 13, will: 13, qing: 16, nei: 12, switchAdd: 5, blurb: "心要静，步要轻，纳息也要有底子。" },
  jinding: { will: 15, weapon: 18, rep: 6, switchAdd: 6, blurb: "心性要定，剑也要练过，声望不能差。" },
  duzhao: { int: 11, nei: 8, trial: "trial-bug", trialName: "沼边毒虫", switchAdd: 4, blurb: "数字不苛，可要敢把试炼的毒接下来。" },
  liehuo: { str: 12, will: 9, trial: "trial-guard", trialName: "外坛弟子", switchAdd: 4, blurb: "力道够用就行，门却要用打来开。" }
};

JH.BEAST_LOGS = {
  atk: [
    "你侧身让过{foe}的扑击，掌缘切在它颈侧。",
    "你沉肩撞上{foe}的前胸，它的爪子在空里抓了一下。",
    "你趁{foe}前爪落地的空档，一记砸在它肩骨上。",
    "兽毛贴着你的腕擦过去，你这一下结结实实打进{foe}的扑势里。"
  ],
  skill: [
    "你把劲送进{foe}的扑势里，它四爪一软。",
    "这一记正打在{foe}张嘴的时候，牙关撞在一起。",
    "你顺着{foe}扑来的势把劲送到底，它后腿一软。"
  ],
  skillHigh: [
    "劲从脚底起来，{foe}整条身子被你送出去。",
    "这一下又沉又整，{foe}的扑势被你从中间砸断。"
  ],
  miss: [
    "{foe}矮身滑过，只被掌风掀起一层毛。",
    "你这一下打在它刚离开的土上，{foe}已经从侧面绕开。"
  ],
  dodge: [
    "你让过{foe}的爪，衣襟只擦破一线。",
    "{foe}的牙合在你肩前一寸，你侧步让开，腥气还在。"
  ],
  hurt: [
    "{foe}的爪子挂过你的肩，血热了一下。",
    "{foe}一头撞在你胸口，你闷哼着退了半步。",
    "兽爪撕开衣料，{foe}的重量跟着压上来。"
  ]
};

JH.WANDER_LOGS = {
  atk: [
    "你抡出一记朴实的攻势，打在{foe}身上。",
    "你踏步上前，刀或拳落在{foe}的空档上。",
    "你屏住气，把这一下送实了，{foe}被逼退半步。"
  ],
  skill: [
    "你还没有成套的武功，只能把力气再集中一分。",
    "你照着自己会的那两下又打了一遍，{foe}吃了这记。"
  ],
  skillHigh: [
    "你把吃奶的力气都用上了，这一下打得{foe}晃了晃。"
  ],
  miss: [
    "你这一下打空了，{foe}从旁边让了过去。",
    "步伐还生，你扑了个空。"
  ],
  dodge: [
    "你侧身让过{foe}的扑击，只被带起一点衣角。",
    "{foe}打过来，你连退两步，总算没被打中。"
  ],
  hurt: [
    "{foe}一击打在你身上，你闷哼一声。",
    "你招架不及，被{foe}带得气血一荡。"
  ]
};
