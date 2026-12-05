var JH = globalThis.JH || (globalThis.JH = {});

function taskTalk(state, id) {
  var t = JH.TASKS[id];
  var cur = state.tasks && state.tasks[id];
  if (!t) return { actions: [], extra: "" };
  if (!cur) return { actions: [{ id: "accept:" + id, label: "应下「" + t.name + "」" }], extra: "" };
  if (cur.status === "active" && JH.taskReady(state, id)) return { actions: [{ id: "turnin:" + id, label: "交差" }], extra: "" };
  if (cur.status === "active") return { actions: [], extra: "（" + JH.taskLabel(state, id) + "）" };
  return { actions: [], extra: "这件事已经了了。" };
}

JH.PEOPLE = {
  liushuang: {
    title: "柳听霜",
    text: function () {
      return "柳听霜站在茶棚边上，笑得很浅。「镇北十扇门，你以后进哪一扇，官家都想先知道。」她把扇子合上，「我不是来拉你的。我只是听。」";
    }
  },
  jiangxian: {
    title: "江小闲",
    text: function (state) {
      var bit = taskTalk(state, "jade");
      return {
        text: "江小闲衣裳太新，鞋上却全是泥。「我把一块养气玉掉在官道上，追上去的时候，山贼先看见了它。」他挠头，「你若打跑他们，玉还我。我再另外谢你。」" + bit.extra,
        actions: bit.actions
      };
    }
  },
  guqingheng: {
    title: "顾清衡",
    text: function (state) {
      var weapon = state.prof.weapon || 0;
      var line = weapon >= 26
        ? "顾清衡盯着你的手看了一会儿，语气硬了一截：「兵器还行。门，不是靠嘴进的。」"
        : "顾清衡抱剑而立，看都不看你的脸。「白身也敢在山道上走？剑没练到，就别往剑岳门那边凑。」";
      return line;
    }
  },
  xuanzheng: {
    title: "玄正",
    text: function () {
      return "玄正抚着胡须，嗓门很正。「名门讲的是规矩。你这种白身，先把心放端，再谈拜师。」他说到一半，袖子里的香囊露了一角，味道不像清修的人该有的。";
    }
  },
  helianshuo: {
    title: "赫连朔",
    text: function (state) {
      var bit = taskTalk(state, "oath");
      return {
        text: "赫连朔的刀背在靴跟上磕了一下。他不看你。「我在这边有一个兄弟，在废垒当过兵。我在那边也有一个，现在骑着马抢人。你只要告诉伤兵：我还活着。别问我站哪头。」" + bit.extra,
        actions: bit.actions
      };
    }
  },
  huichen: {
    title: "慧尘",
    text: function () {
      return "慧尘把一根木棍抡得歪歪扭扭，自己先笑了。「师父说我笨。可昨天夜里，这棍子忽然顺了一下，我吓得丢开了。」他小声问，「顺的那一下，算不算学会？」";
    }
  },
  suqingluo: {
    title: "苏青萝",
    text: function () {
      return "苏青萝靠在芦苇上，声音又软又近。「河谷的蛇认识我。你要是也认识我，以后就不用自己解毒。」她看着你的袖口，「别急着走。我还没问你叫什么。」";
    }
  },
  luchenzhou: {
    title: "陆沉舟",
    text: function () {
      return "陆沉舟坐在树根上，像在歇脚，也像在等谁。他年纪很大，语气却轻。「我年轻时开过一间很小的学馆，后来自己把它关了。功夫留在身上就够，不必留在牌子上。」";
    }
  },
  jingci: {
    title: "静慈",
    text: function (state) {
      var who = state.gender === "female" ? "女子走江湖，更要把剑收干净。" : "俗家弟子最容易把戒律当成别人的事。";
      return "静慈的声音不高，每个字都像裁过。「金顶庵不收心浮的人。" + who + "」她看了你一眼，没有再让路，也没有赶你。";
    }
  },
  yanzhao: {
    title: "炎昭",
    text: function () {
      return "炎昭站在禁制石外，火光只映到他半边脸。「我是在教里长大的。他们说我有一天要接那盏火。我还没答应。」他看着石上的旧字，「你要是进去，别替我做决定。」";
    }
  },
  mingshu: {
    title: "明姝",
    text: function () {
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
