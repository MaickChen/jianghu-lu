var JH = globalThis.JH || (globalThis.JH = {});
JH.EVENTS = JH.EVENTS || [];

(function () {
  function C(e) { e.pool = "combat"; JH.EVENTS.push(e); }
  function O(w, text, effects) { return { w: w, text: text, effects: effects || {} }; }

  C({
    id: "c-weapon-drop", phase: ["mid"], weight: 2, early: true, cooldown: 4, skipTags: ["beast"],
    title: "兵器脱手",
    text: ["交手到半途，{foe}的兵器忽然脱手，在地上打了个转。", "空门大开，可那件兵器也近在你脚边。", "抢下来，还是直接取它的要害，只能选一个。"],
    choices: [
      { id: "grab", label: "先夺兵器", outcomes: [
        O(60, ["你一脚踏住那件兵器，{foe}扑了个空。", "它少了趁手的东西，后续的攻势明显虚了。"], { enemyHp: -8, buff: { id: "disarm", name: "夺了兵器", battles: 1, dmgMul: 0.08 } }),
        O(40, ["你低头去抢，{foe}反而赤手撞上来。", "兵器是拿到了，肩上却先挨了一下。"], { enemyHp: -4, hp: -14 })
      ]},
      { id: "strike", label: "直取要害", outcomes: [
        O(70, ["你不看地上的东西，一击送进它的空门。", "这一下又准又重。"], { enemyHp: -22, exp: 6 }),
        O(30, ["你求胜太急，{foe}侧身让过，反手把兵器踢回掌中。", "空门没了。"], { hp: -8 })
      ]}
    ]
  });

  C({
    id: "c-passer", phase: ["mid"], weight: 2, cooldown: 5,
    title: "路人驻足",
    text: ["林边忽然站了一个青衫人，看了你们一眼。", "他手里有兵器，却没有拔。", "你可以请他搭一把手，也可以当他不存在。"],
    choices: [
      { id: "ask", label: "请他援手", outcomes: [
        O(55, ["青衫人只出了一招，{foe}就被逼退半步。", "事后他把地上一只布袋捡走了一半，说这是路费。"], { enemyHp: -28, copper: -12, rep: 1 }),
        O(45, ["他摇头：「欠下的人情，比这一架更贵。」", "说完就走了，你还是得自己打。"], { rep: -1 })
      ]},
      { id: "refuse", label: "独自了结", outcomes: [
        O(100, ["你拱手谢过，仍把脸转向{foe}。", "青衫人看了一会儿，没再说话。"], { potential: 2, rep: 1 })
      ]}
    ]
  });

  C({
    id: "c-sinkhole", phase: ["mid"], placeTags: ["road", "wild", "forest", "waste"], weight: 2, cooldown: 4,
    title: "脚下松土",
    text: ["你踏出的这一步忽然发软，松土塌了一块。", "{foe}也在同一片土上，身子一歪。", "腾挪出去，还是就地硬抗，结果不会一样。"],
    choices: [
      { id: "move", label: "腾挪开", check: { stat: "agi", dc: 13 },
        success: { text: ["你借塌陷的那一下翻到稳处。", "{foe}有半只脚还陷着，空门露了出来。"], effects: { enemyHp: -16, prof: { qing: 3 } } },
        fail: { text: ["你起跳慢了，膝盖磕在石棱上。", "{foe}虽然也狼狈，可它先站稳了。"], effects: { hp: -12, injury: 1 } }
      },
      { id: "brace", label: "就地硬抗", outcomes: [
        O(100, ["你把重心压低，土虽然陷了，人没倒。", "这一下耗了不少力。"], { hp: -6, mp: -8, prof: { fist: 2 } })
      ]}
    ]
  });

  C({
    id: "c-fog", phase: ["before", "mid"], weight: 2, early: true, cooldown: 4,
    title: "忽然起雾",
    text: ["一层白雾无声地漫上来，十步之外就看不清。", "{foe}的呼吸还在，位置却飘了。", "你可以停下来听，也可以不管雾，直接冲。"],
    choices: [
      { id: "listen", label: "停步听声", outcomes: [
        O(65, ["你闭上眼，只听脚步。", "雾还没散，你已经知道它从哪边来。"], { buff: { id: "listen", name: "听风", battles: 1, hit: 0.08 }, prof: { qing: 2 } }),
        O(35, ["雾里什么都有，你听岔了一处水声。", "{foe}已经到了你左侧。"], { hp: -12 })
      ]},
      { id: "charge", label: "冲进雾里", outcomes: [
        O(50, ["你不管视线，按记忆里的方向撞上去，正中{foe}。"], { enemyHp: -18 }),
        O(50, ["你冲得太直，从它身边擦过，后背露给了它。"], { hp: -16 })
      ]}
    ]
  });

  C({
    id: "c-dart", phase: ["before", "mid"], weight: 2, cooldown: 4,
    title: "暗器擦过",
    text: ["破空声极细，一枚暗器贴着你的耳侧飞过。", "不是{foe}扔的，像是旁边还有一只手。", "你要腾开，还是用肩膀硬接，把正面的架继续打完。"],
    choices: [
      { id: "sidestep", label: "侧身让过", check: { stat: "agi", dc: 12 },
        success: { text: ["暗器钉进树里。你看清了方向，却没有追。", "这一让很干净。"], effects: { prof: { qing: 3 } } },
        fail: { text: ["你让是让了，小腿还是被擦开一道口子。"], effects: { hp: -14, injury: 1 } }
      },
      { id: "tank", label: "硬抗不退", outcomes: [
        O(100, ["暗器没入你的袖摆，火辣辣地疼。", "你没退，{foe}的下一击也被你压住了。"], { hp: -10, enemyHp: -12, rep: 1 })
      ]}
    ]
  });

  C({
    id: "c-packet", phase: ["after"], weight: 2, early: true, cooldown: 6,
    title: "油纸包",
    text: ["{foe}倒下之后，怀里掉出一个用油纸包紧的小包。", "纸角有字，被血糊住了，看不清。", "当场撕开，或者带回门派，都不算稳妥。"],
    choices: [
      { id: "open", label: "当场撕开", outcomes: [
        O(34, ["纸里是半页残句，字迹很旧。", "你小心地收好。"], { items: [{ id: "page", n: 1 }] }),
        O(33, ["纸里是一包药粉。你捏了一点，舌尖发麻。", "剩下的你没敢再碰，可手指已经中了毒。"], { items: [{ id: "poisonbag", n: 1 }], poison: 2, hp: -8 }),
        O(33, ["纸里只有几张没用的账单和一把铜钱。", "你有点失望，到底还是塞进了怀里。"], { copper: 18 })
      ]},
      { id: "keep", label: "带回门派", outcomes: [
        O(100, ["你没在原地拆。油纸包先收进怀里。", "路上你越想越觉得，有些东西不该在血里看。"], { items: [{ id: "page", n: 1 }], potential: 2, rep: 1 })
      ]}
    ]
  });

  C({
    id: "c-lastwords", phase: ["mid", "after"], enemyTags: ["human"], weight: 2, cooldown: 5,
    title: "一句遗言",
    text: ["{foe}忽然吐出一口血，举手示意你停一停。", "「听一句。」它的声音已经碎了。", "听，可能是线索，也可能是最后的暗手。"],
    choices: [
      { id: "hear", label: "听它说", outcomes: [
        O(50, ["它只说了四个字：石室有页。", "说完眼睛就散了。你记住了这句。"], { flags: { k: "clue-sanctum", v: 1 }, potential: 4, exp: 8 }),
        O(50, ["你俯身去听，它袖里的毒针扎进你手腕。", "话没说完，人已经没了。"], { hp: -18, poison: 2 })
      ]},
      { id: "end", label: "一击了结", outcomes: [
        O(100, ["你没有听。这一击很干脆。", "地上没有第二句话。"], { enemyHp: -16, rep: -1, exp: 6 })
      ]}
    ]
  });

  C({
    id: "c-qi", phase: ["mid"], weight: 2, cooldown: 4,
    title: "内息岔了",
    text: ["你这一招使到一半，内息忽然岔开。", "丹田发空，手脚却还热着。", "可以停下来把气归回去，也可以硬把这一击送完。"],
    choices: [
      { id: "cycle", label: "先把气归位", outcomes: [
        O(100, ["你退了半步，把乱掉的息压回丹田。", "这一轮没有打出伤害，可下一招稳了。"], { mp: 10, buff: { id: "steady", name: "气息归位", battles: 1, hit: 0.06 } })
      ]},
      { id: "force", label: "硬送出去", outcomes: [
        O(55, ["你咬牙把劲送完，{foe}被打得一晃。", "自己的经脉也像被撕了一下。"], { enemyHp: -20, hp: -10, deviation: 1 }),
        O(45, ["劲送出去一半就散了。你眼前发黑，{foe}毫发无伤。"], { hp: -14, deviation: 1, mp: -8 })
      ]}
    ]
  });

  C({
    id: "c-slip", phase: ["mid"], weight: 1, cooldown: 4,
    title: "脚下打滑",
    text: ["一块青苔很滑，你的前脚已经出溜出去。", "{foe}看见了，扑势立刻变快。", "身法若还在，还能把这一滑变成让。"],
    choices: [
      { id: "qing", label: "借滑闪开", check: { stat: "agi", dc: 13 },
        success: { text: ["你顺着滑势转了半圈，{foe}扑到你刚才站的地方。"], effects: { enemyHp: -10, prof: { qing: 4 } } },
        fail: { text: ["你滑倒在地，{foe}一击印在你背上。"], effects: { hp: -16, injury: 1 } }
      },
      { id: "roll", label: "就地滚开", outcomes: [
        O(100, ["你干脆躺倒滚开，狼狈，但避开了最重的一下。"], { hp: -6 })
      ]}
    ]
  });

  C({
    id: "c-wound", phase: ["before"], need: "injury", weight: 3, cooldown: 4,
    title: "旧伤复发",
    text: ["刚一抬手，旧伤就抽了一下。", "气血还在，可那一下让你的架子矮了半寸。", "可以先护住伤口，也可以当它不存在。"],
    choices: [
      { id: "guard", label: "先护伤处", outcomes: [
        O(100, ["你把伤处护住，攻势收了一半。", "至少这一战不会把伤再撕开。"], { buff: { id: "guard", name: "护住伤口", battles: 1, dmgMul: -0.05 }, healInjury: 1 })
      ]},
      { id: "ignore", label: "不管旧伤", outcomes: [
        O(40, ["你硬压下去，第一击反而又重又快。"], { enemyHp: -14, buff: { id: "rush", name: "强忍", battles: 1, dmgMul: 0.1 } }),
        O(60, ["旧伤被你自己扯开，眼前一黑。"], { hp: -18, injury: 1 })
      ]}
    ]
  });

  C({
    id: "c-coins", phase: ["mid"], weight: 1, cooldown: 4,
    title: "散落的铜钱",
    text: ["{foe}腰间的袋子裂了，铜钱滚了一地。", "亮晶晶的，就在你脚边。", "弯腰去捡，这一轮的攻势就断了。"],
    choices: [
      { id: "pick", label: "弯腰去捡", outcomes: [
        O(50, ["你抓了一把铜钱，{foe}的攻击也到了。", "钱在手里，肩上却多了一道口子。"], { copper: 16, hp: -14 }),
        O(50, ["铜钱是假的，袋子底下是一根倒刺。", "你的手被扎了一下。"], { hp: -10, poison: 1 })
      ]},
      { id: "focus", label: "看都不看", outcomes: [
        O(100, ["你踩过铜钱，眼睛仍盯着{foe}。", "这一轮你的手很稳。"], { potential: 2, buff: { id: "focus", name: "心无旁骛", battles: 1, hit: 0.06 } })
      ]}
    ]
  });

  C({
    id: "c-moon", phase: ["before"], time: 3, weight: 2, cooldown: 5,
    title: "月色",
    text: ["深夜的月亮很低，影子拉得很长。", "{foe}的轮廓在月光里发白。", "你可以借影子绕，也可以站到亮处，把这一架打得明白。"],
    choices: [
      { id: "shadow", label: "借影子绕", outcomes: [
        O(100, ["你贴着自己的影子走，{foe}第一眼看错了位置。"], { buff: { id: "moon", name: "月下", battles: 1, hit: 0.07 }, prof: { qing: 2 } })
      ]},
      { id: "light", label: "站到亮处", outcomes: [
        O(100, ["你站进月光里，谁也藏不住。", "这一战会很难看，但你看得清。"], { rep: 1, buff: { id: "open", name: "明打", battles: 1, dmgMul: 0.06 } })
      ]}
    ]
  });

  C({
    id: "c-cry", phase: ["before"], placeTags: ["forest", "road", "wild"], enemyTags: ["wolf"], weight: 3, early: true, cooldown: 5,
    title: "灌木后的哭声",
    text: ["狼还没扑上，灌木后面忽然有人在哭，声音又细又急。", "像是谁被困住了。狼的眼睛却已经盯死你。", "分神去看，这一扑就未必接得住。"],
    choices: [
      { id: "look", label: "分神去看", outcomes: [
        O(58, ["灌木里蜷着个采药人，腿上全是血。", "他把一只药瓶塞给你，狼却在你小腿上撕开一口。"], { items: [{ id: "yao", n: 1 }], hp: -16, rep: 2 }),
        O(42, ["哭声是引你转头的。狼从另一侧扑上。", "灌木后空无一人。"], { hp: -24 })
      ]},
      { id: "ignore", label: "不理哭声", outcomes: [
        O(100, ["你咬牙不回头，只对着眼前这头狼。", "哭声渐渐远了。你心里像被风吹了一下。"], { rep: -1, potential: 2 })
      ]}
    ]
  });

  C({
    id: "c-howl", phase: ["mid"], enemyTags: ["wolf"], weight: 3, cooldown: 5,
    title: "狼群呼应",
    text: ["这头狼忽然昂首长嚎。", "林子深处有第二声接上了，很近。", "你要在第二头到来之前把它了结，还是先占一个好退的位置。"],
    choices: [
      { id: "finish", label: "趁它嚎时猛攻", outcomes: [
        O(62, ["嚎声断了。你这一轮打得很重。", "远处的那声也停了。"], { enemyHp: -24 }),
        O(38, ["你攻得太满，它一边退一边把同伙引了过来。", "这一战结束之后，恐怕还有一头。"], { enemyHp: -10, fight: "hungry-wolf" })
      ]},
      { id: "position", label: "先占退路", outcomes: [
        O(100, ["你退到树后，不给第二头狼包抄的角度。", "眼前这头仍在，可你的背是安全的。"], { buff: { id: "back", name: "背靠大树", battles: 1, dodge: 0.06 } })
      ]}
    ]
  });

  C({
    id: "c-eyes", phase: ["before"], time: 3, enemyTags: ["wolf"], weight: 2, cooldown: 5,
    title: "兽眼",
    text: ["深夜里先看见的是两盏黄眼睛。", "狼还没动，眼睛已经把你量了一遍。", "你可以先发制人，也可以等它自己沉不住气。"],
    choices: [
      { id: "first", label: "先下手", outcomes: [
        O(60, ["你抢在它伏低之前出手，打乱了它的扑势。"], { enemyHp: -16 }),
        O(40, ["黄眼睛是诱饵。真身在你左侧。"], { hp: -14 })
      ]},
      { id: "wait", label: "等它先动", outcomes: [
        O(100, ["你站着不动。狼终于先沉不住，扑势又直又老。", "你看清了。"], { buff: { id: "read", name: "看清扑势", battles: 1, hit: 0.08 } })
      ]}
    ]
  });

  C({
    id: "c-cub", phase: ["after"], enemyTags: ["beast"], placeTags: ["forest", "wild"], weight: 2, cooldown: 6,
    title: "草窝里的幼崽",
    text: ["兽倒了之后，草窝里还有一点细细的动静。", "是一只没长开的幼崽，牙齿都没齐。", "拿走它身上能用的东西，还是把窝留在原地。"],
    choices: [
      { id: "take", label: "搜干净", outcomes: [
        O(100, ["你把窝里的皮毛和骨头都带走了。", "幼崽钻进更深的草里，再没有声音。"], { items: [{ id: "pelt", n: 1 }, { id: "bone", n: 1 }], rep: -2 })
      ]},
      { id: "leave", label: "不动这个窝", outcomes: [
        O(100, ["你只带走该拿的战利，草窝原样盖好。", "走出去几步，你觉得自己还像个人。"], { rep: 2, potential: 3 })
      ]}
    ]
  });

  C({
    id: "c-mercy", phase: ["mid", "after"], enemyTags: ["bandit"], weight: 3, early: true, cooldown: 5,
    title: "求饶",
    text: ["{foe}忽然扔掉兵器，跪了下来。", "他从怀里掏出一个布袋，说里面的东西都给你。", "收袋放人，或者继续追杀。口袋可能是真的，也可能是陷阱。"],
    choices: [
      { id: "bag", label: "收袋放人", outcomes: [
        O(50, ["袋子里有一张残页和一把铜钱。", "人跑了，你没有再追。"], { items: [{ id: "page", n: 1 }], copper: 20, rep: 2, cancelFight: true }),
        O(50, ["袋子一开，石灰扑了你一脸。", "他抄起地上的刀，这一战还没完。"], { hp: -16, enemyHp: 12 })
      ]},
      { id: "chase", label: "继续追杀", outcomes: [
        O(100, ["你没有收那只袋子。刀还是落下了。", "他身上的钱更多，你的名声也更差了一点。"], { enemyHp: -20, copper: 24, rep: -2, exp: 8 })
      ]}
    ]
  });

  C({
    id: "c-whistle", phase: ["mid"], enemyTags: ["bandit"], weight: 2, cooldown: 5,
    title: "哨子",
    text: ["{foe}把一只骨哨放到嘴边。", "再响一声，林子里大概还会来人。", "打掉哨子，还是先打断他的气。"],
    choices: [
      { id: "break", label: "打掉哨子", outcomes: [
        O(70, ["哨子飞进草里。他骂了一声，再没有第二个人来。"], { enemyHp: -8 }),
        O(30, ["你打晚了。哨声又尖又短。", "这一战如果拖下去，会多一个人。"], { fight: "bandit" })
      ]},
      { id: "breath", label: "先打断他的气", outcomes: [
        O(100, ["你一击打在他胸口，哨子没能吹响。", "他自己也倒退两步。"], { enemyHp: -18 })
      ]}
    ]
  });

  C({
    id: "c-chest", phase: ["after"], enemyTags: ["bandit"], weight: 2, cooldown: 5,
    title: "赃物箱",
    text: ["树后有一只小木箱，锁已经坏了。", "像是他们刚抢来、还没来得及分的东西。", "打开可能有货，也可能有机关。"],
    choices: [
      { id: "open", label: "打开箱子", outcomes: [
        O(55, ["箱子里是铜钱、一瓶药，还有一捧铁砂。"], { copper: 22, items: [{ id: "yao", n: 1 }, { id: "sand", n: 1 }] }),
        O(45, ["箱盖一开，一根短弩射出来。", "你的手臂中了一下，箱子里其实没什么好东西。"], { hp: -18, copper: 6 })
      ]},
      { id: "leave", label: "不碰这箱", outcomes: [
        O(100, ["你把箱子留在原地。", "有些钱拿了会烫手。"], { rep: 1, potential: 2 })
      ]}
    ]
  });

  C({
    id: "c-fake", phase: ["mid"], enemyTags: ["bandit"], weight: 2, cooldown: 5,
    title: "假投降",
    text: ["{foe}双手举起，膝盖却没有真正跪下。", "他的眼睛还在看你的手腕。", "信他一次，或者当这是假的。"],
    choices: [
      { id: "trust", label: "信他这一次", outcomes: [
        O(35, ["他真的把刀扔了，还报出了一个废垒里的名字。", "你让他走了。"], { cancelFight: true, flags: { k: "clue-fort", v: 1 }, rep: 1, potential: 3 }),
        O(65, ["他举手是假的。刀从袖底翻出来，削向你的腰。"], { hp: -18 })
      ]},
      { id: "no", label: "不当真", outcomes: [
        O(100, ["你没有收手。他的假招被你压了回去。"], { enemyHp: -16, exp: 4 })
      ]}
    ]
  });

  C({
    id: "c-miasma", phase: ["before"], placeTags: ["water", "forbid"], weight: 2, cooldown: 4, enemyTags: ["poison", "beast"],
    title: "毒雾",
    text: ["地面升起一层发绿的雾，甜得发腻。", "{foe}在雾里反倒更自在。", "闭气硬闯，或者绕开雾最浓的那一块。"],
    choices: [
      { id: "breath", label: "闭气硬闯", check: { stat: "con", dc: 13 },
        success: { text: ["你闭住气，从雾里穿过去，一口都没吸。", "它没想到你这么快。"], effects: { enemyHp: -14 } },
        fail: { text: ["你还是吸进一口。胸口发甜，手脚发软。"], effects: { poison: 2, hp: -12 } }
      },
      { id: "around", label: "绕开浓雾", outcomes: [
        O(100, ["你多走了几步，雾淡了。", "这一绕耗了时间，但人是干净的。"], { mp: -6 })
      ]}
    ]
  });

  C({
    id: "c-coil", phase: ["mid"], enemyTags: ["poison"], weight: 3, cooldown: 4,
    title: "缠上了",
    text: ["冷冰冰的东西缠上你的小臂，鳞片紧了一紧。", "毒牙还没真正咬下来。", "你要把它震开，还是用另一只手去点它的七寸。"],
    choices: [
      { id: "shake", label: "震开", outcomes: [
        O(60, ["你内力一震，那东西松了，摔进草里。"], { enemyHp: -12, mp: -6 }),
        O(40, ["震早了。牙还是擦过皮肤。"], { hp: -10, poison: 2 })
      ]},
      { id: "point", label: "点它七寸", check: { stat: "agi", dc: 14 },
        success: { text: ["你另一只手按得很准，它僵住了。"], effects: { enemyHp: -22 } },
        fail: { text: ["你按偏了，它一口咬实。"], effects: { hp: -16, poison: 2 } }
      }
    ]
  });

  C({
    id: "c-swamp", phase: ["mid"], placeTags: ["water"], weight: 2, cooldown: 4,
    title: "沼气",
    text: ["脚边的泥泡忽然破了，一股浊气冲上来。", "吸进去会晕，点着了却会烧到自己。", "屏息退开，还是把这股气引向{foe}。"],
    choices: [
      { id: "back", label: "屏息退开", outcomes: [
        O(100, ["你退了两步，浊气散在空处。", "这一退很稳。"], { prof: { qing: 2 } })
      ]},
      { id: "lead", label: "把气引过去", outcomes: [
        O(55, ["你把{foe}引到泥泡上，它被熏得睁不开眼。"], { enemyHp: -18 }),
        O(45, ["风向一变，浊气倒灌回来。你先咳出了声。"], { hp: -12, poison: 1 })
      ]}
    ]
  });

  C({
    id: "c-surround", phase: ["mid"], placeTags: ["high", "fort", "waste"], enemyTags: ["human", "soldier"], weight: 2, cooldown: 5,
    title: "合围",
    text: ["侧面又出现一个影子，你被夹在中间。", "硬守会挨两面，冲一面则要把背交给另一面。", "这一刻没有两全的打法。"],
    choices: [
      { id: "break", label: "冲破一面", outcomes: [
        O(60, ["你拣较弱的那面撞出去，包围裂了一道缝。"], { enemyHp: -20, hp: -8 }),
        O(40, ["你冲得太直，背后那一击实实地到了。"], { enemyHp: -8, hp: -18 })
      ]},
      { id: "hold", label: "缩成一团硬守", outcomes: [
        O(100, ["你把背靠上断墙，两面都只能从正面来。", "守得住，可也消耗得厉害。"], { mp: -10, buff: { id: "wall", name: "背靠断墙", battles: 1, dodge: 0.05 } })
      ]}
    ]
  });

  C({
    id: "c-curse", phase: ["mid"], enemyTags: ["cult"], weight: 3, cooldown: 5,
    title: "血咒",
    text: ["{foe}咬破舌尖，把血喷在自己掌心。", "那股气又甜又冷，往你的眉心钻。", "你可以运内力把它顶回去，也可以干脆打断他结咒的手。"],
    choices: [
      { id: "resist", label: "运功顶回去", check: { stat: "will", dc: 14 },
        success: { text: ["你把那股气顶散了。他的脸色比你还难看。"], effects: { enemyHp: -16, mp: -8 } },
        fail: { text: ["咒气入体，你心口一跳，像有人在里面敲。"], effects: { deviation: 1, hp: -12 } }
      },
      { id: "cut", label: "打断他的手", outcomes: [
        O(65, ["你一击打在他结咒的腕上，血咒散了。"], { enemyHp: -18 }),
        O(35, ["咒已经成了。你打中他，自己也晃了一下。"], { enemyHp: -10, deviation: 1 })
      ]}
    ]
  });

  C({
    id: "c-dust", phase: ["mid"], enemyTags: ["bandit"], placeTags: ["waste", "road"], weight: 2, cooldown: 4,
    title: "扬尘",
    text: ["{foe}把地上的干土踢起来，眼前一下子全黄了。", "马蹄或者脚步还在响，方向却乱了。", "闭眼听声，或者举袖硬往前闯。"],
    choices: [
      { id: "listen", label: "闭眼听声", outcomes: [
        O(70, ["尘土里你只听脚步，一击送进声音最重的地方。"], { enemyHp: -16 }),
        O(30, ["你听成了风。这一击打空。"], { hp: -8 })
      ]},
      { id: "sleeve", label: "举袖硬闯", outcomes: [
        O(100, ["你用袖子掩住口鼻撞出去，眼睛被迷得发红，人还是撞上了。"], { enemyHp: -12, hp: -6 })
      ]}
    ]
  });

  C({
    id: "c-mech", phase: ["mid", "before"], placeTags: ["fort", "ruin"], weight: 2, cooldown: 5,
    title: "机关",
    text: ["你的脚碰到一根几乎看不见的线。", "墙上有一道细缝，像是弩箭的出口。", "退，线会断；进，也许能在机关发动前贴住{foe}。"],
    choices: [
      { id: "back", label: "立刻退开", outcomes: [
        O(100, ["线断了，一支短箭钉在你刚才站的地方。", "你没受伤，这一轮也没打出东西。"], { prof: { qing: 2 } })
      ]},
      { id: "in", label: "贴上去", check: { stat: "agi", dc: 14 },
        success: { text: ["你贴着{foe}冲过去，箭从你们身后飞过。", "它自己也被机关吓了一跳。"], effects: { enemyHp: -18 } },
        fail: { text: ["你慢了一步，短箭擦过肩头。"], effects: { hp: -16 } }
      }
    ]
  });

  C({
    id: "c-ward", phase: ["before"], placeTags: ["forbid", "boss"], weight: 2, cooldown: 5,
    title: "旧禁制",
    text: ["石上的旧禁制亮了一下，像有人用指甲划过你的经脉。", "{foe}站在禁制里面，像是不受影响。", "硬闯会疼。看懂了再走，也许能借它一用。"],
    choices: [
      { id: "read", label: "先看懂再走", check: { stat: "int", dc: 15 },
        success: { text: ["你看出禁制的缺口，踩着空处进去。", "{foe}的立足之处反而被你借来一用。"], effects: { enemyHp: -14, potential: 4 } },
        fail: { text: ["你看不懂。禁制在你小腿上留下一道红痕。"], effects: { hp: -14, mp: -8 } }
      },
      { id: "force", label: "闭眼硬闯", outcomes: [
        O(100, ["你不管那道光，直接走进去。", "像走过一片针。"], { hp: -12, buff: { id: "raw", name: "硬闯", battles: 1, dmgMul: 0.06 } })
      ]}
    ]
  });

  C({
    id: "c-chanwu", sect: "chanwu", phase: ["mid"], weight: 3, cooldown: 4,
    title: "这一架要不要硬接",
    text: ["{foe}的扑势又直又重，正好撞上你的门户。", "禅杖可以横架，拳也可以轰出去。", "架得住就厚，轰得中就快。两个都想要，往往会两个都差。"],
    choices: [
      { id: "jia", label: "横杖硬架", outcomes: [
        O(100, ["你以金身把门户闭上，杖横在胸前。", "那一扑被你架住，余劲只让你退了半步。"], { enemyHp: -8, hp: -4, prof: { fist: 3 }, buff: { id: "jia", name: "架稳", battles: 1, dodge: 0.04 } })
      ]},
      { id: "hong", label: "抢先轰出", outcomes: [
        O(55, ["你抢在它落地前一拳轰出，正中胸口。"], { enemyHp: -22 }),
        O(45, ["轰早了。你的架子散了，它的爪子到了。"], { enemyHp: -8, hp: -14 })
      ]}
    ]
  });

  C({
    id: "c-qingwei", sect: "qingwei", phase: ["mid"], weight: 3, cooldown: 4,
    title: "粘住了",
    text: ["你的掌心已经粘上{foe}的力。", "这股劲可以继续化、继续卸，也可以在这一息忽然发力。", "发力若成，柔劲就破了；若不成，你这几个月的推手等于白练。"],
    choices: [
      { id: "stick", label: "继续粘化", outcomes: [
        O(100, ["你不着急。粘着，化开，再卸到它站不稳的地方。", "进境不大，可这一招是完整的。"], { enemyHp: -12, prof: { nei: 3 }, potential: 2 })
      ]},
      { id: "burst", label: "忽然发力", outcomes: [
        O(50, ["你在柔劲尽头忽然一紧，{foe}被自己的力甩出去。"], { enemyHp: -24, potential: 4 }),
        O(50, ["发力的那一下破了粘劲。你的手滑开，它反打回来。"], { hp: -14, prof: { nei: -2 } })
      ]}
    ]
  });

  C({
    id: "c-jianyue", sect: "jianyue", phase: ["mid"], weight: 3, cooldown: 4,
    title: "只有一剑的空",
    text: ["{foe}换气的那一瞬，短得几乎不存在。", "你可以走最险的那一剑，也可以把这一剑拆开，下回再用。", "沈孤崖说过：险招能破人，也能破自己。"],
    choices: [
      { id: "risk", label: "走这一剑", outcomes: [
        O(52, ["剑走最险的那一寸，{foe}的空门被你破开。"], { enemyHp: -26, potential: 3 }),
        O(48, ["你的脚在石上滑了半寸。这一剑破了空，腕子也扭了。"], { hp: -16, injury: 1 })
      ]},
      { id: "split", label: "拆开再打", outcomes: [
        O(100, ["你把这一剑拆成两半，只使出稳的那一半。", "不够狠，可你看清了它的破绽。"], { enemyHp: -10, skillExp: 8, potential: 2 })
      ]}
    ]
  });

  C({
    id: "c-yunyou", sect: "yunyou", phase: ["before", "mid"], weight: 3, cooldown: 4,
    title: "路边有人喊",
    text: ["交手之前，路边有人喊了一声「救命」。", "是个被按在地上的货郎，身上没有兵器。", "你若分神去拉他，眼前的架就会乱。"],
    choices: [
      { id: "save", label: "先把他拉开", outcomes: [
        O(60, ["你一掌把按人的手砸开，货郎滚到了路边。", "{foe}的攻击也因此到了你背上。"], { hp: -12, rep: 3, copper: 10, enemyHp: -6 }),
        O(40, ["喊声是假的。你一回头，真正的刀从正面来了。"], { hp: -18, rep: 0 })
      ]},
      { id: "first", label: "先把架打完", outcomes: [
        O(100, ["你没有回头。这一掌砸得很完整。", "路边的喊声后来停了，你不知道停的原因。"], { enemyHp: -16, rep: -1 })
      ]}
    ]
  });

  C({
    id: "c-youling", sect: "youling", phase: ["mid"], weight: 3, cooldown: 4,
    title: "哪一抹是真的",
    text: ["你自己的影子被月色拉成了两个人。", "{foe}显然也分不清该扑哪一个。", "追着它的破绽走，还是守在中间，等它自己扑错。"],
    choices: [
      { id: "chase", label: "追着破绽", outcomes: [
        O(55, ["你以针尖连环点中它真正的那一侧。"], { enemyHp: -22 }),
        O(45, ["你追的是自己的影。它扑到了你背上。"], { hp: -16 })
      ]},
      { id: "center", label: "守在中间", outcomes: [
        O(100, ["你不动。{foe}扑向左边的空影，你的剑从中间送出。"], { enemyHp: -14, prof: { qing: 3 } })
      ]}
    ]
  });

  C({
    id: "c-duzhao", sect: "duzhao", phase: ["mid"], weight: 3, cooldown: 4,
    title: "毒可以再催一层",
    text: ["你掌心里的毒已经活了。", "再催一层，{foe}会更快萎下去，你自己的脉也会被蚀开。", "封住穴道，这一战就只剩寻常的力。"],
    choices: [
      { id: "push", label: "再催一层", outcomes: [
        O(55, ["毒劲灌进去，{foe}的动作明显萎了。", "你的指尖也黑了一点。"], { enemyHp: -24, poison: 1, hp: -8, rep: -1 }),
        O(45, ["毒反噬。你眼前一黑，这一掌几乎没打出去。"], { hp: -18, poison: 2, deviation: 1 })
      ]},
      { id: "seal", label: "封穴自保", outcomes: [
        O(100, ["你把毒封在掌心里，不用。", "这一轮只靠力气，可人是清醒的。"], { enemyHp: -8, potential: 1 })
      ]}
    ]
  });

  C({
    id: "c-liehuo", sect: "liehuo", phase: ["mid"], weight: 3, cooldown: 4,
    title: "这股劲能挪",
    text: ["{foe}的一击又重又直，正好能被你挪走。", "挪得成，炽气会顺着它自己的力回来。", "挪不成，这股火就烧在你经脉里。"],
    choices: [
      { id: "shift", label: "挪移借力", outcomes: [
        O(58, ["你把那一击挪开，炽气顺原路震了回去。"], { enemyHp: -22, mp: -6 }),
        O(42, ["挪到一半火就乱了。你自己先被炽气烫了一下。"], { hp: -14, deviation: 1 })
      ]},
      { id: "hard", label: "不挪，硬撼", outcomes: [
        O(100, ["你不借它的力，用自己的炽气硬撞上去。", "两败，可你的更重一点。"], { enemyHp: -16, hp: -12 })
      ]}
    ]
  });

  C({
    id: "c-biyu", sect: "biyu", phase: ["mid"], weight: 3, cooldown: 4,
    title: "风里有位",
    text: ["风从三个方向来，其中只有一个是{foe}的真身。", "阵图在你心里还在转。箫如果现在吹，会把真假一起搅乱。", "按图走，还是闭上眼乱中取一个。"],
    choices: [
      { id: "map", label: "按阵走位", check: { stat: "int", dc: 14 },
        success: { text: ["你踏对了实位，掌印在它真正的肩上。"], effects: { enemyHp: -20, potential: 3 } },
        fail: { text: ["你踏进自己布的虚位，它从实处打来。"], effects: { hp: -14 } }
      },
      { id: "ear", label: "只听风", outcomes: [
        O(50, ["你不看阵，只听风。这一击歪打正着。"], { enemyHp: -14 }),
        O(50, ["风是假的。你打空了。"], { hp: -8 })
      ]}
    ]
  });

  C({
    id: "c-yunhe", sect: "yunhe", phase: ["mid"], weight: 3, cooldown: 4,
    title: "锁，还是引",
    text: ["{foe}的前势已经送到你手里。", "锁死它，这一下就能结束半招；引开它，你更安全，可这一轮就没有杀伤。", "鹤无尘说过，心急的人锁不住任何东西。"],
    choices: [
      { id: "lock", label: "锁死", outcomes: [
        O(60, ["你锁住它的攻势，力道回灌，它自己倒退。"], { enemyHp: -20 }),
        O(40, ["你锁早了。它一挣，你的腕子被带得生疼。"], { hp: -12 })
      ]},
      { id: "lead", label: "引开", outcomes: [
        O(100, ["你把这股力引到空处，自己闪到三步外。", "没有打中它，可你的呼吸还是稳的。"], { buff: { id: "lead", name: "引开", battles: 1, dodge: 0.08 }, mood: 4 })
      ]}
    ]
  });

  C({
    id: "c-jinding", sect: "jinding", phase: ["mid"], enemyTags: ["human"], weight: 3, cooldown: 4,
    title: "它已经求饶",
    text: ["{foe}的兵器掉了，人还跪着。", "戒律写着不可对降者补刀。你手里的剑还热着。", "收剑，这一战就按规矩结束；补上一斩，会痛快，也会破戒。"],
    choices: [
      { id: "sheath", label: "收剑", outcomes: [
        O(100, ["你把剑收回。人你放了，只留下他不该拿的东西。", "功课还在，心也还静。"], { cancelFight: true, rep: 2, copper: 12, potential: 2 })
      ]},
      { id: "cut", label: "再补一斩", outcomes: [
        O(100, ["你还是斩了下去。很决，也很凛。", "可你知道这一剑不在戒律里。"], { enemyHp: -30, rep: -3, precept: 1, exp: 8 })
      ]}
    ]
  });

  C({
    id: "c-letter", phase: ["after"], weight: 2, cooldown: 5,
    title: "一封没寄出的信",
    text: ["{foe}身上有一封信，封口还是干的。", "收信的人也许还活着。信里也许只有家事。", "拆开看，还是烧了它。"],
    choices: [
      { id: "read", label: "拆开看", outcomes: [
        O(45, ["信里画着一条往废垒去的小路，旁边写着「页在石下」。"], { flags: { k: "clue-fort", v: 1 }, potential: 4 }),
        O(55, ["信里只是催人回家的话。", "你看完，觉得自己不该拆。"], { rep: -1, mood: -4 })
      ]},
      { id: "burn", label: "烧了", outcomes: [
        O(100, ["你把信烧了。火很小，一会儿就完。", "有些话不必经过你的手。"], { rep: 1, mood: 3 })
      ]}
    ]
  });

  C({
    id: "c-rise", phase: ["after"], weight: 2, cooldown: 5,
    title: "它还没死透",
    text: ["你以为结束了。{foe}的手指又动了一下。", "还有一口气，就还有一击。", "补上一记，或者退开，看它还能不能站起来。"],
    choices: [
      { id: "finish", label: "补上一记", outcomes: [
        O(100, ["你补得很快。这一次它是真的不动了。"], { exp: 6, rep: -1 })
      ]},
      { id: "back", label: "退开再看", outcomes: [
        O(40, ["它爬起来又扑了一下，你不得不重新拉开架势。"], { revive: 0.3, hp: -8 }),
        O(60, ["它只是抽搐。你退开的那几步，什么都没有发生。"], { potential: 2 })
      ]}
    ]
  });

  C({
    id: "c-half-line", phase: ["before", "mid"], placeTags: ["fort", "forbid"], weight: 3, cooldown: 5,
    title: "半行旧字",
    text: ["{foe}脚边的石头上有半行旧字，笔画像残页上的那一套。", "它也看见了，正用身子挡住。", "先把字看清，还是当它不存在，先打。"],
    choices: [
      { id: "read", label: "先看清那半行", outcomes: [
        O(55, ["你抢在它前面把那半行读完。", "字不长，可和你见过的残页对得上。"], { potential: 4, enemyHp: -4 }),
        O(45, ["你低头的时候，{foe}已经到了。", "字没看全。"], { hp: -16 })
      ]},
      { id: "ignore", label: "先打", outcomes: [
        O(100, ["你不看石头，只看{foe}。", "那半行还在，打完再说。"], { prof: { weapon: 2 } })
      ]}
    ]
  });

  C({
    id: "c-border-brother", phase: ["before"], placeTags: ["road", "waste"], weight: 4, cooldown: 6,
    title: "有人喊你让开",
    text: ["赫连朔的声音从槐树后面出来，又低又急。", "「这一下别硬接。他要的不是你的命，是你脚下那块地。」", "你听他的，还是当没听见。"],
    choices: [
      { id: "yield", label: "侧开一步", outcomes: [
        O(100, ["你让开半步。{foe}的势砸在空处，赫连朔没再出声。"], { enemyHp: -10, prof: { qing: 2 } })
      ]},
      { id: "stand", label: "就站在这儿", outcomes: [
        O(100, ["你不让。{foe}的劲实打实撞上来，你也看清了它怎么发力。"], { hp: -12, prof: { fist: 2 }, potential: 3 })
      ]}
    ]
  });

  C({
    id: "c-sweet", phase: ["before", "mid"], placeTags: ["water", "forbid"], weight: 3, cooldown: 6,
    title: "她递来一小瓶",
    text: ["苏青萝不知什么时候站到了战圈边上。", "她手里一支小瓶，笑着说：抹在刃上，这一架会短很多。", "瓶子里是什么，她不解释。"],
    choices: [
      { id: "take", label: "抹上", outcomes: [
        O(60, ["刃上一凉。{foe}的动作很快就滞了。她看着你，像在看一件已经属于她的东西。"], { enemyHp: -18, rep: -1 }),
        O(40, ["你抹得太急，自己的指节先麻了。她低低地笑了一声。"], { hp: -8, poison: 1, enemyHp: -8 })
      ]},
      { id: "no", label: "不用", outcomes: [
        O(100, ["你把瓶子推回去。她也不恼，只说下次还在。"], { potential: 3, rep: 1 })
      ]}
    ]
  });

  C({
    id: "c-purse", once: true, phase: ["mid"], weight: 3, cooldown: 2,
    title: "一只钱袋飞进来",
    text: ["一只绣得很新的钱袋从战圈外扔进来，砸在{foe}脚边。", "江小闲在外面喊：给你的！我不会打架！", "捡钱，还是当它不存在。"],
    choices: [
      { id: "grab", label: "先把钱袋踢开", outcomes: [
        O(100, ["你把钱袋踢到自己身后。{foe}为了那一点铜钱分了神。"], { enemyHp: -12, copper: 18 })
      ]},
      { id: "ignore", label: "别拿陌生人的钱", outcomes: [
        O(100, ["你没看那只袋子。江小闲在外面哎呀了一声，没再扔第二次。"], { potential: 4, rep: 1 })
      ]}
    ]
  });

  C({
    id: "c-ravine-wind", phase: ["before", "mid"], placeTags: ["ravine", "waste", "fort"], weight: 3, cooldown: 4,
    title: "壑风",
    text: ["风从废壑底下翻上来，带着铁锈和干骨的味道。", "{foe}被风一吹，脚步顿了顿。", "风里有一片甲叶在跳，像是从旧甲上吹下来的。"],
    choices: [
      { id: "snatch", label: "先抢甲叶", outcomes: [
        O(55, ["你抢在它前面按住那片甲叶。", "甲叶薄，可形状还在。"], { items: [{ id: "plate", n: 1 }], enemyHp: -6 }),
        O(45, ["你弯腰的时候，{foe}已经到了。", "甲叶没拿到，肩上先挨了一下。"], { hp: -14 })
      ]},
      { id: "ignore", label: "不管地上的东西", outcomes: [
        O(100, ["你盯着{foe}，不看那片甲。", "风还在灌，你的步子却更稳。"], { prof: { qing: 2 }, potential: 2 })
      ]}
    ]
  });

  C({
    id: "c-herb-belt", phase: ["after"], placeTags: ["forest", "water", "wild"], weight: 1, cooldown: 5,
    title: "腰间的药葫芦",
    text: ["{foe}腰间挂着一只小葫芦，塞子还是新的。", "摇起来有水声。可能是药，也可能是别的。", "喝一口试试，还是只把它收好。"],
    choices: [
      { id: "drink", label: "喝一口", outcomes: [
        O(50, ["是清苦的伤药。你的气血松快了些。"], { hp: 22, items: [{ id: "yao", n: 1 }] }),
        O(50, ["一口下去又麻又甜。你把剩下的吐掉了。"], { poison: 2, hp: -10 })
      ]},
      { id: "keep", label: "收好不喝", outcomes: [
        O(100, ["你把葫芦收进怀里，战场上不试没把握的东西。"], { items: [{ id: "qi", n: 1 }] })
      ]}
    ]
  });
})();
