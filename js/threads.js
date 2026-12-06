var JH = globalThis.JH || (globalThis.JH = {});

JH.THREAD_DEFS = {
  helianshuo: {
    name: "赫连朔",
    wait: {
      1: "话还在你身上。官道北坡往北是北渡，荒原东边是废垒，伤兵在旗杆下。他不让你站队。",
      2: "伤兵已经知道他还活着。他人在官道或荒原，仍不问你站哪头。荒原上能遇见另一边的韩砺。",
      3: "两边都知道了。这是他们的结义，不是你的立场。人还在官道和荒原。"
    }
  },
  huichen: {
    name: "慧尘",
    wait: {
      1: "他被一只没头的包卷住了，自己也说不清。包可以送到青石镇茶棚，也可以不去。人在破庙。",
      2: "包已经不在他手上。他仍说不清那是谁的。他人在破庙。"
    }
  },
  jiangxian: {
    name: "江小闲",
    wait: {
      1: "玉在官道的山贼身上。打跑一个就能还。他人在青石镇，不去也不耽误你走路。",
      2: "玉还了。他爹的人还在找他。你可以替他去茶棚说一声，也可以放下。他人在青石镇。",
      3: "茶棚知道他没事。他自己接着走。人还在青石镇。"
    }
  },
  suqingluo: {
    name: "苏青萝",
    wait: {
      1: "她在躲一个从沼里出来的人。你答应了不说她在河谷。再遇见，接的是上次。",
      2: "躲的那个人过去了。她的事是她的。人还在清溪河谷。"
    }
  },
  liushuang: {
    name: "柳听霜",
    wait: {
      1: "她只听，不拉你。你进了门之后，她会把名字记下。人在青石镇茶棚边。",
      2: "她记下了你进的门，要向官里交差。这是她的事，她不派你的活。"
    }
  },
  xuanzheng: {
    name: "玄正",
    wait: {
      1: "你听见门里有不便说的一角。不必去断。他人在清微东岭的观门。"
    }
  },
  guqingheng: {
    name: "顾清衡",
    wait: {
      1: "他和同门的争执是他们的。你只是听见，或陪他站着。人在剑岳的崖上。",
      2: "他们自己打过了。没有要你来判。人还在剑岳。"
    }
  },
  luchenzhou: {
    name: "陆沉舟",
    wait: {
      1: "他在等一个故人，不是等你。人在苍莽林。境界或功夫够了，他才多说一句。",
      2: "那一句他已经说了。故人仍不是你。人在苍莽林。"
    }
  },
  yanzhao: {
    name: "炎昭",
    wait: {
      1: "你只答应替他给明姝带一句：他还没接那盏火。教里的存亡是他们的。人在禁地外围。",
      2: "话已经带到明姝那里。火还是他们的火。"
    }
  },
  jingci: {
    name: "静慈",
    wait: {
      1: "门规是她的。你不是来继承金顶庵的。人在官道北坡。"
    }
  },
  yaopu: {
    name: "药铺掌柜",
    wait: {
      1: "他请你猎三头狼，官道和黑风林都有。这不是你的出身故事。猎完他仍卖药。",
      2: "狼的事他谢过了。铺子还是铺子。"
    }
  }
};

JH.threadBeat = function (state, id) {
  var row = state && state.threads && state.threads[id];
  return row ? (row.beat | 0) : 0;
};

JH.threadOpen = function (state, id) {
  var row = state && state.threads && state.threads[id];
  return !!(row && row.beat > 0 && !row.closed);
};

JH.setThread = function (state, id, beat, opts) {
  opts = opts || {};
  if (!state.threads) state.threads = {};
  var cur = state.threads[id] || { beat: 0, closed: false };
  var rose = beat > (cur.beat | 0);
  if (rose) cur.beat = beat;
  if (opts.close) cur.closed = true;
  state.threads[id] = cur;
  if (rose && opts.note) JH.pushNote(state, opts.note, opts.place || state.place, id, !!opts.replace);
  return cur;
};

JH.pushNote = function (state, text, place, who, replace) {
  if (!text) return;
  state.notes = state.notes || [];
  if (replace && who) state.notes = state.notes.filter(function (n) { return n.who !== who; });
  state.notes.push({ place: place || state.place || "", who: who || "", text: text });
  if (state.notes.length > 24) state.notes = state.notes.slice(-24);
};

JH.notesHere = function (state) {
  var here = state.place;
  var near = {};
  JH.nearbyOf(state).forEach(function (n) { if (n.id) near[n.id] = 1; });
  return (state.notes || []).filter(function (n) {
    return n.place === here || (n.who && near[n.who]);
  }).slice(-3);
};

JH.threadEntries = function (state) {
  var out = [];
  Object.keys(JH.THREAD_DEFS).forEach(function (id) {
    if (!JH.threadOpen(state, id)) return;
    var def = JH.THREAD_DEFS[id];
    var beat = JH.threadBeat(state, id);
    var wait = def.wait[beat] || def.wait[1] || "";
    if (id === "jiangxian" && state.tasks && state.tasks.jade && state.tasks.jade.status === "active") {
      var holding = !!(state.flags && state.flags["jade-from-bandit"] && JH.itemQty(state, "jade") >= 1);
      wait = holding
        ? "养气玉在你身上（寻玉 1/1）。可以还给青石镇的江小闲，也可以私藏。私藏他会记得。"
        : "官道上那伙山贼还带着玉（寻玉 0/1）。打跑带「寻玉」的那一个，玉才会到你手里。";
    }
    if (id === "yaopu" && state.tasks && state.tasks.wolves && state.tasks.wolves.status === "active") {
      wait = JH.taskLabel(state, "wolves") + "。" + wait;
    }
    out.push({ id: id, name: def.name, beat: beat, wait: wait });
  });
  return out;
};

JH.sectErrandLine = function (state) {
  if (!state || !state.sect || !state.tasks) return "";
  var les = state.tasks.lessons;
  if (les && les.status === "active") return "师父的功课 " + les.progress + "/3。这是门里的事，不去也不耽误你走路。";
  var border = state.tasks.border;
  if (border && border.status === "active") return "边关旧甲是师父的差事，废壑在荒原东北。不去也不耽误你走路。";
  var stone = state.tasks.inscription;
  if (stone && stone.status === "active") return "石室残句是门里的下一句，不是你的结局。看墙可以，守陵人守的是前人的墓。";
  return "";
};

JH.noteSeen = function (state, id) {
  state.seen = state.seen || {};
  state.seen[id] = (state.seen[id] | 0) + 1;
  return state.seen[id];
};

JH.seenCount = function (state, id) {
  return (state.seen && state.seen[id]) | 0;
};

JH.syncThreads = function (state) {
  if (!state || !state.tasks) return;
  var jade = state.tasks.jade;
  if (jade && jade.status === "active") JH.setThread(state, "jiangxian", 1);
  if (jade && jade.status === "done" && JH.threadBeat(state, "jiangxian") < 2) {
    JH.setThread(state, "jiangxian", 2, { note: "玉还了。江小闲还在青石镇，后面的事你可以帮，也可以放下。" });
  }
  var oath = state.tasks.oath;
  if (oath && oath.status === "active") JH.setThread(state, "helianshuo", 1);
  if ((oath && oath.status === "done") || (state.flags && state.flags["oath-told"])) {
    if (JH.threadBeat(state, "helianshuo") < 2) {
      JH.setThread(state, "helianshuo", 2, { note: "伤兵知道赫连朔还活着。他没有问你站哪一边。", place: "fort", who: "helianshuo" });
    }
  }
  var wolves = state.tasks.wolves;
  if (wolves && wolves.status === "active") JH.setThread(state, "yaopu", 1);
  if (wolves && wolves.status === "done") JH.setThread(state, "yaopu", 2, { close: true });
};

JH.qualifiedForLu = function (state) {
  if (!state) return false;
  if ((state.realm | 0) >= 1) return true;
  if ((state.prof.nei || 0) >= 16) return true;
  if ((state.prof.weapon || 0) >= 20) return true;
  return false;
};

JH.personAct = function (state, who, act) {
  if (act === "huichen-carry") {
    state.flags["huichen-bundle"] = 1;
    JH.setThread(state, "huichen", 1, { note: "慧尘把一只没头的包交给你。茶棚可以放下，不去也行。", who: "huichen" });
    return { ok: true, text: "你应下把包带到茶棚。他仍说不清里面是什么。" };
  }
  if (act === "huichen-leave") {
    JH.setThread(state, "huichen", 2, { note: "那包东西仍在慧尘手里。他自己也说不清。", who: "huichen" });
    return { ok: true, text: "你没有接。慧尘把包抱回去，像抱一件不认识的东西。" };
  }
  if (act === "deliver-bundle") {
    state.flags["huichen-bundle"] = 0;
    state.flags["huichen-delivered"] = 1;
    JH.setThread(state, "huichen", 2, { note: "茶棚收下了慧尘的包。他还是说不清那是谁的。", place: "town", who: "huichen" });
    return { ok: true, text: "茶棚掌柜把包压进柜台下，没有问里面是什么。" };
  }
  if (act === "jiangxian-tea") {
    state.flags["jiangxian-tea"] = 1;
    JH.setThread(state, "jiangxian", 3, { note: "你替江小闲在茶棚说了一声。他自己接着走。", place: "town", who: "jiangxian" });
    return { ok: true, text: "你在茶棚说江小闲还在镇上。掌柜点头，没有再问。" };
  }
  if (act === "jiangxian-drop") {
    state.flags["jiangxian-drop"] = 1;
    JH.setThread(state, "jiangxian", 3, { close: true, replace: true, note: "你放下了江小闲后面的事。玉已经还了。", who: "jiangxian" });
    return { ok: true, text: "你说后面的事他自己走。他挠了挠头，没有拉你。" };
  }
  if (act === "jiangxian-keep") {
    if (!state.flags["jade-from-bandit"] || JH.itemQty(state, "jade") < 1) {
      return { ok: false, text: "你身上没有那块从山贼那里夺来的玉。" };
    }
    state.flags["jade-kept"] = 1;
    if (state.tasks.jade) state.tasks.jade.status = "done";
    state.rep -= 2;
    state.enyi = Math.max(0, (state.enyi | 0) - 1);
    JH.setThread(state, "jiangxian", 3, { close: true, replace: true, note: "你把养气玉私藏了。江小闲不再见你。", who: "jiangxian" });
    return { ok: true, text: "你把玉收进怀里。江小闲愣住，没再说话。声望掉了一截，这块玉归你，他也不会再托你办事。" };
  }
  if (act === "suo-quiet") {
    state.flags["suo-quiet"] = 1;
    JH.setThread(state, "suqingluo", 1, { note: "你答应苏青萝，不说她在河谷。", who: "suqingluo" });
    return { ok: true, text: "你点了头。她的事仍是她的事。" };
  }
  if (act === "suo-own") {
    return { ok: true, text: "你说这是她的事。她没有生气，也没有再拉你。" };
  }
  if (act === "yan-word") {
    state.flags["yan-word"] = 1;
    JH.setThread(state, "yanzhao", 1, { note: "炎昭只托你给明姝带一句：他还没答应。", who: "yanzhao" });
    return { ok: true, text: "你只带这一句。教里的火，仍是他们的。" };
  }
  if (act === "yan-no") {
    return { ok: true, text: "你说你不插手。炎昭像松了口气。" };
  }
  if (act === "leave-letter") {
    state.flags["letter-hooked"] = 1;
    var hook = "";
    if (JH.threadOpen(state, "helianshuo")) hook = "helianshuo";
    else if (JH.threadOpen(state, "jiangxian")) hook = "jiangxian";
    else if (JH.threadOpen(state, "liushuang")) hook = "liushuang";
    state.flags["letter-for"] = hook;
    var text = "掌柜把没头的信压在茶壶下：「先放着。你以后卷进谁的事，也许对得上。」";
    if (hook === "helianshuo") text = "掌柜看了一眼：「边关的语气。你既替赫连朔带话，这封也许是同一路的，不是你的使命。」";
    if (hook === "jiangxian") text = "掌柜说：「像是找一个走散的贵介。江小闲的事你若还管，就当一句旁证。」";
    if (hook === "liushuang") text = "掌柜把信推向柳听霜那边：「官家的纸。她自己会看，不会派给你。」";
    JH.pushNote(state, text, "town", "rumor");
    return { ok: true, text: text };
  }
  return null;
};

JH.AILMENT_TEXT = {
  "走火": "真气走反了。心太浮，或坐得太死，都会这样。静心香和睡一觉能压一压。再硬坐，容易伤到自己。这不是谁写好的劫，是这一坐自己走岔了。",
  "心魔": "心里有个声音不肯停。它多半是跳阶、邪物或自己种下的，不是一门派选中了你。心性够，或点一缕静心香，有时能让它安静。",
  "伤势": "这是打出来的暗伤，不是结局。疗伤散、药铺或客栈都能慢慢消。",
  "中毒": "毒在气血里走。解毒丸、药铺，或耐着它自己退。",
  "寒气": "寒进了经脉。歇一歇，或离开太冷的地方，会慢慢退。",
  "破戒": "戒律破了。金顶庵的回复和声望都会慢一截。这是你自己的戒，不是别人的天命。"
};
