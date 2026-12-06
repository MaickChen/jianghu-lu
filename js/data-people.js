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

JH.PEOPLE = {
  liushuang: {
    title: "柳听霜",
    text: function (state) {
      var beat = JH.threadBeat(state, "liushuang");
      if (state.sect && beat < 1) {
        JH.setThread(state, "liushuang", 1, { note: "柳听霜听见了你的名字。她还不拉你。", who: "liushuang" });
      }
      if (state.sect && JH.seenCount(state, "liushuang") >= 2 && beat < 2) {
        JH.setThread(state, "liushuang", 2, { note: "柳听霜记下了你进的门。她要向官里交差，不派你的活。", who: "liushuang" });
        beat = 2;
      }
      if (beat >= 2 && state.sect) {
        var door = JH.SECTS[state.sect] ? JH.SECTS[state.sect].name : "一门";
        return "柳听霜把扇子合上。「" + door + "。我记下了。」她没有看你的眼睛，「官里要这份单子。我不是来拉你入伙的，我是来交差的。你不说，我也写过了。」";
      }
      if (state.sect) {
        return "柳听霜听你说完门派，只点了一下头。「我先记住。下次若还在茶棚，就是我要往官里送的时候。」她仍不拉你。";
      }
      return "柳听霜站在茶棚边上，笑得很浅。「门不在一条街上。你以后进哪一扇，官家都想先知道。云游帮就在这镇里，别的门在山上、水上，还有两处不写出来。」她把扇子合上，「我不是来拉你的。我只是听。」";
    }
  },
  jiangxian: {
    title: "江小闲",
    text: function (state) {
      var beat = JH.threadBeat(state, "jiangxian");
      if (state.flags && state.flags["jiangxian-drop"]) {
        return { text: "江小闲坐在茶棚外的台阶上，鞋仍是脏的。「玉还了就好。后面的路我自己走。」他没有再拉你。", actions: [] };
      }
      if (beat >= 3 || (state.flags && state.flags["jiangxian-tea"])) {
        return { text: "江小闲听见茶棚已经知道他没事，肩松了一点。「我爹的人还会找。那是我家的事。你若还想坐一会儿，就坐。不想管了，也行。」", actions: [] };
      }
      if (beat >= 2) {
        return {
          text: "玉回到江小闲手上的时候，他反而更慌。「我爹的人还在找我。我不是来让你当英雄的。」他看着茶棚的方向，「你若去说一声我还在镇上，我就放心。不去，我自己躲。」",
          actions: [
            { id: "jiangxian-tea", label: "替他去茶棚说一声" },
            { id: "jiangxian-drop", label: "放下，让他自己走" }
          ]
        };
      }
      if (state.flags && state.flags["jade-kept"]) {
        return { text: "江小闲不在原来的台阶上。有人说他连夜走了，没再提那块玉。", actions: [] };
      }
      var bit = taskTalk(state, "jade");
      var holding = !!(state.flags && state.flags["jade-from-bandit"] && JH.itemQty(state, "jade") >= 1);
      var lost = !!(state.flags && state.flags["jade-from-bandit"] && !holding);
      var lead = holding
        ? "江小闲看见你袖中的玉，眼睛亮了一下。「就是这块。你若还我，我谢你。你若要留下，我也拦不住，只是以后别再来找我。」"
        : lost
          ? "江小闲等了一会儿，摇头。「玉不在你身上。没有玉，我收不了这个情。」"
          : (beat >= 1
            ? "江小闲还站在原来的地方，泥没干。「带『寻玉』的那伙山贼在官道上。打跑他们，玉会到你手里，再拿来还我。这不是你的命，是我自己丢的。」"
            : "江小闲衣裳太新，鞋上却全是泥。「我把一块养气玉掉在官道上，追上去的时候，山贼先看见了它。」他挠头，「你若打跑他们，玉还我。不打也行，我再自己找。」");
      var actions = bit.actions.slice();
      if (holding) actions.push({ id: "jiangxian-keep", label: "玉我留下" });
      return { text: lead + bit.extra, actions: actions };
    }
  },
  guqingheng: {
    title: "顾清衡",
    text: function (state) {
      var seen = JH.seenCount(state, "guqingheng");
      var weapon = state.prof.weapon || 0;
      if (seen >= 3) {
        if (JH.threadBeat(state, "guqingheng") < 2) {
          JH.setThread(state, "guqingheng", 2, { note: "顾清衡说他们自己打过了。没有要你来判。", who: "guqingheng" });
        }
        return "顾清衡的剑穗断了一截。「昨天打过了。谁赢，不必告诉一个过路的。」他看你一眼，「你若想比划，就比划。门里的高低，不是你来定的。」";
      }
      if (seen >= 2) {
        if (JH.threadBeat(state, "guqingheng") < 1) {
          JH.setThread(state, "guqingheng", 1, { note: "顾清衡和同门有争执。你只是听见。", who: "guqingheng" });
        }
        return "顾清衡把声音压低，仍硬。「师弟把我的剑谱抄歪了，还说是我小气。这是我们师兄弟的事。」他顿了顿，「你站在旁边可以。别替剑岳门做主。」";
      }
      if (weapon >= 26) return "顾清衡盯着你的手看了一会儿，语气硬了一截：「兵器还行。要比可以比。门里的事，轮不到你开口。」";
      return "顾清衡抱剑而立，看都不看你的脸。「白身也敢上剑岳？剑没练到，就别往崖边凑。比划可以，判我们的对错，不行。」";
    }
  },
  xuanzheng: {
    title: "玄正",
    text: function (state) {
      var seen = JH.seenCount(state, "xuanzheng");
      if (seen >= 2) {
        if (JH.threadBeat(state, "xuanzheng") < 1) {
          JH.setThread(state, "xuanzheng", 1, { note: "你听见玄正门里不便说的一角。不必去断。", who: "xuanzheng" });
        }
        return "玄正说到供香，忽然停住。袖里的香囊又露出一角，味道甜，不像清修。「门里有人把供香换成了别的。」他瞪你一眼，「这话你当没听见。我不是请你来断案的。」";
      }
      return "玄正抚着胡须，嗓门很正。「名门讲的是规矩。你这种白身，先把心放端，再谈拜师。」他说到一半，袖子里的香囊露了一角，味道不像清修的人该有的。";
    }
  },
  helianshuo: {
    title: "赫连朔",
    text: function (state) {
      var beat = JH.threadBeat(state, "helianshuo");
      if (beat >= 3) {
        return { text: "赫连朔知道你见过韩砺。他仍不看你。「两边我都有人。你把话带到就够了。别问我站哪头，也别替我选。」", actions: [] };
      }
      if (beat >= 2) {
        return { text: "赫连朔在原地磕了磕刀背。「伤兵知道我还活着，就行。」他朝北抬了抬下巴，「另一边的人叫韩砺，在荒原上。你遇见了，听他的。听完也不必回来向我交差。」", actions: [] };
      }
      var bit = taskTalk(state, "oath");
      var lead = beat >= 1
        ? "赫连朔重复得很慢。「废垒不在这条官道的尽头。上北坡，北渡，荒原往东，旗杆下就是伤兵。你只告诉他我还活着。别替我站队。」"
        : "赫连朔的刀背在靴跟上磕了一下。他不看你。「我在这边有一个兄弟，在废垒当过兵。我在那边也有一个，现在骑着马。你若愿意，告诉伤兵我还活着。不愿意，就当没遇见我。别问我站哪头。」";
      return { text: lead + bit.extra, actions: bit.actions };
    }
  },
  hanli: {
    title: "韩砺",
    text: function (state) {
      if (JH.threadBeat(state, "helianshuo") < 3) {
        JH.setThread(state, "helianshuo", 3, { note: "你遇见了另一边的韩砺。他也不要你站队。", who: "hanli", place: "waste" });
      }
      return "韩砺勒着马，风里全是干土。「赫连朔跟我结过义。他在废垒有兄弟，我是他另一边的人。」他看着你的手，确认你没有拔兵器，「话你既带到了，我就知道他还活着。我们谁也不要你站队。马还是我的马，路还是我的路。」";
    }
  },
  huichen: {
    title: "慧尘",
    text: function (state) {
      var seen = JH.seenCount(state, "huichen");
      var beat = JH.threadBeat(state, "huichen");
      if (beat >= 2 || (state.flags && state.flags["huichen-delivered"])) {
        return { text: "慧尘还是那根歪棍子。他想了想，摇头。「包不在我这儿了。我还是不知道那是谁的。师父说我笨，这件事我也说不清。」他没有再把事情交给你。", actions: [] };
      }
      if (state.flags && state.flags["huichen-bundle"]) {
        return { text: "慧尘看着你的袖子。「包还在你那儿的话，茶棚肯收。不送也行。我自己看着，也是一回事。我真的不知道里面是什么。」", actions: [] };
      }
      if (seen >= 2) {
        return {
          text: "慧尘没有先抡棍子。脚边多了一只灰布包，绳结不是他打的。「夜里有人放下就走了。师父说不管闲事。可它就在我的蒲团旁边。」他耳根红了，「我不会看里面。你若愿意带到茶棚，就带。不愿意，我自己守着。我也不想管。」",
          actions: [
            { id: "huichen-carry", label: "替他把包带到茶棚" },
            { id: "huichen-leave", label: "让他自己守着" }
          ]
        };
      }
      return { text: "慧尘把一根木棍抡得歪歪扭扭，自己先笑了。「师父说我笨。可昨天夜里，这棍子忽然顺了一下，我吓得丢开了。」他小声问，「顺的那一下，算不算学会？」", actions: [] };
    }
  },
  suqingluo: {
    title: "苏青萝",
    text: function (state) {
      var beat = JH.threadBeat(state, "suqingluo");
      if (beat >= 2) {
        return { text: "苏青萝还在芦苇里，人却远了一点。「那个从沼里出来的人过去了。他没有问到我。」她看着你，「上次的话还算数。再往后，是我的日子，不必你跟着。」", actions: [] };
      }
      if (beat >= 1 || (state.flags && state.flags["suo-quiet"])) {
        if (JH.seenCount(state, "suqingluo") >= 3 && beat < 2) {
          JH.setThread(state, "suqingluo", 2, { note: "苏青萝说躲的人已经过去了。", who: "suqingluo" });
        }
        return { text: "苏青萝把声音放得很低。「你若守住了，就别在北渡提我的名字。他还在找。这是我的躲法，不是你的差事。」", actions: [] };
      }
      if (JH.seenCount(state, "suqingluo") >= 2) {
        return {
          text: "苏青萝没有再靠那么近。她看着北渡的方向。「有个人从沼里出来找我。背着药篓，嘴很甜。你若在路上看见，别说我在河谷。」她停了一停，「说不说，随你。我不是来收你做自己人的。」",
          actions: [
            { id: "suo-quiet", label: "我不说你在这儿" },
            { id: "suo-own", label: "这是你的事" }
          ]
        };
      }
      return { text: "苏青萝靠在芦苇上，声音又软又近。「河谷的蛇认识我。你要是也认识我，以后就不用自己解毒。」她看着你的袖口，「别急着走。我还没问你叫什么。问完也可以走。」", actions: [] };
    }
  },
  luchenzhou: {
    title: "陆沉舟",
    text: function (state) {
      var seen = JH.seenCount(state, "luchenzhou");
      var ready = JH.qualifiedForLu(state);
      if (seen >= 2 && ready) {
        if (JH.threadBeat(state, "luchenzhou") < 2) {
          JH.setThread(state, "luchenzhou", 2, { note: "陆沉舟多说了一句。他等的仍不是你。", who: "luchenzhou" });
        }
        return "陆沉舟看了你的肩一会儿。「你够听这一句：功夫留在身上就够，不必留在牌子上。」他重新望向林子深处，「我等的那个人还没来。不是你。你听完可以走。」";
      }
      if (seen >= 2) {
        if (JH.threadBeat(state, "luchenzhou") < 1) {
          JH.setThread(state, "luchenzhou", 1, { note: "陆沉舟在等故人，不是等你。", who: "luchenzhou" });
        }
        return "陆沉舟摇头，很轻。「我在等一个故人。你若以为我坐在这里是为了点拨过路的，就想多了。」他没有赶你，「境界或手上的功夫够了，我也许多说一句。现在还不必。」";
      }
      return "陆沉舟坐在树根上，像在歇脚，也像在等谁。他年纪很大，语气却轻。「我年轻时开过一间很小的学馆，后来自己把它关了。路过的人，我可以指一条路。别把我当成在等你。」";
    }
  },
  jingci: {
    title: "静慈",
    text: function (state) {
      var seen = JH.seenCount(state, "jingci");
      if (seen >= 2) {
        if (JH.threadBeat(state, "jingci") < 1) {
          JH.setThread(state, "jingci", 1, { note: "静慈说门规是她的。你不是来继承这座庵的。", who: "jingci" });
        }
        var heir = state.sect === "jinding"
          ? "你就算住进金顶庵，这也不是你的庵。我看不惯把戒律当成别人的事的人。"
          : "你不是金顶的弟子。我不会把庵，或一句重的戒，交给一个过路的。";
        return "静慈的声音仍不高。「门规是我手里的尺子。" + heir + "」她侧过身，路还是让开了，「考验到这里。你走你的。」";
      }
      var who = state.gender === "female" ? "女子走江湖，更要把剑收干净。" : "俗家的人最容易把戒律当成别人的事。";
      return "静慈的声音不高，每个字都像裁过。「金顶庵不收心浮的人。" + who + "」她看了你一眼，没有再让路，也没有赶你。";
    }
  },
  yanzhao: {
    title: "炎昭",
    text: function (state) {
      var beat = JH.threadBeat(state, "yanzhao");
      if (beat >= 2 || (state.flags && state.flags["yan-heard"])) {
        return { text: "炎昭听见话已经到了明姝那里。他没有谢你得很重。「我还是没答应。接不接那盏火，是我和她的事。你跑过这一趟，就够了。」", actions: [] };
      }
      if (beat >= 1 || (state.flags && state.flags["yan-word"])) {
        return { text: "炎昭还站在禁制石外。「那一句若还在你身上，看见明姝就说。别的不要管。教要是塌了，也不是你来接。」", actions: [] };
      }
      return {
        text: "炎昭站在禁制石外，火光只映到他半边脸。「我是在教里长大的。他们说我有一天要接那盏火。我还没答应。」他看着石上的旧字，「你要是进去，别替我做决定。你若只肯给明姝带一句，就说我还没答应。连这句也不肯，就当没遇见我。」",
        actions: [
          { id: "yan-word", label: "我只带这一句" },
          { id: "yan-no", label: "我不插手" }
        ]
      };
    }
  },
  mingshu: {
    title: "明姝",
    text: function (state) {
      if (state.flags && state.flags["yan-word"] && !state.flags["yan-heard"]) {
        state.flags["yan-heard"] = 1;
        JH.setThread(state, "yanzhao", 2, { note: "明姝听见了：炎昭还没答应。火仍是他们的。", who: "mingshu" });
        return "明姝听完那一句，衣襟仍很整齐。「他还没答应。我知道了。」她没有再交给你第二件事，「圣女不替人择路。教门的存亡，轮不到一个过路的来扛。」";
      }
      if (state.flags && state.flags["yan-heard"]) {
        return "明姝点过头之后，就不再提那一句。「你从废垒来，或从荒原来，对我都一样。石室里的人守的是前人的地方。看字可以。动手，自己想清楚。不要替我们做主。」";
      }
      return "明姝的衣襟很整齐，话也整齐。「圣女不替人择路。你从废垒来，或从荒原来，对我都一样。」她停了一停，「石室里的人不会让你白拿东西。看字可以。动手，自己想清楚。」";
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
