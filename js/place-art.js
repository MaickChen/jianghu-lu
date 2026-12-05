var JH = globalThis.JH || (globalThis.JH = {});

(function () {
  var INK = "#1a1410";
  var RED = "#9b2d20";
  var GOLD = "#8a6a32";
  var TEAL = "#3a5a62";
  function s(d, color, w) {
    return "<path d=\"" + d + "\" fill=\"none\" stroke=\"" + (color || INK) + "\" stroke-width=\"" + (w || 1.6) + "\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/>";
  }
  var ART = {
    town: s("M6 74 H114") + s("M14 74 V40 H42 V74") + s("M22 40 L28 28 L34 40") + s("M48 74 V34 H82 V74") + s("M56 48 H74 V60 H56 Z") + s("M90 74 V46 H108 V74") + s("M96 46 L102 34 L108 46"),
    path: s("M8 78 C30 60 28 40 60 48 C88 54 90 30 112 24") + s("M60 48 C70 70 96 74 110 60") + s("M18 28 C22 18 34 16 36 28") + s("M90 18 C94 8 106 10 104 22"),
    gate: s("M20 74 V28 H100 V74") + s("M20 28 L60 12 L100 28") + s("M48 74 V46 H72 V74") + s("M36 40 H84"),
    backhill: s("M8 72 C30 40 50 36 60 50 C78 28 100 40 112 72") + s("M24 72 V48 M32 72 V40 M40 72 V50") + s("M24 48 H40"),
    road: s("M8 78 L60 36 L112 78") + s("M22 78 V46") + s("M14 46 C22 28 34 28 30 46") + s("M98 78 V40") + s("M88 40 C98 22 112 24 108 42") + s("M48 70 H72"),
    forest: s("M20 74 L36 28 L52 74") + s("M40 74 L60 18 L80 74") + s("M68 74 L88 32 L108 74") + s("M8 74 H112"),
    slope: s("M6 74 L60 28 L114 74") + s("M46 48 H74 V62 H46 Z") + s("M52 54 H68"),
    woods: s("M16 76 C20 40 40 20 60 40 C80 16 100 36 104 76") + s("M30 76 C34 50 50 40 60 56") + s("M8 76 H112"),
    valley: s("M8 40 C30 48 50 36 70 44 C90 52 100 40 112 46") + s("M8 58 C36 50 60 66 90 56 C100 52 108 58 112 54", TEAL, 1.8) + s("M24 58 C28 40 34 38 32 58", TEAL) + s("M70 56 C74 36 80 34 78 56", TEAL),
    temple: s("M18 74 V40 H102 V74") + s("M10 40 L60 16 L110 40") + s("M44 74 V50 H76 V74") + s("M70 28 L78 40"),
    ferry: s("M16 58 C40 48 80 48 104 58 L96 70 H24 Z") + s("M60 58 V30") + s("M60 34 H86") + s("M8 74 H112", TEAL, 1.4),
    waste: s("M6 70 H114") + s("M20 70 C24 50 36 48 40 70") + s("M50 70 C54 40 78 38 84 70") + s("M70 48 H96 V70") + s("M78 48 V36"),
    fort: s("M16 74 V30 H36 V74") + s("M36 46 H84 V74") + s("M84 74 V26 H104 V74") + s("M60 26 V14") + s("M60 18 H74", RED, 1.6),
    ravine: s("M8 30 C30 36 40 70 60 74 C80 70 90 36 112 30") + s("M40 40 C50 60 70 60 80 40", GOLD, 1.3),
    forbid: s("M40 74 V28 H80 V74") + s("M34 28 H86") + s("M48 40 H72 M50 50 H70 M52 60 H68") + s("M8 74 H112"),
    sanctum: s("M20 74 C20 30 100 30 100 74") + s("M46 74 V48 H74 V74") + s("M52 40 H68") + s("M8 74 H112")
  };
  JH.placeArt = function (id) {
    var inner = ART[id] || ART.road;
    return "<svg class=\"place-art\" viewBox=\"0 0 120 88\" aria-hidden=\"true\"><rect width=\"120\" height=\"88\" fill=\"#f6efe0\"/>" + inner + "</svg>";
  };
  JH.foeArt = function (id) {
    if (id === "bandit" || id === "bandit-boss" || id === "green-blade") {
      return "<svg class=\"foe-svg\" viewBox=\"0 0 78 96\" aria-hidden=\"true\"><rect width=\"78\" height=\"96\" fill=\"#e8dcc8\"/>" +
        s("M24 78 V40 H54 V78") + s("M30 40 V24 H48 V40") + s("M18 48 H60", RED, 2) + s("M39 24 V14") + "</svg>";
    }
    return "";
  };
})();
