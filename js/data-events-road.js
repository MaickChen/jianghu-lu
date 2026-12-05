var JH = globalThis.JH || (globalThis.JH = {});
JH.EVENTS = JH.EVENTS || [];

(function () {
  function L(e) { e.pool = "life"; JH.EVENTS.push(e); }
  function P(e) { e.pool = "practice"; e.phase = ["practice"]; JH.EVENTS.push(e); }
  function C(e) { e.pool = "combat"; JH.EVENTS.push(e); }
  function O(w, text, effects) { return { w: w, text: text, effects: effects || {} }; }

  L({
    id: "l-cart", once: true, when: ["travel"], placeTags: ["road"], weight: 3, cooldown: 2,
    title: "翻了的货车",
    text: ["官道窄处横着一辆翻倒的货车，轮子还在空转。", "赶车的汉子腿压在车辕下，朝你喊了一声。", "帮他抬，还是趁乱拿走车边那只木箱，只能选一个。"],
    choices: [
      { id: "lift", label: "帮他把车抬开", outcomes: [
        O(100, ["你和他一起把车辕抬起来。他没有钱，只说以后你若路过，他认你。", "腿是肿的，人还活着。"], { enyi: 1, rep: 1, hp: -4 })
      ]},
      { id: "box", label: "拿走那只木箱", outcomes: [
        O(60, ["箱子不重。里面是干粮和一小瓶金创。", "汉子骂了一句，没能追上来。"], { items: [{ id: "yao", n: 1 }], copper: 6, rep: -2 }),
        O(40, ["你刚摸到箱扣，他身边还藏着个人，一棍扫在你肩上。", "箱子没拿走。"], { hp: -12, injury: 1, rep: -1 })
      ]}
    ]
  });

  L({
    id: "l-rain", when: ["travel"], weight: 2, cooldown: 6,
    title: "雨忽然密了",
    text: ["雨没有预兆，一下子密得看不见十步外。", "路边有个破亭，亭里已经挤了两个人。", "挤进去避，还是冒雨赶路。"],
    choices: [
      { id: "shed", label: "进亭避雨", outcomes: [
        O(100, ["亭子漏，可总比淋着强。", "有人分了你半块干饼，没问你姓名。"], { mp: 6, mood: 6, potential: 2 })
      ]},
      { id: "push", label: "冒雨赶路", outcomes: [
        O(55, ["你低着头穿过雨。衣裳湿了，脚程没耽误。"], { prof: { qing: 2 }, cold: 1 }),
        O(45, ["雨里路滑，你摔了一跤，膝盖磕出血。"], { hp: -10, cold: 1 })
      ]}
    ]
  });

  L({
    id: "l-wave", when: ["travel"], placeTags: ["road", "waste"], weight: 3, cooldown: 6,
    title: "路边有人招手",
    text: ["坡下有个人朝你招手，说他的同伴掉进沟里了。", "他的眼神一直在看你腰间，不看沟。", "过去，或者当没听见，继续走。"],
    choices: [
      { id: "go", label: "走过去看", outcomes: [
        O(50, ["沟是空的。他从袖里抽出短刀。", "你退开半步，这一架躲不掉。"], { fight: "bandit", hp: -6 }),
        O(50, ["沟里真有个人，腿折了。你帮着把人拖上来。", "招手的那个谢了你，分给你一点盘缠。"], { copper: 10, rep: 1 })
      ]},
      { id: "pass", label: "不停，走过去", outcomes: [
        O(100, ["你没有回头。身后骂了两句，没有追上来。"], { potential: 1 })
      ]}
    ]
  });

  L({
    id: "l-letter", once: true, when: ["travel", "town"], weight: 3, cooldown: 2,
    title: "没署名的信",
    text: ["一张折好的纸被风贴在你脚边。", "封面没有名字，只有一句：请交到青石镇茶棚。", "你不认识写信的人，也不知道里面写了什么。"],
    choices: [
      { id: "carry", label: "原样送去茶棚", outcomes: [
        O(100, ["茶棚掌柜看了一眼，把信压在茶壶下。", "他没解释，只说这封没头，先替你记着。"], { rep: 2, mp: 8, mood: 4, flag: { k: "letter-carried", v: 1 } })
      ]},
      { id: "open", label: "拆开看", outcomes: [
        O(100, ["信里是一笔没头的账，和一小片能换钱的银屑。", "你把银屑兑成铜钱。送信这件事，就算你自己毁了。"], { copper: 18, rep: -1 })
      ]}
    ]
  });

  L({
    id: "l-well", when: ["town"], weight: 3, cooldown: 6,
    title: "井栏边的争执",
    text: ["两个汉子抢一只水桶，井栏被撞得直响。", "旁边的妇人抱着孩子，不敢上前。", "你要是开口，就得站一边。"],
    choices: [
      { id: "split", label: "让他们轮流打水", check: { stat: "will", dc: 12 },
        success: { text: ["你把桶按在井沿上，谁也没抢走。", "妇人先打了一桶。两个汉子骂骂咧咧，还是让开了。"], effects: { rep: 2, mood: 4 } },
        fail: { text: ["你的话没压住他们。桶砸在你脚背上。"], effects: { hp: -8, rep: -1 } }
      },
      { id: "leave", label: "绕开井台", outcomes: [
        O(100, ["你从另一条巷子走。争执还在后面响。"], { mood: -2 })
      ]}
    ]
  });

  L({
    id: "l-pawn", when: ["town", "shop"], weight: 2, cooldown: 6,
    title: "当铺门口",
    text: ["当铺的伙计拦了你一下，说最近狼皮收得紧。", "他看你肯停步，先塞了几文茶钱，皮的事以后再说。", "收下，还是把皮和这话都留到铁匠那里。"],
    choices: [
      { id: "sell", label: "收下茶钱", outcomes: [
        O(100, ["你把几文铜钱接过来。伙计说明天若有狼皮，价比今天高。"], { copper: 8 })
      ]},
      { id: "keep", label: "皮留着自己用", outcomes: [
        O(100, ["你摇头。伙计没再拦。", "狼皮以后还能拿去铁匠那里。"], { potential: 1 })
      ]}
    ]
  });

  L({
    id: "l-knock", when: ["rest"], weight: 3, cooldown: 6,
    title: "清晨有人敲门",
    text: ["你已经睡到清晨，正要起身，门被敲了三下。", "外面的人说自己走错了房，想讨一口水。天已经亮了。", "开门，还是把门闩上。"],
    choices: [
      { id: "open", label: "开一条缝", outcomes: [
        O(45, ["是个赶路的女人，只喝了水，留下两文谢你。你记住了她的脸。"], { copper: 2, rep: 1, flag: { k: "met-nightwoman", v: 1 } }),
        O(55, ["缝一开，一只手就来摸你枕边的钱袋。", "你把门撞上。天亮了，人跑得很快，你还是记住了那只手。"], { hp: -10, copper: -6, flag: { k: "met-nightwoman", v: 1 } })
      ]},
      { id: "bar", label: "闩死，不理", outcomes: [
        O(100, ["敲门声又响了两下，然后走了。", "清晨的院子里只剩你自己。"], { mood: -2, mp: 4 })
      ]}
    ]
  });

  L({
    id: "l-dream", once: true, when: ["rest"], weight: 2, cooldown: 2,
    title: "梦里有人喊你",
    text: ["睡到后半夜，你听见有人喊你的名字。", "醒来屋里没有别人。名字是你自己的，声音却不像熟人。", "再睡，还是起来把这口气走一走。"],
    choices: [
      { id: "sleep", label: "接着睡", outcomes: [
        O(100, ["你把被子拉过头顶。天亮时人是够的，那个声音却记得很清。"], { hp: 8, mood: -3 })
      ]},
      { id: "walk", label: "起来走一走", outcomes: [
        O(100, ["你在院子里把那口不稳的气走掉。", "没练成什么，可这一夜没有白过。"], { potential: 6, prof: { nei: 2 } })
      ]}
    ]
  });

  L({
    id: "l-haggle", when: ["shop"], weight: 3, cooldown: 6,
    title: "柜上压着旧物",
    text: ["柜台上压着一件没标价的旧东西，伙计说是早上有人抵账留下的。", "他看你不像熟客，报价比平时低一截。", "买，还是当没看见。"],
    choices: [
      { id: "buy", label: "按他说的价买下", outcomes: [
        O(70, ["你摸出铜钱。伙计把一只小瓶子推过来，是金创。"], { copper: -8, items: [{ id: "yao", n: 1 }] }),
        O(30, ["你铜钱不够，或者价一出口他又改口。", "最后什么也没换成，只耽误了一会儿。"], { mood: -2 })
      ]},
      { id: "no", label: "不买", outcomes: [
        O(100, ["你说再看看。伙计把旧物收进柜台底下。"], {})
      ]}
    ]
  });

  L({
    id: "l-purse", when: ["shop", "town"], weight: 2, cooldown: 6,
    title: "钱袋被人碰了一下",
    text: ["你站在柜台前，腰间的钱袋被人碰了一下。", "回头看，是个瘦少年，手里什么都没有。", "抓住他，还是假装没发觉。"],
    choices: [
      { id: "hold", label: "抓住他的手腕", check: { stat: "agi", dc: 12 },
        success: { text: ["你扣住他的时候，他袖里掉出你的几文钱。", "掌柜喝了一声，少年把钱放下跑了。"], effects: { rep: 1 } },
        fail: { text: ["你慢了半拍。钱袋轻了一截，人已经挤进巷子。"], effects: { copper: -8 } }
      },
      { id: "ignore", label: "不去声张", outcomes: [
        O(100, ["你把钱袋按紧，继续买你的东西。", "少年看了你一眼，没再靠近。"], { mood: 2 })
      ]}
    ]
  });

  L({
    id: "l-senior", once: true, when: ["join"], weight: 4, cooldown: 1,
    title: "师兄塞来一句话",
    text: ["拜师的礼刚完，一个师兄把你拉到廊外。", "他说：门里的规矩是活的，师父面前的那一套，路上不一定管用。", "你听不听，他都已经说了。"],
    choices: [
      { id: "hear", label: "听他把话说完", outcomes: [
        O(100, ["他只补了一句：出门先看对方想要什么，再出手。", "这句话比入门的套话有用。"], { potential: 4, mood: 4 })
      ]},
      { id: "shrug", label: "说你自己会看", outcomes: [
        O(100, ["师兄耸耸肩，没再留你。", "你少听了一句，也少欠了一个人情。"], { rep: 1 })
      ]}
    ]
  });

  L({
    id: "l-extra", when: ["errand"], needTurnin: true, weight: 3, cooldown: 5,
    title: "交差时多塞了一把钱",
    text: ["事情了了，对方数铜钱的时候多推过来一小把。", "他说这是辛苦，不必写在账上。", "收，还是把多的推回去。"],
    choices: [
      { id: "take", label: "收下", outcomes: [
        O(100, ["你把多出来的铜钱收进袋里。", "对方笑了笑，像是记住了你肯收。"], { copper: 12, rep: -1 })
      ]},
      { id: "back", label: "多的退回去", outcomes: [
        O(100, ["你只拿说好的那一份。", "对方愣了一下，随后点头，声望悄悄高了一点。"], { rep: 2 })
      ]}
    ]
  });

  L({
    id: "l-cut", when: ["talk", "town"], weight: 2, cooldown: 6,
    title: "话没说完",
    text: ["你正跟人说话，巷口忽然有人高声喊抓贼。", "说话的人停住了，看着你，等你决定要不要丢下这场谈话。", "追出去，还是把眼前这句说完。"],
    choices: [
      { id: "chase", label: "追到巷口", outcomes: [
        O(60, ["贼已经跑远。你在墙根捡到一只掉落的钱袋，里面还有几文。"], { copper: 9 }),
        O(40, ["你追进巷子，脚底一滑，什么也没追上。"], { hp: -6 })
      ]},
      { id: "stay", label: "把话说完", outcomes: [
        O(100, ["喊声远了。你面前这个人把没说完的半句补完，对你点了点头。"], { rep: 1, potential: 2 })
      ]}
    ]
  });

  L({
    id: "l-ferry", when: ["travel"], placeTags: ["water"], weight: 3, cooldown: 6,
    title: "渡口少了一条船",
    text: ["渡口只剩一条小船，船夫说今天的价比平时高。", "对岸看得到，水却不浅。", "付钱过河，或者沿着岸再走一截。"],
    choices: [
      { id: "pay", label: "付钱上船", outcomes: [
        O(100, ["船夫收了铜钱，把你送到对岸。", "这一程省了脚力。"], { copper: -6, mp: 4 })
      ]},
      { id: "walk", label: "沿岸走", outcomes: [
        O(50, ["你找到一处浅滩，鞋湿了，人过去了。"], { prof: { qing: 2 }, hp: -4 }),
        O(50, ["岸边的泥比看起来深。你费了不少力气才拔出脚。"], { hp: -8, mp: -6 })
      ]}
    ]
  });

  L({
    id: "l-night", when: ["town"], time: 3, weight: 3, cooldown: 6,
    title: "更夫拦住你",
    text: ["夜里的镇上不静。更夫把灯笼照到你脸上，问你从哪条路来。", "他说最近有人装成熟客，专偷客栈的马。", "你答他，还是丢两文让他把灯移开。"],
    choices: [
      { id: "answer", label: "说你住店", outcomes: [
        O(100, ["更夫听完，把灯笼放低。", "他告诉你西巷今晚不要去，那里刚打过一架。"], { rep: 1, potential: 2 })
      ]},
      { id: "coin", label: "丢两文过去", outcomes: [
        O(100, ["他收了钱，灯笼让开。", "你少了一句有用的话。"], { copper: -2 })
      ]}
    ]
  });

  L({
    id: "l-herb", when: ["travel"], placeTags: ["forest", "wild"], weight: 2, cooldown: 6,
    title: "路边有人卖草药",
    text: ["林边坐着个采药的，筐里的草还带着露水。", "他认得出金创能用的那种，开价不高。", "买一株，还是自己进林子找。"],
    choices: [
      { id: "buy", label: "买他一株", outcomes: [
        O(100, ["你付了铜钱，筐里挑出一株还鲜的。他记住了你的脸。"], { copper: -4, items: [{ id: "cao", n: 1 }], flag: { k: "met-herbseller", v: 1 } })
      ]},
      { id: "pick", label: "自己去找", check: { stat: "int", dc: 11 },
        success: { text: ["你在坡后找到两株。采药的看了看，没说你抢他的买卖。他记住了你。"], effects: { items: [{ id: "cao", n: 1 }], prof: { qing: 1 }, flag: { k: "met-herbseller", v: 1 } } },
        fail: { text: ["你找错了叶子，手背被刺了一下，什么也没带回来。"], effects: { hp: -6 } }
      }
    ]
  });

  L({
    id: "l-back", once: true, when: ["travel"], placeTags: ["waste", "fort", "ravine"], minRealm: 1, weight: 3, cooldown: 2,
    title: "有人从北面回头",
    text: ["北面的路上有个人停下来回头看你，像是在判断你走不走得动。", "他肩上有旧伤，嘴里说再往北就不是逛的地方。", "问他一句，还是点头走过。"],
    choices: [
      { id: "ask", label: "问他北面有什么", outcomes: [
        O(100, ["他说：风比人利，甲比人旧。看一眼可以，别把命留下。", "你把这句话记下了。"], { potential: 5, rep: 1 })
      ]},
      { id: "nod", label: "点头走过", outcomes: [
        O(100, ["你没有多问。他让开半步，不再看你。"], { prof: { qing: 1 } })
      ]}
    ]
  });

  P({
    id: "p-ink", once: true, weight: 3, cooldown: 2,
    title: "砚台冻住了",
    text: ["你面前的砚台结了一层薄冰，笔尖点不下去。", "这不是功课上写着的难处，只是天气。", "把砚台暖开再写，还是放下笔，改去活动手脚。"],
    choices: [
      { id: "warm", label: "先把砚台暖开", outcomes: [
        O(100, ["你把砚台捧在掌心，冰化得很慢。", "字没写多少，内息倒是静的。"], { potential: 5, prof: { nei: 3 } })
      ]},
      { id: "move", label: "放下笔去活动", outcomes: [
        O(100, ["你在院里把僵掉的手脚打开。", "这一坐不算完整，拳脚却实了一点。"], { potential: 4, prof: { fist: 3 } })
      ]}
    ]
  });

  P({
    id: "p-echo", weight: 2, cooldown: 6,
    title: "对面山应了一声",
    text: ["你呼出的那口气，对面山上像是应了一声。", "也许只是风。也许有人在学你。", "再呼一次听真假，还是当没听见，继续练。"],
    choices: [
      { id: "again", label: "再呼一次", outcomes: [
        O(50, ["这次没有应声。你知道刚才是风，心定了。"], { potential: 6, prof: { nei: 2 } }),
        O(50, ["应声比你的气更长。你停了一停，没有追出去。"], { potential: 3, mood: -2 })
      ]},
      { id: "keep", label: "继续练", outcomes: [
        O(100, ["你没有抬头。该走的架子还是走完了。"], { potential: 5, prof: { weapon: 2 } })
      ]}
    ]
  });

  P({
    id: "p-mat", once: true, weight: 3, cooldown: 2,
    title: "蒲团底下有一枚铜钱",
    text: ["你把蒲团掀起来透气，底下压着一枚铜钱，和一张没写完的纸条。", "纸条只剩两个字：别坐死。", "铜钱可以拿走。纸条的意思，你自己懂。"],
    choices: [
      { id: "take", label: "拿走铜钱", outcomes: [
        O(100, ["铜钱是热的，像刚有人放下。", "你把蒲团铺回去，没有再坐死。"], { copper: 8, potential: 3 })
      ]},
      { id: "leave", label: "原样盖上", outcomes: [
        O(100, ["你把铜钱留在原处。", "这一坐你时时记得身下有个东西，劲反而散不开。"], { potential: 6, prof: { nei: 2 } })
      ]}
    ]
  });

  P({
    id: "p-watch", early: true, weight: 2, cooldown: 6,
    title: "有个孩子在看你练",
    text: ["墙头上趴着一个孩子，看你把同一招又走了一遍。", "他忽然说：你的脚每次都歪一点。", "你听他的，还是让他下去。"],
    choices: [
      { id: "listen", label: "按他说的改一改", outcomes: [
        O(70, ["你把脚收回来半寸。这一下确实更稳。", "孩子满意地哼了一声，跑了。"], { potential: 6, prof: { fist: 2, weapon: 2 } }),
        O(30, ["你改得太过，架子散了。孩子自己也说不准。"], { potential: 2 })
      ]},
      { id: "down", label: "让他下去", outcomes: [
        O(100, ["孩子吐了吐舌头，从墙头消失。", "院子安静了，你照旧练完。"], { potential: 4 })
      ]}
    ]
  });

  C({
    id: "c-bird", phase: ["mid"], weight: 2, cooldown: 5,
    title: "一只鸟扑进战团",
    text: ["一只受惊的鸟忽然扑进你们中间，翅膀扇得人睁不开眼。", "{foe}也偏了一下头。", "趁这一下抢攻，还是先护住自己的眼睛。"],
    choices: [
      { id: "rush", label: "趁乱抢攻", outcomes: [
        O(60, ["你在羽毛里找到{foe}的空门，这一下又快又重。"], { enemyHp: -16 }),
        O(40, ["你看不清，这一击打在空处，自己的肩先露了出来。"], { hp: -8 })
      ]},
      { id: "cover", label: "先护住眼", outcomes: [
        O(100, ["你抬袖挡住。鸟飞走之后，你比{foe}先站稳。"], { buff: { id: "steady", name: "站稳", battles: 1, hit: 0.06 } })
      ]}
    ]
  });

  C({
    id: "c-name", phase: ["before"], weight: 2, cooldown: 6,
    title: "对方忽然喊了一个名字",
    text: ["还没交手，{foe}忽然喊了一个名字，不是你的。", "它像是把你认成了别人，手上的劲也因此犹豫。", "顺着这个错认逼上去，还是报上自己的名字。"],
    choices: [
      { id: "use", label: "顺着它的错认", outcomes: [
        O(65, ["你没有纠正。{foe}晚了半拍，你的第一击已经到了。"], { enemyHp: -14, exp: 4 }),
        O(35, ["它很快发现不是那个人，羞恼之下攻得更狠。"], { hp: -10 })
      ]},
      { id: "name", label: "报上自己的名字", outcomes: [
        O(100, ["你把名字说清楚。{foe}的犹豫没了，这一场回到该有的样子。", "你没有占那个便宜。"], { rep: 1, potential: 2 })
      ]}
    ]
  });

  C({
    id: "c-sand", phase: ["mid"], placeTags: ["road", "waste", "wild"], weight: 2, cooldown: 5,
    title: "坡上扔下一把沙",
    text: ["坡上忽然有人扔下一把沙，不偏不倚撒在你们中间。", "看不清是帮你还是帮{foe}。", "闭眼硬冲，还是侧开，等沙落下。"],
    choices: [
      { id: "charge", label: "闭眼硬冲", outcomes: [
        O(45, ["沙过去的时候你已经贴到{foe}身前，它没能格开。"], { enemyHp: -18 }),
        O(55, ["沙进了你的眼睛。这一冲又盲又慢。"], { hp: -12 })
      ]},
      { id: "side", label: "侧开再打", outcomes: [
        O(100, ["你让过那把沙。坡上的人没有再扔第二把。", "立场清楚了：这一架还是你们两个的。"], { prof: { qing: 2 } })
      ]}
    ]
  });

  C({
    id: "c-cord", phase: ["before", "mid"], weight: 2, cooldown: 5,
    title: "脚边有一截断绳",
    text: ["你的脚边有一截断绳，像是谁刚才没套住。", "{foe}的攻势正冲过来，绳子就在你能勾到的地方。", "用绳子绊它，还是不碰这件来路不明的东西。"],
    choices: [
      { id: "trip", label: "用绳子绊它", check: { stat: "agi", dc: 13 },
        success: { text: ["你把绳子一拉，{foe}的前脚被绊住，攻势断了一截。"], effects: { enemyHp: -12, buff: { id: "trip", name: "绊住", battles: 1, dmgMul: 0.06 } } },
        fail: { text: ["绳子缠住的是你自己的脚踝。你先乱了一步。"], effects: { hp: -8 } }
      },
      { id: "ignore", label: "不去碰绳子", outcomes: [
        O(100, ["你迈过那截绳子，只接{foe}的招。", "没有借外物，这一下你自己心里有数。"], { potential: 2 })
      ]}
    ]
  });

  L({
    id: "l-letter-again", once: true, needFlag: "letter-carried", when: ["town", "talk"], weight: 4, cooldown: 2,
    title: "那封没头的信还在",
    text: ["茶棚掌柜又看见你，从茶壶下抽出那封没头的信。", "纸还是那一张，没有新的名字。", "你若已经卷进了谁的事，这封信也许只是旁证。"],
    choices: [
      { id: "keep", label: "让他继续压着", outcomes: [
        O(100, ["掌柜把信推回去。「不是你的主线。谁的事，谁自己认。」"], { rep: 1 })
      ]},
      { id: "ask", label: "问他像谁的", outcomes: [
        O(100, ["他想了想：「边关的，或是一个走散的贵介。你认识谁，就自己对。」"], { potential: 2 })
      ]}
    ]
  });

  L({
    id: "l-herb-again", once: true, needFlag: "met-herbseller", when: ["travel"], placeTags: ["forest", "wild"], weight: 4, cooldown: 2,
    title: "卖草药的人还在",
    text: ["林边还是那个采药的，筐里的露水干了。", "他认出你，没有重新开价。", "上次的买卖还算数，他只是还在这条路上。"],
    choices: [
      { id: "nod", label: "打个招呼", outcomes: [
        O(100, ["他点头，让出半步。「还是那筐草。你不用再当我是陌生人。」"], { mood: 2 })
      ]},
      { id: "pass", label: "路过不停", outcomes: [
        O(100, ["你没有停。他也不追。这条路上的人，记性比你想的长。"], { prof: { qing: 1 } })
      ]}
    ]
  });

  L({
    id: "l-woman-again", once: true, needFlag: "met-nightwoman", when: ["town"], weight: 4, cooldown: 2,
    title: "清晨见过的那个人",
    text: ["镇上的早晨，你看见那个敲过门讨水的人。", "她认出你，只点了点头，没有再伸手。", "上次是客栈的门，这次是街上。同一个人。"],
    choices: [
      { id: "nod", label: "点头过去", outcomes: [
        O(100, ["你们都没有再说话。这件事就停在一个点头上。"], { rep: 1 })
      ]},
      { id: "ask", label: "问她还走不走", outcomes: [
        O(100, ["她说还要赶路。不是来找你的，也不是来报恩的。"], { potential: 1 })
      ]}
    ]
  });

  L({
    id: "l-hs-way", thread: "helianshuo", minBeat: 1, maxBeat: 1, when: ["travel"], placeTags: ["road", "slope"], weight: 5, cooldown: 4,
    title: "有人说起废垒",
    text: ["北坡上有个脚夫歇担子，听见你问路。", "他说废垒不在官道这一头。北渡过去，荒原往东，旗杆还在。", "你身上若有赫连朔的话，就是往那边送。"],
    choices: [
      { id: "thanks", label: "记下这条路", outcomes: [
        O(100, ["你记下了：北坡，北渡，荒原东。伤兵在旗杆下。"], { potential: 1 })
      ]},
      { id: "later", label: "以后再说", outcomes: [
        O(100, ["你没有立刻走。话还在身上，路也还在。"], {})
      ]}
    ]
  });

  L({
    id: "l-jx-jade", thread: "jiangxian", minBeat: 1, maxBeat: 1, unlessFlag: "jade-from-bandit", when: ["travel"], placeTags: ["road"], weight: 5, cooldown: 4,
    title: "坡下那伙人",
    text: ["官道坡下有人横着刀，腰里别着一块温玉，不像他们的东西。", "江小闲说的就是这块。打跑一个，玉就能还。", "你也可以绕开。这不是你的出身。"],
    choices: [
      { id: "look", label: "看清他们", outcomes: [
        O(100, ["人就在官道上，不必再找别的山。玉在他们腰里。"], { potential: 1 })
      ]},
      { id: "pass", label: "先绕开", outcomes: [
        O(100, ["你绕开了。江小闲还在镇上等，你也可以不再管。"], {})
      ]}
    ]
  });
})();
