var JH = globalThis.JH || (globalThis.JH = {});
JH.EVENTS = JH.EVENTS || [];

(function () {
  function P(e) { e.pool = "practice"; e.phase = e.phase || ["practice"]; JH.EVENTS.push(e); }
  function O(w, text, effects) { return { w: w, text: text, effects: effects || {} }; }

  P({
    id: "p-bell", sect: "chanwu", weight: 2, cooldown: 4,
    title: "晨钟",
    text: ["晨钟敲到第三下，你的心还浮在钟声外面。", "木人桩就在殿侧，桩上的坑都是旧的。", "继续入定，还是起身去把这一阵浮躁砸掉。"],
    choices: [
      { id: "sit", label: "继续入定", outcomes: [
        O(70, ["你把钟声听成自己的心跳，慢慢沉了下去。", "这一坐不深，可脉是定的。"], { potential: 8, prof: { nei: 4 } }),
        O(30, ["你坐不住。越坐越烦，最后只得睁眼。"], { potential: 3, mood: -3 })
      ]},
      { id: "stake", label: "起身砸桩", outcomes: [
        O(100, ["你在桩上连砸了二十掌。手痛，心却静了。", "架子比坐着的时候更实。"], { potential: 6, prof: { fist: 5 }, hp: -6, skillExp: 8 })
      ]}
    ]
  });

  P({
    id: "p-stake", sect: "chanwu", weight: 2, cooldown: 4,
    title: "桩裂了",
    text: ["木人桩被你砸出一道新缝，木屑崩到脸上。", "再砸，桩会断。停下来修，今日的功课就少一截。", "慧空禅师没有出声，只在殿门口站着。"],
    choices: [
      { id: "smash", label: "砸断它", outcomes: [
        O(60, ["桩断了。你收掌的时候，手还在抖，劲是整的。"], { potential: 9, prof: { fist: 4 }, hp: -8 }),
        O(40, ["断桩的反震回来，你虎口裂开。", "劲散了。"], { potential: 3, hp: -14, injury: 1 })
      ]},
      { id: "fix", label: "停手去修", outcomes: [
        O(100, ["你找绳子把桩箍上。师父看了一眼，点了点头。", "今日进境不多，心是定的。"], { potential: 6, rep: 1, contrib: 1, prof: { nei: 3 } })
      ]}
    ]
  });

  P({
    id: "p-koan", sect: "chanwu", weight: 2, cooldown: 5,
    title: "师兄问你一句",
    text: ["师兄在你入定的时候问：「拳是用来打人的，还是用来打自己的？」", "你若回答，这一坐就断了。", "你若不应，他也许会觉得你装。"],
    choices: [
      { id: "answer", label: "回答他", outcomes: [
        O(50, ["你说：先打自己站不稳的地方。", "师兄笑了一下，没再问。"], { potential: 7, rep: 1, prof: { nei: 3 } }),
        O(50, ["你说得又快又满。师兄摇头走了。", "你自己也觉得那句话是空的。"], { potential: 3, mood: -4 })
      ]},
      { id: "quiet", label: "不答", check: { stat: "will", dc: 12 },
        success: { text: ["你没有睁眼。问话过去之后，心里反而更静。"], effects: { potential: 9, prof: { nei: 4 } } },
        fail: { text: ["你想装静，呼吸却乱了。这一坐算是白坐。"], effects: { potential: 2 } }
      }
    ]
  });

  P({
    id: "p-push", sect: "qingwei", weight: 2, cooldown: 4,
    title: "推手里的破绽",
    text: ["与你推手的师兄忽然露出一个破绽，像是真的。", "按本门的法子，该粘住、化开，而不是抢。", "可这一下如果突然发力，也许能把柔劲破开。"],
    choices: [
      { id: "stick", label: "粘住再化", outcomes: [
        O(100, ["你没有抢。粘着那处破绽，把它化成他自己的失衡。", "师兄点了点头。"], { potential: 8, prof: { nei: 4 }, skillExp: 6 })
      ]},
      { id: "force", label: "突然发力", outcomes: [
        O(45, ["你发力的时机很好，师兄真的被你送出去半步。", "他自己也愣了。"], { potential: 10, prof: { fist: 3 } }),
        O(55, ["一发力，粘劲全断。师兄顺势把你推出圈子。", "你知道这一下不该。"], { potential: 3, hp: -8 })
      ]}
    ]
  });

  P({
    id: "p-hard-sword", sect: "qingwei", weight: 2, cooldown: 4,
    title: "剑意过刚",
    text: ["你练剑练到一半，剑上的劲忽然硬了。", "这不是观里要的剑。硬剑好懂，也容易断。", "把劲重新化软，还是让它硬一会儿，看看能走到哪。"],
    choices: [
      { id: "soft", label: "化回柔劲", outcomes: [
        O(100, ["你把剑上的刚意一寸寸卸掉。", "慢，可剑还是你的。"], { potential: 7, prof: { weapon: 3, nei: 3 } })
      ]},
      { id: "hard", label: "让它再硬一会儿", outcomes: [
        O(40, ["硬劲里你摸到一个以前没有的角度。", "你赶紧收回来，只记了那一下。"], { potential: 9, skillExp: 8 }),
        O(60, ["剑尖一颤，你的腕子被自己的劲扭了。"], { potential: 2, hp: -12 })
      ]}
    ]
  });

  P({
    id: "p-rain", sect: "qingwei", weight: 2, cooldown: 5,
    title: "夜雨",
    text: ["观外忽然下雨。雨点打在瓦上，像另一个人在推你的肩。", "这种夜里继续练，进境会静。", "去睡，明天的手会更稳。"],
    choices: [
      { id: "stay", label: "听雨继续", outcomes: [
        O(65, ["你把雨声听成呼吸，推手的圈子更圆了。"], { potential: 9, prof: { nei: 4 } }),
        O(35, ["雨太密，你的心跟着碎了。这一夜没有进境。"], { potential: 3, mood: -3 })
      ]},
      { id: "sleep", label: "回去睡", outcomes: [
        O(100, ["你收功睡觉。第二天手上的劲是稳的。"], { potential: 5, hp: 10, mp: 12, mood: 6 })
      ]}
    ]
  });

  P({
    id: "p-cliff", sect: "jianyue", weight: 2, cooldown: 4,
    title: "崖上的一式",
    text: ["你在崖壁的石纹里看见一式很险的剑。", "记住它，也许能用；记的时候若踏空，就是自己的血。", "也可以只把它当成风景，继续练你已经会的那几剑。"],
    choices: [
      { id: "memorize", label: "强记这一式", check: { stat: "int", dc: 14 },
        success: { text: ["你把那一式拆开，记进剑里。脚还在石头上。"], effects: { potential: 10, skillExp: 10, prof: { weapon: 4 } } },
        fail: { text: ["你看剑看得太深，脚下一空，小腿被石棱割开。", "那一式你没记住。"], effects: { hp: -16, injury: 1, potential: 2 } }
      },
      { id: "steady", label: "只练熟的", outcomes: [
        O(100, ["你把眼睛从石纹上挪开，把会的剑又练了一遍。", "不险，可每一剑都在。"], { potential: 6, prof: { weapon: 3, nei: 2 } })
      ]}
    ]
  });

  P({
    id: "p-path", sect: "jianyue", weight: 3, once: true, cooldown: 1,
    title: "剑途与气途",
    text: ["沈孤崖今日只说了一句：该选了。", "剑途盯着招式上的险，进境快，也更容易伤自己。", "气途只温养紫霞聚气功，慢，可心不乱。这条路选定之后，不会再问你第二次。"],
    choices: [
      { id: "jian", label: "走剑途", outcomes: [
        O(100, ["你说你要剑。师父看了你很久，点头。", "「那就自己为这一险负责。」"], { flag: { k: "swordPath", v: "jian" }, potential: 8, skillExp: 6 })
      ]},
      { id: "qi", label: "走气途", outcomes: [
        O(100, ["你说你先要气。师父把剑替你收进鞘里。", "「气若不定，剑再险也是空的。」"], { flag: { k: "swordPath", v: "qi" }, potential: 6, prof: { nei: 6 } })
      ]}
    ]
  });

  P({
    id: "p-misstep", sect: "jianyue", weight: 2, cooldown: 4,
    title: "踏空的半寸",
    text: ["崖边练步，你有半寸踏在了没有石头的地方。", "风从崖下翻上来，衣袂被吹得直响。", "收回来还来得及。继续按那一险步走完，可能是新的步法，也可能是一场坠落。"],
    choices: [
      { id: "back", label: "把脚收回", outcomes: [
        O(100, ["你把脚收回来。心跳很快，人还在崖上。"], { potential: 5, prof: { qing: 2 } })
      ]},
      { id: "step", label: "把这一步走完", check: { stat: "agi", dc: 14 },
        success: { text: ["那半寸下面其实有一个能借力的凸起。你走过去了。"], effects: { potential: 9, prof: { qing: 5 } } },
        fail: { text: ["没有凸起。你滑下去一尺，被自己的剑穗挂住。", "小腿青了一片。"], effects: { hp: -14, injury: 1, potential: 2 } }
      }
    ]
  });

  P({
    id: "p-injustice", sect: "yunyou", weight: 2, cooldown: 5,
    title: "有人来报不平",
    text: ["你正对着石锁砸掌，门外有人喊：镇东的货被抢了。", "洪铁掌没表态。他在看你会不会放下这一掌。", "去看看，今日的掌功就断了；留下，那个人的事就与你无关。"],
    choices: [
      { id: "go", label: "放下掌去看", outcomes: [
        O(100, ["你擦了擦手，跟着那人出了门。", "没打成架，可你把被抢的袋子夺了回来。掌上的热还在。"], { exp: 28, rep: 3, copper: 12, go: "road", potential: 4 })
      ]},
      { id: "stay", label: "闭门砸完", outcomes: [
        O(100, ["你把这一掌砸完。石锁上又多了一个印。", "门外的声音后来没了。"], { potential: 9, prof: { fist: 5 }, rep: -1 })
      ]}
    ]
  });

  P({
    id: "p-palm", sect: "yunyou", weight: 2, cooldown: 4,
    title: "掌力过了",
    text: ["这一掌下去，石锁没动，你的胸口先闷了。", "劲反了上来，喉头那口气压着没处去。", "再砸，可能把这口闷气砸散，也可能砸进内腑。"],
    choices: [
      { id: "vent", label: "对石再砸", outcomes: [
        O(55, ["第二掌把反上来的劲砸了出去。掌心发麻，人是通的。"], { potential: 8, prof: { fist: 4 }, hp: -6 }),
        O(45, ["第二掌更闷。你不得不停，在墙边缓了很久。"], { potential: 3, hp: -14 })
      ]},
      { id: "stop", label: "收掌调息", outcomes: [
        O(100, ["你收掌，把那口闷气慢慢呼出去。", "今日到此为止，也算数。"], { potential: 6, prof: { nei: 3 }, mp: 8 })
      ]}
    ]
  });

  P({
    id: "p-wine", sect: "yunyou", weight: 2, cooldown: 5,
    title: "帮中有酒",
    text: ["院里摆了酒。有人喊你去坐，说不喝就是不把兄弟当兄弟。", "碗沿还热着，酒气直往人脸上扑。", "喝了，掌上的劲今夜就散。不喝，有人会说你装清高。"],
    choices: [
      { id: "drink", label: "去坐一会儿", outcomes: [
        O(100, ["你喝了一碗。掌是热的，心也热。", "今夜不适合再砸。"], { mood: 8, rep: 2, potential: 3, mp: -6 })
      ]},
      { id: "no", label: "说今日要练", outcomes: [
        O(60, ["有人骂了一句，可洪铁掌替你把碗推开了。", "你回去又砸了十掌。"], { potential: 8, prof: { fist: 3 }, rep: 0 }),
        O(40, ["你拒绝得太硬。有人把酒泼在你脚边。", "这一晚你练是练了，心不静。"], { potential: 5, mood: -6, rep: -1 })
      ]}
    ]
  });

  P({
    id: "p-cold", sect: "youling", weight: 3, cooldown: 3,
    title: "寒玉过寒",
    text: ["寒玉榻今天比往常更冷。你的牙关已经在打颤。", "忍下去，素心合修诀会快一截。", "起身暖一暖，今日就只能算半次功课。"],
    choices: [
      { id: "endure", label: "忍寒续修", check: { stat: "con", dc: 13 },
        success: { text: ["冷还在，可你的息已经从寒里穿过去了。", "这一次比平日深。"], effects: { potential: 12, prof: { nei: 4 }, skillExp: 6 } },
        fail: { text: ["寒气入脉。你不得不滚下石榻，手指发紫。"], effects: { potential: 3, hp: -14, cold: 2 } }
      },
      { id: "warm", label: "起身暖体", outcomes: [
        O(100, ["你到灶边烤了烤手。安全，也浅。"], { potential: 5, hp: 6, cold: -2 })
      ]}
    ]
  });

  P({
    id: "p-finger", sect: "youling", weight: 2, cooldown: 4,
    title: "软剑缠住了手指",
    text: ["软剑在一个回环里缠住了你的食指。", "再用力，剑会按你的意思走，手指也可能被自己割开。", "停下来解开，这一式就断了。"],
    choices: [
      { id: "go", label: "让它继续走", outcomes: [
        O(50, ["剑从指缝里滑出去，那一式竟被你走完了。"], { potential: 9, skillExp: 8, prof: { weapon: 3 } }),
        O(50, ["剑刃翻起来，你的指节被割开一道。", "血滴在剑上，你只好停。"], { potential: 2, hp: -12, injury: 1 })
      ]},
      { id: "stop", label: "停手解开", outcomes: [
        O(100, ["你慢慢把剑解开。没有血，这一式也不完整。"], { potential: 5, prof: { weapon: 2 } })
      ]}
    ]
  });

  P({
    id: "p-memory", sect: "youling", weight: 2, cooldown: 5,
    title: "不该想起的人",
    text: ["寒意里你忽然想起一个不该记的名字。", "心一热，剑就慢。幽陵要的是冷。", "把这点热按灭，还是让它在心里停一会儿。"],
    choices: [
      { id: "cold", label: "按灭它", outcomes: [
        O(100, ["你把那个名字压回寒意里。剑又轻了。", "轻得有点不像你自己。"], { potential: 8, prof: { nei: 3 }, mood: -4 })
      ]},
      { id: "keep", label: "让它停一会儿", outcomes: [
        O(45, ["你允许自己记了一小会儿。奇怪的是，下一剑更准。"], { potential: 7, mood: 6, skillExp: 4 }),
        O(55, ["心一乱，寒玉上的功课全散了。"], { potential: 2, mood: 2 })
      ]}
    ]
  });

  P({
    id: "p-cauldron", sect: "duzhao", weight: 3, cooldown: 3,
    title: "药鼎响了",
    text: ["鼎里忽然一声怪响，盖子跳了跳。", "再加一把毒材，火候就到了，人也可能被倒灌的烟放倒。", "撤火，这一鼎就废了。"],
    choices: [
      { id: "more", label: "加大毒材", outcomes: [
        O(50, ["烟是黑的，可你接住了。这一鼎成了。", "指尖还是麻的。"], { potential: 12, items: [{ id: "poisonbag", n: 1 }], rep: -1, hp: -6 }),
        O(50, ["烟倒灌进你的口鼻。你把鼎踢翻才活下来。"], { potential: 2, hp: -18, poison: 2, deviation: 1, rep: -1 })
      ]},
      { id: "out", label: "撤火保命", outcomes: [
        O(100, ["你撤了火。鼎废了，人还站着。", "万蛊子在门外哼了一声。"], { potential: 5, rep: 0 })
      ]}
    ]
  });

  P({
    id: "p-gu", sect: "duzhao", weight: 2, cooldown: 5,
    title: "蛊虫爬出来了",
    text: ["一只细虫从鼎沿爬出来，停在你手背上。", "捉住它，能当材料。捏死它，今晚就安生。", "它若钻进袖子，就不是你说了算。"],
    choices: [
      { id: "catch", label: "捉住", check: { stat: "agi", dc: 13 },
        success: { text: ["你用毒砂掌套把它拈住，装进小瓶。"], effects: { items: [{ id: "poisonbag", n: 1 }], potential: 6 } },
        fail: { text: ["它钻进袖口，在你腕上咬了一口。"], effects: { poison: 2, hp: -12, potential: 2 } }
      },
      { id: "kill", label: "捏死", outcomes: [
        O(100, ["你捏死了它。鼎还在，这一夜没有再出乱子。"], { potential: 6, prof: { nei: 2 } })
      ]}
    ]
  });

  P({
    id: "p-fellow", sect: "duzhao", weight: 2, cooldown: 5,
    title: "同门中了毒",
    text: ["隔壁的弟子倒在门槛上，嘴角发黑。", "你手里正好有刚炼的药。救他，这一炉就没了。", "不救，把他身上还没化开的毒材留下，也说得通。这里本来就这样。"],
    choices: [
      { id: "save", label: "把药给他", outcomes: [
        O(100, ["你把药灌了进去。他活了，看你的眼神却不怎么感激。", "这一炉是废了。"], { potential: 4, rep: 3, hp: -4 })
      ]},
      { id: "take", label: "留下毒材", outcomes: [
        O(100, ["你从他身上取走没化开的毒材，人没有管。", "他后来被别人拖走了。你不知道拖去哪。"], { items: [{ id: "poisonbag", n: 1 }], potential: 8, rep: -3 })
      ]}
    ]
  });

  P({
    id: "p-scroll", sect: "liehuo", weight: 3, cooldown: 3,
    title: "秘卷上的字浮起来",
    text: ["秘卷上有一行字，平时是看不见的。今天它自己浮了出来。", "再翻一层，炽气会更纯，也会更容易逆走。", "合上卷，今日就到这里。焰无极不会骂你，他自己也不是天天翻。"],
    choices: [
      { id: "more", label: "再翻一层", outcomes: [
        O(48, ["你把那一行记了下来。真气又热又顺。"], { potential: 12, skillExp: 8, prof: { nei: 3 } }),
        O(52, ["字是看见了，气却逆了。你不得不把卷扔开。"], { potential: 3, deviation: 2, hp: -14 })
      ]},
      { id: "close", label: "今日作罢", outcomes: [
        O(100, ["你把卷合上。炉火还在，你的经脉没有着。"], { potential: 6, prof: { nei: 2 } })
      ]}
    ]
  });

  P({
    id: "p-heat", sect: "liehuo", weight: 2, cooldown: 4,
    title: "真气发烫",
    text: ["丹田里的气烫得像一块炭。", "把它散到四肢，人会虚，可不会烧坏。", "把它压紧，明天会更强，今夜可能睡不着。"],
    choices: [
      { id: "vent", label: "散到四肢", outcomes: [
        O(100, ["你把炽气散开。手心出了一层汗，人松了。"], { potential: 5, hp: 8, mp: -6 })
      ]},
      { id: "press", label: "压紧", outcomes: [
        O(50, ["你把那块炭压成一条线。疼，可它听你的。"], { potential: 10, prof: { nei: 4 } }),
        O(50, ["压不住。你在地上坐了很久，等它自己凉。"], { potential: 2, deviation: 1, hp: -10 })
      ]}
    ]
  });

  P({
    id: "p-heartfire", sect: "liehuo", weight: 2, cooldown: 5,
    title: "心口有火",
    text: ["不是丹田，是心口。像有人在里面点了一盏不该点的灯。", "灯焰一下一下地跳，和你的心跳叠在一起。", "这就是走火前的样子。你可以停，也可以把这盏灯当成燃料。"],
    choices: [
      { id: "stop", label: "停下来", outcomes: [
        O(100, ["你停了。灯还在，可没有烧起来。", "你去喝了一瓢冷水。"], { potential: 4, deviation: 0, clearDeviation: true })
      ]},
      { id: "burn", label: "把它点着", outcomes: [
        O(40, ["灯变成了你能用的炽气。你自己也吓了一跳。"], { potential: 11, deviation: 1 }),
        O(60, ["灯烧到了经脉上。你不得不以头抢地，才把气按住。"], { hp: -16, deviation: 2, potential: 2 })
      ]}
    ]
  });

  P({
    id: "p-xiao", sect: "biyu", weight: 2, cooldown: 4,
    title: "箫声错了",
    text: ["你按阵图走了三步，远处忽然有一截走调的箫声。", "是风，还是有人故意吹错，分不清。", "继续按图，还是跟着那截错音改自己的步子。"],
    choices: [
      { id: "map", label: "按图走", check: { stat: "int", dc: 14 },
        success: { text: ["错音是风。你按图走完，阵眼还在原来的地方。"], effects: { potential: 9, prof: { nei: 4 } } },
        fail: { text: ["你太信图，没发现风已经把石子移了。这一圈是空的。"], effects: { potential: 3 } }
      },
      { id: "music", label: "随乐改步", outcomes: [
        O(50, ["那截错音里有一个新的步位。你跟着走，阵居然更圆。"], { potential: 10, skillExp: 6 }),
        O(50, ["你被错音带走，在自己的阵里迷了路。"], { potential: 2, mood: -4 })
      ]}
    ]
  });

  P({
    id: "p-array", sect: "biyu", weight: 2, cooldown: 4,
    title: "阵眼歪了",
    text: ["阵眼的那块石头偏了两指。", "是你上次收功时碰的，石上还留着一点潮气。", "改回来要费心，将错就错也许能生出新阵。"],
    choices: [
      { id: "fix", label: "改回来", outcomes: [
        O(100, ["你把石头挪回原位。五转还是五转。", "稳。"], { potential: 7, prof: { nei: 3 }, contrib: 1 })
      ]},
      { id: "keep", label: "将错就错", check: { stat: "int", dc: 15 },
        success: { text: ["偏的那两指正好让第三转更快。你把新位置记了下来。"], effects: { potential: 11, skillExp: 8 } },
        fail: { text: ["新阵不成立。你在里面走了半个时辰，什么都没得到。"], effects: { potential: 2, mp: -8 } }
      }
    ]
  });

  P({
    id: "p-tide", sect: "biyu", weight: 2, cooldown: 5,
    title: "潮声",
    text: ["码头外的潮水今夜特别响，一声一声，像在给箫打拍子。", "船板跟着那拍子轻轻晃，你的呼吸也不自觉跟上了。", "跟着潮声练，容易有顿悟，也容易把自己的节奏交出去。"],
    choices: [
      { id: "follow", label: "跟着潮声", outcomes: [
        O(55, ["你的箫和潮对上了。有一瞬间，阵图自己亮了一下。"], { potential: 10, prof: { nei: 3 } }),
        O(45, ["潮声一乱，你的箫也乱了。你吹不下去。"], { potential: 3, mood: -3 })
      ]},
      { id: "own", label: "按自己的拍子", outcomes: [
        O(100, ["你不理潮水。箫声又慢又稳。", "没有顿悟，可每一声都是你的。"], { potential: 6, prof: { weapon: 3 } })
      ]}
    ]
  });

  P({
    id: "p-absorb", sect: "yunhe", weight: 3, cooldown: 4,
    title: "有一股气不是你的",
    text: ["纳息到一半，你感到一股外来的内力顺着雾渗进来。", "像是谷里前人留下的。转化吸纳，可能补你；吸纳过量，丹田会鼓。", "散掉它，心境是安全的。"],
    choices: [
      { id: "take", label: "转化吸纳", outcomes: [
        O(55, ["你把那股气纳进归元纳息功里，化成自己的。", "很满，可没有胀痛。"], { potential: 10, mp: 16, prof: { nei: 4 } }),
        O(45, ["气太多了。你的丹田发胀，不得不把一半重新吐出去。"], { potential: 3, hp: -12, mp: 6 })
      ]},
      { id: "drop", label: "散去", outcomes: [
        O(100, ["你把那股气散进雾里。心还是静的。"], { potential: 6, mood: 4, prof: { nei: 2 } })
      ]}
    ]
  });

  P({
    id: "p-mood", sect: "yunhe", weight: 2, cooldown: 4,
    title: "心浮起来了",
    text: ["你明明在纳息，心里却在想镇上的事、明天的路、昨夜的那一架。", "一口气吸到一半，又从心口散了。", "心境一浮，步法就重。可以硬压下去，也可以停，等它自己落。"],
    choices: [
      { id: "press", label: "硬压下去", outcomes: [
        O(45, ["你把杂念压住了。息还在，只是有点紧。"], { potential: 8, mood: -2 }),
        O(55, ["越压越浮。你练了半个时辰，等于没练。"], { potential: 2, mood: -6 })
      ]},
      { id: "wait", label: "停下来等", outcomes: [
        O(100, ["你走到溪边坐下，什么都不练。", "等心跳慢了，再纳的那一口气又长又轻。"], { potential: 7, mood: 8, prof: { qing: 3 } })
      ]}
    ]
  });

  P({
    id: "p-crane", sect: "yunhe", weight: 2, cooldown: 5,
    title: "雾里有鹤鸣",
    text: ["雾的另一头有一声鹤鸣。谷里其实没有养鹤。", "跟过去，可能是前人留的足迹；也可能只是你听错了。", "留在原地把息纳完，是今日的本分。"],
    choices: [
      { id: "follow", label: "循声走", outcomes: [
        O(50, ["雾散的地方有一串很轻的脚印，停在一块石头前。", "石头下压着一张旧纸角。"], { items: [{ id: "page", n: 1 }], potential: 4 }),
        O(50, ["什么都没有。你在雾里走丢了一会儿，功课断了。"], { potential: 2, mp: -6 })
      ]},
      { id: "stay", label: "留在原地", outcomes: [
        O(100, ["你把鹤鸣当成风。这一口气纳得很完整。"], { potential: 8, prof: { nei: 4 }, mood: 3 })
      ]}
    ]
  });

  P({
    id: "p-anger", sect: "jinding", weight: 3, cooldown: 4,
    title: "嗔念",
    text: ["练剑练到一招时，你忽然想起一个让你生气的人。", "剑尖抖了一下。这就是嗔。", "灭掉它再练，还是顺着这股气把这一斩发泄出去。"],
    choices: [
      { id: "calm", label: "灭念再练", outcomes: [
        O(100, ["你停了三息，把那个人从剑上拿掉。", "再斩出去的时候，心里是平的。"], { potential: 8, prof: { nei: 3 }, rep: 1, skillExp: 4 })
      ]},
      { id: "vent", label: "顺着气斩", outcomes: [
        O(100, ["这一斩又快又狠，石坪上多了一道白印。", "你知道这是破戒。回复会慢，庵里的人也会知道。"], { potential: 6, skillExp: 8, precept: 1, rep: -2, mood: -3 })
      ]}
    ]
  });

  P({
    id: "p-precept", sect: "jinding", weight: 2, cooldown: 4,
    title: "多一课",
    text: ["静念师太让你在今日的功课之外，再抄一段戒律。", "抄了，剑练得少，声望与心会更稳。", "不抄，把时间都给剑，没有人当场拦你。"],
    choices: [
      { id: "copy", label: "把戒律抄完", outcomes: [
        O(100, ["你抄完了。字不好看，可每一笔都是静的。"], { potential: 6, rep: 2, contrib: 2, prof: { nei: 3 } })
      ]},
      { id: "sword", label: "时间都给剑", outcomes: [
        O(70, ["你多练了二十剑。手是熟的，心略浮。"], { potential: 8, skillExp: 8, rep: -1 }),
        O(30, ["师太后来还是知道了。她没骂你，只让你把灯灭了早些睡。"], { potential: 4, rep: -2, mood: -4 })
      ]}
    ]
  });

  P({
    id: "p-senior", sect: "jinding", weight: 2, cooldown: 5,
    title: "师姐看了你一剑",
    text: ["师姐在旁边看了很久，最后说：你这一剑太想赢。", "她没有拔剑，只是用目光比了比你的肩。", "你可以请她再看一遍，按她的改；也可以觉得她多事。"],
    choices: [
      { id: "listen", label: "请她再看", outcomes: [
        O(100, ["她只改了你的肩。下一剑果然不再往前探。"], { potential: 8, skillExp: 8, rep: 1 })
      ]},
      { id: "pride", label: "觉得她多事", outcomes: [
        O(40, ["你自己又练了一遍，居然也找到了那个肩。"], { potential: 7, skillExp: 4 }),
        O(60, ["你带着气又斩了十剑，一剑比一剑浮。"], { potential: 2, mood: -5, precept: 1 })
      ]}
    ]
  });

  P({
    id: "p-insight", weight: 2, early: true, cooldown: 6,
    title: "忽然通了",
    text: ["你没有想什么，可某一息里，气自己走对了。", "这种时候最怕用力去抓。", "顺着它，让它走完。"],
    choices: [
      { id: "flow", label: "顺势而为", outcomes: [
        O(100, ["你没有加力。那一息走完之后，你知道自己懂了一点以前不懂的东西。"], { potential: 11, prof: { nei: 4 }, skillExp: 6 })
      ]}
    ]
  });

  P({
    id: "p-spar", joined: true, weight: 2, cooldown: 4,
    title: "师兄叫你过两招",
    text: ["师兄在门外敲了敲，说只过两招，点到为止。", "比试会耗气血，也会让招式更熟。", "拒绝的话，今日的功课可以做完。"],
    choices: [
      { id: "yes", label: "过两招", outcomes: [
        O(60, ["两招都是你先找到的空门。师兄笑着停了手。"], { potential: 6, skillExp: 10, hp: -8, exp: 12 }),
        O(40, ["你被他点中肩井，半边胳膊麻了半刻。", "可你看清了他怎么点的。"], { potential: 4, skillExp: 8, hp: -14 })
      ]},
      { id: "no", label: "今日不比", outcomes: [
        O(100, ["你说功课还没完。师兄没勉强。"], { potential: 7, prof: { nei: 3 } })
      ]}
    ]
  });

  P({
    id: "p-fragment", weight: 2, cooldown: 7,
    title: "垫子底下的纸角",
    text: ["你起身时，坐垫底下露出一个纸角。", "像是谁夹在那里忘了。字只剩小半行。", "收起来，还是塞回去，当没看见。"],
    choices: [
      { id: "take", label: "收起来", outcomes: [
        O(45, ["那半行字你看不太懂，可纸是旧的，值得留。"], { items: [{ id: "page", n: 1 }], potential: 3 }),
        O(55, ["纸上只是前人的功课账，没有功法。", "你还是收着，也许以后能对上。"], { potential: 4, contrib: 1 })
      ]},
      { id: "back", label: "塞回去", outcomes: [
        O(100, ["你把纸角塞回去，继续练。", "有些东西不必经你的手。"], { potential: 6, rep: 1 })
      ]}
    ]
  });

  P({
    id: "p-demon", weight: 2, cooldown: 5,
    title: "坐下之后看见另一个自己",
    text: ["你闭上眼，看见一个人坐在对面，脸是你的。", "他问你：若这一门不能让你赢，你还留吗？", "回答他，还是当他不存在。"],
    choices: [
      { id: "face", label: "回答他", outcomes: [
        O(50, ["你说：留不留，等打完这一坐再说。", "那个人消失了。你的息比刚才更稳。"], { potential: 8, prof: { nei: 3 }, demon: false }),
        O(50, ["你答得太满。他笑了一下，你心口一跳。", "这一坐里始终有个声音。"], { potential: 3, deviation: 1, demon: true })
      ]},
      { id: "ignore", label: "睁眼当没看见", outcomes: [
        O(100, ["你睁开眼。殿里只有你。", "心还在跳，可功课可以继续。"], { potential: 5, mood: -2 })
      ]}
    ]
  });

  P({
    id: "p-pilgrim", once: true, weight: 1, cooldown: 5,
    title: "门外有人求助",
    text: ["一个过路人在门外问，有没有人能看看他扭了的脚。", "你不是药铺，可你手里有金创的法子。", "去看他，这一坐就断了。"],
    choices: [
      { id: "help", label: "出去看看", outcomes: [
        O(70, ["你帮他把脚正了。他留下一把铜钱和一句谢。"], { copper: 15, rep: 2, potential: 3, exp: 10 }),
        O(30, ["脚不是扭的。他趁你蹲下，摸向你的口袋。", "你发现了，把他赶走了。"], { rep: 1, potential: 2, mood: -3 })
      ]},
      { id: "no", label: "请他去镇上", outcomes: [
        O(100, ["你告诉他青石镇有药铺，然后把门带上。", "这一坐你做完了。"], { potential: 7, prof: { nei: 2 } })
      ]}
    ]
  });

  P({
    id: "p-weather", weight: 1, cooldown: 4,
    title: "天气变了",
    text: ["刚才还是晴的，这会儿风里已经有雨。", "在雨里练完，可能有一点额外的体悟，也会着凉。", "收功回屋，是最普通的选择。"],
    choices: [
      { id: "rain", label: "在雨里练完", outcomes: [
        O(55, ["雨把你的呼吸洗得很干净。你练完的时候，人是清醒的。"], { potential: 8, prof: { nei: 2 }, cold: 1 }),
        O(45, ["雨太冷。你练到一半就在发抖，只好停下。"], { potential: 3, cold: 2, hp: -8 })
      ]},
      { id: "in", label: "收功回屋", outcomes: [
        O(100, ["你在雨下来之前收了功。普通，完整。"], { potential: 6 })
      ]}
    ]
  });

  P({
    id: "p-omen", weight: 2, cooldown: 4,
    title: "气走反了半寸",
    text: ["你感到真气在某一处走反了半寸。", "这是走火的前兆，现在停还来得及。", "若你偏要把它矫正过来再收功，有可能更进一步，也有可能今晚就逆。"],
    choices: [
      { id: "stop", label: "立刻停", outcomes: [
        O(100, ["你停了。那半寸慢慢回到原处。", "没有进境，也没有出事。"], { potential: 4, mp: 6 })
      ]},
      { id: "fix", label: "把它矫正", check: { stat: "will", dc: 14 },
        success: { text: ["你很小心地把那半寸导正。收功的时候，比开始深了一点。"], effects: { potential: 9, prof: { nei: 4 } } },
        fail: { text: ["你导过了。真气逆走，你不得不以额头抵住地面。"], effects: { deviation: 2, hp: -12, potential: 2 } }
      }
    ]
  });

  P({
    id: "p-listen", once: true, placeTags: ["town"], weight: 4, early: true, cooldown: 2,
    title: "茶棚里有人问你",
    text: ["柳听霜坐在你侧面，扇子没打开。", "她问得很轻：以后若要拜师，你想要一个护着你的门，还是一个让你自己走的门？", "她说答不答都行。可你知道她在记。"],
    choices: [
      { id: "shelter", label: "要一个护着我的门", outcomes: [
        O(100, ["你说想先有个地方落脚。她点头，像把这句话收进袖子。"], { rep: 1, potential: 4 })
      ]},
      { id: "road", label: "我自己走", outcomes: [
        O(100, ["你说门可以以后再看。她笑了一下，没有反驳。"], { potential: 6, prof: { qing: 2 } })
      ]}
    ]
  });

  P({
    id: "p-stick", once: true, weight: 3, cooldown: 2,
    title: "歪了一寸的棍",
    text: ["慧尘把木棍递到你面前，比划了一个他自己也说不清的架势。", "最后那一寸是歪的。他看着你，等你告诉他要不要改。", "改了，他会谢。不改，他也许今晚又能顺一次。"],
    choices: [
      { id: "fix", label: "帮他把那一寸扳正", outcomes: [
        O(100, ["你按住他的腕，把棍子送回正中。慧尘哦了一声，像第一次看懂。"], { potential: 6, prof: { weapon: 3 }, rep: 1 })
      ]},
      { id: "leave", label: "让他自己再砸", outcomes: [
        O(100, ["你说顺的那一下不必急着改。他点头，又把棍子抡歪了。"], { potential: 4, prof: { fist: 2 } })
      ]}
    ]
  });

  P({
    id: "p-elder", once: true, weight: 3, cooldown: 2,
    title: "老人替你顺了半口气",
    text: ["陆沉舟从你身边走过，忽然停住。", "他说你的肩高了半分，气就堵在那里。", "他可以帮你按下去。也可以当你没听见，继续自己练。"],
    choices: [
      { id: "yes", label: "请他按一下", outcomes: [
        O(100, ["他的手很轻。肩落下去的时候，你才觉得刚才有多僵。"], { potential: 8, prof: { nei: 3 }, mp: 8 })
      ]},
      { id: "no", label: "我自己来", outcomes: [
        O(100, ["你谢过他，仍按原来的架子练完。他没有再劝。"], { potential: 5, prof: { fist: 2 } })
      ]}
    ]
  });
})();
