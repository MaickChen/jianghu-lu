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
        O(100, ["你和他一起把车辕抬起来。他没有钱，只说以后你若路过，他认你。", "腿是肿的，人还活着。"], { enyi: 1, rep: 1, hp: -4, flag: { k: "helped-carter", v: 1 } })
      ]},
      { id: "box", label: "拿走那只木箱", outcomes: [
        O(60, ["箱子不重。里面是干粮和一小瓶金创。", "汉子骂了一句，没能追上来。这条官道，他会记得你。"], { items: [{ id: "yao", n: 1 }], copper: 6, rep: -2, mark: ["stole-cart", "road-hot"] }),
        O(40, ["你刚摸到箱扣，他身边还藏着个人，一棍扫在你肩上。", "箱子没拿走。"], { hp: -12, injury: 1, rep: -1, luck: -1 })
      ]}
    ]
  });

  L({
    id: "l-rain", when: ["travel"], placeTags: ["road"], weight: 2, cooldown: 6,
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
        O(50, ["沟是空的。他从袖里抽出短刀。", "你退开半步，这一架躲不掉。"], { fight: "bandit", hp: -6, luck: -1 }),
        O(50, ["沟里真有个人，腿折了。你帮着把人拖上来。", "招手的那个谢了你，分给你一点盘缠。"], { copper: 10, rep: 1, luck: 1 })
      ]},
      { id: "pass", label: "不停，走过去", outcomes: [
        O(100, ["你没有回头。身后骂了两句，没有追上来。", "路过不是没人看见。"], { pass: "wave", mood: -1 })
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
        O(100, ["你从另一条巷子走。争执还在后面响。抱孩子的人看见了。"], { mood: -2, pass: "well" })
      ]}
    ]
  });

  L({
    id: "l-pawn", when: ["town", "shop"], weight: 2, cooldown: 6,
    title: "铁匠铺门口",
    text: ["铁匠铺的伙计拦了你一下，说最近狼皮收得紧。", "他看你肯停步，先塞了几文茶钱，皮的事以后再说。", "收下，还是把皮和这话都留到铁匠那里。"],
    choices: [
      { id: "sell", label: "收下茶钱", outcomes: [
        O(100, ["你把几文铜钱接过来。伙计说狼皮拿来，铁匠铺一张收 8 文。"], { copper: 8 })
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
        fail: { text: ["你慢了半拍。钱袋轻了一截，人已经挤进巷子。"], effects: { copper: -8, luck: -1 } }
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
        O(100, ["铜钱是热的，像刚有人放下。", "你把蒲团铺回去，没有再坐死。"], { copper: 8, potential: 3, luck: 1 })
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
        O(100, ["他想了想，仍不敢定：「像边关的，或是走散的贵介，或是官家的纸。写信的人，我认不出。」"], { potential: 2 })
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
        O(100, ["你绕开了。江小闲还在镇上等，你也可以不再管。"], { pass: "jade" })
      ]}
    ]
  });

  L({
    id: "l-cart-hunt", once: true, needFlag: "stole-cart", when: ["travel"], placeTags: ["road"], weight: 6, cooldown: 1,
    title: "赶车的人认得你",
    text: ["官道上又横着那辆车。汉子的腿好了些，身边多了两个帮手。", "他指着你：「箱子是你拿走的。」", "赔，打，或者再抢一次。这条路从此不一样。"],
    choices: [
      { id: "pay", label: "把东西赔回去", outcomes: [
        O(100, ["你把铜钱和一句认错放下。帮手让开了半步。", "官道还在，可他们记住你赔过。"], { copper: -18, rep: 2, clearFlag: "road-hot", flag: { k: "cart-paid", v: 1 } })
      ]},
      { id: "fight", label: "不认这笔账", outcomes: [
        O(100, ["帮手抽出短棍。这一架是你自己招来的。"], { fight: "bandit", rep: -1 })
      ]},
      { id: "again", label: "再拿走一样", outcomes: [
        O(100, ["你抢到一只钱袋，人也结下了。往后这条官道见你就拦。"], { copper: 14, rep: -3, mark: "road-wanted" })
      ]}
    ]
  });

  L({
    id: "l-cart-thanks", once: true, needFlag: "helped-carter", when: ["travel", "town"], placeTags: ["road", "town"], weight: 5, cooldown: 1,
    title: "赶车的人还你一碗",
    text: ["上次你抬过的那辆车停在路边。汉子认出你，把一瓶金创和热汤推过来。", "他说没有别的谢法。这条路上，他会给你让一让。", "你若当初抢了箱子，此刻站在这里的就不是他。"],
    choices: [
      { id: "take", label: "接下", outcomes: [
        O(100, ["你收下了。他没有再问你的门派。"], { items: [{ id: "yao", n: 1 }], enyi: 1, mood: 4 })
      ]}
    ]
  });

  L({
    id: "l-passed-rumor", once: true, needFlag: "passed:wave", when: ["town", "talk"], weight: 5, cooldown: 1,
    title: "茶棚说你走过了",
    text: ["茶棚有人压低声音：有个过路的看见事就走。", "官道上有人招手求救，他没有停。说的样子，像是在说你。", "承认，还是当没听见。"],
    choices: [
      { id: "own", label: "承认是你", outcomes: [
        O(100, ["你说那一眼你没有停。茶客看了你一会儿，没有再问。", "这话会跟着你。"], { rep: -1, mood: -2 })
      ]},
      { id: "deny", label: "当没听见", outcomes: [
        O(100, ["你端起碗。传闻没有停，只是换了一张桌子。"], { mood: -3, mark: "cold-name" })
      ]}
    ]
  });

  L({
    id: "l-well-after", once: true, needFlag: "passed:well", when: ["town"], weight: 5, cooldown: 1,
    title: "井台边的人还在",
    text: ["抱孩子的妇人还在井栏边。她看见你，把孩子换到另一边胳膊。", "上次的水桶之争已经散了。她记得你绕开。", "井栏是干的。人还在。"],
    choices: [
      { id: "water", label: "替她打一桶", outcomes: [
        O(100, ["你把水放在她脚边。她点了点头，没有说谢谢，也没有再躲开。"], { rep: 1, enyi: 1, hp: -2 })
      ]},
      { id: "pass", label: "还是绕开", outcomes: [
        O(100, ["你又从另一条巷子走。她没有叫你。镇上多了一句：这人不肯沾事。"], { rep: -1, mark: "cold-name" })
      ]}
    ]
  });

  L({
    id: "l-witness", once: true, when: ["town"], weight: 4, cooldown: 1,
    title: "要你做个见证",
    text: ["镇口有个人拉住你，说禅武院和烈火教在街尾动过手。", "他要你对茶棚说：是禅武的人先拔的棍。你并没有看见。", "伪证能换一笔钱。说实话，另一边的门就会记住你。"],
    choices: [
      { id: "lie", label: "按他说的作证", outcomes: [
        O(100, ["你把没看见的事说成看见了。铜钱是热的。", "茶棚传出去之后，禅武院和金顶庵都不会再当你是过路的。"], { copper: 28, rep: -3, mark: ["side:liehuo", "false-witness"] })
      ]},
      { id: "truth", label: "说你没看见", outcomes: [
        O(100, ["你说你不在场。拉你的人骂了一句，走了。", "烈火教的人后来听说是你不肯圆这个谎。他们的门，不会再为你开。"], { rep: 2, mark: ["side:chanwu", "spoke-truth"] })
      ]},
      { id: "walk", label: "甩开他走", outcomes: [
        O(100, ["你没有作证，也没有拆穿。", "两派都还没恨你。茶棚只说：又一个不肯沾事的。"], { pass: "witness", mood: -1 })
      ]}
    ]
  });

  L({
    id: "l-witness-after", once: true, needFlag: "false-witness", when: ["town"], weight: 6, cooldown: 1,
    title: "伪证传回来了",
    text: ["茶棚的人不再跟你坐一张桌子。", "有人说，禅武院的山门已经知道你的名字。金顶庵的白墙也知道。", "这不是传闻。是你自己说出去的。"],
    choices: [
      { id: "sit", label: "还是坐下", outcomes: [
        O(100, ["你坐下了。没有人给你倒茶。", "门还关着。这句话已经改不回来。"], { mood: -4 })
      ]},
      { id: "leave", label: "离开茶棚", outcomes: [
        O(100, ["你起身。背后没有人追，名字却留下了。"], { rep: -1 })
      ]}
    ]
  });

  L({
    id: "l-debt", once: true, when: ["travel"], placeTags: ["road"], weight: 4, cooldown: 1,
    title: "有人肯先借你一笔",
    text: ["官道边一个灰袍人打开布包，里面是铜钱和一瓶药。", "他说这笔钱不用现在还。禁地边上的炉火会来收。", "拿了，就是欠烈火教的。不拿，你还是过路的。"],
    choices: [
      { id: "take", label: "先拿着", outcomes: [
        O(100, ["铜钱和药都进了行囊。灰袍人只说：炉火记得你。", "这笔债不写在镇上的账上。"], { copper: 36, items: [{ id: "yao", n: 2 }], flag: { k: "debt-liehuo", v: 1 } })
      ]},
      { id: "no", label: "不借", outcomes: [
        O(100, ["你摇头。他把布包系上，没有再跟。"], { rep: 1 })
      ]}
    ]
  });

  L({
    id: "l-debt-due", once: true, needFlag: "debt-liehuo", unlessFlag: "debt-settled", when: ["travel"], placeTags: ["forbid"], weight: 6, cooldown: 1,
    title: "炉火来收债",
    text: ["禁地外围的西边，铜炉还亮着。两个外坛的人认出你。", "他们不谈武功，只谈那笔先拿走的钱。", "还上，赖掉，或者替他们做一件脏事。"],
    choices: [
      { id: "pay", label: "把债还上", outcomes: [
        O(100, ["你把铜钱数给他们。炉火让开一条路。", "这笔账清了。门还没有因此变成你的。"], { copper: -40, rep: 1, flag: { k: "debt-settled", v: 1 }, clearFlag: "debt-liehuo" })
      ]},
      { id: "break", label: "赖掉，并且说出去", outcomes: [
        O(100, ["你说这笔钱是套。他们拔了刀。", "烈火教从此不让你靠近外坛。"], { fight: "rival-fire", rep: -2, mark: ["bar:liehuo"], flag: { k: "debt-settled", v: 1 }, clearFlag: "debt-liehuo" })
      ]},
      { id: "dirty", label: "替他们做一件脏事", outcomes: [
        O(100, ["你按他们的话说了一句假话，指给巡卫一条错路。", "债消了。禅武院和金顶庵若知道，门会关得更死。"], { copper: 12, rep: -4, mark: ["side:liehuo", "night-errand"], flag: { k: "debt-settled", v: 1 }, clearFlag: "debt-liehuo" })
      ]}
    ]
  });

  L({
    id: "l-debt-night", once: true, needFlag: "debt-liehuo", unlessFlag: "debt-settled", when: ["town"], time: 3, timeStrict: true, weight: 6, cooldown: 1,
    title: "夜里有人来收债",
    text: ["青石镇的夜里，客栈门外站着一个灰袍人。镇上仍让他进来。他不进你的门派，只进这笔账。", "炉火不在这里。债在。", "镇门没有关。这笔钱关的是你自己。"],
    choices: [
      { id: "pay", label: "在镇上还清", outcomes: [
        O(100, ["你把铜钱从门缝里递出去。他数完就走。镇还是中立的。"], { copper: -40, flag: { k: "debt-settled", v: 1 }, clearFlag: "debt-liehuo" })
      ]},
      { id: "hide", label: "装睡不应", outcomes: [
        O(100, ["他敲了三下，留下一句：外坛见。", "镇门没有关。你的债还在。"], { mood: -3 })
      ]}
    ]
  });

  L({
    id: "l-raid", once: true, when: ["travel"], placeTags: ["waste"], time: 3, timeStrict: true, weight: 5, cooldown: 1,
    title: "荒原上的夜袭",
    text: ["雁门荒原的夜里，一队人把药箱卸在沼西的风里。箱子上有毒沼宗的记号。", "抢走，这一档他们会记你的脚步。走开，风还是干的。", "这不是白天的狼。是一箱别人的药。"],
    choices: [
      { id: "take", label: "抢走药箱", outcomes: [
        O(100, ["你抱起药箱就走。里面是毒囊和一叠铜钱。", "云游帮若知道，会当你帮他们出了口气。毒沼宗不会。"], { copper: 26, items: [{ id: "poisonbag", n: 1 }, { id: "du", n: 1 }], rep: -2, mark: ["bar:duzhao", "side:yunyou", "night-raid"] })
      ]},
      { id: "leave", label: "不碰箱子", outcomes: [
        O(100, ["你从草里绕开。箱子还在。你没有变成那一队人的仇家。"], { pass: "raid", mood: -1 })
      ]}
    ]
  });

  L({
    id: "l-raid-echo", once: true, needFlag: "night-raid", when: ["travel"], placeTags: ["waste", "poison"], weight: 6, cooldown: 1,
    title: "沼边认得你的脚步",
    text: ["荒原西边的甜腥更近了。有人在草里喊你昨晚的方向。", "药箱已经不在你手里的样子，他们不信。", "寨门不会再当你是过路的。"],
    choices: [
      { id: "stand", label: "站住", outcomes: [
        O(100, ["你站住了。对方没有立刻扑上来，只把路让得更窄。", "再往寨门走，会疼。"], { rep: -1 })
      ]},
      { id: "run", label: "趁夜离开", outcomes: [
        O(100, ["你退回荒原。脚步还是你的。他们已经记住了。"], { prof: { qing: 2 }, mood: -2 })
      ]}
    ]
  });

  L({
    id: "l-town-night", when: ["town"], time: 3, timeStrict: true, placeTags: ["town"], weight: 4, cooldown: 5,
    title: "西市还亮着一盏灯",
    text: ["青石镇夜里大多数门关了。西市敞院的灯还在，有人一下一下砸石锁。", "那是云游帮的夜课，不是客栈的更夫。", "过去看，还是回客栈。"],
    choices: [
      { id: "look", label: "在院门口看一会儿", outcomes: [
        O(70, ["砸掌的人抬头看了你一眼，没有赶你。", "你把那一下沉劲看进眼里。"], { potential: 3, prof: { fist: 1 } }),
        O(30, ["院里的人说今夜不收徒，把门带上了。你只听见最后一掌。"], { potential: 1 })
      ]},
      { id: "back", label: "回客栈", outcomes: [
        O(100, ["你没有进院。灯还亮着，镇还是中立的。"], { mp: 4 })
      ]}
    ]
  });

  L({
    id: "l-waste-night", when: ["travel"], placeTags: ["waste"], time: 3, timeStrict: true, weight: 4, cooldown: 5,
    title: "荒原的夜不是雨",
    text: ["夜里的雁门荒原没有亭子可避。马蹄声从东边来，又远了。", "干土里有一串新的蹄印，比白天的狼踪更直。", "顺着蹄印看，还是贴着草走。"],
    choices: [
      { id: "track", label: "看那串蹄印", check: { stat: "agi", dc: 12 },
        success: { text: ["你在蹄印断掉的地方捡到一只散掉的钱袋。马匪已经走远。"], effects: { copper: 12, prof: { qing: 1 } } },
        fail: { text: ["蹄印把你引到一处低洼。风灌进来，人没见着，寒气先到了。"], effects: { cold: 1, hp: -8 } }
      },
      { id: "grass", label: "贴着草走", outcomes: [
        O(100, ["你不追马。荒原的夜只剩下风。"], { mood: -1 })
      ]}
    ]
  });

  L({
    id: "l-valley-dusk", when: ["travel"], placeTags: ["creek"], time: 2, timeStrict: true, weight: 4, cooldown: 5,
    title: "河谷黄昏有船",
    text: ["黄昏的清溪比正午静。芦苇里泊着一条空船，桨还是湿的。", "岸上有人影一闪，没有叫你。", "这不是官道上的雨亭。"],
    choices: [
      { id: "boat", label: "看看那条船", outcomes: [
        O(55, ["船里有一包没带走的干粮。人已经上岸了。"], { items: [{ id: "cao", n: 1 }], copper: 4 }),
        O(45, ["你刚踏上船板，浅滩里有人拽桨。这一下不像买卖。"], { fight: "pirate", hp: -6 })
      ]},
      { id: "bank", label: "只走岸", outcomes: [
        O(100, ["你没有上船。芦苇里的人影也没有跟出来。"], { pass: "boat" })
      ]}
    ]
  });

  L({
    id: "l-forbid-night", when: ["travel"], placeTags: ["forbid"], time: 3, timeStrict: true, weight: 4, cooldown: 5,
    title: "禁地夜里的炉火",
    text: ["禁地外围的夜里，东边是残石，西边有一星炉火。", "火不是巡卫的灯。巡卫的灯更白。", "往火那边看一眼，还是贴着禁石走。"],
    choices: [
      { id: "fire", label: "往炉火看一眼", outcomes: [
        O(100, ["炉火边上有人影，没有立刻过来。你记住了外坛的位置。", "再往西，就是烈火教的门。"], { potential: 2, flag: { k: "saw-liehuo-fire", v: 1 } })
      ]},
      { id: "stone", label: "贴着禁石走", outcomes: [
        O(100, ["你没有靠近那星火。禁地还是禁地。"], { pass: "fire" })
      ]}
    ]
  });

  L({
    id: "l-led-shade", once: true, unlessFlag: "found-youling", when: ["travel"], placeTags: ["deepwood"], weight: 4, cooldown: 1,
    title: "有人往背阴处走",
    text: ["苍莽林里有个人不打灯，只往背阴的坡上走。他没有回头叫你。", "那条路路口没有牌子。跟着，或者当没看见。", "寒气比林子里更重。"],
    choices: [
      { id: "follow", label: "跟着走", outcomes: [
        O(100, ["坡上的风一下子冷了。石床半埋在土里，寒居没有匾。", "带路的人进门就不见了。你自己站在门口。"], { flag: { k: "found-youling", v: 1 }, go: "youling" })
      ]},
      { id: "stay", label: "不跟", outcomes: [
        O(100, ["你停在有光的地方。那个人没再出来。", "脚印还在。你若自己去看，也许还能找到。"], { pass: "shade" })
      ]}
    ]
  });

  L({
    id: "l-led-mist", once: true, unlessFlag: "found-yunhe", when: ["travel"], placeTags: ["creek"], weight: 4, cooldown: 1,
    title: "雾里有人招手",
    text: ["清溪上游的雾比下游厚。雾里有人招了一下手，又不见了。", "不是水贼的钩子。脚步轻得像不想留印。", "跟着雾走，或者留在看得见芦苇的地方。"],
    choices: [
      { id: "follow", label: "跟着雾走", outcomes: [
        O(100, ["雾开了一线。谷口没有牌子，石上站着一个像要走的人。", "你到了云鹤谷。这地方不写在任何名录上。"], { flag: { k: "found-yunhe", v: 1 }, go: "yunhe" })
      ]},
      { id: "stay", label: "留在芦苇边", outcomes: [
        O(100, ["你没有进雾。鹤羽还可能落在岸上。路不一定只有这一次。"], { pass: "mist" })
      ]}
    ]
  });

  L({
    id: "l-cold-name", once: true, needFlag: "cold-name", when: ["town", "talk"], weight: 4, cooldown: 1,
    title: "你冷漠的传言",
    text: ["茶棚换了一拨人，话还是那句：有个过路的，看见事就走。", "没人要你认。可你再开口，他们会先想起来。", "这句不是今天才有的。是你走过之后留下的。"],
    choices: [
      { id: "hear", label: "听完", outcomes: [
        O(100, ["你听完了。没有人赶你。座位却空出一截。"], { mood: -2 })
      ]},
      { id: "leave", label: "换一张桌子", outcomes: [
        O(100, ["你换到角落。传闻没有跟着碗走，它留在原来的桌上。"], { rep: -1 })
      ]}
    ]
  });

  L({
    id: "l-town-scale", once: true, when: ["town"], placeTags: ["town"], timeNot: 3, timeStrict: true, weight: 5, cooldown: 1,
    title: "药铺的秤歪了",
    text: ["药铺柜台的秤杆歪向一边，学徒压着不让它砸到药斗。", "掌柜腾不出手。街上的人都绕开，像没看见。", "你要是搭一手，这件事会留在柜上。"],
    choices: [
      { id: "hold", label: "帮他把秤扶正", outcomes: [
        O(100, ["你按住秤杆，学徒把砝码归位。药尘沾了你一手。", "掌柜看了你一眼，没说谢，只把你的脸记下了。"], { rep: 1, flag: { k: "town-clerk", v: 1 } })
      ]},
      { id: "pass", label: "当没看见", outcomes: [
        O(100, ["你从柜台外走过去。秤后来还是被扶正了，不是你扶的。"], { mood: -1, pass: "scale" })
      ]}
    ]
  });

  L({
    id: "l-town-scale-back", once: true, needFlag: "town-clerk", when: ["town", "shop"], placeTags: ["town"], weight: 6, cooldown: 1,
    title: "掌柜另眼",
    text: ["药铺掌柜看见你，把一包疗伤散推到柜台边上。", "他不谈上次的秤，只说这包是柜上多出来的。", "拿，或推回去。"],
    choices: [
      { id: "take", label: "收下", outcomes: [
        O(100, ["疗伤散进了行囊。掌柜已经转去招呼下一位。", "镇上的事，有时就停在这一包药上。"], { items: [{ id: "liao", n: 1 }], rep: 1 })
      ]},
      { id: "back", label: "推回去", outcomes: [
        O(100, ["你把药推回去。掌柜点头，没有勉强。脸他还记得。"], { mood: 2 })
      ]}
    ]
  });

  L({
    id: "l-town-iou", once: true, when: ["town"], placeTags: ["town"], timeNot: 3, timeStrict: true, weight: 5, cooldown: 1,
    title: "街口的欠条",
    text: ["街口一个人把一张折好的欠条塞到你手里，说自己不便进客栈。", "条上是客栈的账，名字不是你的。", "送去柜上，或当场还给他。"],
    choices: [
      { id: "carry", label: "送到客栈柜上", outcomes: [
        O(100, ["伙计展开看了一眼，把欠条压在账本下。", "他没问你为什么带这个。柜上从此有你经手的一笔。"], { rep: 1, flag: { k: "town-iou", v: 1 } })
      ]},
      { id: "return", label: "还给他", outcomes: [
        O(100, ["你把欠条还回去。那人骂了一句，自己进了巷子。", "客栈的账，仍是他们的。"], { mood: -1 })
      ]}
    ]
  });

  L({
    id: "l-town-iou-back", once: true, needFlag: "town-iou", when: ["town"], placeTags: ["town"], weight: 6, cooldown: 1,
    title: "柜上记得你",
    text: ["客栈伙计看见你，把声音放低：「那张欠条对上了。人已经来认过。」", "他不问你站谁。只是柜上的茶，今天给你倒得满一点。", "喝，或说你只是路过。"],
    choices: [
      { id: "sit", label: "喝这一碗", outcomes: [
        O(100, ["茶是热的。伙计没有再提那张纸。", "你经手的事，在镇上停在这里。"], { mp: 8, mood: 4 })
      ]},
      { id: "pass", label: "说你只是路过", outcomes: [
        O(100, ["你摇头。伙计把碗收回去，没有不高兴。", "欠条的事了了。你仍是过路的。"], { rep: 1 })
      ]}
    ]
  });

  L({
    id: "l-town-seat", when: ["town"], placeTags: ["town"], timeNot: 3, timeStrict: true, weight: 3, cooldown: 5,
    title: "茶棚留了一座",
    text: ["茶棚靠窗的位子空着，碗却是热的。", "掌柜说有人付过茶钱，人没回来。", "你坐不坐，都不欠谁。"],
    choices: [
      { id: "sit", label: "坐下喝完", outcomes: [
        O(100, ["茶已经温了。你喝完，把碗扣上。", "没有人来认这座位。"], { mp: 6, mood: 3 })
      ]},
      { id: "leave", label: "不坐", outcomes: [
        O(100, ["你把位子留着。后面进来的人也不坐。碗慢慢凉了。"], { mood: 1 })
      ]}
    ]
  });

  L({
    id: "l-town-hand", once: true, when: ["town", "shop"], placeTags: ["town"], timeNot: 3, timeStrict: true, weight: 5, cooldown: 1,
    title: "学徒砸了手",
    text: ["铁匠铺里一声闷响。学徒的手背肿起来，锤掉在地上。", "铁匠腾不出手。水缸在门边。", "递水，或当没听见。"],
    choices: [
      { id: "water", label: "舀一瓢水过去", outcomes: [
        O(100, ["你把水递到学徒手里。他咬着牙冲了一冲，血淡了。", "铁匠看了你一眼：「手是他自己的。水，我记下了。」"], { rep: 1, flag: { k: "town-smith-hand", v: 1 } })
      ]},
      { id: "pass", label: "当没听见", outcomes: [
        O(100, ["你从铺门口走过去。锤后来又响了，慢了一些。"], { mood: -1 })
      ]}
    ]
  });

  L({
    id: "l-town-hand-back", once: true, needFlag: "town-smith-hand", when: ["town", "shop"], placeTags: ["town"], weight: 6, cooldown: 1,
    title: "砧边多了一句话",
    text: ["学徒的手还缠着布，锤却已经拿起来了。", "铁匠用下巴点了点角落的铁砂：「那天的水，换成这个。不要你的钱。」", "拿，或说不用。"],
    choices: [
      { id: "take", label: "收下铁砂", outcomes: [
        O(100, ["铁砂进了行囊。铁匠已经转回去打他的活。", "这不是一把新兵器。是铺子记得你。"], { items: [{ id: "sand", n: 2 }], rep: 1 })
      ]},
      { id: "no", label: "说不用", outcomes: [
        O(100, ["你摇头。铁匠也不再让。锤声照旧。"], { mood: 2 })
      ]}
    ]
  });

  L({
    id: "l-hx-flip", once: true, needFlag: "hx-hands-off", unlessFlag: "hx-end", when: ["travel"], placeTags: ["ruin", "forest"], weight: 8, cooldown: 1,
    title: "破庙的包不在了",
    text: ["你再经过破庙，蒲团还在，灰包不在。", "慧尘蹲在门槛外，棍子丢在一边。", "你说过不碰。这一次，包被人翻走了。"],
    choices: [
      { id: "late", label: "还是不插手", outcomes: [O(100, ["你没有再接。", "小和尚离开了破庙。清微那边后来只说：有东西丢了。"], { flag: { k: "hx-flip-now", v: 1 } })] },
      { id: "ask", label: "问包去了哪", outcomes: [O(100, ["他说夜里有人来过，他不敢追。", "你再回头，人已经离开破庙。清微那边后来只说：有东西丢了。"], { flag: { k: "hx-flip-now", v: 1 } })] }
    ]
  });

  L({
    id: "l-jx-found", once: true, needFlag: "jx-hands-off", unlessFlag: "jx-end", when: ["town"], weight: 8, cooldown: 1,
    title: "管事找到人了",
    text: ["裴衡站在茶棚台阶下，名册摊开。", "江小闲低着头，鞋上的泥还没干。", "你说过这是他的事。管事没有再问你。"],
    choices: [
      { id: "watch", label: "看着他们走", outcomes: [O(100, ["裴衡把人带走了。", "台阶空了。你没有伸手。"], { flag: { k: "jx-found-now", v: 1 } })] },
      { id: "late", label: "现在才想拦", outcomes: [O(100, ["你开口晚了。", "人还是被接走。茶棚只剩一句：不管的人不管到底。"], { flag: { k: "jx-found-now", v: 1 } })] }
    ]
  });

  L({
    id: "l-gq-break", once: true, needFlag: "gq-hands-off", unlessFlag: "gq-end", when: ["town", "talk"], weight: 7, cooldown: 1,
    title: "崖上断了穗",
    text: ["茶棚有人说剑岳崖上打完了。", "没人做见证。剑穗断在石缝里。", "顾清衡不在原来的地方。"],
    choices: [
      { id: "hear", label: "听完", outcomes: [O(100, ["你听完了。", "这是你不当见证的下场：人离开一阵，茶棚改了口。"], { flag: { k: "gq-break-now", v: 1 } })] }
    ]
  });

  L({
    id: "l-lu-leave", once: true, needFlag: "lu-hands-off", unlessFlag: "lu-end", when: ["travel"], placeTags: ["forest", "deepwood"], weight: 7, cooldown: 1,
    title: "树根上没有人",
    text: ["苍莽林那棵树根空了。", "有人说等的人没来，他自己也不等了。", "你说过不去找。"],
    choices: [
      { id: "nod", label: "知道了", outcomes: [O(100, ["你没有再去追。", "陆沉舟离开了原来的地方。"], { flag: { k: "lu-leave-now", v: 1 } })] }
    ]
  });

  L({
    id: "l-yan-dark", once: true, thread: "yanzhao", minBeat: 1, needFlag: "yan-hands-off", unlessFlag: "yan-end", when: ["travel"], placeTags: ["forbid"], weight: 8, cooldown: 1,
    title: "夜炉被扑过",
    text: ["禁地外围的火光比昨天矮。", "石外没有炎昭，也没有明姝。", "暗号停在半路。这一夜不是你能再送一次的。"],
    choices: [
      { id: "look", label: "看一眼空地", outcomes: [O(100, ["地上有被踩灭的灰。", "茶棚后来会说：南边那点火没了。"], { flag: { k: "yan-dark-now", v: 1 } })] }
    ]
  });

  L({
    id: "l-suo-night", once: true, needFlag: "suo-both", unlessFlag: "suo-night-done", when: ["rest", "travel"], weight: 8, cooldown: 1,
    title: "夜里的苦味",
    text: ["深夜，青石镇客栈的窗缝里飘进一股苦味。", "毒不重，解得掉。桌角留下一片湿漉漉的芦苇叶。", "人没有留下名字。两边都还记着你。"],
    choices: [
      { id: "spit", label: "把苦味逼出去", outcomes: [O(100, ["你把那一口逼了出来。", "人已经走了。两边都还记着你。"], { poison: 1, flag: { k: "suo-night-done", v: 1 } })] }
    ]
  });

  L({
    id: "l-zhou-again", once: true, needFlag: "named-spare:zhou", when: ["travel"], placeTags: ["slope", "road"], weight: 6, cooldown: 1,
    title: "槐根下的人",
    text: ["北坡下有个人坐着磨刀，刀是缺口的，却没有横在路上。", "断刀周看见你，只点了一下头。", "官道上不再有他挡路。"],
    choices: [
      { id: "nod", label: "点头过去", outcomes: [O(100, ["他收刀，把那口缺口埋进槐根。", "人离开官道，不再横刀。"], { flag: { k: "named-reunion:zhou", v: 1 } })] }
    ]
  });

  L({
    id: "l-chen-again", once: true, needFlag: "named-spare:chen", when: ["travel"], placeTags: ["forest"], weight: 6, cooldown: 1,
    title: "林边留下的药",
    text: ["黑风林边的树下没有人，有一小包药草压在石上。", "药囊陈不在。药还在。", "这是他走之前留下的。"],
    choices: [
      { id: "take", label: "收下这包药", outcomes: [O(100, ["你把药草收了。", "林边的人不会再回来应战。"], { items: [{ id: "cao", n: 1 }], flag: { k: "named-reunion:chen", v: 1 } })] }
    ]
  });

  L({
    id: "l-qiao-again", once: true, needFlag: "named-spare:qiao", when: ["travel"], placeTags: ["road"], weight: 5, cooldown: 1,
    title: "碑还在，柴不在",
    text: ["镇北的碑还立着。扁担和柴都不在。", "有人说石樵把柴挑走了，不再在碑前等过路的。", "碑上的话还是要自己站。"],
    choices: [
      { id: "read", label: "看一眼碑", outcomes: [O(100, ["碑还是那块碑。", "砍柴的人不在道上了。"], { flag: { k: "named-reunion:qiao", v: 1 } })] }
    ]
  });

  L({
    id: "l-he-again", once: true, needFlag: "named-spare:he", when: ["travel"], placeTags: ["slope"], weight: 6, cooldown: 1,
    title: "剑穗不在坡上",
    text: ["北坡的风还在，阿禾的剑穗不在。", "有人看见他往东去了，不再跟过路的比剑。", "坡还是坡。"],
    choices: [
      { id: "go", label: "继续赶路", outcomes: [O(100, ["你没有再找那个人。", "茶棚会说他收了剑穗。"], { flag: { k: "named-reunion:he", v: 1 } })] }
    ]
  });
})();
