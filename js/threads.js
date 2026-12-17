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
      if (f["hs-hands-off"] && !f["oath-told"]) return "古槐下那件旧皮袄还在，话停在半路，废垒的伤兵还不知道他还活着。下一拍再去官道见赫连朔：补送到废垒，或仍不管。不管，他会被传来传去。";
      if (f["hs-hands-off"]) return "话只送到一半。伤兵听见了，韩砺那边还没有。下一拍再去见他，或到茶棚酒局上不到场。不到，人会被传来传去。";
      if (f["hs-summon"] && !f["hs-wine-stand"]) return "酒桌上的人逼他开口。你叫了他赴会。下一拍去见他，站在旁边不落井，或走开。";
      if (f["hs-wine-stand"] && !f["hs-han"]) return "酒桌上没有人落井。下一拍去雁门荒原的黄草里，把伤兵还活着的话如实告诉韩砺。";
      if (f["hs-wine-stand"] && !f["hs-relic"]) return "酒桌上你没落井。下一拍回边关废垒，旗杆裂缝里的旧腰牌和箭簇留在原处，别拿去领赏。";
      if ((f["hs-han"] || f["hs-han-back"]) && f["hs-relic"] && !f["hs-wine-stand"]) return "两边的口信和残件都动了。下一拍去青石镇茶棚，柳听霜要摆酒评他。不到，或把时辰卖了，线会收到别处。";
      if ((JH.threadBeat(state, "helianshuo") | 0) >= 2 || f["oath-told"]) return "伤兵听见了「还活着」。下一拍去雁门荒原见韩砺，并把废垒旗杆下的旧腰牌看清楚。别替他选边。";
      return "官道古槐下，赫连朔按着刀，托你告诉伤兵他还活着，别问他站哪头。下一拍走官道北坡、北渡，到荒原东边那根旗杆。";
    }
  },
  huichen: {
    name: "慧尘",
    line: function (state) {
      var f = state.flags || {};
      if (f["hx-hands-off"]) return "你说了不碰灰包。夜里会有生人摸进破庙。下一拍再去：现在带走或拆开还来得及。再不管，包会被翻走，慧尘离开。";
      if (f["hx-proof"] || f["hx-open"]) return "灰包拆开了。旧札、甜香，还有一张看不懂的残页，对得上清微东岭玄正的袖子。下一拍去观门：封口、点到血脉、说出去，或把残页留下。";
      if (f["hx-carry"] || f["huichen-bundle"]) return "灰布包在你身上，绳结还是夜里那人打的，你没拆。下一拍送到青石镇茶棚，原样压在柜台下，或拆开。慧尘还在破庙。";
      if (f["hx-delivered"] || f["huichen-delivered"]) return "包在茶棚柜台下，掌柜没问里面是什么。下一拍去清微东岭见玄正。他若求封口，这件事可以结。";
      return "林中破庙里，慧尘守着一只夜里放下就走的灰布包。下一拍回破庙，替他带走、拆开，或说不碰。";
    }
  },
  xuanzheng: {
    name: "玄正",
    line: function (state) {
      var f = state.flags || {};
      if (f["hx-proof"]) return "旧札和甜香摊得开。下一拍在清微东岭当面给他看：封口、把血脉那一笔点到慧尘身上仍替他瞒、卖出去，或留下残页。血脉究竟指向谁，他还求你当没看见。";
      if (f["xz-asked"] || f["hx-delivered"] || f["hx-carry"]) return "玄正求你别说袖里的甜香。那不是供香。下一拍把包原样封住，或回去拆开再来。";
      return "清微东岭的青苔石阶上，玄正袖子里露出一角甜香，不像清修。下一拍再去观门，当没听见，或追问。";
    }
  },
  jiangxian: {
    name: "江小闲",
    line: function (state) {
      var f = state.flags || {};
      var jade = state.tasks && state.tasks.jade;
      if (f["jx-hands-off"] && !(jade && jade.status === "done")) return "你说了不管。寻人的裴衡还在镇上，鞋上全是黄土。下一拍再去见江小闲，或让裴衡自己找到他。不管到底，人会被接回家。";
      if (f["jiangxian-tea"] || f["jx-false-tea"]) return "茶棚那句「江小闲已经在这儿」传进了裴衡耳朵。他和江小闲都不高兴，事悬在半空。下一拍在镇上帮他离开、指认，或继续放下。";
      if ((jade && jade.status === "done") || (JH.threadBeat(state, "jiangxian") | 0) >= 2) return "玉还了。他怕的不是丢玉，是被接回去承那个名分。下一拍在青石镇茶棚一带找裴衡：帮他瞒着离开，指认交差，或说不插手。";
      if (f["jade-from-bandit"] && JH.itemQty(state, "jade") >= 1) return "养气玉在你身上。官道坡下那伙人腰里的温玉，就是这块。下一拍还给青石镇台阶上的江小闲，或留下。留下的话，裴衡会按持玉的人来找。";
      if (jade && jade.status === "active") return "官道坡下的山贼腰里别着一块温玉，不像他们的东西。下一拍打跑他们，再回青石镇。不去，也不耽误你走路。";
      return "江小闲还在青石镇酒楼外的石台阶上，月白绸衫，晃着腿。下一拍问他还玉，或说这是他的事。";
    }
  },
  suqingluo: {
    name: "苏青萝",
    line: function (state) {
      var f = state.flags || {};
      if (f["suo-hands-off"] || f["suo-own"]) return "你说了不承诺。她袖口在腕上点过一下，苦味不重，解得掉。下一拍再去清溪河谷：改口帮她，或仍不伸手。不伸手，芦苇会空。";
      if (f["suo-protect"] || f["suo-quiet"]) return "你应了苏青萝。娄甘背着药篓，嘴甜，铁了心要带走她。下一拍在清溪河谷或北渡找他：撒谎、帮她打、按她的吩咐下药，或收钱把人交出去。";
      return "苏青萝躲在清溪河谷的芦苇里。沼里出来的人背着药篓，要带走她。下一拍回去，帮她瞒，或说这是她的事。";
    }
  },
  liushuang: {
    name: "柳听霜",
    line: function (state) {
      var f = state.flags || {};
      if (f["ls-hands-off"] && !f["ls-noted"]) return "你既没把门告诉柳听霜，也没揭穿她。上官还在催。下一拍再去茶棚：补一份，或仍不给也不揭。不沾到底，她会被调走，那张桌子会空。";
      if ((f["ls-dirt"] | 0) > 0) return "你卖过别人的事，柳听霜记在暗账上。上官还要补一笔。下一拍在茶棚再给、假报、到此为止，或当众揭穿她。";
      return "柳听霜在茶棚边上摇着团扇，记下了你是白身还是哪一门的弟子。上官在催。下一拍仍在茶棚：再给一份、假报，或不给也不揭。";
    }
  },
  guqingheng: {
    name: "顾清衡",
    line: function (state) {
      var f = state.flags || {};
      if (f["gq-witness"] && !f["gq-end"]) return "崖上分过一次高下。谱在他手里。沈孤崖会问昨日的过路人看见了什么。下一拍再去剑岳：替他说看见的是争谱不是偷，把处境带到陆沉舟处，或拿走那本谱。";
      if (f["gq-hands-off"]) return "你说了不当见证。下一拍再去崖上。剑岳门会自己关起门打完，顾清衡离开一阵。石缝里会卡着一截断穗。";
      if (f["gq-told-lu"]) return "他的处境你答应带到苍莽林的树根上。下一拍去见陆沉舟。卖过谱的话，陆沉舟不会再多说。";
      return "剑岳崖上，顾清衡要人看见争谱，也看见争面子。下一拍再去，做见证、走开、把争执传出去，或卖谱。";
    }
  },
  luchenzhou: {
    name: "陆沉舟",
    line: function (state) {
      var f = state.flags || {};
      if (f["lu-brought"]) return "叶迟按着剑柄，要来树根前。下一拍回苍莽林，让他们见这一面。出卖叶迟，他当场拔剑，陆沉舟会翻脸。";
      if (f["lu-ask"]) return "他等的是叶迟，旧日一起练剑的人，不是过路的。下一拍在苍莽林深处找到叶迟，或回去告诉陆沉舟人已经不在。";
      if (f["lu-hands-off"]) return "你说了不去找。下一拍再去苍莽林。时日过后，那截老树根会空，他独自往林外走。";
      return "陆沉舟坐在苍莽林的老树根上。他年轻时开过一间很小的学馆，后来自己把它关了，等的是一个旧日剑友。下一拍问出名字，或说这是他的事。";
    }
  },
  yanzhao: {
    name: "炎昭",
    line: function (state) {
      var f = state.flags || {};
      if (f["ming-force"]) return "明姝要他留下。下一拍回禁地外围见炎昭：他可以留下，也可以拒绝当那个留下的人。接不接那盏火，仍是他们的事。";
      if (f["yan-heard"] && f["yan-hands-off"]) return "暗号递进了明姝耳中，你说这一夜不管。下一拍再去禁地：改口帮他们错开，或仍不插手。不管，夜炉会被扑灭。";
      if (f["yan-hands-off"] && !f["yan-word"]) return "那句集合暗号扣在你身上，没往禁地送。下一拍再去禁地外围见炎昭。仍不管，南边那点火会没，人凑不齐。";
      if (f["yan-word"] && !f["yan-heard"]) return "暗号在你身上：人还没接火，夜炉要集合。那不是寒暄，是老辈留下的死信。下一拍去禁地外围找明姝。错开、逼留、出卖或取走火印，都会改那一夜。";
      return "禁制石外，炎昭还没答应接那盏火。下一拍把暗号送给明姝，或说这是他们的事。";
    }
  },
  jingci: {
    name: "静慈",
    line: function (state) {
      var f = state.flags || {};
      if (f["jing-hands-off"] && !f["jing-witness"]) return "你摇头，不肯作证。下一拍再去官道北坡。庵门会自己处置得更狠，那个破戒门人会消失。";
      if (f["jing-witness"] || f["jing-cover"]) return "门人的事你表过态。她按着弟子的手腕，眼睛盯着南边：烈火外围那些人，留不得。下一拍帮她送行踪，或把清人的计划卖给烈火，都会改炎昭、明姝那一夜。你不是来当灭教的主。";
      return "官道北坡的风口上，静慈按着一个破戒的金顶弟子。下一拍据实说、遮掩，或说这是庵里的事。";
    }
  },
  yaopu: {
    name: "药铺掌柜",
    wait: {
      1: "药铺掌柜只图铺子安稳。官道和黑风林的狼，他请你猎三头。猎完他仍是卖药的，没有下一桩英雄的事。",
      2: "狼猎了三头，他道过谢。往后仍是卖药的，没有下一桩英雄的事。"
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
  if (stone && stone.status === "active") return "石室残句是门里的下一句，不是你的结局。看墙可以。守陵人在更暗处，先别惹。他守的是谁，师父没有说。";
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
    JH.setThread(state, "jiangxian", 2, { note: "玉佩送回手里。他怕的不是丢玉，是被接回去承那个名分。裴衡还在镇上。", who: "jiangxian" });
  }
  var oath = state.tasks.oath;
  if (oath && oath.status === "active" && !fl(state, "hs-end")) JH.setThread(state, "helianshuo", 1);
  if (((oath && oath.status === "done") || fl(state, "oath-told")) && JH.threadBeat(state, "helianshuo") < 2 && !fl(state, "hs-end")) {
    JH.setThread(state, "helianshuo", 2, { note: "伤兵听见了「还活着」，用木拐指向旗杆裂缝里的腰牌和箭簇。下一拍去荒原见韩砺。别替他选边。", place: "fort", who: "helianshuo" });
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
    return { extra: finishHs(state, "righteous", "酒桌散了。赫连朔往边关走了，人还活着，不再露面。韩砺说：马还是他的马。伤兵留下这条腿。") || "" };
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
      if (JH.threadBeat(state, "yanzhao") > 0) closeAt(state, "yanzhao", Math.max(JH.threadBeat(state, "yanzhao"), 2), "当晚禁地外围火起。炎昭和明姝若还没抽身，那一夜不再属于他们。禁制石外一地狼藉。", "town");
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
      if (JH.threadBeat(state, "yanzhao") > 0) closeAt(state, "yanzhao", Math.max(JH.threadBeat(state, "yanzhao"), 2), "庵里的清人计划漏了。炎昭和明姝若还来得及，人先走。石边可以留下：火还在，人先走。", "town");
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
    openBeat(state, "helianshuo", 1, "古槐下，话停在半路，旧皮袄还在。", "road");
    return { ok: true, text: "你说这是他的事。赫连朔把磨破袖口的旧皮袄拢上，没有再拦。话停在官道古槐下。再不管，废垒的伤兵等不来半个字，他会在两边的风声里被传来传去。" };
  },
  "hs-send-now": function (state) {
    delete state.flags["hs-hands-off"];
    if (JH.acceptTask && (!state.tasks.oath || state.tasks.oath.status !== "done")) {
      if (!state.tasks.oath) JH.acceptTask(state, "oath");
    }
    openBeat(state, "helianshuo", 1, "你改口把「还活着」送出去。", "road");
    return { ok: true, text: fl(state, "oath-told") ? "你改口去补韩砺那一头。荒原的黄草里，他还勒着马。" : "你改口把「还活着」送去废垒。北坡上的脚夫往北指过路：废垒不在官道这一头，得过北渡，往荒原东边走，那根旗杆还在。" };
  },
  "hs-hands-again": function (state) {
    put(state, "hs-hands-off", 1);
    var extra = finishHs(state, "evade", "北边那人没了。口信断在半路，旧皮袄不再出现。");
    return { ok: true, text: said("你还是不插手。青石镇外的官道古槐下，茶水凉了一壶又一壶，那件磨破袖口的旧皮袄再没出现过。废垒残墙下的伤兵也始终没等来半个字。口信断在半路，赫连朔在两边的风声里被传来传去，自己悄然消失。茶棚掌柜擦着桌子叹道：「北边那人没了。」", extra) };
  },
  "hs-half-off": function (state) {
    put(state, "hs-hands-off", 1);
    openBeat(state, "helianshuo", Math.max(JH.threadBeat(state, "helianshuo"), 2), "话送到一半，你放下了。", "road");
    return { ok: true, text: "你说到这里就停。伤兵若还不知道他活着，或韩砺还没听见，口信就断在半路。再不去茶棚酒局，他会被传来传去。" };
  },
  "hs-summon-stand": function (state) {
    put(state, "hs-wine-stand", 1);
    var stood = tryHsRighteous(state);
    if (stood) return { ok: true, text: said("酒杯放下时，两边的话和残件都留在原处，酒桌上也没人落井下石。赫连朔解下皮袄扣子，没有跟任何人走，独自转身往边关那头去了。人还活着，却再不在这片地界露面。韩砺收起马缰：「马还是他的马，人跟边关那一头走了。」废垒残墙下，伤兵拄着木拐：「他走了。人还活着。我这条腿留下。你没有硬按着他的头往哪边倒。」", stood.extra) };
    openBeat(state, "helianshuo", Math.max(JH.threadBeat(state, "helianshuo"), 3), "你在他面前没有落井。话还没齐。", "waste");
    return { ok: true, text: "你站在旁边，没有落井。赫连朔手按刀柄，还在等两边的话和旗杆下的残件齐了，才肯自己走。" };
  },
  "hs-summon-walk": function (state) {
    put(state, "hs-wine-skip", 1);
    var extra = finishHs(state, "evade", "北边那人没了。酒局没有你，人被传来传去。");
    return { ok: true, text: said("你走开了。青石镇茶棚里酒菜渐凉，柳听霜摇着团扇等到日落，冷笑一声起身：「既然没人敢来定调，这局便散了。」酒局没能凑齐。赫连朔在风声里被传来传去，自己悄然消失。茶桌上只剩几只空酒碗，和一句「北边那人没了」。", extra) };
  },
  "hs-fight": function (state) {
    return { ok: true, text: "赫连朔一句话也不多说，刀锋劈面而来：「话你拿去换过东西。今日看见我，就别指望我让路。」", fight: "hs-hate" };
  },
  "hs-han-honest": function (state) {
    put(state, "hs-han", 1);
    delete state.flags["hs-hands-off"];
    openBeat(state, "helianshuo", 3, "韩砺知道伤兵还活着。", "waste");
    var told = tryHsRighteous(state);
    if (told) return { ok: true, text: said("酒杯放下时，两边的话和残件都留在原处，酒桌上也没人落井下石。赫连朔解下皮袄扣子，没有跟任何人走，独自转身往边关那头去了。人还活着，却再不在这片地界露面。韩砺收起马缰：「马还是他的马，人跟边关那一头走了。」伤兵拄着木拐：「他走了。人还活着。我这条腿留下。你没有硬按着他的头往哪边倒。」", told.extra) };
    return { ok: true, text: "韩砺听完实话，勒住马缰环顾四周：「话我听见了。酒桌上要评他，让他们评去。我跨下这匹马，认的还是旧主。」他目送你离开，马缰在指间绕了一圈，半句不提马队的人已经摸到了多近。" };
  },
  "hs-han-back": function (state) {
    put(state, "hs-han-back", 1);
    put(state, "hs-han-gone", "back");
    openBeat(state, "helianshuo", 3, "韩砺被劝得回了马队，只留一句：马队还是我的地方。", "waste");
    return { ok: true, text: "韩砺收起马缰，望着北边，拨转马头：「马队还是我的地方。」蹄印没入荒草。他有时还会勒马停在黄草里，这一次人先回了马队。" };
  },
  "hs-han-sell": function (state) {
    put(state, "hs-han-sold", 1);
    pay(state, 28);
    var extra = finishHs(state, "villain", "韩砺受了挑拨，卖了赫连朔，自己也被带走。赫连朔刀已出鞘。");
    return { ok: true, text: said("雁门荒原的黄草里，韩砺攥着马缰犹豫半晌，终究受了挑拨，低声咬牙道：「这趟浑水我替他蹚不起了。」他调转马头去官府报信，卖了赫连朔。官差随后赶到，韩砺自己也被带走，不见了踪影。赫连朔逃脱后在荒原边缘撞见你，刀已出鞘：「话你拿去换过东西。今日看见我，就别指望我让路。」", extra) };
  },
  "hs-han-shield": function (state) {
    put(state, "hs-han-shield", 1);
    put(state, "hs-han-gone", "shield");
    openBeat(state, "helianshuo", 3, "韩砺喊了一句「这份情荒原记下了」，钻进深草。", "waste");
    return { ok: true, text: "雁门荒原南沿，官差策马追到荒草边。你横刀拦在官差马前，生生拖住脚步。韩砺在马背上回头看了一眼，一夹马腹喊道：「这份情荒原记下了！」话音未落，他一头钻进深草，不见踪影。青石镇茶棚里后来传出他躲开了官差。草地上只留下一串往北去的马蹄印。" };
  },
  "hs-han-own": function (state) {
    put(state, "hs-hands-off", 1);
    openBeat(state, "helianshuo", Math.max(JH.threadBeat(state, "helianshuo"), 3), "你对韩砺说了不插手。话停在一半。", "waste");
    return { ok: true, text: "你说这是他们的事。韩砺勒着马，没有再逼你选边。话若停在一半，酒局不到场，赫连朔就会在风声里被传来传去。" };
  },
  "hs-relic-keep": function (state) {
    put(state, "hs-relic", 1);
    openBeat(state, "helianshuo", Math.max(JH.threadBeat(state, "helianshuo"), 2), "旧腰牌留在旗杆下。来历跟镇上说的不一样。", "fort");
    var kept = tryHsRighteous(state);
    if (kept) return { ok: true, text: said("酒杯放下时，两边的话和残件都留在原处，酒桌上也没人落井下石。赫连朔解下皮袄扣子，没有跟任何人走，独自转身往边关那头去了。人还活着，却再不在这片地界露面。韩砺说：「马还是他的马，人跟边关那一头走了。」伤兵拄着木拐：「他走了。人还活着。我这条腿留下。你没有硬按着他的头往哪边倒。」", kept.extra) };
    return { ok: true, text: "你没有抽走旗杆裂缝里的旧腰牌。箭簇还嵌在缝里。伤兵用木拐点过那条缝：「跟镇上说的来历对不上。这是他们的血债，别往自己身上揽。」酒桌上若要评他，这句话用得上。" };
  },
  "hs-relic-steal": function (state) {
    put(state, "hs-relic-stolen", 1);
    pay(state, 40);
    var extra = finishHs(state, "greed", "旗杆空了。旧腰牌被拿去领赏。中原的追兵和关外的马队都在找。");
    return { ok: true, text: said("旗杆裂缝里的旧腰牌被你抽走，拿去领了赏。木匣边只剩残风。再回废垒时，残墙根下空空荡荡，伤兵已不在旗杆下了。官道上从此多了边关追兵，荒原上也有马队的人四处寻踪。青石镇茶棚里满是议论：中原的追兵和关外的马队都在找。", extra) };
  },
  "hs-wine-stand": function (state) {
    put(state, "hs-wine-stand", 1);
    put(state, "hs-wine-done", 1);
    var stoodWine = tryHsRighteous(state);
    if (stoodWine) return { ok: true, text: said("酒杯放下时，两边的话和残件都留在原处，酒桌上也没人落井下石。赫连朔解下皮袄扣子，没有跟任何人走，独自转身往边关那头去了。人还活着，却再不在这片地界露面。荒原上，韩砺收起马缰：「马还是他的马，人跟边关那一头走了。」废垒残墙下，伤兵拄着木拐叹息：「他走了。人还活着。我这条腿留下。你没有硬按着他的头往哪边倒。」", stoodWine.extra) };
    openBeat(state, "helianshuo", Math.max(JH.threadBeat(state, "helianshuo"), 3), "酒桌上你没有落井。还差的话要补齐。", "town");
    return { ok: true, text: "你在酒桌上开口：他两边都有兄弟，你不落井。柳听霜的扇子停了停。韩砺的实话或旗杆下的残件若还没齐，去补上，他才走得成。" };
  },
  "hs-wine-sell": function (state) {
    put(state, "hs-wine-sell", 1);
    put(state, "hs-wine-done", 1);
    if (!fl(state, "hs-end")) pay(state, 36);
    var extra = finishHs(state, "villain", "酒局时辰进了官家的耳。韩砺被带走。赫连朔刀锋劈面。");
    return { ok: true, text: said("青石镇茶棚的角落里，柳听霜合上团扇，把酒局时辰悄然递了出去。茶桌底下几块碎银换了手。没过多久，官差进了镇，韩砺被带走了。赫连朔随后撞见你，一句话也不多说，刀锋直接劈面而来：「话你拿去换过东西。今日看见我，就别指望我让路。」", extra) };
  },
  "hs-wine-summon": function (state) {
    put(state, "hs-summon", 1);
    put(state, "hs-wine-done", 1);
    openBeat(state, "helianshuo", Math.max(JH.threadBeat(state, "helianshuo"), 3), "你叫赫连朔来赴会。酒桌上还空着他的位子。", "town");
    return { ok: true, text: "柳听霜用扇子点了点空座。你叫赫连朔来。人还没到桌前。下一拍在官道或荒原见他。他会按着刀问：今天这碗酒，你替不替他挡。" };
  },
  "hs-wine-skip": function (state) {
    put(state, "hs-wine-skip", 1);
    put(state, "hs-wine-done", 1);
    var extra = finishHs(state, "evade", "北边那人没了。酒局没凑齐，空酒碗留在茶桌上。");
    return { ok: true, text: said("你没有赴约。青石镇茶棚里酒菜渐凉，柳听霜摇着团扇等到日落，冷笑一声起身离席：「既然没人敢来定调，这局便散了。」酒局始终没能凑齐。赫连朔在风声里被传来传去，自己悄然消失。茶桌上只剩几只空酒碗，和一句「北边那人没了」。", extra) };
  },
  "jx-hands-off": function (state) {
    put(state, "jx-hands-off", 1);
    openBeat(state, "jiangxian", Math.max(JH.threadBeat(state, "jiangxian"), 1), "你说了不管。裴衡还在镇上找他。", "town");
    return { ok: true, text: "你说这是他的事。江小闲皱眉：「你说不管。寻人的裴衡还在镇上。他找到我，我就得回去承那个名分。」再不管，裴衡会自己站到台阶前，带人回家。" };
  },
  "jx-hands-again": function (state) {
    put(state, "jx-hands-off", 1);
    finishJx(state, "evade", "不管的人不管到底。裴衡自己找到他，名册合上，人被接回家。");
    return { ok: true, text: "你还是不插手。青石镇茶棚的石台阶下，裴衡抖落鞋上的黄土，一页页合上手里的名册，自己顺藤摸瓜站到台阶前，把人带回家。茶棚里随后传出：「不管的人不管到底，管事自己找到了他。」台阶上只剩几道浅浅的鞋印。" };
  },
  "jiangxian-drop": function (state) { return ACTS["jx-hands-off"](state); },
  "jx-hide": function (state) {
    finishJx(state, "hide", "江公子走了。石台阶缝里压着一枚旧佩。裴衡扑了空。");
    put(state, "jx-pendant", 1);
    return { ok: true, text: "趁着夜色离开青石镇前，江小闲在酒楼外的石台阶缝里压下一枚旧佩，折扇也没再晃。裴衡赶到镇上时只扑了个空。茶棚里很快传出：「江公子走了。」" };
  },
  "jx-point": function (state) {
    pay(state, 30);
    state.rep = (state.rep | 0) + 1;
    finishJx(state, "betray", "名册合上。江小闲临上车回头：这笔账我记下了。");
    return { ok: true, text: "青石镇茶棚的石台阶下，裴衡抖落鞋上的黄土，一页页合上手里的名册。江小闲低着头站在他身侧，临上车前回头冷冷看了你一眼，只留下一句：「这笔账我记下了。」赏钱和官家的顺耳话都到了你手里。台阶上的人没了。" };
  },
  "jx-false": function (state) {
    put(state, "jx-false-tea", 1);
    put(state, "jiangxian-tea", 1);
    state.rep = (state.rep | 0) - 1;
    openBeat(state, "jiangxian", Math.max(JH.threadBeat(state, "jiangxian"), 3), "茶棚那句假话传出去了。两边都不高兴，事没结。", "town");
    return { ok: true, text: "青石镇茶棚的木桌旁，茶碗刚搁下，那句「江小闲已经在这儿」便传进了裴衡耳朵里。裴衡攥着名册站在棚口，死死盯着里头，只当江小闲坐着等人。拐角后的江小闲听见风声，脸色一白，扭头便走，只当自己被人卖了。两边都不高兴。这桩事悬在半空，没结。" };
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
    finishJx(state, "fence", "养气玉还在别人腰间。江小闲连夜走了，不再认这个人。裴衡按持玉的线索上门。");
    return { ok: true, text: "养气玉仍系在你腰间，没有归还。江小闲连夜收拾行囊远遁，从此不再认你。裴衡随后按着持玉的线索寻到青石镇客栈外的街口，手按剑柄：「玉在你身上。江小闲不认你了。交出来，或打。」那块温玉从此成了招祸的由头。声望掉了一截。" };
  },
  "pei-point": function (state) { return ACTS["jx-point"](state); },
  "pei-hide": function (state) { return ACTS["jx-hide"](state); },
  "pei-off": function (state) {
    if (fl(state, "jx-hands-off")) return ACTS["jx-hands-again"](state);
    put(state, "jx-hands-off", 1);
    openBeat(state, "jiangxian", Math.max(JH.threadBeat(state, "jiangxian"), 1), "你对裴衡说了不插手。他拍着沾土的鞋，还会再找。", "town");
    return { ok: true, text: "你说这是江小闲的事。裴衡拍了拍沾土的鞋面，把名册卷上：「我还会找。找到了，人就回家。」" };
  },
  "pei-give": function (state) {
    if (JH.itemQty(state, "jade") >= 1) JH.removeItem(state, "jade", 1);
    put(state, "jx-pei-fought", 1);
    return { ok: true, text: "你把养气玉交出去。裴衡收了，剑没有出鞘。江小闲已经不认你，也不会因此回来。那块温玉不再挂在你腰上。" };
  },
  "hx-carry": function (state) {
    put(state, "hx-carry", 1);
    put(state, "huichen-bundle", 1);
    delete state.flags["hx-hands-off"];
    openBeat(state, "huichen", 1, "灰布包在你身上，绳结不是慧尘打的，你没拆。", "temple");
    return { ok: true, text: "你应下把灰布包原样带到茶棚，没有拆。绳结不是慧尘打的。甜香隔着布都能闻见一点。慧尘抓着衣角，仍说自己不会看里面。" };
  },
  "huichen-carry": function (state) { return ACTS["hx-carry"](state); },
  "hx-open": function (state) {
    put(state, "hx-open", 1);
    put(state, "hx-proof", 1);
    put(state, "hx-page", 1);
    delete state.flags["hx-hands-off"];
    openBeat(state, "huichen", 2, "灰包拆开了。旧札、甜香、一张看不懂的残页。", "temple");
    openBeat(state, "xuanzheng", 1, "灰包里的甜香对得上玄正的袖子。", "qingwei");
    return { ok: true, text: "绳结解开。里面有旧札，有甜香，还有一张看不懂的残页。慧尘愁上加愁：「有人当我是该接手的，有人当我是知情的。我越说不管，他们越不走。」残页不是给你的功法。下一拍去清微东岭。" };
  },
  "hx-hands-off": function (state) {
    put(state, "hx-hands-off", 1);
    openBeat(state, "huichen", 1, "你说了不碰灰包。慧尘越说不管，包越不像会自己消失。", "temple");
    return { ok: true, text: "你说不碰。慧尘蹲在冷香灰前，抓着衣角：「我越说不管，这包越不像会自己消失。」夜里若再不去管，会有生人摸进庙里把包翻走。" };
  },
  "huichen-leave": function (state) { return ACTS["hx-hands-off"](state); },
  "hx-hands-again": function (state) {
    finishHx(state, "evade", "夜里有人翻走了灰包。慧尘抱膝离开破庙一阵。玄正只说：有东西丢了。");
    return { ok: true, text: "你还是不碰。林中破庙的冷香灰前，夜里有生人摸进庙里，翻走了灰布包。再路过时，慧尘吓得抱膝蹲在门槛外，收拾了木棍，离开破庙一阵。清微东岭上，玄正背过身，只淡淡说了一句：「有东西丢了。」" };
  },
  "hx-back-xz": function (state) {
    openBeat(state, "xuanzheng", 1, "你拿着拆开的旧札，要去对东岭上那股甜香。", "qingwei");
    return { ok: true, text: "你记下了那股甜香。清微观东岭湿滑的青苔石阶上，玄正还在。袖子里的香囊，不像供香。" };
  },
  "hx-deliver": function (state) {
    put(state, "hx-delivered", 1);
    put(state, "huichen-delivered", 1);
    put(state, "huichen-bundle", 0);
    openBeat(state, "huichen", 2, "灰布包原样压在茶棚柜台下。下一拍可以去求玄正封口。", "town");
    openBeat(state, "xuanzheng", 1, "包在柜台下，还没拆。玄正若求封口，可以把事结了。", "qingwei");
    return { ok: true, text: "灰布包原样送到青石镇茶棚。掌柜把它压在柜台下，没问里面是什么。你也没拆。下一拍在清微东岭见玄正，他若求封口，这件事可以结。" };
  },
  "deliver-bundle": function (state) { return ACTS["hx-deliver"](state); },
  "xz-deaf": function (state) {
    put(state, "xz-deaf", 1);
    openBeat(state, "xuanzheng", 1, "你当没听见袖里的甜香。包若还在，事没有结。", "qingwei");
    return { ok: true, text: "你把那一角甜香当没听见。玄正松了半口气，袖子掩回去。包若还在破庙，这件事没有结束。慧尘仍蹲在神像前。" };
  },
  "xz-ask": function (state) {
    put(state, "xz-asked", 1);
    openBeat(state, "xuanzheng", 1, "玄正求你别说。那不是供香。", "qingwei");
    return { ok: true, text: "玄正慌忙掩饰，声音发紧：「那不是供香。求你别说。」物证若还在灰包里，拆开当面给他看，或原样封住，是下一拍。" };
  },
  "xz-seal": function (state) {
    pay(state, 16);
    give(state, "xiang");
    finishHx(state, "seal", "玄正求你封口。静心香和铜钱换了不再说。慧尘不再被人缠着找。");
    return { ok: true, text: "灰布包的事按了回去。清微东岭上，玄正答应你封口之后，暗中塞来一缕静心香和一点铜钱，求你别再说。慧尘仍说不清来龙去脉，但不再被人缠着找。两人各自安在。" };
  },
  "xz-blood": function (state) {
    put(state, "hx-blood", 1);
    pay(state, 12);
    give(state, "xiang");
    finishHx(state, "seal", "你把血脉那一笔点到慧尘身上，仍替他瞒着。两个人都还在，慧尘更说不清自己是谁。");
    return { ok: true, text: "你当面把血脉那一笔点到慧尘身上，却仍替他瞒着。玄正脸色霎时白了，仍求你别声张，把静心香和铜钱都塞过来。慧尘依旧留在破庙，只是更说不清自己究竟是谁。这一笔指向哪里，他没有认。" };
  },
  "xz-sell": function (state) {
    pay(state, 34);
    put(state, "bar:qingwei", 1);
    finishHx(state, "expose", "旧札出了门，换成了银钱。玄正冷脸：观里容不得嚼舌根的过客。慧尘被叫去问话。");
    return { ok: true, text: "青石镇茶棚的桌角边，那札旧年私情被你拿去换了银钱，风声很快传遍街巷。清微观山门前的青苔石阶上，玄正彻底冷下脸，挥袖道：「观里容不得嚼舌根的过客。」山门口从此不再当你是寻常客。林中破庙里的慧尘也被叫去问话。破庙里只剩一根靠在墙角的木棍，空了一阵。" };
  },
  "xz-page": function (state) {
    put(state, "hx-page-kept", 1);
    finishHx(state, "page", "残页留在了身上。破庙住不得人。玄正警告：观里和谷里都会来要。");
    return { ok: true, text: "林中破庙的破门槛前，那张看不懂的残页被你当真传承留了下来。它不是功法。慧尘被卷得更深，破庙再也住不得人，门口接连有寻页的人上门来要。清微东岭上，玄正沉声警告：「那页不该留在过路人身上。观里和谷里都会来要。」" };
  },
  "suo-protect": function (state) {
    put(state, "suo-protect", 1);
    put(state, "suo-quiet", 1);
    delete state.flags["suo-hands-off"];
    delete state.flags["suo-own"];
    openBeat(state, "suqingluo", 1, "你答应帮苏青萝瞒。娄甘还在河谷或北渡。", "valley");
    return { ok: true, text: "你点了头。苏青萝又催得紧：「娄甘非要带我走。不答应，我也会记。」下一拍在清溪河谷或北渡找那个背药篓的人。撒谎、帮她打，或按她说的下一次药，他今日才会退。" };
  },
  "suo-quiet": function (state) { return ACTS["suo-protect"](state); },
  "suo-hands-off": function (state) {
    put(state, "suo-hands-off", 1);
    put(state, "suo-own", 1);
    if (!state.status) state.status = {};
    state.status.poison = Math.max(state.status.poison | 0, 1);
    openBeat(state, "suqingluo", 1, "你说了不承诺。袖口点过一下，苦味不重。", "valley");
    return { ok: true, text: "你说这是她的事，不肯承诺。苏青萝没有伸手拉扯，袖口却在你腕上轻轻点了一下。苦味不重，解得掉。再不去伸手，她会自己把事情过去，芦苇里会空。" };
  },
  "suo-own": function (state) { return ACTS["suo-hands-off"](state); },
  "suo-hands-again": function (state) {
    finishSuo(state, "evade", "始终没人伸手。苏青萝自己把事情过去了，芦苇空了。");
    return { ok: true, text: "你还是不伸手。清溪河谷的溪水依旧哗哗流淌。始终无人插管，苏青萝自己把事情过去了。再拨开岸边高高的芦苇，里头空空荡荡，只剩几串踩倒的草茎。线停在没伸手的那一刻。" };
  },
  "suo-dose": function (state) {
    put(state, "suo-protect", 1);
    finishSuo(state, "protect", "渡口茶摊的水碗里化开药粉。娄甘退了。苏青萝扔来解药，人还在河谷。");
    if (state.status) state.status.poison = 0;
    give(state, "cao");
    state.rep = (state.rep | 0) - 1;
    return { ok: true, text: "渡口茶摊的粗瓷水碗里，药粉悄悄化开。娄甘刚咽下一口，身子一僵，药篓哐当落地，扶着树干喘了半晌，才咬牙退走。苏青萝站在芦苇影里轻笑一声，扔来一只小瓷瓶：「手脚够利索，里头是解药，拿去吧。」她依旧守在河谷。你手里还有她塞来的一株药草。" };
  },
  "lou-lie": function (state) {
    put(state, "suo-protect", 1);
    finishSuo(state, "protect", "你对娄甘说芦苇里没有她。他退了。苏青萝塞来一株压毒气的草，人还藏在河谷。");
    if (state.status) state.status.poison = 0;
    return { ok: true, text: "清溪河谷的芦苇边，娄甘背着药篓眯眼打量你，听见芦苇里没有苏青萝的说辞，半信半疑，冷哼一声：「算她跑得快。」他转身退去。苏青萝从芦苇叶后探出半张脸，捏着一株带泥的药草塞进你手里，笑道：「嘴挺严实，这株草拿去压压毒气。」她自己仍藏在河谷深处。" };
  },
  "lou-fight": function (state) {
    put(state, "suo-protect", 1);
    openBeat(state, "suqingluo", 1, "你去北渡的乱石滩上帮苏青萝挡娄甘。", "valley");
    return { ok: true, text: "你站到娄甘面前。这一架打赢，他才会捂着肩退走。", fight: "lougan" };
  },
  "lou-sell": function (state) {
    pay(state, 32);
    finishSuo(state, "sold", "娄甘丢下银钱把苏青萝带走。河谷空了。毒囊留在你身上。");
    return { ok: true, text: "清溪河谷的芦苇荡被翻开。娄甘丢下一锭银钱，把苏青萝带走，背影消失在渡口那头：「算你识时务。」河谷很快空了。一只鼓囊囊的毒囊留在你身上。毒沼那边往后对你客气几分。云游帮的人若知道了，却会侧目。" };
  },
  "lou-both": function (state) {
    put(state, "suo-both", 1);
    finishSuo(state, "both", "你两边都点了头。苏青萝和娄甘在渡口撞上，人从原处消失。夜里窗缝里有苦味。");
    if (!state.status) state.status = {};
    state.status.poison = Math.max(state.status.poison | 0, 1);
    return { ok: true, text: "清溪河谷与北渡口两头你都点了头。苏青萝与娄甘在渡口撞个正着，双双明白被人耍了。两人从原处消失无踪。到了深夜，青石镇客栈的窗缝里会有一股苦味飘进来。毒不重，解得掉。桌角会留下一片湿漉漉的芦苇叶。" };
  },
  "ls-note": function (state) {
    put(state, "ls-noted", 1);
    delete state.flags["ls-hands-off"];
    var door = state.sect && JH.SECTS[state.sect] ? JH.SECTS[state.sect].name : "白身";
    openBeat(state, "liushuang", 1, "柳听霜记下了你的名字。上官在催，她还会再要。", "town");
    return { ok: true, text: "柳听霜摇着团扇，把你记下了：" + door + "。「名字我记下了。上官在催。揭穿我，茶棚会改口。」这只是第一笔。府里再催，她还会要。" };
  },
  "ls-hands-off": function (state) {
    put(state, "ls-hands-off", 1);
    openBeat(state, "liushuang", 1, "你没把门告诉她，也没有揭。上官还在催。", "town");
    return { ok: true, text: "你说这是你的事。柳听霜合着扇子，仍坐在茶棚边上。上官催得紧。再不给也不揭，府里的调令会来，那张桌子会空。" };
  },
  "ls-hands-again": function (state) {
    finishLs(state, "gone", "柳听霜结了茶钱离开青石镇。茶棚角落那张桌子空着。");
    return { ok: true, text: "你还是不沾。既不给情报也不揭穿，柳听霜在茶棚边坐到日影西斜，终究等来了府里的调令。她摇着团扇起身，结了茶钱，头也不回地离开青石镇。茶棚角落里那张桌子从此空着。" };
  },
  "ls-stop": function (state) {
    finishLs(state, "gone", "你不再给，也不揭。柳听霜结茶钱离开。那张桌子空着。");
    return { ok: true, text: "你不再给，也不揭穿。柳听霜坐到日影西斜，等来府里的调令，摇着团扇起身，结了茶钱，头也不回地离开青石镇。官差没有因此转来找你。茶棚角落里那张桌子从此空着。" };
  },
  "ls-feed": function (state) {
    put(state, "ls-noted", 1);
    put(state, "ls-feeds", (state.flags["ls-feeds"] | 0) + 1);
    state.rep = (state.rep | 0) + 1;
    finishLs(state, "eye", "柳听霜合拢暗账：府里那关过了。茶棚多关照。有人当你是眼线。");
    return { ok: true, text: "青石镇茶棚里，柳听霜合拢暗账，端起茶碗，冲你微微一点头，低声道：「府里那关过了。」掌柜随后端来一碟免费茶点，多加关照。官道上的差役也少了盘查。只是门派里若有人听见风声，便会当你是官家的眼线。" };
  },
  "ls-fake": function (state) {
    state.rep = (state.rep | 0) - 2;
    finishLs(state, "bite", "假消息报进府衙。柳听霜吃了挂落，把你的画像给了官差。官道上多了跟班。");
    return { ok: true, text: "青石镇茶棚的竹椅上，假消息顺着柳听霜的笔尖报进了府衙。她在府里吃了挂落，回头在官道口冷笑一声：「敢拿假话糊弄我，往后官道上自有差役替我盯着你。」她把你的画像给了官差。官道上自此多了税吏跟班，步步盯梢。" };
  },
  "ls-expose": function (state) {
    state.rep = (state.rep | 0) + 2;
    put(state, "ls-exposed", 1);
    finishLs(state, "expose", "茶棚正午，你挑破了她是眼线。话裂成两半。她离开，官道上有人来算账。");
    return { ok: true, text: "青石镇茶棚正午人声最杂时，你当众挑破了她官家眼线的底细。柳听霜脸色微变，啪地合上团扇起身：「好一张利嘴，这笔账官道上自有人来跟你算。」茶棚里的话霎时裂成两半。她收拾东西离开青石镇。官道上随后便有人专门来找你算一次账。" };
  },
  "gq-witness": function (state) {
    put(state, "gq-witness", 1);
    delete state.flags["gq-hands-off"];
    openBeat(state, "guqingheng", 1, "你站在崖边做见证。他们争的是谱，也是面子。", "jianyue");
    return { ok: true, text: "你站在旁边看着，没有替剑岳门插手做主。剑穗在风里响。打过以后，他会留下剑谱，沈孤崖会问昨日的过路人看见了什么。" };
  },
  "gq-hands-off": function (state) {
    put(state, "gq-hands-off", 1);
    openBeat(state, "guqingheng", 1, "你说了不当见证。崖上的事他们自己打。", "jianyue");
    return { ok: true, text: "你说这是门里的事，转身走开。剑岳门会自己关起门打一场。再不去，顾清衡会疏远众人，离开山门一阵。崖边石缝里会卡着一截断穗。" };
  },
  "gq-hands-again": function (state) {
    finishGq(state, "evade", "崖边石缝里卡着一截断穗。顾清衡离开山门一阵。茶棚说：崖上断了穗。");
    return { ok: true, text: "你还是不站。官道北坡东边的悬崖上，你转身走开，不肯旁观。剑岳门自己关起门打过了一场。顾清衡疏远众人，离开山门一阵。崖边石缝里卡着一截被剑气削断的剑穗。青石镇茶棚里很快传出：「崖上断了穗。」" };
  },
  "gq-gossip": function (state) {
    pay(state, 18);
    put(state, "door-snub:jianyue", 1);
    finishGq(state, "gossip", "崖上的争执进了茶棚闲话。剑岳山门口此后刁难你。");
    return { ok: true, text: "青石镇茶棚的闲话传进了山里，几枚闲钱落了你的袋。剑岳山门口守门的弟子冷着脸横剑拦路，盯着你：「门里的事也敢拿出去嚼舌根，这山门往后可不好进了。」剑岳山门口此后处处刁难你。" };
  },
  "gq-sell": function (state) {
    pay(state, 36);
    put(state, "gq-sold", 1);
    put(state, "bar:jianyue", 1);
    finishGq(state, "sell", "剑谱被你拿去卖了。顾清衡闭关。再撞见，剑穗断着，剑先到。");
    dirt(state);
    return { ok: true, text: "你把抢走的剑谱换成残谱，揣进怀里，换了铜钱。顾清衡在门里闭关不见。再在北坡或山道上撞见你时，他腰间剑穗断了一截，一句话不说便拔剑：「谱是你拿去卖的？看剑！」剑穗断着，人还未近，剑锋已先到。陆沉舟若知道，再见面会冷。" };
  },
  "gq-stand": function (state) {
    put(state, "gq-witness", 1);
    finishGq(state, "stand", "谱还在顾清衡这儿。崖上的事他自己扛完。日后可以切磋，不是收你做同门。");
    return { ok: true, text: "剑岳山门崖边，顾清衡按剑抱拳。你替他如实作证，剑谱仍留在他手里。他紧绷的肩头松了半分：「谱还在我这儿。崖上的事我自己扛完。」他认可了这份情谊，约定日后可随时切磋，自己留在剑门里担下所有风波。这不是收你做同门。" };
  },
  "gq-tell-lu": function (state) {
    put(state, "gq-told-lu", 1);
    openBeat(state, "guqingheng", 2, "你把他的处境带去苍莽林的树根。陆沉舟还没说那一句。", "jianyue");
    if (!JH.threadOpen(state, "luchenzhou") && !fl(state, "lu-end")) {
      openBeat(state, "luchenzhou", 1, "有人把崖上争谱的事带到了树根上。", "woods");
    }
    return { ok: true, text: "你记下了要告诉陆沉舟的话。他坐在苍莽林的老树根上。顾清衡若还了谱、没被卖、又够格，陆沉舟可以多点他一句。卖了谱，再见面陆沉舟会冷。" };
  },
  "gq-spar": function (state) {
    return { ok: true, text: "顾清衡按剑抱拳，剑穗一甩。这一剑是切磋，不是门里的审判。谱还在他那儿。", fight: "gq-hate" };
  },
  "lu-seek": function (state) {
    put(state, "lu-ask", 1);
    delete state.flags["lu-hands-off"];
    openBeat(state, "luchenzhou", 1, "他等的是叶迟，旧日一起练剑的人，不是过路的。", "woods");
    return { ok: true, text: "问出名字后，陆沉舟扶着树根：「我等的是叶迟，旧日一起练剑的人，不是过路的。」下一拍在苍莽林深处找。找到了，或确定不在了，他才收这一线。" };
  },
  "lu-hands-off": function (state) {
    put(state, "lu-hands-off", 1);
    openBeat(state, "luchenzhou", 1, "你说了不去找。树根上的人不会一直等。", "woods");
    return { ok: true, text: "你说这是他的事。陆沉舟没有赶你。没人去替他寻访旧友的话，时日过后，那截老树根会空，他独自往林外走，再也不等。" };
  },
  "lu-hands-again": function (state) {
    finishLu(state, "evade", "树根空了。陆沉舟拍掉衣摆上的枯叶，独自往林外走，再也不等。");
    return { ok: true, text: "你还是不去找。苍莽林深处落叶积了厚厚一层。陆沉舟扶着膝盖从那截老树根上站起身，拍了拍衣摆上的枯叶。没人去替他寻访旧友。时日过后树根空了，老人独自往林外走去，再也不等了。" };
  },
  "lu-dead": function (state) {
    put(state, "lu-ye-gone", 1);
    var note = "叶迟已经不在。陆沉舟说：不等了。功夫留在身上就够。";
    if (JH.qualifiedForLu(state) && !fl(state, "gq-sold")) note += "他让崖上的人自己把事扛完，没有收徒。";
    finishLu(state, "nowait", note);
    return { ok: true, text: "叶迟已经不在的消息传回树根下。陆沉舟沉默片刻：「不等了。功夫留在身上就够，不必留在牌子上。」" + (fl(state, "gq-sold") ? "他冷声道：「崖上的事他一句不给你。」" : "他让还在崖上的人自己把事扛完，没有收徒。") };
  },
  "lu-meet": function (state) {
    finishLu(state, "meet", "树根双双空了。陆沉舟说「来了就好」，叶迟说「走吧」，两位老人离开了这片林子。");
    return { ok: true, text: "苍莽林的老树根前，叶迟按着剑柄走了出来，与坐在树根上的陆沉舟四目相对。两人没说几句客套话。陆沉舟只低声道：「来了就好。」叶迟点头应了一声「走吧」。见完这一面，那截老树根空了，两位老人双双离开了这片林子。" };
  },
  "lu-fight": function (state) {
    return { ok: true, text: "陆沉舟站起来：「叶迟的事你做绝了。我没有一句给你。」", fight: "lu-hate" };
  },
  "ye-bring": function (state) {
    put(state, "lu-brought", 1);
    put(state, "lu-ask", 1);
    openBeat(state, "luchenzhou", 2, "叶迟点了头。下一拍回树根，让他们见一面。", "woods");
    return { ok: true, text: "叶迟扶着剑柄，把话挑明之后点了头：「他若还在树下，我就去见一面。见完我们就走。」出卖他的话，他会当场拔剑，陆沉舟会翻脸。" };
  },
  "ye-gone": function (state) {
    put(state, "lu-ye-gone", 1);
    return ACTS["lu-dead"](state);
  },
  "ye-betray": function (state) {
    put(state, "lu-betray-pending", 1);
    return { ok: true, text: "你出卖叶迟。叶迟当场拔剑。这一架之后，陆沉舟会翻脸：「叶迟的事你做绝了。我没有一句给你。」", fight: "yechi" };
  },
  "yan-word": function (state) {
    put(state, "yan-word", 1);
    delete state.flags["yan-hands-off"];
    openBeat(state, "yanzhao", 1, "炎昭托你带一句暗号：人还没接火，夜炉要集合。那是死信，不是寒暄。", "forbid");
    return { ok: true, text: "你只带这一句。炎昭补过：「那句不是寒暄，是老辈留下的死信，也是集合的暗号。看见明姝就说。」送到或扣在半路，夜炉那一晚会变。" };
  },
  "yan-hands-off": function (state) {
    put(state, "yan-hands-off", 1);
    openBeat(state, "yanzhao", 1, "你说了不插手。集合暗号扣在半路。", "forbid");
    return { ok: true, text: "你说这是他们的事。暗号死死扣在你身上，没往禁地送。再不管，夜里禁地外围会骤起厮杀，夜炉被巡卫扑灭，人再凑不齐。茶棚会叹：南边那点火没了。" };
  },
  "yan-no": function (state) { return ACTS["yan-hands-off"](state); },
  "yan-hands-again": function (state) {
    if (fl(state, "yan-heard")) {
      finishYan(state, "evade", "暗号递到了，送信的人不管这一夜。夜炉被扑灭，石壁下只留一滩冷灰。");
      return { ok: true, text: "你还是不插手。禁地外围的禁制石旁，暗号虽已递进明姝耳中，你却拍拍袖子转身离去，不再过问。明姝独自站在石外，等不到接应。夜炉终究被扑灭，教中人散得七零八落。石壁下只留下一滩冷灰。" };
    }
    finishYan(state, "evade", "暗号扣在半路。夜炉被扑灭，人没凑齐。茶棚叹：南边那点火没了。");
    return { ok: true, text: "你还是不插手。官道与荒原的交界处，那句集合暗号被扣在怀里，没往禁地送。夜里禁地外围骤起一阵厮杀，夜炉被巡卫扑灭，人再没凑齐。次日青石镇茶棚里，掌柜摇着头叹道：「南边那点火没了。」" };
  },
  "yan-stay": function (state) {
    put(state, "yan-stay", 1);
    finishYan(state, "stay", "炎昭留下了。禁制石上多了一道新火印。接不接那盏火，仍是他们的事。");
    put(state, "yan-brand", 1);
    return { ok: true, text: "明姝逼炎昭留了下来。禁制石上多了一道新烙的火印。炎昭道：「我留下了。接不接那盏火，仍是我和她的事。」" };
  },
  "yan-refuse": function (state) {
    finishYan(state, "refuse", "炎昭拒绝当那个留下的人，转身走了。圣女仍留在原地。");
    return { ok: true, text: "炎昭昂首：「我可以拒绝当那个留下的人。」少年转身走了。圣女明姝仍留在禁制石外。茶棚会说少年走了，圣女还在。" };
  },
  "ming-dodge": function (state) {
    put(state, "yan-heard", 1);
    delete state.flags["yan-hands-off"];
    finishYan(state, "dodge", "石边青苔上新刻着：火还在，人先走。这一夜禁地少了一场刀兵。");
    return { ok: true, text: "夜色罩住禁地外围。禁制石前火光熄了，炎昭和明姝双双错开了这一夜的围堵，两人都不在原地。石边青苔上新刻着一行小字：「火还在，人先走。」当晚禁地外围少了一场刀兵相向。" };
  },
  "ming-drop": function (state) {
    put(state, "yan-heard", 1);
    put(state, "yan-hands-off", 1);
    openBeat(state, "yanzhao", 2, "暗号递进了明姝耳中。你拍拍袖子，这一夜不管。", "forbid");
    return { ok: true, text: "暗号虽已递进明姝耳中，你却拍拍袖子转身离去，不再过问。明姝独自站在石外，等不到接应。再不去改口，夜炉终究会被扑灭，教中人散得七零八落，石壁下只留一滩冷灰。" };
  },
  "ming-force": function (state) {
    put(state, "yan-heard", 1);
    put(state, "ming-force", 1);
    openBeat(state, "yanzhao", 2, "明姝要炎昭留下。下一拍问他答不答应。", "forbid");
    return { ok: true, text: "明姝要他留下。下一拍去问炎昭。他可以昂首拒绝，当那个不留下的人。接不接那盏火，仍是他们的事。" };
  },
  "ming-sell-fire": function (state) {
    pay(state, 34);
    put(state, "side:liehuo", 1);
    put(state, "yan-heard", 1);
    finishYan(state, "sell", "行踪卖给烈火外坛。外坛管事抛来碎银。禁制石外的人消失，另一边结下死仇。");
    return { ok: true, text: "西边烈火教外坛的铜炉旁，外坛管事掂着两锭碎银抛过来，冷笑道：「算你识相，知道把话递回坛里。」禁制石外被出卖的人自此消失无踪。另一边则彻底结下了死仇。禅武院和金顶庵不会再当你是过路的。" };
  },
  "ming-sell-jin": function (state) {
    pay(state, 30);
    put(state, "side:jinding", 1);
    put(state, "yan-heard", 1);
    finishYan(state, "sell", "行踪交给金顶那边。庵里记下了这笔账。烈火教从此记恨。");
    return { ok: true, text: "官道北坡的风口下，金顶门人接过写着禁地夜炉时辰的字条，沉声道：「这笔账庵里记下了。」禁地外围被出卖的人消失无踪。烈火教那边从此记恨上了这个告密者。" };
  },
  "ming-steal": function (state) {
    put(state, "yan-seal", 1);
    put(state, "yan-heard", 1);
    finishYan(state, "steal", "火印被揭走。摊开才知道它不是武功秘法。烈火教与名门两边都不再信你。");
    return { ok: true, text: "趁着夜色混乱，禁制石上那枚滚烫的火印被你揭走，揣进怀里。等摊开手掌细看，才发觉它压根不是什么武功秘法。禁地外围火影晃动。烈火教与名门两边都不再信你。禁地夜里更不太平。" };
  },
  "jing-witness": function (state) {
    put(state, "jing-witness", 1);
    delete state.flags["jing-hands-off"];
    openBeat(state, "jingci", 2, "你据实说了，没有添油。下一拍她会问烈火外围留不留得。", "slope");
    return { ok: true, text: "你据实说了，没有添油加醋。破戒门人还低着头站在她身边。下一拍她会按着弟子的手腕，眼睛盯着南边，问烈火外围那些人留不留得。你不是来当灭教的主。" };
  },
  "jing-cover": function (state) {
    put(state, "jing-cover", 1);
    put(state, "jing-witness", 1);
    openBeat(state, "jingci", 2, "几句遮掩替破戒弟子挡下了当场的戒尺。她下一拍仍会问南边。", "slope");
    return { ok: true, text: "官道北坡风口上，几句遮掩替破戒弟子挡下了当场的戒尺。静慈冷哼一声，姑且暂留她性命。她还会问烈火外围留不留得。日后走过镇南白墙下的土路，这个人还会出现。" };
  },
  "jing-hands-off": function (state) {
    put(state, "jing-hands-off", 1);
    openBeat(state, "jingci", 1, "你说了不当证人。庵门会自己处置。", "slope");
    return { ok: true, text: "你说这是庵里的事。静慈不再把弟子拉到你面前。再不管，她会反手扣紧破戒弟子的肩头，押回山门，处置得更狠。" };
  },
  "jing-hands-again": function (state) {
    finishJing(state, "evade", "那件事了结了。破戒门人被押回山门，从此再没露面。");
    return { ok: true, text: "你还是不当证人。官道北坡上，静慈脸色一沉，反手扣紧破戒弟子的肩头，押回山门。庵门自己处置得更狠。那个破戒门人从此再没露面。再遇静慈时，她只拨着佛珠，冷冷道：「那件事了结了，往后莫再提。」" };
  },
  "jing-fair": function (state) {
    if (fl(state, "jing-cover")) {
      finishJing(state, "cover", "遮掩挡下了当场的戒尺。破戒门人日后在镇南土路上扫地。围剿不因你而起。");
      return { ok: true, text: "你不帮她去清烈火外围。几句遮掩已经替破戒弟子挡下了当场的戒尺，静慈姑且暂留她性命。日后走过镇南白墙下的土路，那个曾经破戒的门人正低头扫着路边落叶，抬眼看见熟人时微微一顿，合十行了一礼，便快步走开。南边的围剿终究没有因你而起。" };
    }
    finishJing(state, "fair", "尺子量过，你没添油。破戒门人领了门规。南边的围剿没有因你而起。");
    return { ok: true, text: "官道北坡的风口上，破戒门人低着头领了门规受罚。静慈松开按着弟子手腕的手，冷声道：「算你没添油加醋。」她转身带着弟子下坡。南边的围剿终究没有因这个过路人而起。" };
  },
  "jing-clear": function (state) {
    pay(state, 20);
    state.rep = (state.rep | 0) + 1;
    finishJing(state, "clear", "烈火外围的字条交进静慈手里。金顶庵记下了这份情。那一夜若他们还没走，便不再属于他们。");
    return { ok: true, text: "官道北坡上，写着烈火教外围落脚处的字条交进静慈手里。她接过字条，微微颔首：「这份情金顶庵记下了。」当晚禁地外围火起。炎昭和明姝若还没来得及抽身，那一夜便再也不属于他们。禁制石外只留下一地狼藉。" };
  },
  "jing-sell": function (state) {
    pay(state, 32);
    finishJing(state, "sell", "庵里的清人计划卖了出去。金顶山门口此后阴着你。南边的人若走得及，会先走。");
    return { ok: true, text: "禁地外围的火光映着几锭烈火教赏下的银钱。庵里的清人计划已被你卖了出去。日后再走近金顶山门口，守门的弟子握着戒刀，冷冷横在台阶前，自此处处阴着你。南边的人若还来得及，会先走。" };
  },
  "leave-letter": function (state) {
    put(state, "letter-hooked", 1);
    var hook = "";
    if (JH.threadOpen(state, "helianshuo")) hook = "helianshuo";
    else if (JH.threadOpen(state, "jiangxian")) hook = "jiangxian";
    else if (JH.threadOpen(state, "liushuang")) hook = "liushuang";
    put(state, "letter-for", hook);
    var text = "掌柜把没署名的信压在茶壶下：「先放着。像边关的，或是走散的贵介，或是官家的纸。写信的人，我认不出。你以后卷进谁的事，也许对得上。这不是你的主线。」";
    if (hook === "helianshuo") text = "掌柜看了一眼，仍不敢定：「语气像边关。你既替赫连朔带话，这封也许是同一路的，也许不是。写信的人没有名字。」";
    if (hook === "jiangxian") text = "掌柜说：「像是找一个走散的贵介。也可能不是。江小闲的事你若还管，就当一句旁证。写信的人，我认不出。」";
    if (hook === "liushuang") text = "掌柜把信推向一边：「像官家的纸，也可能不是。柳听霜自己会看，不会派给你。写信的人没有名字。」";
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
  if (f["hs-vet-gone"]) return { title: "伤兵", text: "再回废垒，残墙根下空空荡荡。旗杆裂缝里的旧腰牌不在了，伤兵也不在旗杆下。木匣边只剩残风。", actions: [] };
  if (f["hs-end"] === "righteous") {
    return { title: "伤兵", text: "废垒残墙下，断了腿的伤兵仍拄着木拐，不肯再往北挪。「他走了。人还活着。我这条腿留下。你没有硬按着他的头往哪边倒。」再往北那间石室是前人留下的，里头的字看与不看，跟这条废腿无关。", actions: [] };
  }
  if (f["hs-end"] === "evade") {
    return { title: "伤兵", text: "伤兵靠在残墙根下，木拐拄着，浑浊的眼睛没有再松动。「话断在半路。人没再来。」茶棚掌柜擦着桌子的那句，他也听见了：北边那人没了。", actions: [] };
  }
  var active = state.tasks && state.tasks.oath && state.tasks.oath.status === "active";
  if (active && !f["oath-told"]) {
    put(state, "oath-told", 1);
    if (JH.syncThreads) JH.syncThreads(state);
  }
  if ((f["oath-told"] || active) && !f["hs-relic"] && !f["hs-relic-stolen"] && !f["hs-end"]) {
    return {
      title: "伤兵",
      text: "穿过北渡，踏进荒原东边的边关废垒。墙塌了一半。断了一条腿的伤兵靠在残墙根下，手里死死拄着木拐，硬是凭着一口气不肯再往北挪半步。听见你带来赫连朔「还活着」三个字，这个老兵愣了许久，浑浊的眼睛才缓缓松动下来。他用木拐往旗杆裂缝一指，哑声道：「旧年的腰牌和箭簇在这儿。跟镇上说的来历对不上。这是他们的血债，别往自己身上揽。」又望了望北边：「话我听见了。再往北那间石室是前人留下的，里头的字你看与不看，跟我这条废腿没干系。」留下腰牌，或抽走拿去领赏。",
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
        text: "青石镇客栈外的街口，裴衡按着持玉的线索寻来，手按剑柄：「玉在你身上。江小闲不认你了。交出来，或打。」",
        actions: [{ id: "pei-give", label: "把玉交出去" }],
        noSpare: true
      };
    }
    var boy = !f["jx-end"];
    return {
      title: "裴衡",
      text: boy
        ? "镇上和官道上，江家派来寻人的管事裴衡鞋上全是黄土，手里攥着名册：「江小闲不是来闯江湖的。名分在家里。你知道他在哪。」他拍了拍沾土的鞋面：「我还会找。找到了，人就回家。」指认、帮他瞒，或说这是他的事。"
        : "裴衡把名册合上。「人已经不在台阶上。这笔我记下了。」",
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
      text: "清溪河谷或北渡口，娄甘背着竹编大药篓，一张嘴甜得像抹了蜜，开口便直奔主题：「我不是来问见没见一个女人。苏青萝得跟我走。」帮她撒谎，帮她打，收钱把人交出来，或两边都先答应。他和她究竟是私仇还是门里的役使，他不解释。",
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
      text: "苍莽林深处，叶迟扶着剑柄，把话挑明：「陆沉舟在等我。你若把我卖了，他会翻脸。」带他去见一面，或回去说人已经不在。当年为何隐退，他没有讲。",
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
      righteous: pair("茶棚说北边那个人还活着，已经离开附近。", "茶客压低声音：「酒桌散了，没人落井。赫连朔解下皮袄，独自往边关那头去了。人还活着，再不露面。韩砺说：马还是他的马。废垒的伤兵留下一条腿，说没人硬按着他的头往哪边倒。」"),
      evade: pair("茶棚说北边那人没了。", "茶客擦着桌子：「口信断在半路，旧皮袄不再出现。酒局若也没凑齐，桌上只剩空酒碗。北边那人没了。」"),
      villain: pair("茶棚说酒局的时辰进了官家的耳。", "茶客把杯子扣上：「碎银在茶桌底下换过手。韩砺被带走了。赫连朔见了那张脸就拔刀：话你拿去换过东西，今日别指望我让路。」"),
      greed: pair("茶棚说两边都在找拿走腰牌的人。", "「旗杆空了。旧腰牌被人抽走拿去领赏。」茶客朝门外看了一眼：「中原的追兵和关外的马队都在找。伤兵不在旗杆下了。」")
    },
    "jx-end": {
      hide: pair("茶棚说江公子走了。", "茶客用下巴点台阶：「夜色里人走了，石台阶缝里压着一枚旧佩。裴衡扑了个空。江公子走了。」"),
      evade: pair("茶棚说江小闲被家里接走了。", "茶客说：「不管的人不管到底，管事自己找到了他。名册合上，台阶上只剩几道鞋印。」"),
      betray: pair("茶棚说江公子临上车回头看了一眼。", "茶客看着你：「名册合上了。他留下一句：这笔账我记下了。赏钱和官家的顺耳话，是有人领的。」"),
      fence: pair("茶棚说持玉的人被管事找上了。", "「养气玉没有还回去。」茶客说：「江小闲连夜走了，不再认持玉的人。裴衡按着玉寻到街口：交出来，或打。」")
    },
    "hx-end": {
      seal: pair("茶棚说那包旧事按回去了。", "茶客说：「包若在柜台下，掌柜没问里面是什么。清微东岭上有人塞了静心香求封口。破庙的和尚还在，不再被人缠着找。」"),
      evade: pair("茶棚说破庙的小和尚吓走了。", "「夜里有生人把灰包翻走了。」茶客压低声音：「小和尚抱膝离开一阵。清微那边只丢了一句：有东西丢了。」"),
      expose: pair("茶棚把那札旧年私情说开了。", "茶客不敢大声：「旧札换成了银钱，风声传遍街巷。玄正冷着脸：观里容不得嚼舌根的过客。破庙里只剩一根木棍。」"),
      page: pair("茶棚说破庙不能住了。", "「有人把一张看不懂的残页当成传承留下。」茶客说：「破庙门口有寻页的人。东岭上警告过：那页不该留在过路人身上，观里和谷里都会来要。」")
    },
    "suo-end": {
      protect: pair("茶棚说背药篓的人退了。", "茶客说：「河谷里还有人。娄甘或是冷哼着走了，或是捂着肩退的。苏青萝还藏在芦苇里。」"),
      evade: pair("茶棚说芦苇空了。", "「始终没人伸手。」茶客说：「苏青萝自己把事情过去了。芦苇里只剩几串踩倒的草茎。」"),
      sold: pair("茶棚说河谷的人被银钱带走了。", "茶客皱眉：「娄甘丢下银钱，说算你识时务。河谷空了。告密的人身上有毒囊。沼那边客气几分，云游的人会侧目。」"),
      both: pair("茶棚说有人两边都点了头。", "茶客说：「苏青萝和娄甘在渡口撞上，明白被人耍了，人从原处消失。夜里客栈窗缝里有苦味，毒不重，解得掉。桌角会有一片芦苇叶。」")
    },
    "ls-end": {
      eye: pair("茶棚对你客气了些。", "茶客给你把茶倒满，又多一碟茶点：「柳听霜低声说，府里那关过了。官道上的差役少了盘查。也有人说，你是官家的眼线。」"),
      gone: pair("茶棚角落那张桌子空了。", "「不给也不揭的，她坐到日影西斜，结了茶钱走了。」茶客说：「这张桌子从此没有柳听霜。」"),
      bite: pair("茶棚说柳听霜翻了脸。", "茶客往官道一指：「假话糊弄了她，她在府里吃了挂落，把画像给了官差。官道上多了税吏跟班。」"),
      expose: pair("茶棚的话裂成了两半。", "茶客的声音也裂成两半：「正午有人挑破，她是眼线。团扇啪地合上。她离开了。官道上自有人来算这笔账。」")
    },
    "gq-end": {
      stand: pair("茶棚说崖上的谱还在他那儿。", "「顾清衡按剑抱拳，说谱还在我这儿，崖上的事我自己扛完。」茶客说：「那不是收徒弟。人还在剑岳，日后可以切磋。」"),
      evade: pair("茶棚说崖上断了穗。", "茶客说：「没人旁观，他们自己关起门打完了。崖边石缝里卡着一截断穗。顾清衡离开山门一阵。」"),
      gossip: pair("茶棚把崖上的争执嚼出了声。", "「门里的事被拿到茶棚来说。」茶客说：「剑岳山门口的弟子横着剑：这山门往后不好进。」"),
      sell: pair("茶棚说有人卖了剑谱。", "茶客把声音压低：「顾清衡闭关。再撞见拿谱的人，剑穗是断的，人还未近，剑先到。谱是你拿去卖的？看剑。」")
    },
    "lu-end": {
      meet: pair("茶棚说苍莽林的树根空了。", "「叶迟来了。陆沉舟只说：来了就好。叶迟说：走吧。」茶客说：「见完这一面，两位老人都离开了那片林子。」"),
      evade: pair("茶棚说树根空了。", "「没人去寻访旧友。」茶客说：「陆沉舟拍掉衣摆上的枯叶，独自往林外走，再也不等了。」"),
      nowait: pair("茶棚说陆沉舟不等了。", "茶客说：「叶迟已经不在。他道：不等了。功夫留在身上就够，不必留在牌子上。崖上的事，让人自己扛完。那不是收徒。」"),
      betray: pair("茶棚说林中那位翻了脸。", "「叶迟当场拔了剑。」茶客说：「陆沉舟说：叶迟的事你做绝了。我没有一句给你。」")
    },
    "yan-end": {
      dodge: pair("茶棚说南边火还在，人先走了。", "茶客说：「禁制石前火光熄了。石边青苔上新刻着一行：火还在，人先走。当晚少了一场刀兵。」"),
      stay: pair("茶棚说禁地石上多了一道新火印。", "「炎昭留下了。」茶客说：「他说接不接那盏火，仍是他和明姝的事。印不是过路人的。」"),
      refuse: pair("茶棚说少年走了，圣女还在。", "茶客说：「炎昭拒绝当那个留下的人，转身走了。明姝还在禁制石外。」"),
      evade: pair("茶棚说南边那点火没了。", "掌柜摇头的那句，茶客也跟着说：「南边那点火没了。暗号或是扣在半路，或是送到了却没人管那一夜。夜炉被扑过。」"),
      raid: pair("茶棚说当晚禁地外围火起。", "茶客说：「字条进了金顶庵。这份情庵里记下了。人若没来得及抽身，那一夜便不再属于他们。禁制石外一地狼藉。」"),
      sell: pair("茶棚说禁地的人被卖了。", "「行踪换了碎银。」茶客说：「或是外坛管事说算你识相，或是金顶门人说这笔账庵里记下了。人消失了，另一边记恨。」"),
      steal: pair("茶棚说火印不在原处。", "茶客说：「有人趁乱揭走了火印。摊开才知道不是武功秘法。两边都不信他。禁地夜里更不太平。」")
    },
    "jing-end": {
      fair: pair("茶棚说北坡的尺子量过了。", "「破戒的人低着头领了门规。」茶客说：「静慈说算你没添油加醋。南边的围剿没有因过路的人而起。」"),
      evade: pair("茶棚说北坡那件事了结了。", "茶客说：「没人做证人。弟子被押回山门，从此再没露面。静慈拨着佛珠：那件事了结了，往后莫再提。」"),
      cover: pair("茶棚说镇南土路上有个扫地的人。", "「当场的戒尺被几句遮掩挡下了。」茶客说：「那个人日后在白墙下扫落叶，见了熟人就合十，快步走开。」"),
      clear: pair("茶棚说南边那一夜火起。", "茶客说：「字条交进静慈手里。这份情金顶庵记下了。人若没抽身，禁制石外只剩狼藉。」"),
      sell: pair("茶棚说庵里的清人计划漏了。", "「几锭银钱映着禁地的火。」茶客说：「金顶山门口的戒刀横在台阶前，处处阴着卖计划的人。」")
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
    zhou: how === "spare" ? "断刀周被饶过后收刀坐到槐根下磨刀，最终把缺口刀埋进槐根，离开官道。" : "断刀周被打死，倒在官道上。",
    chen: how === "spare" ? "药囊陈被饶过后塞来一小包药草。此后林边树下留着一小包药，人已走远。" : "药囊陈不在了。林边的药味散了。",
    qiao: "碑前石樵只砍柴不争境界，挑柴离去。境界碑仍在。",
    he: "北坡阿禾独自练过功，后来往东去了，不再与过路人比剑。"
  };
  if (roadLine[id] && !state.flags["named-end:" + id]) {
    state.flags["named-end:" + id] = how;
    if (how === "spare") state.flags["named-spare:" + id] = 1;
    JH.pushNote(state, roadLine[id], "town", id, true);
  }
  if (id === "peiheng") state.flags["jx-pei-fought"] = 1;
  if (id === "lougan") {
    state.flags["suo-lougan-fought"] = 1;
    if (state.flags["suo-protect"] && !state.flags["suo-end"]) finishSuo(state, "protect", "北渡口的乱石滩上，娄甘捂着肩头踉跄后退，竹编药篓歪斜着撞在石壁上，狠狠瞪了一眼便仓皇遁走。苏青萝踩着浅水走出来，袖口微晃，指尖点了点你的掌心：「敢替我动手，教你认一味防身的小毒，省得往后吃暗亏。」说完又没入河谷芦苇里。");
  }
  if (id === "yechi" && state.flags["lu-betray-pending"]) finishLu(state, "betray", "叶迟拔了剑。这一架之后陆沉舟翻脸：叶迟的事你做绝了。我没有一句给你。");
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
