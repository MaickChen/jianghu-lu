var JH = globalThis.JH || (globalThis.JH = {});

function taskTalk(state, id) {
  var t = JH.TASKS[id];
  var cur = state.tasks && state.tasks[id];
  if (!t) return { actions: [], extra: "" };
  if (!cur) return { actions: [{ id: "accept:" + id, label: "应下「" + t.name + "」" }], extra: "" };
  if (cur.status === "active" && JH.taskReady(state, id)) return { actions: [{ id: "turnin:" + id, label: "交差" }], extra: "" };
  if (cur.status === "active") return { actions: [], extra: "（" + JH.taskLabel(state, id) + "）" };
  return { actions: [], extra: "" };
}

function closedDrop(state) {
  var row = state.threads && state.threads.jiangxian;
  return !!(state.flags && state.flags["jiangxian-drop"] && row && row.closed && !state.flags["jx-end"]);
}

JH.PEOPLE = {
  liushuang: {
    title: "柳听霜",
    text: function (state) {
      var f = state.flags || {};
      if (f["ls-end"] === "eye") {
        return { text: "柳听霜合拢暗账，端起茶碗，低声道：「府里那关过了。」掌柜的茶点还在桌上。官道上的差役少了盘查。门里若有人听见，会当你是官家的眼线。", actions: [] };
      }
      if (f["ls-end"] === "gone") {
        return { text: "茶棚角落里那张桌子空着。柳听霜坐到日影西斜，结了茶钱，头也不回地离开了青石镇。", actions: [] };
      }
      if (f["ls-end"] === "bite") {
        return { text: "柳听霜不在竹椅上。她在府里吃了挂落，回头把画像给了官差。官道上多了税吏跟班，步步盯梢。", actions: [] };
      }
      if (f["ls-end"] === "expose") {
        return { text: "柳听霜已经不在茶棚。正午那一声团扇合上之后，话裂成了两半。官道上自有人来算这笔账。", actions: [] };
      }
      var wine = JH.wineOpen && JH.wineOpen(state);
      var wineActs = wine ? [
        { id: "hs-wine-stand", label: "作证：他两边都有兄弟，我不落井" },
        { id: "hs-wine-sell", label: "把赴会时辰卖给她" },
        { id: "hs-wine-summon", label: "叫赫连朔来赴会" },
        { id: "hs-wine-skip", label: "酒局不到" }
      ] : [];
      if (f["ls-noted"] || JH.threadBeat(state, "liushuang") >= 1) {
        var dirt = (f["ls-dirt"] | 0) > 0;
        var lead = dirt
          ? "柳听霜把声音压得很低，暗账摊着一角。「你卖过别人的事。上官还要补一笔。」"
          : "柳听霜合着扇子。「名字我记下了。上官在催。揭穿我，茶棚会改口。」";
        if (wine) lead = "青石镇茶棚里，柳听霜摇着团扇，摆开一场酒局，偏要拉一个知情的过路人开口定调。「酒桌上要评赫连朔。你带过他的话。先说他的事。」" + lead;
        var acts = wineActs.concat([
          { id: "ls-feed", label: dirt ? "再给她一笔" : "把我知道的再告诉她" },
          { id: "ls-fake", label: "假报，让她吃亏" },
          { id: "ls-stop", label: "不再给，也不揭" },
          { id: "ls-expose", label: "揭穿她是眼线" }
        ]);
        return { text: lead, actions: acts };
      }
      if (f["ls-hands-off"]) {
        return {
          text: "柳听霜看着你，扇子没合严。「你既不把门告诉我，也不揭我。上官催得紧。现在补一份，或坐到日影西斜，等那张调令。」",
          actions: [
            { id: "ls-note", label: "现在把进的门告诉她" },
            { id: "ls-hands-again", label: "还是不沾这摊" }
          ].concat(wineActs)
        };
      }
      var door = state.sect && JH.SECTS[state.sect] ? JH.SECTS[state.sect].name : "白身";
      return {
        text: "青石镇茶棚边上，柳听霜拿着团扇坐着，眼波把茶客的闲话都听了进去。她先记下你眼下是" + door + "。「名字我记下了。上官在催。揭穿我，茶棚会改口。」府里的压力底下，她会保人、卖人，或自己抽身。",
        actions: [
          { id: "ls-note", label: "让她记下你进的门" },
          { id: "ls-hands-off", label: "这是我的事，不告诉她" },
          { id: "ls-expose", label: "揭穿她是眼线" }
        ].concat(wineActs)
      };
    }
  },
  jiangxian: {
    title: "江小闲",
    text: function (state) {
      var f = state.flags || {};
      if (f["jx-end"] === "hide") return { text: "酒楼外的石台阶空了。缝里压着一枚旧佩，折扇也不再晃。茶棚说江公子走了。裴衡扑了个空。", actions: [] };
      if (f["jx-end"] === "evade") return { text: "台阶上只剩几道浅浅的鞋印。茶棚说：不管的人不管到底，管事自己找到了他。名册合上，人被接回家。", actions: [] };
      if (f["jx-end"] === "betray") return { text: "台阶上没有人。临上车前他回头冷冷看过一眼：「这笔账我记下了。」名册已经合上。", actions: [] };
      if (f["jx-end"] === "fence" || f["jade-kept"]) return { text: "江小闲连夜远遁，从此不再认持玉的人。养气玉若还在你腰间，裴衡会寻到街口：交出来，或打。", actions: [] };
      if (closedDrop(state)) return { text: "江小闲坐在台阶上，鞋仍是脏的。「玉还了就好。后面的路我自己走。」他没有再拉你。", actions: [] };
      var beat = JH.threadBeat(state, "jiangxian");
      var holding = !!(f["jade-from-bandit"] && JH.itemQty(state, "jade") >= 1);
      if (f["jx-hands-off"] && beat >= 1 && !(state.tasks.jade && state.tasks.jade.status === "done")) {
        return {
          text: "江小闲坐在石台阶上，膝盖抱紧。「你说不管。寻人的裴衡还在镇上。他找到我，我就得回去承那个名分。」",
          actions: [
            { id: "jx-hide", label: "现在帮你离开青石镇" },
            { id: "jx-hands-again", label: "还是不插手" }
          ]
        };
      }
      if (beat >= 2 || (state.tasks.jade && state.tasks.jade.status === "done") || f["jiangxian-tea"]) {
        var lie = f["jiangxian-tea"] || f["jx-false-tea"];
        return {
          text: (lie ? "茶棚木桌旁那句假话已经传出去了。江小闲脸色发白：「茶棚那句是你传的。裴衡当我坐着等人，我当你把我卖了。两边都不高兴。这桩事悬着，没结。」" : "玉佩送回手里，江小闲捏着它反而更慌，苦笑道：「我怕的不是丢玉。怕的是被接回去承那个名分。我不会争，可别人的事总来卷我。」") + "裴衡就在青石镇茶棚一带或官道上，鞋上全是黄土。",
          actions: [
            { id: "jx-hide", label: "帮他继续躲，离开青石镇" },
            { id: "jx-point", label: "带裴衡来，指认交差" },
            { id: "jx-false", label: "去茶棚说他已经在这儿" },
            { id: "jx-hands-off", label: "这是你的事，我放下" }
          ]
        };
      }
      var bit = taskTalk(state, "jade");
      var lost = !!(f["jade-from-bandit"] && !holding);
      var lead = holding
        ? "江小闲看见你腰间那块温玉，急着讨要：「就是这块。还我，我谢你。你若留下，裴衡会按持玉的人来找，我也不会再认你。」"
        : lost
          ? "江小闲等了一会儿，摇头。「玉不在你身上。没有玉，我收不了这个情。」"
          : "青石镇酒楼外的石台阶上，江小闲穿着一身月白绸衫，懒洋洋地坐着，晃着双腿叹气：「养气玉在官道的山贼身上。我不是来闯江湖的。家里要我回去，我偏躲。」打跑他们把玉还他，或当没看见。";
      var actions = bit.actions.slice();
      if (holding) actions.push({ id: "jiangxian-keep", label: "玉我留下，拿去销" });
      actions.push({ id: "jx-hands-off", label: "这是你的事，我不插手" });
      return { text: lead + bit.extra, actions: actions };
    }
  },
  guqingheng: {
    title: "顾清衡",
    text: function (state) {
      var f = state.flags || {};
      if (f["gq-end"] === "stand") {
        return {
          text: "顾清衡按剑抱拳，肩头松了半分。「谱还在我这儿。崖上的事我自己扛完。你若想比划，就比划。这不是收你做同门。」",
          actions: [{ id: "gq-spar", label: "跟他切磋一剑" }]
        };
      }
      if (f["gq-end"] === "gossip") {
        return { text: "顾清衡的眼神冷了。「话是你传出去的。门口的人会刁难你。谱的事，不必你再开口。」", actions: [] };
      }
      if (f["gq-end"] === "evade") return { text: "崖上没有顾清衡。石缝里卡着一截被剑气削断的剑穗。人离开山门一阵。茶棚说：崖上断了穗。", actions: [] };
      if (f["gq-end"] === "sell") return { text: "顾清衡在门里闭关。再在北坡或山道上撞见，腰间剑穗断着，一句话不说，剑先到。", actions: [] };
      if (f["gq-witness"]) {
        return {
          text: "顾清衡的剑穗断了一截。「分过高下了。谱我留下。沈孤崖会问昨日的过路人看见了什么。你看见的是争谱，不是偷。」",
          actions: [
            { id: "gq-stand", label: "我替你说，谱还在你这儿" },
            { id: "gq-tell-lu", label: "把你的处境带到陆沉舟那儿" },
            { id: "gq-sell", label: "谱我拿走去卖" },
            { id: "gq-hands-again", label: "这是门里的事，我走" }
          ]
        };
      }
      if (f["gq-hands-off"]) {
        return {
          text: "顾清衡没有再让你站近。「你说不当见证。门里会自己打。再留，你就只是看见一场没人承认的比试。」",
          actions: [
            { id: "gq-witness", label: "我还是站着做见证" },
            { id: "gq-hands-again", label: "还是不插手" }
          ]
        };
      }
      return {
        text: "官道北坡东边的悬崖上，山风凛冽。顾清衡握紧长剑，剑穗在风中猎猎作响：「师弟把我的剑谱抄歪了，还说是我小气。师父要我们在崖上分高下。这是争谱，也是争面子。你就站在旁边看着，别替剑岳门插手做主。」",
        actions: [
          { id: "gq-witness", label: "我作证，谱还给他" },
          { id: "gq-hands-off", label: "这是门里的事，我不当见证" },
          { id: "gq-gossip", label: "把争执传出去" },
          { id: "gq-sell", label: "谱我拿走去卖" }
        ]
      };
    }
  },
  xuanzheng: {
    title: "玄正",
    text: function (state) {
      var f = state.flags || {};
      if (f["hx-end"] === "seal") {
        var blood = f["hx-blood"] ? "慧尘那一笔你点过，又按下去了。" : "你没有把人点出来。";
        return { text: "玄正把香囊塞回袖中。静心香和那点铜钱已经换过手。「封口的事，谢了。" + blood + "求你别再说。」他不再交底。清微的门口不为此难为你。", actions: [] };
      }
      if (f["hx-end"] === "expose") return { text: "清微观山门前，玄正彻底冷下脸，挥袖：「观里容不得嚼舌根的过客。」袖里的甜香还在。出去的话收不回来。", actions: [] };
      if (f["hx-end"] === "evade") return { text: "玄正背过身，只淡淡说了一句：「有东西丢了。」他不再往下讲。", actions: [] };
      if (f["hx-end"] === "page") return { text: "玄正看着你的袖子，沉声警告：「那页不该留在过路人身上。观里和谷里都会来要。」", actions: [] };
      if (f["hx-proof"]) {
        return {
          text: "玄正的袖子里又是那股甜香。你把旧札摊开，上面是一段不能说的旧情，还有半袋对得上的香。「你都看见了。」他声音发紧，「求你封口。血脉那一笔，你可以当没看见。残页也不是给你的功法。」",
          actions: [
            { id: "xz-seal", label: "交还封口，不点破是谁" },
            { id: "xz-blood", label: "点到慧尘身上，仍替他瞒" },
            { id: "xz-sell", label: "卖给官家，在门外说出去" },
            { id: "xz-page", label: "残页我留下" }
          ]
        };
      }
      if (f["xz-asked"] || f["hx-delivered"] || f["hx-carry"]) {
        return {
          text: "玄正说到供香就停住。袖里那味甜，不像清修。「你若什么都没拿到，就当没听见。包若在茶棚或你身上，求你别拆，也别说。」",
          actions: [
            { id: "xz-seal", label: "包我不拆，替你封口" },
            { id: "xz-ask", label: "再追问这股甜香" },
            { id: "xz-sell", label: "我到门外去说" }
          ]
        };
      }
      return {
        text: "清微观东岭湿滑的青苔石阶上，玄正背着手踱步，把「名门讲的是规矩」挂在嘴边。说到一半，袖子里的香囊露了一角，甜味不似清修之人该有的。",
        actions: [
          { id: "xz-deaf", label: "当没听见" },
          { id: "xz-ask", label: "追问袖里的甜香" }
        ]
      };
    }
  },
  helianshuo: {
    title: "赫连朔",
    text: function (state) {
      var f = state.flags || {};
      if (f["hs-end"] === "righteous") return { text: "官道古槐下没有那件旧皮袄。酒桌散后，他解下扣子，没有跟任何人走，独自往边关那头去了。人还活着，再不在这片地界露面。", actions: [] };
      if (f["hs-end"]) {
        return {
          text: "赫连朔的刀没有入鞘。「话你拿去换过东西。今日看见我，就别指望我让路。」",
          actions: [{ id: "hs-fight", label: "他要动手" }]
        };
      }
      if (f["hs-summon"] && !f["hs-wine-stand"]) {
        return {
          text: "赫连朔被请到茶棚桌前，手按刀柄盯着你：「酒桌上的人逼我开口。中原和关外都有我的兄弟。今天这碗酒，你替不替我挡？」",
          actions: [
            { id: "hs-summon-stand", label: "我站着，不落井" },
            { id: "hs-summon-walk", label: "这是你的事，我走" }
          ]
        };
      }
      if (f["hs-hands-off"]) {
        var half = f["oath-told"] ? "话你只送了一半。" : "话还停在你身上，废垒的人并不知道。";
        return {
          text: "古槐下，赫连朔把旧皮袄拢紧，不看你。「" + half + "补下去，或继续不管。不管的话，我会在两边的风声里被传来传去。」",
          actions: [
            { id: "hs-send-now", label: f["oath-told"] ? "我还是去把韩砺的话补上" : "现在补送到废垒" },
            { id: "hs-hands-again", label: "还是不插手" }
          ]
        };
      }
      var beat = JH.threadBeat(state, "helianshuo");
      if (beat >= 2 || f["oath-told"]) {
        var bit = taskTalk(state, "oath");
        return {
          text: "废垒通了信之后，赫连朔又托人往荒原递话。「伤兵那边若知道我还活着，便去荒原见韩砺。旗杆裂缝里的旧腰牌和箭簇，跟镇上说的来历对不上。两边都是兄弟，谁也别替我选。」" + bit.extra,
          actions: [{ id: "hs-half-off", label: "这是你们的事，我送到这里" }].concat(bit.actions)
        };
      }
      var bit0 = taskTalk(state, "oath");
      return {
        text: "青石镇外的官道古槐下，风过时树叶沙沙作响。赫连朔把磨破袖口的旧皮袄往肩上一拢，手按刀柄拦住你。他不敢自己回废垒，一露面，关外的马队就会疑心他投了中原官府；他也不敢先去荒原，一去，废垒里那位断了腿的老兄弟就会以为他彻底弃了旧情。他压低嗓子：「中原有个兄弟在废垒当过兵，关外有个兄弟还骑着马。旧年边关还有一笔血债。告诉伤兵我还活着。别问我站哪头。」北坡上的脚夫往北指过路：废垒不在官道这一头，得过北渡，往荒原东边走，那根旗杆还在。" + bit0.extra,
        actions: bit0.actions.concat([{ id: "hs-hands-off", label: "这是你的事，我不插手" }])
      };
    }
  },
  hanli: {
    title: "韩砺",
    text: function (state) {
      var f = state.flags || {};
      if (f["hs-end"] === "righteous") return { text: "荒原的黄草里没有那匹马。韩砺收起马缰时留下一句：「马还是他的马，人跟边关那一头走了。」他有时还勒马停在荒草里，人已经不在原处评酒。", actions: [] };
      if (f["hs-han-gone"] === "back") return { text: "马蹄印还在，韩砺不在。有人说他回了马队。", actions: [] };
      if (f["hs-han-gone"]) return { text: "荒原上没有韩砺。茶棚说他或是被带走，或是先躲开了官差。", actions: [] };
      if (f["hs-han"] || f["hs-han-back"] || f["hs-han-sold"]) {
        return { text: "韩砺勒着马，没有再问你站哪头。「话我听见了。酒桌若要评他，那是下一拍的事。马还是我的马。」", actions: [] };
      }
      return {
        text: "伤兵刚得知赫连朔还在人世，雁门荒原的黄草里便响起马蹄。韩砺勒马横在荒原当中，手攥马缰，居高临下：「赫连朔跟我结过义。废垒里也有他的兄弟。中原和关外都要拉他入伙，两边都怕他是另一边的人。你把哪边的话带来了？」",
        actions: [
          { id: "hs-han-honest", label: "如实说：伤兵还活着" },
          { id: "hs-han-back", label: "劝他回马队，别再认这边" },
          { id: "hs-han-sell", label: "说动他把赫连朔卖了" },
          { id: "hs-han-shield", label: "替他挡官差，让他先走" },
          { id: "hs-han-own", label: "这是你们的事，我不插手" }
        ]
      };
    }
  },
  huichen: {
    title: "慧尘",
    text: function (state) {
      var f = state.flags || {};
      if (f["hx-end"] === "seal") {
        var who = f["hx-blood"] ? "有人当我是该接手的那一个，可你又把话按下去了。" : "我还是说不清那包是谁的。";
        return { text: "慧尘仍蹲在破庙神像前，木棍放在一边。「" + who + "没人再来缠着找我。来龙去脉我还是说不清。」", actions: [] };
      }
      if (f["hx-end"] === "evade") return { text: "冷香灰前没有灰布包。慧尘吓得抱膝蹲过门槛外，收拾了木棍，离开破庙一阵。东岭上只丢过一句：有东西丢了。", actions: [] };
      if (f["hx-end"] === "expose") return { text: "破庙里只剩一根靠在墙角的木棍。慧尘被叫去问话，空了一阵。旧札已经出了门。", actions: [] };
      if (f["hx-end"] === "page") return { text: "破庙的门敞着，再也住不得人。那张残页留在过路人身上之后，门口接连有寻页的人来要。", actions: [] };
      if (f["hx-hands-off"]) {
        return {
          text: "慧尘把灰包抱得更紧，又像抱不住。「你说不管。夜里已经有人来翻过。再不去管，包会被拿走，我也不敢留。」",
          actions: [
            { id: "hx-carry", label: "现在替你把包带走" },
            { id: "hx-open", label: "就地拆开看" },
            { id: "hx-hands-again", label: "还是不插手" }
          ]
        };
      }
      if (f["hx-open"] || f["hx-proof"]) {
        return {
          text: "慧尘盯着被拆开的绳结，耳根红了。「里面有旧札，有甜香，还有一张我看不懂的残页。有人当我是该接手的，有人当我是知情的。我越说不管，他们越不走。」",
          actions: [
            { id: "hx-back-xz", label: "我去清微东岭对上这股香" },
            { id: "xz-page", label: "残页我留下" },
            { id: "hx-hands-off", label: "这是你的事，我放下" }
          ]
        };
      }
      if (f["hx-carry"] || f["huichen-bundle"]) {
        return { text: "慧尘看着你的袖子。「包还在你那儿就好。茶棚可以原样放下。拆不拆，你自己想。我是真的看不懂。」", actions: [] };
      }
      if (f["hx-delivered"] || f["huichen-delivered"]) {
        return { text: "慧尘的棍子仍是歪的。「包不在我这儿了。我还是不知道那是谁的。清微那边若有人问，你自己去对。」", actions: [] };
      }
      return {
        text: "林中破庙里，泥塑神像剥落得看不出脸，香灰是冷的。慧尘把粗木棍放在一边，蹲在神像前守着脚边一只灰布包。这包是夜里有人放下就走的，绳结不是他打的。他抓着衣角：「夜里有人放下就走了。我不会看里面。我越说不管，这包越不像会自己消失。」带走、拆开，或让他自己守。",
        actions: [
          { id: "hx-carry", label: "替他把包带到茶棚，不拆" },
          { id: "hx-open", label: "拆开看" },
          { id: "hx-hands-off", label: "这是你的事，我不碰" }
        ]
      };
    }
  },
  suqingluo: {
    title: "苏青萝",
    text: function (state) {
      var f = state.flags || {};
      if (f["suo-end"] === "protect") {
        return { text: "北渡口的乱石滩上，娄甘捂着肩头踉跄后退，竹编药篓歪斜着撞在石壁上，狠狠瞪了一眼便仓皇遁走。苏青萝踩着浅水走出来，袖口微晃，指尖点了点你的掌心：「敢替我动手，教你认一味防身的小毒，省得往后吃暗亏。」说完又没入河谷芦苇里。", actions: [] };
      }
      if (f["suo-end"] === "evade") return { text: "芦苇空荡荡的，只剩几串踩倒的草茎。始终没人伸手，她自己把事情过去了。", actions: [] };
      if (f["suo-end"] === "sold") return { text: "河谷空了。娄甘丢下银钱把她带走，背影消失在渡口那头。指认过她的人，她不会再认。", actions: [] };
      if (f["suo-end"] === "both") return { text: "苏青萝不在原处。两边的话都点过头，她和娄甘在渡口撞见，明白被人耍了。夜里窗缝里的苦味，是这一笔留下的。", actions: [] };
      if (f["suo-hands-off"] || f["suo-own"]) {
        return {
          text: "苏青萝离你半步，嘴角还带着一点没散的苦。「你说不伸手。我可以自己过去，也可以再试你一次。药篓娄甘在河谷和北渡，他不是来问一句话的。」",
          actions: [
            { id: "suo-protect", label: "我改口，帮你瞒，也帮你挡" },
            { id: "suo-hands-again", label: "还是不插手" },
            { id: "lou-both", label: "两边的话我都先答应" }
          ]
        };
      }
      if (f["suo-protect"] || f["suo-quiet"]) {
        return {
          text: "苏青萝把声音放得很低。「娄甘要带我回去，或来了断。你帮我撒谎，帮我打，或下一次药。不答应，我也会记。」",
          actions: [
            { id: "lou-lie", label: "我去跟娄甘说没见过你" },
            { id: "lou-fight", label: "我帮你打他" },
            { id: "suo-dose", label: "按你说的下一次药" },
            { id: "lou-both", label: "他那边我也答应着" }
          ]
        };
      }
      return {
        text: "清溪河谷溪水又急又浅，两岸芦苇一人多高。苏青萝扒开芦苇，压低声音：「沼里出来的那个人背着药篓，嘴甜得很，铁了心要带走我。」她既躲人，也会缠人。你可以瞒，可以帮她动手，也可以说这是她的事。私仇还是门里的役使，她不解释。",
        actions: [
          { id: "suo-protect", label: "我帮你瞒，也帮你挡" },
          { id: "suo-hands-off", label: "这是你的事，我不承诺" },
          { id: "lou-sell", label: "我收钱，告诉找你的人" }
        ]
      };
    }
  },
  luchenzhou: {
    title: "陆沉舟",
    text: function (state) {
      var f = state.flags || {};
      if (f["lu-end"] === "meet") return { text: "那截老树根空了。陆沉舟说过来了就好，叶迟应过走吧。两位老人双双离开了这片林子。", actions: [] };
      if (f["lu-end"] === "evade") return { text: "树根空了。陆沉舟拍掉衣摆上的枯叶，独自往林外走了，再也不等。", actions: [] };
      if (f["lu-end"] === "nowait") {
        return { text: "陆沉舟还在林子里，人已经不等了。「不等了。功夫留在身上就够，不必留在牌子上。」他让崖上的人自己把事扛完。这句不是收徒。当年为何关掉学馆，他没有说。", actions: [] };
      }
      if (f["lu-end"] === "betray") {
        return {
          text: "陆沉舟看着你的手。「叶迟的事你做绝了。我没有一句给你。」",
          actions: [{ id: "lu-fight", label: "他要动手" }]
        };
      }
      if (f["lu-hands-off"]) {
        return {
          text: "陆沉舟摇头。「你说不去找。时日过了，我不会一直坐在这里。」",
          actions: [
            { id: "lu-seek", label: "我改口，去寻叶迟" },
            { id: "lu-hands-again", label: "还是不去找" }
          ]
        };
      }
      if (f["lu-brought"]) {
        var extra = "";
        if (f["gq-sold"]) extra = "崖上的人你卖过。那一句我不会说。";
        else if (f["gq-end"] === "stand" || f["gq-told-lu"]) extra = "顾清衡若还把谱留在崖上，让他自己把事扛完。这不是收徒。";
        return {
          text: "陆沉舟看见林子里的人，肩松了一点。「叶迟来了。见一面，我们就走。」" + extra,
          actions: [
            { id: "lu-meet", label: "让他们见这一面" },
            { id: "ye-betray", label: "把叶迟交出去" }
          ]
        };
      }
      if (f["lu-ask"]) {
        var cold = f["gq-sold"] ? "崖上的谱你卖过。我可以让你找人，不会多给你一句。" : "你若把顾清衡的处境带来，又没卖他，我也许会点他一句。不是点你。";
        return {
          text: "陆沉舟望着林子深处。「我等的是叶迟，旧日一起练剑的人，不是过路的。他来了，或你确定他已经不在，我才收这一线。」" + cold,
          actions: [
            { id: "lu-dead", label: "我打听到他已经不在了" },
            { id: "lu-hands-off", label: "这是你的事，我不去找了" }
          ]
        };
      }
      var sold = f["gq-sold"] ? "崖上有人卖了同门。你若是那一个，就别指望我多说。" : "";
      return {
        text: "苍莽林树冠遮天，陆沉舟安静地坐在一截老树根上。「我年轻时开过一间很小的学馆，后来自己把它关了。我等的是一个旧日剑友。你可以去寻，也可以当没遇见。」" + sold,
        actions: [
          { id: "lu-seek", label: "你等的人叫什么，我去留神" },
          { id: "lu-dead", label: "也许他已经不在了" },
          { id: "lu-hands-off", label: "这是你的事，我不去找" }
        ]
      };
    }
  },
  jingci: {
    title: "静慈",
    text: function (state) {
      var f = state.flags || {};
      var broken = state.status && state.status.precept > 0;
      if (f["jing-end"] === "fair") return { text: "静慈的声音仍不高。「算你没添油加醋。」破戒门人领了门规，被她带下坡。南边的围剿没有因你而起。烈火外围她要清哪些人，她没有再往下说。", actions: [] };
      if (f["jing-end"] === "evade") return { text: "静慈拨着佛珠，冷冷道：「那件事了结了，往后莫再提。」那个破戒门人被押回山门，从此再没露面。", actions: [] };
      if (f["jing-end"] === "cover") return { text: "静慈冷哼过一声，当场的戒尺被挡下了。破戒门人暂留。日后镇南白墙下的土路上，她会低头扫落叶，见了熟人便合十走开。", actions: [] };
      if (f["jing-end"] === "clear") return { text: "静慈不再问你。「这份情金顶庵记下了。」当晚的火怎样，她不跟你再说。烈火外围具体牵涉谁，她也没有点名。", actions: [] };
      if (f["jing-end"] === "sell") return { text: "静慈的脸冷下来。「庵里的计划漏了。我没有下一句给你。」金顶山门口的戒刀，会横在台阶前。", actions: [] };
      if (f["jing-hands-off"]) {
        return {
          text: "静慈没有再把弟子拉到你面前。「你不当证人。庵门会自己处置，比你看见的更狠。」",
          actions: [
            { id: "jing-witness", label: "我还是据实说" },
            { id: "jing-hands-again", label: "还是不插手" }
          ]
        };
      }
      if (f["jing-witness"] || f["jing-cover"] || JH.threadBeat(state, "jingci") >= 2) {
        var lead = broken ? "你自己也破过戒。尺子先量过你。" : "";
        return {
          text: "静慈按着剑，问得很直。" + lead + "「烈火外围，该不该清？我要一句。你不是来当灭教的主，也别把庵里的计划拿去卖。」",
          actions: [
            { id: "jing-fair", label: "不该由我帮你清人" },
            { id: "jing-clear", label: "帮她把烈火的行踪送出去" },
            { id: "jing-sell", label: "把清人的计划卖给烈火" },
            { id: "jing-hands-off", label: "这是庵里的事，我不管" }
          ]
        };
      }
      var ruler = broken ? "你自己也破过戒。今天这把尺子，先量你。" : "俗家的人最容易把戒律当成别人的事。";
      return {
        text: "官道北坡开阔的风口上，静慈身侧死死按着一个破戒的金顶弟子。「她破了戒。你站在旁边。" + ruler + "」据实说，遮掩，或当没看见。门规她看得比私情重。",
        actions: [
          { id: "jing-witness", label: "据实作证，但不帮她清人" },
          { id: "jing-cover", label: "替她遮掩这次破戒" },
          { id: "jing-hands-off", label: "这是庵里的事，我不当证人" }
        ]
      };
    }
  },
  yanzhao: {
    title: "炎昭",
    text: function (state) {
      var f = state.flags || {};
      if (f["yan-end"] === "dodge") return { text: "禁制石外没有炎昭。有人留了一句：火还在，人先走。", actions: [] };
      if (f["yan-end"] === "stay") return { text: "炎昭还在石外，肩却沉了。「我留下了。接不接那盏火，仍是我和她的事。你不必再跑。」", actions: [] };
      if (f["yan-end"] === "refuse") return { text: "炎昭不在了。他拒绝当那个留下的人。", actions: [] };
      if (f["yan-end"] === "evade" || f["yan-end"] === "raid") return { text: "石外空着。茶棚说南边那点火没了，人也不齐。", actions: [] };
      if (f["yan-end"] === "sell" || f["yan-end"] === "steal") return { text: "炎昭不在原处。被卖过、被取走过火印的人，不会再把暗号交给你。", actions: [] };
      if (f["ming-force"] && !f["yan-stay"]) {
        return {
          text: "炎昭的声音发紧。「明姝要我留下。她知道一件我不知道的事，圣女要守的戒比我的身世更先。我可以拒绝当那个留下的人。」",
          actions: [
            { id: "yan-stay", label: "我留下" },
            { id: "yan-refuse", label: "我拒绝当那个留下的人" }
          ]
        };
      }
      if (f["yan-heard"] && f["yan-hands-off"]) {
        return {
          text: "炎昭看着禁制石。「暗号她听见了。这一夜你说不管。夜炉若被扑，就不是你能再送一次的事。」",
          actions: [
            { id: "ming-dodge", label: "我改口，帮你们错开这一夜" },
            { id: "yan-hands-again", label: "还是不插手" }
          ]
        };
      }
      if (f["yan-hands-off"] && !f["yan-word"]) {
        return {
          text: "炎昭像松了半口气，又没松完。「你说不插手。暗号停在半路。夜炉那一晚会变，人也会少。」",
          actions: [
            { id: "yan-word", label: "我改口，只把暗号送去" },
            { id: "yan-hands-again", label: "还是不插手" }
          ]
        };
      }
      if (f["yan-word"] && !f["yan-heard"]) {
        return { text: "炎昭还站在禁制石外。「那句不是寒暄，是老辈留下的死信，也是集合的暗号。看见明姝就说。」", actions: [] };
      }
      if (f["yan-heard"]) {
        return { text: "炎昭知道话已经到了明姝那里。「接不接那盏火，是我和她的事。你若还想改这一夜，去跟她说。」", actions: [] };
      }
      return {
        text: "禁地外围，裂了一半的禁制石外，西边烈火教外坛的铜炉昼夜不熄。炎昭急切托话：「他们说我有一天要接那盏火。我还没答应。你若肯带话，带的是一句暗号：人还没接火，夜炉要集合。那句不是寒暄，是老辈留下的死信，也是集合的暗号。看见明姝就说。」连这句也不肯，就当没遇见他。",
        actions: [
          { id: "yan-word", label: "我只带这句暗号" },
          { id: "yan-hands-off", label: "这是你们的事，我不插手" }
        ]
      };
    }
  },
  mingshu: {
    title: "明姝",
    text: function (state) {
      var f = state.flags || {};
      if (f["yan-end"] === "refuse") return { text: "明姝还在。炎昭走了。她没有再请你把人追回来。", actions: [] };
      if (f["ming-end"] === "dodge" || f["yan-end"] === "dodge") return { text: "明姝不在外坛这边。衣襟仍会很整齐，人已经错开了这一夜。", actions: [] };
      if (f["ming-end"] === "stay" || f["yan-end"] === "stay") return { text: "明姝的衣襟仍整齐。「他留下了。圣女要守的戒还在。你的事做完了。」", actions: [] };
      if (f["yan-end"] === "evade" || f["yan-end"] === "raid" || f["ming-end"] === "evade" || f["ming-end"] === "raid") {
        return { text: "明姝不在。南边那点火，茶棚已经在说没了。", actions: [] };
      }
      if (f["yan-end"] === "sell" || f["yan-end"] === "steal" || f["ming-end"] === "sell") {
        return { text: "明姝不会再把行踪交给你。卖过的人，禁地不认。", actions: [] };
      }
      if (f["yan-word"] && !f["yan-heard"]) {
        return {
          text: "明姝听完那句暗号，衣襟仍很整齐。「这是死信，不是寒暄。我知道一件他不知道的事：圣女要守的戒，比他的身世更先。错开这一夜，逼他留下，把行踪交出去，或趁乱拿走火印。你选。」",
          actions: [
            { id: "ming-dodge", label: "帮他们错开这一夜" },
            { id: "ming-force", label: "逼他留下来" },
            { id: "ming-drop", label: "话送到了，这一夜我不管" },
            { id: "ming-sell-fire", label: "把行踪卖给烈火外坛" },
            { id: "ming-sell-jin", label: "把行踪交给金顶那边" },
            { id: "ming-steal", label: "趁乱拿走火印" }
          ]
        };
      }
      if (f["yan-heard"]) {
        return { text: "明姝点过头之后，就不再把第二件事交给你。「夜炉还是他们的夜。你若要改，就改这一夜，别改我们的身份。」", actions: [
          { id: "ming-dodge", label: "帮他们错开这一夜" },
          { id: "ming-steal", label: "趁乱拿走火印" }
        ] };
      }
      return {
        text: "明姝站在禁制石外，衣襟很整齐，话也冷：「圣女不替谁拿主意。教门被人围，那是我们自家人的事。你若没有那句暗号，就别假装送来了。」",
        actions: [
          { id: "yan-hands-off", label: "这是你们的事，我不插手" },
          { id: "ming-sell-fire", label: "我知道人在这儿，卖给烈火" }
        ]
      };
    }
  }
};

JH.peopleView = function (state, id) {
  var person = JH.PEOPLE[id];
  if (!person) return null;
  var body = person.text(state);
  if (typeof body === "string") return { title: person.title, text: body, actions: [] };
  return { title: person.title, text: body.text, actions: body.actions || [] };
};
