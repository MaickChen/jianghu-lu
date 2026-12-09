var JH = globalThis.JH || (globalThis.JH = {});

function fl(state, key) {
  return !!(state && state.flags && state.flags[key]);
}

function put(state, key, val) {
  if (!state.flags) state.flags = {};
  state.flags[key] = val == null ? 1 : val;
}

function pay(state, n) {
  state.copper = Math.max(0, (state.copper | 0) + n);
}

function give(state, id) {
  if (JH.addItem && JH.ITEMS && JH.ITEMS[id]) JH.addItem(state, id, 1);
}

function dirt(state) {
  if ((JH.threadBeat(state, "liushuang") | 0) >= 1 && !fl(state, "ls-end")) {
    put(state, "ls-dirt", (state.flags["ls-dirt"] | 0) + 1);
  }
}

function closeAt(state, id, beat, note, place) {
  JH.setThread(state, id, beat, { close: true, replace: true, note: note, who: id, place: place || "town" });
}

JH.THREAD_DEFS = {
  helianshuo: {
    name: "赫连朔",
    line: function (state) {
      var f = state.flags || {};
      if (f["hs-hands-off"] && !f["oath-told"]) return "你说了不插手，话停在半路。下一拍再去官道见赫连朔：补送到废垒，或仍不管。不管，他会被传来传去。";
      if (f["hs-hands-off"]) return "你说了不插手，话只送到一半。下一拍再去见他，或到茶棚酒局上不到场。不到，人会被传来传去。";
      if (f["hs-summon"] && !f["hs-wine-stand"]) return "你叫了赫连朔赴会。下一拍去见他，站在旁边不落井，或走开。";
      if (f["hs-wine-stand"] && !f["hs-han"]) return "你在酒桌上没有落井。下一拍去雁门荒原，把伤兵还活着的话如实告诉韩砺。";
      if (f["hs-wine-stand"] && !f["hs-relic"]) return "酒桌上你没落井。下一拍回边关废垒，把旗杆下的旧腰牌留在原处，别拿去领赏。";
      if ((f["hs-han"] || f["hs-han-back"]) && f["hs-relic"] && !f["hs-wine-stand"]) return "两边的话和残件都齐了。下一拍去青石镇茶棚，酒桌上会逼你评他。不到，或卖了时辰，线会收到别处。";
      if ((JH.threadBeat(state, "helianshuo") | 0) >= 2 || f["oath-told"]) return "伤兵已经知道他还活着。下一拍去雁门荒原见韩砺，并把废垒旗杆下的旧腰牌看清楚。别替他选边。";
      return "话还在你身上。下一拍走官道北坡、北渡，到荒原东边的废垒，告诉伤兵他还活着。";
    }
  },
  huichen: {
    name: "慧尘",
    line: function (state) {
      var f = state.flags || {};
      if (f["hx-hands-off"]) return "你说了不碰那包。下一拍再去破庙：包会被人翻走，慧尘会离开。现在带走或拆开，还来得及。";
      if (f["hx-proof"] || f["hx-open"]) return "灰包拆开了。旧札和甜香对得上清微东岭玄正的袖子。下一拍去观门，封口、点破、说出去，或把残页留下。";
      if (f["hx-carry"] || f["huichen-bundle"]) return "包在你身上，还没拆。下一拍送到青石镇茶棚原样放下，或拆开。慧尘还在破庙。";
      if (f["hx-delivered"] || f["huichen-delivered"]) return "包在茶棚柜台下，你没拆。下一拍去清微东岭见玄正。他若求封口，这件事可以结。";
      return "慧尘守着一只没头的灰包。下一拍回破庙，替他带走、拆开，或说不碰。";
    }
  },
  xuanzheng: {
    name: "玄正",
    line: function (state) {
      var f = state.flags || {};
      if (f["hx-proof"]) return "物证在你手上。下一拍在清微东岭当面拆开：封口、把血脉点到慧尘身上、卖出去，或留下残页。";
      if (f["xz-asked"] || f["hx-delivered"] || f["hx-carry"]) return "玄正求你别说袖里的甜香。下一拍把包原样封住，或回去拆开再来。";
      return "你听见了不该听见的甜香。下一拍再去清微观门，当没听见，或追问。";
    }
  },
  jiangxian: {
    name: "江小闲",
    line: function (state) {
      var f = state.flags || {};
      var jade = state.tasks && state.tasks.jade;
      if (f["jx-hands-off"] && !(jade && jade.status === "done")) return "你说了不插手。下一拍在青石镇或官道见寻人的裴衡，他会把江小闲接走。你也可以改口帮他离开。";
      if (f["jiangxian-tea"] || f["jx-false-tea"]) return "茶棚那句是你传的，管事和江小闲都不高兴。下一拍在镇上帮他离开、指认给裴衡，或继续放下。";
      if ((jade && jade.status === "done") || (JH.threadBeat(state, "jiangxian") | 0) >= 2) return "玉还了。他怕的是被接回家。下一拍在青石镇找裴衡：帮他瞒着离开，指认交差，或说不插手。";
      if (f["jade-from-bandit"] && JH.itemQty(state, "jade") >= 1) return "养气玉在你身上。下一拍还给青石镇的江小闲，或私藏。私藏的话，裴衡会按持玉的人来打。";
      if (jade && jade.status === "active") return "官道上带「寻玉」的山贼还拿着玉。下一拍打跑他们，再回青石镇。不去，也不耽误你走路。";
      return "江小闲还在青石镇台阶上。下一拍问他还玉，或说这是他的事。";
    }
  },
  suqingluo: {
    name: "苏青萝",
    line: function (state) {
      var f = state.flags || {};
      if (f["suo-hands-off"] || f["suo-own"]) return "你说了不承诺。下一拍再去清溪河谷：改口帮她，或仍不伸手。不伸手，她会自己把事了结，人会从芦苇里消失。";
      if (f["suo-protect"] || f["suo-quiet"]) return "你应了苏青萝。下一拍在清溪河谷或北渡找药篓娄甘，撒谎、帮她打，或收钱把人交出去。";
      return "苏青萝在清溪河谷等一句。下一拍回去，帮她瞒，或说这是她的事。";
    }
  },
  liushuang: {
    name: "柳听霜",
    line: function (state) {
      var f = state.flags || {};
      if (f["ls-hands-off"] && !f["ls-noted"]) return "你没把门告诉她。下一拍再去茶棚：补一份，或仍不给也不揭。不沾到底，她会被调走。";
      if ((f["ls-dirt"] | 0) > 0) return "她收下过别人的事，上官还要补一笔。下一拍在茶棚再给、假报、到此为止，或揭穿她。";
      return "她记下了你的名字，要向官里交差。下一拍仍在茶棚：再给一份情报、假报，或不给也不揭。";
    }
  },
  guqingheng: {
    name: "顾清衡",
    line: function (state) {
      var f = state.flags || {};
      if (f["gq-witness"] && !f["gq-end"]) return "你答应在崖上见证。下一拍再去剑岳：替他说谱还在他那儿，把处境带到陆沉舟处，或拿走那本谱。";
      if (f["gq-hands-off"]) return "你说了不当见证。下一拍再去崖上。门里会自己打完，他会离开一阵。茶棚会说崖上断了穗。";
      if (f["gq-told-lu"]) return "他的处境你答应带到苍莽林。下一拍去见陆沉舟。卖过谱的话，陆沉舟不会再多说。";
      return "崖上要为一部谱分高下。下一拍再去剑岳见顾清衡，做见证、走开、传闲话，或卖谱。";
    }
  },
  luchenzhou: {
    name: "陆沉舟",
    line: function (state) {
      var f = state.flags || {};
      if (f["lu-brought"]) return "叶迟已经到了苍莽林。下一拍回树根，让他们见一面。出卖叶迟，陆沉舟会翻脸。";
      if (f["lu-ask"]) return "他等的是旧日剑友叶迟，不是你。下一拍在苍莽林找到叶迟，或回去告诉陆沉舟人已经不在。";
      if (f["lu-hands-off"]) return "你说了不去找。下一拍再去苍莽林。时日过后他会离开树根。";
      return "陆沉舟在等故人。下一拍问出那个人的名字，或说这是他的事。";
    }
  },
  yanzhao: {
    name: "炎昭",
    line: function (state) {
      var f = state.flags || {};
      if (f["ming-force"]) return "明姝要他留下。下一拍回禁地外围见炎昭：他可以留下，也可以拒绝当那个人。";
      if (f["yan-heard"] && f["yan-hands-off"]) return "暗号送到了，你说不管这一夜。下一拍再去禁地：改口帮他们错开，或仍不插手。不管，夜炉会被扑。";
      if (f["yan-hands-off"] && !f["yan-word"]) return "你说了不插手，暗号停在半路。下一拍再去禁地外围见炎昭。仍不管，南边那点火会没。";
      if (f["yan-word"] && !f["yan-heard"]) return "暗号在你身上：人还没接火，夜炉要集合。下一拍去禁地外围找明姝。错开、逼留、出卖或取走火印，都会改那一夜。";
      return "炎昭还没接那盏火。下一拍把暗号送给明姝，或说这是他们的事。";
    }
  },
  jingci: {
    name: "静慈",
    line: function (state) {
      var f = state.flags || {};
      if (f["jing-hands-off"] && !f["jing-witness"]) return "你说了不当证人。下一拍再去官道北坡。庵门会自己处置得更狠，门人会消失。";
      if (f["jing-witness"] || f["jing-cover"]) return "门人的事你表过态。下一拍她会问烈火外围该不该清。帮她送行踪，或把清人的计划卖给烈火，都会改南边那一夜。";
      return "静慈在北坡按着一个破戒弟子。下一拍据实说、遮掩，或说这是庵里的事。";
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
  if (opts.note && (rose || opts.replace || opts.close)) JH.pushNote(state, opts.note, opts.place || state.place, id, !!(opts.replace || opts.close));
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
    var wait = "";
    if (typeof def.line === "function") wait = def.line(state);
    else wait = (def.wait && (def.wait[beat] || def.wait[1])) || "";
    if (!wait) return;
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
  if (jade && jade.status === "active" && !fl(state, "jx-end")) JH.setThread(state, "jiangxian", 1);
  if (jade && jade.status === "done" && JH.threadBeat(state, "jiangxian") < 2 && !fl(state, "jx-end") && !fl(state, "jade-kept")) {
    JH.setThread(state, "jiangxian", 2, { note: "玉还了。江小闲怕的是被接回家。寻人的裴衡在镇上。", who: "jiangxian" });
  }
  var oath = state.tasks.oath;
  if (oath && oath.status === "active" && !fl(state, "hs-end")) JH.setThread(state, "helianshuo", 1);
  if (((oath && oath.status === "done") || fl(state, "oath-told")) && JH.threadBeat(state, "helianshuo") < 2 && !fl(state, "hs-end")) {
    JH.setThread(state, "helianshuo", 2, { note: "伤兵知道赫连朔还活着。下一拍去荒原见韩砺，或看旗杆下的残件。", place: "fort", who: "helianshuo" });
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

function settleOath(state) {
  if (!state.tasks || !state.tasks.oath || state.tasks.oath.status !== "active") return "";
  if (!JH.taskReady || !JH.taskReady(state, "oath") || !JH.turnIn) return "";
  var res = JH.turnIn(state, "oath");
  if (state.flags) delete state.flags.justTurned;
  return res && res.ok && res.text ? res.text : "";
}

function finishHs(state, kind, note) {
  if (fl(state, "hs-end")) return "";
  put(state, "hs-end", kind);
  if (kind !== "righteous") put(state, "hs-han-gone", kind);
  else put(state, "hs-han-gone", "left");
  if (kind === "greed" || kind === "villain") put(state, "hs-vet-gone", 1);
  closeAt(state, "helianshuo", Math.max(JH.threadBeat(state, "helianshuo"), 3), note, "town");
  if (kind === "villain" || kind === "greed") dirt(state);
  return settleOath(state);
}

function tryHsRighteous(state) {
  if (fl(state, "hs-end")) return false;
  if (fl(state, "hs-wine-stand") && fl(state, "hs-han") && fl(state, "hs-relic") && !fl(state, "hs-relic-stolen")) {
    return { extra: finishHs(state, "righteous", "赫连朔还活着，走了边关，不在附近了。韩砺留下一句：马还是他的马。") || "" };
  }
  return false;
}

function said(text, extra) {
  return extra ? text + extra : text;
}

function finishJx(state, kind, note) {
  if (fl(state, "jx-end")) return;
  put(state, "jx-end", kind);
  if (kind === "betray" || kind === "fence") dirt(state);
  if (state.tasks && state.tasks.jade && state.tasks.jade.status === "active" && kind !== "fence") {
    state.tasks.jade.status = "done";
  }
  closeAt(state, "jiangxian", Math.max(JH.threadBeat(state, "jiangxian"), 2), note, "town");
}

function finishHx(state, kind, note) {
  if (fl(state, "hx-end")) return;
  put(state, "hx-end", kind);
  if (kind === "expose" || kind === "page") dirt(state);
  var beat = Math.max(JH.threadBeat(state, "huichen"), JH.threadBeat(state, "xuanzheng"), 2);
  closeAt(state, "huichen", beat, note, "town");
  if (JH.threadBeat(state, "xuanzheng") > 0 || fl(state, "xz-asked") || fl(state, "hx-proof")) {
    closeAt(state, "xuanzheng", beat, note, "qingwei");
  }
}

function finishSuo(state, kind, note) {
  if (fl(state, "suo-end")) return;
  put(state, "suo-end", kind);
  if (kind === "protect" || kind === "sold") put(state, "suo-lougan-gone", 1);
  if (kind === "protect") {
    if (state.status) state.status.poison = 0;
    if (!fl(state, "suo-taught")) { put(state, "suo-taught", 1); give(state, "cao"); }
  }
  if (kind === "sold") {
    give(state, "poisonbag");
    put(state, "suo-duzhao-warm", 1);
    if (state.sect === "yunyou") put(state, "suo-yunyou-sideeye", 1);
    dirt(state);
  }
  closeAt(state, "suqingluo", Math.max(JH.threadBeat(state, "suqingluo"), 2), note, "town");
}

function finishLs(state, kind, note) {
  if (fl(state, "ls-end")) return;
  put(state, "ls-end", kind);
  closeAt(state, "liushuang", Math.max(JH.threadBeat(state, "liushuang"), 2), note, "town");
}

function finishGq(state, kind, note) {
  if (fl(state, "gq-end")) return;
  put(state, "gq-end", kind);
  closeAt(state, "guqingheng", Math.max(JH.threadBeat(state, "guqingheng"), 2), note, "town");
}

function finishLu(state, kind, note) {
  if (fl(state, "lu-end")) return;
  put(state, "lu-end", kind);
  put(state, "lu-ye-gone", 1);
  var extra = "";
  if (kind === "nowait" || kind === "meet") {
    if (fl(state, "gq-sold")) extra = "顾清衡的谱你卖过，他没有再点那一句。";
    else if (fl(state, "gq-end") && state.flags["gq-end"] === "stand" || fl(state, "gq-told-lu")) {
      if (!fl(state, "gq-sold")) extra = "他让顾清衡自己把崖上的事扛完。那不是收徒。";
    }
  }
  closeAt(state, "luchenzhou", Math.max(JH.threadBeat(state, "luchenzhou"), 2), note + extra, "woods");
}

function finishYan(state, kind, note) {
  if (fl(state, "yan-end") && state.flags["yan-end"] !== "stay") return;
  put(state, "yan-end", kind);
  if (kind === "dodge") {
    put(state, "ming-end", "dodge");
    put(state, "yan-night-quiet", 1);
  } else if (kind === "stay") {
    put(state, "ming-end", "stay");
  } else if (kind === "refuse") {
    put(state, "ming-end", "stay");
  } else if (kind === "evade" || kind === "raid") {
    put(state, "ming-end", kind);
  } else if (kind === "sell" || kind === "steal") {
    put(state, "ming-end", kind);
    if (kind === "steal") put(state, "yan-night-hot", 1);
    dirt(state);
  }
  closeAt(state, "yanzhao", Math.max(JH.threadBeat(state, "yanzhao"), 2), note, "town");
}

function finishJing(state, kind, note) {
  if (fl(state, "jing-end")) return;
  put(state, "jing-end", kind);
  if (kind === "fair" || kind === "evade") put(state, "jing-nun-gone", 1);
  if (kind === "clear") {
    put(state, "side:jinding", 1);
    put(state, "jing-nun-gone", 1);
    if (!fl(state, "yan-end") || state.flags["yan-end"] === "stay") {
      put(state, "yan-end", "raid");
      put(state, "ming-end", "raid");
      if (JH.threadBeat(state, "yanzhao") > 0) closeAt(state, "yanzhao", Math.max(JH.threadBeat(state, "yanzhao"), 2), "南边那点火被人指给金顶清过。人没了。", "town");
    }
  }
  if (kind === "sell") {
    put(state, "side:liehuo", 1);
    put(state, "bar:jinding", 1);
    put(state, "jing-nun-gone", 1);
    if (!fl(state, "yan-end")) {
      put(state, "yan-end", "dodge");
      put(state, "ming-end", "dodge");
      put(state, "yan-night-quiet", 1);
      if (JH.threadBeat(state, "yanzhao") > 0) closeAt(state, "yanzhao", Math.max(JH.threadBeat(state, "yanzhao"), 2), "清人的计划漏了。炎昭和明姝先走了。", "town");
    }
  }
  closeAt(state, "jingci", Math.max(JH.threadBeat(state, "jingci"), 2), note, "slope");
}

function openBeat(state, id, beat, note, place) {
  if (fl(state, id === "xuanzheng" ? "hx-end" : "no-such")) return;
  JH.setThread(state, id, beat, { note: note, who: id, place: place || state.place, replace: true });
}

var ACTS = {
  "hs-hands-off": function (state) {
    put(state, "hs-hands-off", 1);
    openBeat(state, "helianshuo", 1, "你说了不插手。话没有送出去。", "road");
    return { ok: true, text: "你说这是他的事。话停在半路。再不管，他会被传来传去。" };
  },
  "hs-send-now": function (state) {
    delete state.flags["hs-hands-off"];
    if (JH.acceptTask && (!state.tasks.oath || state.tasks.oath.status !== "done")) {
      if (!state.tasks.oath) JH.acceptTask(state, "oath");
    }
    openBeat(state, "helianshuo", 1, "你改口要把话送到废垒。", "road");
    return { ok: true, text: fl(state, "oath-told") ? "你改口去补韩砺那一头。" : "你改口把「还活着」送到废垒。北坡，北渡，荒原往东。" };
  },
  "hs-hands-again": function (state) {
    put(state, "hs-hands-off", 1);
    var extra = finishHs(state, "evade", "北边那人没了。话送到一半，人自己消失。");
    return { ok: true, text: said("你还是不插手。赫连朔没有再留。茶棚后来只说：北边那人没了。", extra) };
  },
  "hs-half-off": function (state) {
    put(state, "hs-hands-off", 1);
    openBeat(state, "helianshuo", Math.max(JH.threadBeat(state, "helianshuo"), 2), "你说到一半就放下了。", "road");
    return { ok: true, text: "你说到这里。话只送了一半。再不去酒桌，他会被传来传去。" };
  },
  "hs-summon-stand": function (state) {
    put(state, "hs-wine-stand", 1);
    var stood = tryHsRighteous(state);
    if (stood) return { ok: true, text: said("你没有落井。两边的话和残件都在，他选自己走边关，人还活着，不在附近了。", stood.extra) };
    openBeat(state, "helianshuo", Math.max(JH.threadBeat(state, "helianshuo"), 3), "你在他面前没有落井。话还没齐。", "waste");
    return { ok: true, text: "你站着，没有落井。韩砺的实话和旗杆下的残件还没齐的话，去补上，他才走得成。" };
  },
  "hs-summon-walk": function (state) {
    put(state, "hs-wine-skip", 1);
    var extra = finishHs(state, "evade", "北边那人没了。酒局你没有到，人被传来传去，自己消失了。");
    return { ok: true, text: said("你走开了。酒局没有你。他后来也没再出现在附近。", extra) };
  },
  "hs-fight": function (state) {
    return { ok: true, text: "赫连朔拔刀。这一架是你自己换来的。", fight: "hs-hate" };
  },
  "hs-han-honest": function (state) {
    put(state, "hs-han", 1);
    delete state.flags["hs-hands-off"];
    openBeat(state, "helianshuo", 3, "韩砺知道伤兵还活着。", "waste");
    var told = tryHsRighteous(state);
    if (told) return { ok: true, text: said("你如实说了。酒桌上你也没落井，残件还在旗杆下。他走了边关，人还活着。", told.extra) };
    return { ok: true, text: "韩砺听完，勒紧了缰。「伤兵还在，我就知道他还活着。酒桌若要评他，别替他选。」" };
  },
  "hs-han-back": function (state) {
    put(state, "hs-han-back", 1);
    put(state, "hs-han-gone", "back");
    openBeat(state, "helianshuo", 3, "你劝韩砺回了马队。他人不在荒原上了。", "waste");
    return { ok: true, text: "韩砺看了你很久，拨转马头。「马队还是我的地方。」蹄印往北去，人没留。" };
  },
  "hs-han-sell": function (state) {
    put(state, "hs-han-sold", 1);
    pay(state, 28);
    var extra = finishHs(state, "villain", "韩砺被你说动，去卖了赫连朔。官差来过。赫连朔记恨。");
    return { ok: true, text: said("你把人说动了。铜钱是热的。韩砺去报了信，荒原上不再有他。赫连朔不会再让你。", extra) };
  },
  "hs-han-shield": function (state) {
    put(state, "hs-han-shield", 1);
    put(state, "hs-han-gone", "shield");
    openBeat(state, "helianshuo", 3, "韩砺为挡官差，暂时不在荒原上。", "waste");
    return { ok: true, text: "你挡了一句。韩砺把马隐进草里，人暂时不见了。茶棚会说他躲开了官差。" };
  },
  "hs-han-own": function (state) {
    put(state, "hs-hands-off", 1);
    openBeat(state, "helianshuo", Math.max(JH.threadBeat(state, "helianshuo"), 3), "你对韩砺说了不插手。", "waste");
    return { ok: true, text: "你说这是他们的事。话只停在一半。酒局不到，或再去跟赫连朔说不管，人就会散。" };
  },
  "hs-relic-keep": function (state) {
    put(state, "hs-relic", 1);
    openBeat(state, "helianshuo", Math.max(JH.threadBeat(state, "helianshuo"), 2), "旧腰牌留在旗杆下。来历跟镇上说的不一样。", "fort");
    var kept = tryHsRighteous(state);
    if (kept) return { ok: true, text: said("残件留在原处。酒桌上你也没落井。他走了边关，人还活着。", kept.extra) };
    return { ok: true, text: "你没有拿走腰牌。箭簇还嵌在缝里。这跟镇上说的来历对不上。酒桌会用得上这句话。" };
  },
  "hs-relic-steal": function (state) {
    put(state, "hs-relic-stolen", 1);
    pay(state, 40);
    var extra = finishHs(state, "greed", "你拿走旧腰牌去领了赏。中原和关外都在找你。");
    return { ok: true, text: said("你把腰牌收进怀里，换了一笔赏。伤兵不在旗杆下了。官道上会有追兵，荒原上会有马队的人。", extra) };
  },
  "hs-wine-stand": function (state) {
    put(state, "hs-wine-stand", 1);
    put(state, "hs-wine-done", 1);
    var stoodWine = tryHsRighteous(state);
    if (stoodWine) return { ok: true, text: said("你在酒桌上没有落井。两边的话和残件都齐，他选自己走边关。人不在附近，还活着。", stoodWine.extra) };
    openBeat(state, "helianshuo", Math.max(JH.threadBeat(state, "helianshuo"), 3), "你在酒桌上没有落井。还差的话要补齐。", "town");
    return { ok: true, text: "你作证：他两边都有兄弟，你不落井。韩砺的实话或旗杆下的残件若还没齐，去补上。" };
  },
  "hs-wine-sell": function (state) {
    put(state, "hs-wine-sell", 1);
    put(state, "hs-wine-done", 1);
    if (!fl(state, "hs-end")) pay(state, 36);
    var extra = finishHs(state, "villain", "你把赴会时辰卖了。韩砺被带走。赫连朔记恨。");
    return { ok: true, text: said("你把时辰卖给柳听霜。铜钱到手。官差来过，韩砺不在荒原上了。赫连朔再见面会拔刀。", extra) };
  },
  "hs-wine-summon": function (state) {
    put(state, "hs-summon", 1);
    put(state, "hs-wine-done", 1);
    openBeat(state, "helianshuo", Math.max(JH.threadBeat(state, "helianshuo"), 3), "你叫赫连朔来赴会。下一拍去见他。", "town");
    return { ok: true, text: "你叫他来。人还没到。下一拍在官道或荒原见他，站着，或走开。" };
  },
  "hs-wine-skip": function (state) {
    put(state, "hs-wine-skip", 1);
    put(state, "hs-wine-done", 1);
    var extra = finishHs(state, "evade", "北边那人没了。酒局你没有到。");
    return { ok: true, text: said("你没有赴约。酒桌自己评完了。赫连朔后来不在官道，也不在荒原。", extra) };
  },
  "jx-hands-off": function (state) {
    put(state, "jx-hands-off", 1);
    openBeat(state, "jiangxian", Math.max(JH.threadBeat(state, "jiangxian"), 1), "你说了不插手。裴衡还在找他。", "town");
    return { ok: true, text: "你说这是他的事。寻人的裴衡不会因此停。再不管，人会被接走。" };
  },
  "jx-hands-again": function (state) {
    put(state, "jx-hands-off", 1);
    finishJx(state, "evade", "江小闲被家里接走了。你说了不插手。台阶上没有人。");
    return { ok: true, text: "你还是不插手。裴衡后来自己找到了他。台阶空了，人被接回家。" };
  },
  "jiangxian-drop": function (state) { return ACTS["jx-hands-off"](state); },
  "jx-hide": function (state) {
    finishJx(state, "hide", "江公子离开青石镇，台阶上留下一枚旧佩。");
    put(state, "jx-pendant", 1);
    return { ok: true, text: "你帮他离开。人走了，台阶上留下一枚旧佩。茶棚会说江公子走了。裴衡扑了个空。" };
  },
  "jx-point": function (state) {
    pay(state, 30);
    state.rep = (state.rep | 0) + 1;
    finishJx(state, "betray", "江小闲被人指认接走。指认的人得了钱，他记得。");
    return { ok: true, text: "你把人指给裴衡。铜钱和官家的顺耳都有了。台阶上没有江小闲。他会记得是你。" };
  },
  "jx-false": function (state) {
    put(state, "jx-false-tea", 1);
    put(state, "jiangxian-tea", 1);
    state.rep = (state.rep | 0) - 1;
    openBeat(state, "jiangxian", Math.max(JH.threadBeat(state, "jiangxian"), 3), "你在茶棚说他在镇上。管事和他都不高兴。", "town");
    return { ok: true, text: "你在茶棚说江小闲已经在这儿。裴衡当他坐着等人，他自己当被你卖了。两边都不高兴。事还没结。" };
  },
  "jiangxian-tea": function (state) { return ACTS["jx-false"](state); },
  "jiangxian-keep": function (state) {
    if (!state.flags["jade-from-bandit"] || JH.itemQty(state, "jade") < 1) {
      return { ok: false, text: "你身上没有那块从山贼那里夺来的玉。" };
    }
    put(state, "jade-kept", 1);
    if (state.tasks.jade) state.tasks.jade.status = "done";
    state.rep -= 2;
    state.enyi = Math.max(0, (state.enyi | 0) - 1);
    finishJx(state, "fence", "你把养气玉私藏了。江小闲消失，裴衡按持玉的人来打。");
    return { ok: true, text: "你把玉收进怀里。江小闲愣住，连夜走了。裴衡会按持玉的人来找你。声望掉了一截。" };
  },
  "pei-point": function (state) { return ACTS["jx-point"](state); },
  "pei-hide": function (state) { return ACTS["jx-hide"](state); },
  "pei-off": function (state) {
    if (fl(state, "jx-hands-off")) return ACTS["jx-hands-again"](state);
    put(state, "jx-hands-off", 1);
    openBeat(state, "jiangxian", Math.max(JH.threadBeat(state, "jiangxian"), 1), "你对裴衡说了不插手。他还会再找。", "town");
    return { ok: true, text: "你说这是江小闲的事。裴衡把名册卷上。「我还会找。找到了，人就回家。」" };
  },
  "pei-give": function (state) {
    if (JH.itemQty(state, "jade") >= 1) JH.removeItem(state, "jade", 1);
    put(state, "jx-pei-fought", 1);
    return { ok: true, text: "你把玉交出去。裴衡收了，没有再打。江小闲不会因此回来。" };
  },
  "hx-carry": function (state) {
    put(state, "hx-carry", 1);
    put(state, "huichen-bundle", 1);
    delete state.flags["hx-hands-off"];
    openBeat(state, "huichen", 1, "慧尘的灰包在你身上，还没拆。", "temple");
    return { ok: true, text: "你应下把包带到茶棚，没有拆。甜香隔着布都能闻见一点。" };
  },
  "huichen-carry": function (state) { return ACTS["hx-carry"](state); },
  "hx-open": function (state) {
    put(state, "hx-open", 1);
    put(state, "hx-proof", 1);
    put(state, "hx-page", 1);
    delete state.flags["hx-hands-off"];
    openBeat(state, "huichen", 2, "你拆了灰包。甜香对得上玄正。", "temple");
    openBeat(state, "xuanzheng", 1, "灰包里的旧事对得上玄正袖里的香。", "qingwei");
    return { ok: true, text: "绳结解开。里面是一札旧年的私情、半袋甜香，还有一张看不懂的残页。残页不是给你的功法。下一拍去清微东岭。" };
  },
  "hx-hands-off": function (state) {
    put(state, "hx-hands-off", 1);
    openBeat(state, "huichen", 1, "你说了不碰慧尘的包。", "temple");
    return { ok: true, text: "你说这是他的事。包还在蒲团边。再不去管，会被人翻走。" };
  },
  "huichen-leave": function (state) { return ACTS["hx-hands-off"](state); },
  "hx-hands-again": function (state) {
    finishHx(state, "evade", "灰包被人翻走。慧尘离开破庙一阵。玄正只说有东西丢了。");
    return { ok: true, text: "你还是不碰。再回破庙时，包没了，慧尘也不在。玄正后来只说：有东西丢了。" };
  },
  "hx-back-xz": function (state) {
    openBeat(state, "xuanzheng", 1, "你拿着拆开的旧札，要去对玄正袖里的香。", "qingwei");
    return { ok: true, text: "你记下了那股甜香。清微东岭的观门里，玄正还在。" };
  },
  "hx-deliver": function (state) {
    put(state, "hx-delivered", 1);
    put(state, "huichen-delivered", 1);
    put(state, "huichen-bundle", 0);
    openBeat(state, "huichen", 2, "茶棚收下了没拆的包。下一拍可以去求玄正封口。", "town");
    openBeat(state, "xuanzheng", 1, "包在茶棚，还没拆。玄正若求封口，可以把事结了。", "qingwei");
    return { ok: true, text: "茶棚掌柜把包压进柜台下，没有问里面是什么。你也没拆。玄正那边还可以去封口。" };
  },
  "deliver-bundle": function (state) { return ACTS["hx-deliver"](state); },
  "xz-deaf": function (state) {
    put(state, "xz-deaf", 1);
    openBeat(state, "xuanzheng", 1, "你当没听见袖里的甜香。包若还在，事没有结。", "qingwei");
    return { ok: true, text: "你把那一角当没听见。他松了半口气。包若还在破庙，这件事没有结束。" };
  },
  "xz-ask": function (state) {
    put(state, "xz-asked", 1);
    openBeat(state, "xuanzheng", 1, "玄正求你别再说袖里的香。", "qingwei");
    return { ok: true, text: "玄正先吓，后求你封口。「那不是供香。求你别说。」物证若在灰包里，拆或不拆，是下一拍。" };
  },
  "xz-seal": function (state) {
    pay(state, 16);
    give(state, "xiang");
    finishHx(state, "seal", "玄正求你封口。清微的香换回去了。慧尘还在，没人再问那包。");
    return { ok: true, text: "你把事情按了回去。他塞来一缕静心香和一点铜钱，求你别再说。慧尘仍说不清，但不再被人找。" };
  },
  "xz-blood": function (state) {
    put(state, "hx-blood", 1);
    pay(state, 12);
    give(state, "xiang");
    finishHx(state, "seal", "你把血脉点到慧尘身上，又替他们瞒住了。两个人都还在。");
    return { ok: true, text: "你说那一笔像是慧尘的。玄正脸色白了，仍求你别声张，把香和铜钱都塞过来。慧尘还在破庙，只是更说不清自己是谁。" };
  },
  "xz-sell": function (state) {
    pay(state, 34);
    put(state, "bar:qingwei", 1);
    finishHx(state, "expose", "旧事被你说出去了。清微观门口变了脸。慧尘被问过话，暂时不在。");
    return { ok: true, text: "你把旧札换成了钱，话也出了门。玄正冷着脸。清微的门口不会再当你是过路的。慧尘被叫去问话，破庙空了一阵。" };
  },
  "xz-page": function (state) {
    put(state, "hx-page-kept", 1);
    finishHx(state, "page", "你把残页当传承留下。破庙不再安全。有人来找那一页。");
    return { ok: true, text: "你把那页留下。它看不懂，也不是功法。慧尘被卷得更深，破庙不能再住。观里和谷里的人都会来要。" };
  },
  "suo-protect": function (state) {
    put(state, "suo-protect", 1);
    put(state, "suo-quiet", 1);
    delete state.flags["suo-hands-off"];
    delete state.flags["suo-own"];
    openBeat(state, "suqingluo", 1, "你答应帮苏青萝瞒。下一拍去找药篓娄甘。", "valley");
    return { ok: true, text: "你点了头。娄甘还在河谷或北渡。撒谎或帮她打，他今日才会退。" };
  },
  "suo-quiet": function (state) { return ACTS["suo-protect"](state); },
  "suo-hands-off": function (state) {
    put(state, "suo-hands-off", 1);
    put(state, "suo-own", 1);
    if (!state.status) state.status = {};
    state.status.poison = Math.max(state.status.poison | 0, 1);
    openBeat(state, "suqingluo", 1, "你说了不承诺。她试了你一口。", "valley");
    return { ok: true, text: "你说这是她的事。她没有拉你，袖口却在你腕上点了一下。苦味不重，解得掉。再不管，她会自己消失。" };
  },
  "suo-own": function (state) { return ACTS["suo-hands-off"](state); },
  "suo-hands-again": function (state) {
    finishSuo(state, "evade", "河谷那个人自己过去了。你没伸手。");
    return { ok: true, text: "你还是不伸手。再去芦苇边，人已经不在。线停在你没伸手。" };
  },
  "suo-dose": function (state) {
    put(state, "suo-protect", 1);
    finishSuo(state, "protect", "你按她的法子让娄甘退了。她教了你一次解小毒。");
    if (state.status) state.status.poison = 0;
    give(state, "cao");
    state.rep = (state.rep | 0) - 1;
    return { ok: true, text: "你把那一口送了出去。娄甘今日退了。苏青萝教你认一次小毒，又塞来一株药草。河谷里她还在。" };
  },
  "lou-lie": function (state) {
    put(state, "suo-protect", 1);
    finishSuo(state, "protect", "你对娄甘撒了谎。他今日退了。苏青萝还在河谷。");
    if (state.status) state.status.poison = 0;
    return { ok: true, text: "你说芦苇里没有她要找的人。娄甘笑了一下，今日退了。苏青萝后来教你认了一次小毒。" };
  },
  "lou-fight": function (state) {
    put(state, "suo-protect", 1);
    openBeat(state, "suqingluo", 1, "你去帮苏青萝挡娄甘。", "valley");
    return { ok: true, text: "你站到娄甘面前。这一架打赢，他今日才会退。", fight: "lougan" };
  },
  "lou-sell": function (state) {
    pay(state, 32);
    finishSuo(state, "sold", "苏青萝被你指认走了。沼那边给了一只毒囊。");
    return { ok: true, text: "你收了钱，把人指了出去。河谷空了。毒囊在你身上。云游的人若知道，会侧目。" };
  },
  "lou-both": function (state) {
    put(state, "suo-both", 1);
    finishSuo(state, "both", "你两边都答应了。两边都记恨。再遇见要小心。");
    if (!state.status) state.status = {};
    state.status.poison = Math.max(state.status.poison | 0, 1);
    return { ok: true, text: "你两边都点了头。苏青萝和娄甘后来都知道了。人从原处消失，苦味留在你身上。夜里他们还会来。" };
  },
  "ls-note": function (state) {
    put(state, "ls-noted", 1);
    delete state.flags["ls-hands-off"];
    var door = state.sect && JH.SECTS[state.sect] ? JH.SECTS[state.sect].name : "白身";
    openBeat(state, "liushuang", 1, "柳听霜记下了你的名字，要向官里交差。", "town");
    return { ok: true, text: "柳听霜记下了：" + door + "。她说这只是第一拍。上官催的时候，她还会再要。" };
  },
  "ls-hands-off": function (state) {
    put(state, "ls-hands-off", 1);
    openBeat(state, "liushuang", 1, "你没把门告诉柳听霜，也没有揭她。", "town");
    return { ok: true, text: "你说这是你的事。她还要交差。再不给也不揭，她会被调走。" };
  },
  "ls-hands-again": function (state) {
    finishLs(state, "gone", "柳听霜被调走了。茶棚那张桌子暂时没有她。");
    return { ok: true, text: "你还是不沾。过些日子，茶棚没有那把扇子。有人说她被调走了。" };
  },
  "ls-stop": function (state) {
    finishLs(state, "gone", "你不再给，也不揭。柳听霜被调走了。");
    return { ok: true, text: "你不再给，也不揭穿。她后来不在茶棚。官差没有因此转来找你。" };
  },
  "ls-feed": function (state) {
    put(state, "ls-noted", 1);
    put(state, "ls-feeds", (state.flags["ls-feeds"] | 0) + 1);
    state.rep = (state.rep | 0) + 1;
    finishLs(state, "eye", "柳听霜把单子交上去了。茶棚对你客气些。有人当你是眼线。");
    return { ok: true, text: "你又给了一笔。她过了这一关。茶棚会对你稍关照，官道上的跟班少拦。门里的人若知道，会当你是眼线。" };
  },
  "ls-fake": function (state) {
    state.rep = (state.rep | 0) - 2;
    finishLs(state, "bite", "你假报，柳听霜吃了亏。官差转来找你，官道上多了跟班。");
    return { ok: true, text: "你把假的报上去。她在府里吃了亏，回头把你的脸给了官差。官道上会多跟班。" };
  },
  "ls-expose": function (state) {
    state.rep = (state.rep | 0) + 2;
    put(state, "ls-exposed", 1);
    finishLs(state, "expose", "茶棚改了口：柳听霜是眼线。人离开了，官道上会有人反扑一次。");
    return { ok: true, text: "你当众说她是眼线。茶棚的话裂成两半。她离开这张桌子，官道上会有人来找你一次。" };
  },
  "gq-witness": function (state) {
    put(state, "gq-witness", 1);
    delete state.flags["gq-hands-off"];
    openBeat(state, "guqingheng", 1, "你答应在崖上见证。他们争的是谱，也是师父的面子。", "jianyue");
    return { ok: true, text: "你站在旁边。这一场不是友谊赛。打完他会再问你，沈孤崖也会问昨日的过路人。" };
  },
  "gq-hands-off": function (state) {
    put(state, "gq-hands-off", 1);
    openBeat(state, "guqingheng", 1, "你说了不当见证。", "jianyue");
    return { ok: true, text: "你说这是门里的事。他们会自己打。再不去，人会离开崖上一阵。" };
  },
  "gq-hands-again": function (state) {
    finishGq(state, "evade", "崖上断了穗。顾清衡离开了一阵。你没有做见证。");
    return { ok: true, text: "你还是不站。再上崖，顾清衡不在。茶棚会说：崖上断了穗。" };
  },
  "gq-gossip": function (state) {
    pay(state, 18);
    put(state, "door-snub:jianyue", 1);
    finishGq(state, "gossip", "崖上的争执被你传出去了。剑岳门口开始刁难。");
    return { ok: true, text: "你把争谱的事说给了闲人。有一点闲钱。剑岳门口此后会刁难你。" };
  },
  "gq-sell": function (state) {
    pay(state, 36);
    put(state, "gq-sold", 1);
    put(state, "bar:jianyue", 1);
    finishGq(state, "sell", "你把剑谱卖了。顾清衡不见了，见人就打。");
    dirt(state);
    return { ok: true, text: "你拿走了那本谱，换成铜钱。顾清衡不在崖上等人。再遇见，他会打。陆沉舟若知道，不会再多说。" };
  },
  "gq-stand": function (state) {
    put(state, "gq-witness", 1);
    finishGq(state, "stand", "顾清衡把谱留在身边，崖上的事他自己扛完。");
    return { ok: true, text: "你替他说了：谱还在他那儿，看见的是争面子。他点头，人还在剑门里。日后可以切磋。这不是收你做同门。" };
  },
  "gq-tell-lu": function (state) {
    put(state, "gq-told-lu", 1);
    openBeat(state, "guqingheng", 2, "你把他的处境带去苍莽林。陆沉舟还没说那一句。", "jianyue");
    if (!JH.threadOpen(state, "luchenzhou") && !fl(state, "lu-end")) {
      openBeat(state, "luchenzhou", 1, "有人把崖上的事带到了陆沉舟这儿。", "woods");
    }
    return { ok: true, text: "你记下了要告诉陆沉舟的话。他在苍莽林的树根上。卖过谱，他就不会再点这一句。" };
  },
  "gq-spar": function (state) {
    return { ok: true, text: "顾清衡把剑穗一甩。这一剑是切磋，不是门里的审判。", fight: "gq-hate" };
  },
  "lu-seek": function (state) {
    put(state, "lu-ask", 1);
    delete state.flags["lu-hands-off"];
    openBeat(state, "luchenzhou", 1, "陆沉舟等的是叶迟。人在苍莽林，不在你身上。", "woods");
    return { ok: true, text: "他说那个人叫叶迟，旧日一起练过剑。下一拍在这林子里找。找到了，或确定不在了，他才收线。" };
  },
  "lu-hands-off": function (state) {
    put(state, "lu-hands-off", 1);
    openBeat(state, "luchenzhou", 1, "你说了不去找陆沉舟的故人。", "woods");
    return { ok: true, text: "你说这是他的事。他没有赶你。时日过后，树根上不会再有人等。" };
  },
  "lu-hands-again": function (state) {
    finishLu(state, "evade", "陆沉舟不再等。人离开了原来的树根。");
    return { ok: true, text: "你还是不去找。再来时，树根空了。茶棚会说等的人走了。" };
  },
  "lu-dead": function (state) {
    put(state, "lu-ye-gone", 1);
    var note = "叶迟已经不在。陆沉舟不等了。";
    if (JH.qualifiedForLu(state) && !fl(state, "gq-sold")) note += "他留了一句：功夫留在身上就够。";
    finishLu(state, "nowait", note);
    return { ok: true, text: "你说人已经不在。陆沉舟坐了很久。「不等了。」" + (fl(state, "gq-sold") ? "崖上的事他一句不给你。" : "他让还在崖上的人自己把事扛完，没有收你做徒弟。") };
  },
  "lu-meet": function (state) {
    finishLu(state, "meet", "叶迟和陆沉舟见过一面，两个人都离开了附近。");
    return { ok: true, text: "他们说了很少的话。见完一面，树根空了，林子里也没有叶迟。茶棚后来只说：两个人都走了。" };
  },
  "lu-fight": function (state) {
    return { ok: true, text: "陆沉舟站起来。这一架是你把故人做绝之后的事。", fight: "lu-hate" };
  },
  "ye-bring": function (state) {
    put(state, "lu-brought", 1);
    put(state, "lu-ask", 1);
    openBeat(state, "luchenzhou", 2, "叶迟到了。下一拍回树根，让他们见一面。", "woods");
    return { ok: true, text: "叶迟点头。「他若还在树下，我就去见一面。见完我们就走。」" };
  },
  "ye-gone": function (state) {
    put(state, "lu-ye-gone", 1);
    return ACTS["lu-dead"](state);
  },
  "ye-betray": function (state) {
    put(state, "lu-betray-pending", 1);
    return { ok: true, text: "你把叶迟的去处卖了出去。他拔剑。这一架之后，陆沉舟不会再跟你说话。", fight: "yechi" };
  },
  "yan-word": function (state) {
    put(state, "yan-word", 1);
    delete state.flags["yan-hands-off"];
    openBeat(state, "yanzhao", 1, "炎昭托你带一句暗号：人还没接火，夜炉要集合。", "forbid");
    return { ok: true, text: "你只带这一句。它不是寒暄。送到或扣下，夜炉那一晚会变。" };
  },
  "yan-hands-off": function (state) {
    put(state, "yan-hands-off", 1);
    openBeat(state, "yanzhao", 1, "你说了不插手。暗号停在半路。", "forbid");
    return { ok: true, text: "你说这是他们的事。炎昭像松了口气。再不管，南边那点火会没，人也会少。" };
  },
  "yan-no": function (state) { return ACTS["yan-hands-off"](state); },
  "yan-hands-again": function (state) {
    finishYan(state, "evade", "南边那点火没了。你说了不插手，人没聚上。");
    return { ok: true, text: "你还是不插手。再去禁地，人已不齐。茶棚说：南边那点火没了。" };
  },
  "yan-stay": function (state) {
    put(state, "yan-stay", 1);
    finishYan(state, "stay", "炎昭留下了。火还在，人还在禁地外围。");
    put(state, "yan-brand", 1);
    return { ok: true, text: "他留下了。石上多了一道新的火印。接不接那盏火，仍是他们的事。" };
  },
  "yan-refuse": function (state) {
    finishYan(state, "refuse", "炎昭拒绝留下。人走了，明姝还在。");
    return { ok: true, text: "他摇头，人离开了禁制石。明姝还在。茶棚会说少年走了，圣女还在。" };
  },
  "ming-dodge": function (state) {
    put(state, "yan-heard", 1);
    delete state.flags["yan-hands-off"];
    finishYan(state, "dodge", "火还在，人先走。这一夜禁地少一次敌对。");
    return { ok: true, text: "你帮他们错开了这一夜。两个人都不在原地。石边留着一句：火还在，人先走。当晚禁地少一场敌对。" };
  },
  "ming-drop": function (state) {
    put(state, "yan-heard", 1);
    put(state, "yan-hands-off", 1);
    openBeat(state, "yanzhao", 2, "暗号送到了，你说不管这一夜。", "forbid");
    return { ok: true, text: "话她听见了。这一夜你不管。再不去改口，夜炉会被扑，人会少。" };
  },
  "ming-force": function (state) {
    put(state, "yan-heard", 1);
    put(state, "ming-force", 1);
    openBeat(state, "yanzhao", 2, "明姝要炎昭留下。下一拍问他答不答应。", "forbid");
    return { ok: true, text: "明姝要他留下。下一拍去问炎昭。他可以拒绝当那个人。" };
  },
  "ming-sell-fire": function (state) {
    pay(state, 34);
    put(state, "side:liehuo", 1);
    put(state, "yan-heard", 1);
    finishYan(state, "sell", "你把行踪卖给了烈火外坛。人消失了，另一边记恨。");
    return { ok: true, text: "你把人卖给外坛。铜钱是热的。禁地外围没有他们。金顶和禅武那边不会再当你是过路的。" };
  },
  "ming-sell-jin": function (state) {
    pay(state, 30);
    put(state, "side:jinding", 1);
    put(state, "yan-heard", 1);
    finishYan(state, "sell", "你把行踪交给了金顶那边。人消失了，烈火记恨。");
    return { ok: true, text: "你把行踪送去金顶那一头。人没了。烈火外坛不会再让你靠近。" };
  },
  "ming-steal": function (state) {
    put(state, "yan-seal", 1);
    put(state, "yan-heard", 1);
    finishYan(state, "steal", "你趁乱拿走了火印。两边都不信你。禁地夜里更重。");
    return { ok: true, text: "你拿走了火印。它不是功法。两边都不再信你。禁地夜里的敌对会加重。" };
  },
  "jing-witness": function (state) {
    put(state, "jing-witness", 1);
    delete state.flags["jing-hands-off"];
    openBeat(state, "jingci", 2, "你据实说了破戒的事。下一拍她会问该不该清。", "slope");
    return { ok: true, text: "你据实说了，没有添油。门人还在她身边。下一拍她会问烈火外围该不该清。" };
  },
  "jing-cover": function (state) {
    put(state, "jing-cover", 1);
    put(state, "jing-witness", 1);
    openBeat(state, "jingci", 2, "你遮了破戒的人。她下一拍仍会问该不该清。", "slope");
    return { ok: true, text: "你把这一次遮了。门人暂留。她还会问南边该不该清。这个人日后会在路上出现。" };
  },
  "jing-hands-off": function (state) {
    put(state, "jing-hands-off", 1);
    openBeat(state, "jingci", 1, "你说了不当证人。", "slope");
    return { ok: true, text: "你说这是庵里的事。她不再拉你。再不管，庵门会自己处置得更狠。" };
  },
  "jing-hands-again": function (state) {
    finishJing(state, "evade", "那件事过了。门人消失。你没有做证人。");
    return { ok: true, text: "你还是不当证人。再去北坡，弟子不在了。静慈只说：那件事过了。" };
  },
  "jing-fair": function (state) {
    if (fl(state, "jing-cover")) {
      finishJing(state, "cover", "你遮过破戒的人，也没有帮她去清南边。门人还在路上。");
      return { ok: true, text: "你不帮她清人。门人因为你遮过，没有当场受罚，日后会在镇南土路上出现。围剿不因你而起。" };
    }
    finishJing(state, "fair", "你据实作证，没有帮她清人。门人受了罚。围剿不因你而起。");
    return { ok: true, text: "你说该罚的是破戒，不是让你去清南边的火。门人被带走。烈火那一夜不因你而起。" };
  },
  "jing-clear": function (state) {
    pay(state, 20);
    state.rep = (state.rep | 0) + 1;
    finishJing(state, "clear", "你把烈火的行踪送了出去。南边那一夜被改写。她不再深谈。");
    return { ok: true, text: "你把禁地西边的炉火说给了她。金顶这头记住你。若炎昭和明姝还没走，这一夜就不是他们的了。" };
  },
  "jing-sell": function (state) {
    pay(state, 32);
    finishJing(state, "sell", "你把庵里的清人计划卖给了烈火。金顶的门口会阴你。");
    return { ok: true, text: "你把清人的计划卖了。烈火那头给了钱。金顶的门口不会再跟你深谈。南边的人若还来得及，会先走。" };
  },
  "leave-letter": function (state) {
    put(state, "letter-hooked", 1);
    var hook = "";
    if (JH.threadOpen(state, "helianshuo")) hook = "helianshuo";
    else if (JH.threadOpen(state, "jiangxian")) hook = "jiangxian";
    else if (JH.threadOpen(state, "liushuang")) hook = "liushuang";
    put(state, "letter-for", hook);
    var text = "掌柜把没头的信压在茶壶下：「先放着。你以后卷进谁的事，也许对得上。」";
    if (hook === "helianshuo") text = "掌柜看了一眼：「边关的语气。你既替赫连朔带话，这封也许是同一路的，不是你的使命。」";
    if (hook === "jiangxian") text = "掌柜说：「像是找一个走散的贵介。江小闲的事你若还管，就当一句旁证。」";
    if (hook === "liushuang") text = "掌柜把信推向柳听霜那边：「官家的纸。她自己会看，不会派给你。」";
    JH.pushNote(state, text, "town", "rumor");
    return { ok: true, text: text };
  }
};

JH.personAct = function (state, who, act) {
  if (!ACTS[act]) return null;
  var res = ACTS[act](state, who);
  if (JH.storySettle) JH.storySettle(state);
  return res;
};

JH.storySettle = function (state) {
  if (!state || !state.flags) return;
  var f = state.flags;
  if (f["hs-wine-sell"]) ACTS["hs-wine-sell"](state);
  else if (f["hs-wine-skip"]) ACTS["hs-wine-skip"](state);
  else if (f["hs-wine-stand"]) tryHsRighteous(state);
  if (f["hx-flip-now"]) ACTS["hx-hands-again"](state);
  if (f["jx-found-now"]) ACTS["jx-hands-again"](state);
  if (f["gq-break-now"]) ACTS["gq-hands-again"](state);
  if (f["lu-leave-now"]) ACTS["lu-hands-again"](state);
  if (f["yan-dark-now"]) ACTS["yan-hands-again"](state);
  if (f["suo-night-now"] && !f["suo-end"]) {
    if (!state.status) state.status = {};
    state.status.poison = Math.max(state.status.poison | 0, 1);
    put(state, "suo-night-now", 0);
  }
};

JH.wineOpen = function (state) {
  if (!state || fl(state, "hs-end") || fl(state, "hs-wine-done")) return false;
  var beat = JH.threadBeat(state, "helianshuo");
  if (beat < 2 && !fl(state, "oath-told")) return false;
  return !!(fl(state, "hs-han") || fl(state, "hs-han-back") || fl(state, "hs-relic") || fl(state, "hs-han-sold"));
};

JH.veteranView = function (state) {
  if (!state) return null;
  var f = state.flags || {};
  if (f["hs-vet-gone"]) return { title: "伤兵", text: "旗杆下没有伤兵。有人说他跟着那块腰牌走了，或是被人带走了。", actions: [] };
  if (f["hs-end"] === "righteous") {
    return { title: "伤兵", text: "伤兵靠着旗杆，腿仍伸不直。「他走了。人还活着。我这条腿留下。你没有替他选边。」", actions: [] };
  }
  if (f["hs-end"] === "evade") {
    return { title: "伤兵", text: "伤兵靠着旗杆：「话断在半路。人没再来。北边那个人，茶棚说没了。」", actions: [] };
  }
  var active = state.tasks && state.tasks.oath && state.tasks.oath.status === "active";
  if (active && !f["oath-told"]) {
    put(state, "oath-told", 1);
    if (JH.syncThreads) JH.syncThreads(state);
  }
  if ((f["oath-told"] || active) && !f["hs-relic"] && !f["hs-relic-stolen"] && !f["hs-end"]) {
    return {
      title: "伤兵",
      text: "伤兵听完「还活着」，坐了很久，没问你站哪一边。他用刀鞘点了点旗杆缝：「旧年的腰牌和箭簇在这儿。跟镇上说的来历对不上。留下，或拿走去领赏。这是他们的血债，不是你的使命。」",
      actions: [
        { id: "hs-relic-keep", label: "残件留在旗杆下" },
        { id: "hs-relic-steal", label: "腰牌拿走，拿去领赏" }
      ]
    };
  }
  return null;
};

JH.rumorActs = function (state) {
  var acts = [];
  if (JH.wineOpen(state)) {
    acts.push({ id: "hs-wine-stand", label: "酒桌作证：不落井" });
    acts.push({ id: "hs-wine-sell", label: "把赴会时辰卖了" });
    acts.push({ id: "hs-wine-summon", label: "叫赫连朔来赴会" });
    acts.push({ id: "hs-wine-skip", label: "酒局不到" });
  }
  if (fl(state, "hx-carry") && !fl(state, "hx-delivered") && !fl(state, "hx-open") && !fl(state, "hx-end")) {
    acts.push({ id: "hx-deliver", label: "把慧尘的包原样放下" });
    acts.push({ id: "hx-open", label: "在茶棚把包拆开" });
  }
  return acts;
};

JH.namedView = function (state, id) {
  var f = state.flags || {};
  if (id === "peiheng") {
    if (f["jade-kept"] && !f["jx-pei-fought"]) {
      return {
        title: "裴衡",
        text: "裴衡把名册在你面前摊开。「玉在你身上。江小闲不认你了。交出来，或打。」",
        actions: [{ id: "pei-give", label: "把玉交出去" }],
        noSpare: true
      };
    }
    var boy = !f["jx-end"];
    return {
      title: "裴衡",
      text: boy
        ? "裴衡是家里派出来的管事，鞋上全是官道的土。「江小闲不是来闯江湖的。名分在家里。你知道他在哪。指认、帮他瞒，或说这是他的事。」"
        : "裴衡把名册卷上。「人已经不在台阶上。这笔我记下了。」",
      actions: boy ? [
        { id: "pei-point", label: "人就在茶棚台阶上" },
        { id: "pei-hide", label: "帮他瞒着，让他离开" },
        { id: "pei-off", label: "这是他的事，我不插手" }
      ] : [],
      noSpare: true
    };
  }
  if (id === "lougan") {
    if (f["suo-end"] === "both") {
      return { title: "娄甘", text: "娄甘还是那副甜相。「你两边都点过头。今日不是来带人的，是来算这笔。」", actions: [], noSpare: true };
    }
    return {
      title: "娄甘",
      text: "娄甘背着药篓，笑得很甜。「我不是来问见没见一个女人。苏青萝得回去，或在这儿了断。你帮她撒谎，帮她打，收钱把人交出来，或两边都答应。」",
      actions: [
        { id: "lou-lie", label: "撒谎：芦苇里没有她" },
        { id: "lou-fight", label: "帮苏青萝打他" },
        { id: "lou-sell", label: "收钱，告诉他人在哪" },
        { id: "lou-both", label: "两边的话都先答应" }
      ],
      noSpare: true
    };
  }
  if (id === "yechi") {
    if (f["lu-brought"]) {
      return { title: "叶迟", text: "叶迟的剑垂着。「他若还在树下，走过去就是一面。见完我们就离开。」", actions: [{ id: "lu-meet", label: "陪他们见这一面" }, { id: "ye-betray", label: "把叶迟交出去" }], noSpare: true };
    }
    return {
      title: "叶迟",
      text: "叶迟的头发花白，剑却还直。「陆沉舟在等我。我可以去见他，也可以当我已经不在。你若把我卖了，他会翻脸。」",
      actions: [
        { id: "ye-bring", label: "带他去见陆沉舟" },
        { id: "ye-gone", label: "告诉陆沉舟，人已经不在" },
        { id: "ye-betray", label: "出卖叶迟" }
      ],
      noSpare: true
    };
  }
  return null;
};

JH.masterAside = function (state) {
  if (!state || state.sect !== "jianyue" && state.place !== "jianyue") return "";
  var f = state.flags || {};
  if (state.place !== "jianyue" && state.sect !== "jianyue") return "";
  if (!(f["gq-witness"] || f["gq-end"] || f["gq-hands-off"])) return "";
  if (f["gq-end"] === "stand") return "沈孤崖看了你一眼：「昨日崖上的过路人是你。你没有添油。门里的丑，他自己扛。」";
  if (f["gq-end"] === "sell" || f["gq-sold"]) return "沈孤崖的声音更冷：「谱不在崖上。过路的人拿走了什么，门里心里有数。」";
  return "沈孤崖看了你一眼：「昨日崖上的过路人，是你不是？门里的丑，不必你来判。」";
};

JH.gateExtra = function (state, sectId) {
  var f = state && state.flags || {};
  var bit = "";
  if (f["ls-end"] === "eye") bit += "守门人多看了你一眼。茶棚的人说，你帮官家记名字。";
  if (f["suo-yunyou-sideeye"] && sectId === "yunyou") bit += "敞院的人侧目。他们听说你跟沼里的人做过一笔。";
  if (f["suo-duzhao-warm"] && sectId === "duzhao") bit += "沼边的人对你点了一下头，比对别的过路人热半寸。";
  return bit;
};

function pair(brief, text) { return { brief: brief, text: text }; }

JH.storyRumors = function (state) {
  if (!state) return [];
  var f = state.flags || {};
  var pool = [];
  var ends = {
    "hs-end": {
      righteous: pair("茶棚说北边那个人还活着，已经离开附近。", "茶客压低声音：「赫连朔走了边关。人还活着，不在官道，也不在荒原。韩砺留下一句：马还是他的马。」"),
      evade: pair("茶棚说北边那人没了。", "茶客摇头：「话送到一半，人自己消失了。北边那人没了。」"),
      villain: pair("茶棚说有人把赴会的时辰卖了。", "茶客把杯子扣上：「韩砺被带走了。赫连朔记恨。卖时辰的人，官道上不好走。」"),
      greed: pair("茶棚说两边都在找拿走腰牌的人。", "「旧腰牌被人拿去领赏了。」茶客朝门外看了一眼：「中原的追兵和关外的马队都在找。官道上能看见。」")
    },
    "jx-end": {
      hide: pair("茶棚说江公子走了，台阶上留下一枚旧佩。", "茶客用下巴点台阶：「江小闲离开青石镇了。旧佩还在。寻人的管事扑了空。」"),
      evade: pair("茶棚说江小闲被家里接走了。", "茶客说：「不管的人不管到底，管事自己找到了他。江小闲被家里接走了，台阶上没有人。」"),
      betray: pair("茶棚说江公子是被人指认接走的。", "茶客看着你：「指认的人得了钱。江小闲记得那张脸。镇上不再有他。」"),
      fence: pair("茶棚说持玉的人被管事找上了。", "「养气玉没有还回去。」茶客说：「江小闲不在了。裴衡按持玉的人来打。」")
    },
    "hx-end": {
      seal: pair("茶棚说清微的香换回去了。", "茶客说：「那包旧事封住了。破庙的和尚还在，没人再问。清微门口也没有变脸。」"),
      evade: pair("茶棚说破庙的小和尚吓走了。", "「包被人翻走了。」茶客压低声音：「小和尚不在破庙。清微那边只丢了一句：有东西丢了。」"),
      expose: pair("茶棚把那桩旧事说开了。", "茶客不敢大声：「旧札被人卖了。清微观门口变了脸。破庙的和尚被叫去问话，暂时不在。」"),
      page: pair("茶棚说破庙不能住了。", "「有人把一张残页当成传承留下。」茶客说：「破庙不再安全。观里和谷里都有人在找。」")
    },
    "suo-end": {
      protect: pair("茶棚说背药篓的人退了。", "茶客说：「河谷里还有人。药篓娄甘今日退了。有人帮她撒过谎，或帮她打过。」"),
      evade: pair("茶棚说河谷那个人自己过去了。", "「没伸手的人，芦苇里就空了。」茶客说：「苏青萝的事，她自己了结了。」"),
      sold: pair("茶棚说河谷的人被指认走了。", "茶客皱眉：「收钱指认的人，身上有毒囊的味道。沼那边对他客气，云游的人会侧目。」"),
      both: pair("茶棚说有人两边都答应了。", "「两边都不认他。」茶客说：「河谷空了。夜里要小心，苦味会再来。」")
    },
    "ls-end": {
      eye: pair("茶棚对你客气了些。", "茶客给你把茶倒满：「柳听霜的单子交上去了。官差少拦你。也有人说，你是她的眼线。」"),
      gone: pair("茶棚那个拿扇子的人被调走了。", "「不给也不揭的，她自己走了。」茶客说：「这张桌子暂时没有柳听霜。」"),
      bite: pair("茶棚说柳听霜翻了脸。", "茶客往官道一指：「假报的人把她坑了。官差转来找你。路上多了跟班。」"),
      expose: pair("茶棚改了口：她是眼线。", "茶客的声音裂成两半：「有人当众揭了，柳听霜是眼线。她不在了。声望两头走，官道上会有人反扑一次。」")
    },
    "gq-end": {
      stand: pair("茶棚说崖上的穗还在。", "「顾清衡把谱留在身边，事他自己扛完。」茶客说：「那不是谁收了徒弟。人还在剑岳。」"),
      evade: pair("茶棚说崖上断了穗。", "茶客说：「崖上断了穗。没人做见证，他们自己打完了。顾清衡离开了一阵。」"),
      gossip: pair("茶棚把崖上的争执说开了。", "「争谱的事被一个过路的传出去了。」茶客说：「剑岳门口开始刁难那个人。」"),
      sell: pair("茶棚说有人卖了剑谱。", "茶客把声音压低：「顾清衡不见了。拿谱的人再上崖，会挨打。门口也不好看。」")
    },
    "lu-end": {
      meet: pair("茶棚说苍莽林里两个人见过一面。", "「陆沉舟等的叶迟来了。」茶客说：「见完一面，树根空了，人也不在林子里。」"),
      evade: pair("茶棚说树根空了。", "「等的人没等来，他自己也不等了。」茶客说：「陆沉舟离开了原来的地方。」"),
      nowait: pair("茶棚说陆沉舟不等了。", "茶客说：「陆沉舟不等了。叶迟已经不在。他留了一句给还在崖上的人，不是收过路的做徒弟。」"),
      betray: pair("茶棚说林中那位翻了脸。", "「有人把叶迟卖了。」茶客说：「陆沉舟不再跟那个人说话。树下没有人等。」")
    },
    "yan-end": {
      dodge: pair("茶棚说南边火还在，人先走了。", "茶客说：「炎昭和明姝错开了那一夜。禁地少了一场敌对。火还在。」"),
      stay: pair("茶棚说禁地石上多了一道火印。", "「炎昭留下了。」茶客说：「人还在，火也还在。那不是过路的人的印。」"),
      refuse: pair("茶棚说少年走了，圣女还在。", "茶客说：「炎昭拒绝当那个留下的人。明姝还在禁地外围。」"),
      evade: pair("茶棚说南边那点火没了。", "茶客说：「南边那点火没了。不插手的人没把暗号送到底。夜炉被扑过，人不再齐。」"),
      raid: pair("茶棚说南边的火被人指给金顶了。", "茶客说：「那一夜不是他们的了。禁地外围的人少了。」"),
      sell: pair("茶棚说禁地的人被卖了。", "「行踪换了钱。」茶客说：「被卖的人不在了。另一边记恨。」"),
      steal: pair("茶棚说火印不在原处。", "茶客说：「有人趁乱拿走了火印。两边都不信他。禁地夜里更不太平。」")
    },
    "jing-end": {
      fair: pair("茶棚说金顶处置了自己的人。", "「北坡那个破戒的弟子受了罚。」茶客说：「作证的人没有帮着去清南边的火。」"),
      evade: pair("茶棚说北坡那件事过了。", "茶客说：「没人做证人。庵门自己处置了。门人不在了。静慈只说那件事过了。」"),
      cover: pair("茶棚说有个破戒的人还在。", "「有人替她遮过。」茶客说：「人暂留。日后会在镇南的土路上出现。」"),
      clear: pair("茶棚说南边的火被人指给金顶了。", "茶客说：「静慈问过该不该清。有人把行踪送了出去。她不再深谈。」"),
      sell: pair("茶棚说庵里的清人计划漏了。", "「计划卖给了烈火。」茶客说：「金顶的门口会阴那个人。南边的人若走得及，已经先走了。」")
    }
  };
  Object.keys(ends).forEach(function (key) {
    var kind = f[key];
    if (kind && ends[key][kind]) pool.push(ends[key][kind]);
  });
  if (f["named-end:zhou"]) pool.push(f["named-end:zhou"] === "spare"
    ? pair("茶棚说断刀周把缺口埋了。", "茶客说：「断刀周把那口缺口埋进槐根，人离开官道，不再横刀。」")
    : pair("茶棚说断刀周没再回来。", "「断刀周倒在官道上。」茶客说：「人没再回来。槐根下只剩一截缺口。」"));
  if (f["named-end:chen"]) pool.push(f["named-end:chen"] === "spare"
    ? pair("茶棚说药囊陈把药留下，人走了。", "茶客说：「黑风林边的药味淡了。药囊陈把一包药留下，人不再在林边应战。」")
    : pair("茶棚说林边没了药味。", "「药囊陈不在了。」茶客说：「林边的药味散了，人没再回来。」"));
  if (f["named-end:qiao"]) pool.push(pair("茶棚说碑前的柴被挑走了。", "茶客说：「碑前石樵把柴挑走了，人不在镇北那条道上。碑还在。」"));
  if (f["named-end:he"]) pool.push(pair("茶棚说阿禾收了剑穗。", "茶客说：「北坡阿禾往东去了，不再跟过路的比剑。坡上只剩风。」"));
  if (!pool.length) {
    if (JH.threadOpen(state, "helianshuo")) pool.push(pair("茶棚在传北边那人该不该留。", "茶客压低声音：「中原和关外都有人认赫连朔。酒桌上会要一个过路的说话。」"));
    if (JH.threadOpen(state, "jiangxian")) pool.push(pair("茶棚在说一个走散的贵介。", "茶客说：「江小闲的家里派人来找。寻人的管事鞋上全是土。玉只是由头。」"));
    if (JH.threadOpen(state, "huichen") || JH.threadOpen(state, "xuanzheng")) pool.push(pair("茶棚闻见一股不该有的甜香。", "茶客说：「破庙的包和清微袖子里的香，像是同一桩旧事。还没人敢大声说。」"));
    if (JH.threadOpen(state, "suqingluo")) pool.push(pair("茶棚说河谷里有个背药篓的人。", "茶客说：「嘴很甜。不是来问见没见一个女人，是来带人，或来了断。」"));
    if (JH.threadOpen(state, "liushuang")) pool.push(pair("茶棚说官家还在催那份名单。", "茶客用扇子比了比：「柳听霜自己也要交差。给她的每一笔，都会记在她的账上。」"));
    if (JH.threadOpen(state, "guqingheng")) pool.push(pair("茶棚说崖上在争一部谱。", "茶客说：「不是友谊赛。沈孤崖会问昨日谁看见了。」"));
    if (JH.threadOpen(state, "luchenzhou")) pool.push(pair("茶棚说苍莽林里有人在等故人。", "茶客说：「等的不是过路的。旧日剑友若来了，人才会离开树根。」"));
    if (JH.threadOpen(state, "yanzhao")) pool.push(pair("茶棚说南边夜炉要聚人。", "茶客说：「那不是寒暄。送到或没送到，那一晚都不一样。」"));
    if (JH.threadOpen(state, "jingci")) pool.push(pair("茶棚说北坡的师太在问一句。", "茶客说：「破戒的人被按在旁边。下一句是南边的火该不该清。」"));
  }
  return pool;
};

function foeRow(id, tag) {
  var m = JH.MONSTERS && JH.MONSTERS[id];
  if (!m) return null;
  return { kind: "enemy", monster: id, name: m.name, tag: tag || "有名" };
}

JH.storyAdjust = function (state, list) {
  var f = state.flags || {};
  var place = state.place;
  list = (list || []).filter(function (n) {
    if (n.monster && f["named-end:" + n.monster]) return false;
    if (n.id === "jiangxian" && (f["jade-kept"] || f["jx-end"])) return false;
    if (n.id === "helianshuo" && f["hs-end"]) return false;
    if (n.id === "hanli" && (f["hs-han-gone"] || f["hs-end"])) return false;
    if (n.id === "huichen" && (f["hx-end"] === "evade" || f["hx-end"] === "expose" || f["hx-end"] === "page")) return false;
    if (n.id === "suqingluo" && (f["suo-end"] === "evade" || f["suo-end"] === "sold" || f["suo-end"] === "both")) return false;
    if (n.id === "yanzhao" && f["yan-end"] && f["yan-end"] !== "stay") return false;
    if (n.id === "mingshu" && f["ming-end"] && f["ming-end"] !== "stay" && f["yan-end"] !== "refuse") return false;
    if (n.id === "mingshu" && (f["yan-end"] === "dodge" || f["yan-end"] === "evade" || f["yan-end"] === "raid" || f["yan-end"] === "sell" || f["yan-end"] === "steal")) return false;
    if (n.id === "liushuang" && (f["ls-end"] === "gone" || f["ls-end"] === "expose" || f["ls-end"] === "bite")) return false;
    if (n.id === "guqingheng" && (f["gq-end"] === "evade" || f["gq-end"] === "sell")) return false;
    if (n.id === "luchenzhou" && f["lu-end"] && f["lu-end"] !== "nowait") return false;
    if (n.id === "veteran" && f["hs-vet-gone"]) return false;
    if (n.monster === "taxhand" && f["ls-end"] === "eye") return false;
    if (place === "forbid" && f["yan-night-quiet"] && n.monster === "cultist") return false;
    return true;
  });
  function hasFoe(id) { return list.some(function (n) { return n.monster === id; }); }
  function addFoe(id) {
    if (hasFoe(id)) return;
    var row = foeRow(id);
    if (!row) return;
    var status = JH.foeStatus && JH.foeStatus(state, id);
    if (status) {
      row.tag = "人已走开";
      row.cooled = status;
    }
    list.unshift(row);
  }
  var jadeOn = state.tasks && state.tasks.jade && state.tasks.jade.status === "active";
  var jxLive = JH.threadOpen(state, "jiangxian") || jadeOn;
  if ((place === "town" || place === "road") && jxLive && !f["jx-end"] && !f["jade-kept"]) addFoe("peiheng");
  if ((place === "town" || place === "road") && f["jade-kept"] && !f["jx-pei-fought"]) addFoe("peiheng");
  if ((place === "valley" || place === "ferry") && JH.threadOpen(state, "suqingluo") && !f["suo-end"] && !f["suo-lougan-gone"]) addFoe("lougan");
  if ((place === "valley" || place === "ferry") && f["suo-end"] === "both" && !f["suo-lougan-fought"]) addFoe("lougan");
  if (place === "woods" && f["lu-ask"] && !f["lu-end"] && !f["lu-ye-gone"]) addFoe("yechi");
  if (place === "woods" && f["lu-brought"] && !f["lu-end"]) addFoe("yechi");
  if (place === "slope" && JH.threadOpen(state, "jingci") && !f["jing-end"]) addFoe("fallen-nun");
  if (place === "southroad" && f["jing-end"] === "cover" && !f["jing-nun-done"]) addFoe("fallen-nun");
  if (place === "road" && (f["hs-end"] === "greed" || f["hs-end"] === "villain")) {
    if (!f["hs-pursuit-done"]) addFoe("hs-pursuit");
    if (!f["hs-rider-done"]) addFoe("hs-rider");
  }
  if (place === "road" && (f["ls-end"] === "bite" || f["ls-end"] === "expose") && !f["ls-hand-done"]) addFoe("ls-hand");
  if (place === "waste" && (f["hs-end"] === "greed" || f["hs-end"] === "villain") && !f["hs-hate-done"]) addFoe("hs-hate");
  if (place === "jianyue" && f["gq-end"] === "sell" && !f["gq-hate-done"]) addFoe("gq-hate");
  if (place === "woods" && f["lu-end"] === "betray" && !f["lu-hate-done"]) addFoe("lu-hate");
  if (place === "temple" && f["hx-end"] === "page" && !f["hx-seeker-done"]) addFoe("hx-seeker");
  if (place === "forbid" && f["yan-night-hot"]) addFoe("rival-fire");
  if (place === "town" && f["jx-pendant"]) list.push({ kind: "site", id: "jx-pendant", name: "台阶上的旧佩", tag: "留下" });
  if (place === "forbid" && f["yan-brand"]) list.push({ kind: "site", id: "yan-brand", name: "石上的新火印", tag: "留下" });
  return list;
};

JH.onNamedResolved = function (state, id, how) {
  if (!state.flags) state.flags = {};
  var roadLine = {
    zhou: how === "spare" ? "断刀周把缺口埋进槐根，人离开官道，不再横刀。" : "断刀周倒在官道上，人没再回来。",
    chen: how === "spare" ? "药囊陈把药留下，人离开了林边。" : "药囊陈不在了。林边的药味散了。",
    qiao: "碑前石樵把柴挑走了，人不在镇北道上。",
    he: "北坡阿禾收了剑穗往东去，不再跟过路的比剑。"
  };
  if (roadLine[id] && !state.flags["named-end:" + id]) {
    state.flags["named-end:" + id] = how;
    if (how === "spare") state.flags["named-spare:" + id] = 1;
    JH.pushNote(state, roadLine[id], "town", id, true);
  }
  if (id === "peiheng") state.flags["jx-pei-fought"] = 1;
  if (id === "lougan") {
    state.flags["suo-lougan-fought"] = 1;
    if (state.flags["suo-protect"] && !state.flags["suo-end"]) finishSuo(state, "protect", "你帮苏青萝挡下了娄甘。他今日退了。她还在河谷。");
  }
  if (id === "yechi" && state.flags["lu-betray-pending"]) finishLu(state, "betray", "你出卖了叶迟。陆沉舟翻脸，不再等在树下。");
  if (id === "hs-hate") state.flags["hs-hate-done"] = 1;
  if (id === "hs-pursuit") state.flags["hs-pursuit-done"] = 1;
  if (id === "hs-rider") state.flags["hs-rider-done"] = 1;
  if (id === "fallen-nun" && state.flags["jing-end"] === "cover") state.flags["jing-nun-done"] = 1;
  if (id === "gq-hate") state.flags["gq-hate-done"] = 1;
  if (id === "hx-seeker") state.flags["hx-seeker-done"] = 1;
  if (id === "ls-hand") state.flags["ls-hand-done"] = 1;
  if (id === "lu-hate") state.flags["lu-hate-done"] = 1;
};

JH.AILMENT_TEXT = {
  "走火": "真气走反了。心太浮，或坐得太死，都会这样。静心香和睡一觉能压一压。再硬坐，容易伤到自己。这不是谁写好的劫，是这一坐自己走岔了。",
  "心魔": "心里有个声音不肯停。它多半是跳阶、邪物或自己种下的，不是一门派选中了你。心性够，或点一缕静心香，有时也能让它安静。",
  "伤势": "这是打出来的暗伤，不是结局。疗伤散、药铺或客栈都能慢慢消。",
  "中毒": "毒在气血里走。解毒丸、药铺，或耐着它自己退。",
  "寒气": "寒进了经脉。歇一歇，或离开太冷的地方，会慢慢退。",
  "破戒": "戒律破了。金顶庵的回复和声望都会慢一截。这是你自己的戒，不是别人的天命。"
};
