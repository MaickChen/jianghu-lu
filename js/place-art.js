var JH = globalThis.JH || (globalThis.JH = {});

(function () {
  var FILE = {
    gate: "gate", path: "path", backhill: "backhill", town: "town", road: "road",
    forest: "forest", slope: "slope", woods: "woods", valley: "valley", temple: "temple",
    ferry: "ferry", waste: "waste", fort: "fort", ravine: "ravine", forbid: "forbid",
    sanctum: "sanctum", court: "court", chanroad: "slope", chanwu: "gate",
    southroad: "road", jinding: "jinding", qingwei: "qingwei", jianyue: "jianyue",
    biyu: "biyu", duzhao: "duzhao", liehuo: "liehuo", yunhe: "yunhe", youling: "youling"
  };
  var ROOMS = { clinic: 1, smith: 1, inn: 1 };

  function picture(file) {
    return "<img class=\"place-art\" alt=\"\" src=\"img/places/" + file + ".jpg\">";
  }

  JH.placeArt = function (id) {
    return picture(FILE[id] || "road");
  };

  JH.roomArt = function (id) {
    return ROOMS[id] ? picture(id) : "";
  };

  JH.foeArt = function (id) {
    if (id !== "bandit" && id !== "bandit-boss" && id !== "green-blade") return "";
    return "<svg class=\"foe-svg\" viewBox=\"0 0 78 96\" aria-hidden=\"true\"><rect width=\"78\" height=\"96\" fill=\"#e8dcc8\"/>" +
      "<path d=\"M39 78 V44 M28 50 H50 M32 44 C32 30 46 30 46 44 M24 78 L32 58 M54 78 L46 58\" fill=\"none\" stroke=\"#1a1410\" stroke-width=\"1.6\" stroke-linecap=\"round\"/>" +
      "<path d=\"M18 62 H30 M50 36 L62 28\" fill=\"none\" stroke=\"#9b2d20\" stroke-width=\"1.8\" stroke-linecap=\"round\"/></svg>";
  };
})();
