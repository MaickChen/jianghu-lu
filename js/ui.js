var JH = globalThis.JH || (globalThis.JH = {});

(function () {
  var state = null;
  var session = null;
  var tab = "world";
  var battle = null;
  var previewStage = null;
  var autoTimer = 0;
  var toastTimer = 0;
  var syncWarned = false;
  var modalState = null;
  var draft = { mode: "local", name: "", gender: "male", sect: "", step: "mode", mpNote: "", look: "yunyou" };
  var deathConfirm = false;

  var $ = function (id) { return document.getElementById(id); };
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#39;" }[c];
    });
  }
  function fill(s, foe) {
    var sect = state ? JH.SECTS[state.sect] : null;
    return String(s || "")
      .replaceAll("{name}", state ? state.name : "")
      .replaceAll("{foe}", foe || "对手")
      .replaceAll("{master}", sect ? sect.master : "师父")
      .replaceAll("{sect}", sect ? sect.name : "");
  }

  function toast(msg) {
    var el = $("toast");
    var m = $("toast-msg");
    if (m) m.textContent = msg; else el.textContent = msg;
    el.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.classList.remove("show"); }, 2400);
  }

  function presentLine(title, text) {
    if (!text) return;
    var parts = String(text).split("\n").filter(function (p) { return p; });
    if (parts.join("").length < 42) {
      hideModal();
      var sheet = $("sheet");
      if (sheet) sheet.innerHTML = "";
      toast(text);
      return;
    }
    showSheet({
      title: title || "",
      paragraphs: parts,
      buttons: [{ id: "close", label: "记下了", primary: true }],
      onAct: function () { hideModal(); }
    });
  }

  function commit(reason, extra) {
    if (!session || !state) return;
    var pending = session.commit(state, reason, extra);
    if (pending && pending.then) {
      pending.then(function (res) {
        if (!res || res.ok) return;
        if (state.mode === "online" && !syncWarned) {
          syncWarned = true;
          toast(res.message || "同步失败，进度已留在本机。");
        }
      });
    }
  }

  function setBar(fillEl, numEl, cur, max) {
    var pct = max ? Math.max(0, Math.min(100, (cur / max) * 100)) : 0;
    fillEl.style.width = pct + "%";
    fillEl.classList.toggle("low", cur / max < 0.3 && cur > 0);
    if (numEl) numEl.textContent = cur + "/" + max;
  }

  function ailments() {
    var tags = [];
    if (state.status.injury) tags.push("伤势");
    if (state.status.poison) tags.push("中毒");
    if (state.status.cold) tags.push("寒气");
    if (state.status.deviation) tags.push("走火");
    if (state.status.demon) tags.push("心魔");
    if (state.status.precept) tags.push("破戒");
    $("ailments").innerHTML = tags.map(function (t) {
      return "<button class=\"pill\" type=\"button\" data-ail=\"" + esc(t) + "\">" + esc(t) + "</button>";
    }).join("");
  }

  function renderStatus() {
    var title = "江湖路";
    var mark = "江湖";
    var titleHtml = "";
    if (state) {
      if (tab === "world") {
        title = JH.placeName(state);
        mark = JH.TIME_NAMES[state.time] || "";
      } else if (tab === "char") {
        titleHtml = esc(state.name) + "<span class=\"head-coin\">" + state.copper + "文</span>";
        mark = JH.REALMS[state.realm].name;
      } else {
        title = state.sect && JH.SECTS[state.sect] ? JH.SECTS[state.sect].name : "散人";
        mark = "门派";
      }
      setBar($("hp-bar"), $("hp-num"), state.hp, JH.maxHp(state));
      setBar($("mp-bar"), $("mp-num"), state.mp, JH.maxMp(state));
      ailments();
    }
    if (titleHtml) $("place-name").innerHTML = titleHtml;
    else $("place-name").textContent = title;
    $("mark").textContent = mark;
  }

  function renderWorld() {
    var p = JH.PLACES[state.place];
    var exitList = JH.exitsOf ? JH.exitsOf(state.place, state) : (typeof p.exits === "function" ? p.exits(state) : (p.exits || []));
    var exits = exitList.map(function (e) {
      return "<button class=\"exit\" type=\"button\" data-go=\"" + e.to + "\"><span class=\"dir\">" + esc(e.dir) + "</span><span class=\"to\">" + esc(e.label) + "</span></button>";
    }).join("");
    var rows = JH.nearbyOf(state).map(function (n) {
      var tag = n.tag;
      if (n.kind === "enemy" && JH.MONSTERS[n.monster] && (!n.tag || n.tag === "可挑战")) tag = JH.monsterMark(JH.MONSTERS[n.monster]);
      if (n.kind === "site" && state.flags["site:" + n.id]) tag = "已看过";
      var tagClass = n.kind === "enemy" ? "tag" : "tag mute";
      if (tag === "凶险" || tag === "头目" || tag === "夜行") tagClass = "tag";
      var attrs = n.kind === "enemy"
        ? "data-fight=\"" + n.monster + "\"" + (n.quest ? " data-quest=\"" + n.quest + "\"" : "")
        : n.kind === "explore" ? "data-explore=\"1\""
        : n.kind === "site" ? "data-site=\"" + n.id + "\""
        : n.kind === "gate" ? "data-gate=\"" + n.id + "\""
        : n.kind === "trial" ? "data-trial=\"" + n.id + "\""
        : n.kind === "join" ? "data-join=\"" + n.id + "\""
        : n.kind === "joinlist" ? "data-joinlist=\"1\""
        : n.kind === "trace" ? "data-trace=\"" + n.id + "\""
        : n.kind === "realm" ? "data-realm=\"" + n.id + "\""
        : "data-npc=\"" + n.id + "\"";
      var rowClass = n.cooled ? "row cool" : "row";
      return "<button class=\"" + rowClass + "\" type=\"button\" " + attrs + "><span class=\"name\">" + esc(n.name) + "</span><span class=\"" + tagClass + "\">" + esc(tag) + "</span></button>";
    }).join("");
    var threads = JH.threadEntries ? JH.threadEntries(state) : [];
    var threadHtml = threads.map(function (th) {
      return "<div class=\"thread\" data-thread=\"" + esc(th.id) + "\"><div class=\"n\">" + esc(th.name) + "</div><div class=\"t\">" + esc(th.wait) + "</div></div>";
    }).join("");
    var sectLine = JH.sectErrandLine ? JH.sectErrandLine(state) : "";
    var involved = (threads.length || sectLine)
      ? "<div class=\"section-label\" id=\"threads-label\">你卷进了谁的事</div>" + threadHtml +
        (sectLine ? "<p class=\"hint\" id=\"sect-errand\">" + esc(sectLine) + "</p>" : "")
      : "";
    var notes = JH.notesHere ? JH.notesHere(state) : [];
    var logs = notes.map(function (n) { return "<p>" + esc(n.text) + "</p>"; }).join("");
    var danger = (p.danger || 0) > state.realm ? "<p class=\"hint\">以你现在的境界，这里会很疼。</p>" : "";
    $("screen-world").innerHTML =
      "<div class=\"scene\">" + (JH.placeBadge ? JH.placeBadge(state.place) : "") + (JH.placeArt ? JH.placeArt(state.place) : "") + "<p>" + esc(JH.placeDesc(state)) + "</p>" + danger + involved + "</div>" +
      "<div class=\"btn-row map-btn\"><button class=\"btn btn-ghost\" type=\"button\" data-map=\"1\">总图</button></div>" +
      "<div class=\"section-label\">可 去</div><div class=\"exits\">" + exits + "</div>" +
      "<div class=\"section-label\">附 近</div><div class=\"list\">" + rows + "</div>" +
      (logs ? "<div class=\"section-label\">近 况</div><div class=\"log-mini\">" + logs + "</div>" : "");
  }

  function radarSvg() {
    var axes = [
      ["力量", state.attrs.str | 0],
      ["身法", state.attrs.agi | 0],
      ["根骨", state.attrs.con | 0],
      ["悟性", state.attrs.int | 0],
      ["心性", state.attrs.will | 0],
      ["福缘", state.attrs.luck == null ? 10 : (state.attrs.luck | 0)]
    ];
    var cx = 180;
    var cy = 122;
    var R = 68;
    var peak = 20;
    axes.forEach(function (a) { if (a[1] > peak) peak = a[1]; });
    function pt(i, radius) {
      var ang = -Math.PI / 2 + i * Math.PI / 3;
      return [cx + radius * Math.cos(ang), cy + radius * Math.sin(ang)];
    }
    function poly(radiusAt) {
      var pts = [];
      for (var i = 0; i < 6; i++) {
        var p = radiusAt(i);
        pts.push(p[0].toFixed(1) + "," + p[1].toFixed(1));
      }
      return pts.join(" ");
    }
    var grid = "<polygon points=\"" + poly(function (i) { return pt(i, R); }) + "\" class=\"rg rg-fill\"/>" +
      "<polygon points=\"" + poly(function (i) { return pt(i, R * 0.5); }) + "\" class=\"rg\"/>";
    var spokes = "";
    for (var i = 0; i < 6; i++) {
      var outer = pt(i, R);
      spokes += "<line x1=\"" + cx + "\" y1=\"" + cy + "\" x2=\"" + outer[0].toFixed(1) + "\" y2=\"" + outer[1].toFixed(1) + "\" class=\"rg\"/>";
    }
    var data = "<polygon points=\"" + poly(function (i) {
      return pt(i, R * Math.max(0, axes[i][1]) / peak);
    }) + "\" class=\"rd\"/>";
    var dots = "";
    var labels = "";
    for (var j = 0; j < 6; j++) {
      var frac = Math.max(0, axes[j][1]) / peak;
      var dp = pt(j, R * frac);
      dots += "<circle cx=\"" + dp[0].toFixed(1) + "\" cy=\"" + dp[1].toFixed(1) + "\" r=\"2.6\" class=\"rdot\"/>";
      var ang = -Math.PI / 2 + j * Math.PI / 3;
      var cos = Math.cos(ang);
      var sin = Math.sin(ang);
      var lx = cx + 96 * cos;
      var ly = cy + 96 * sin;
      var anchor = "middle";
      if (cos > 0.35) anchor = "start";
      else if (cos < -0.35) anchor = "end";
      if (sin < -0.5) ly -= 4;
      else if (sin > 0.5) ly += 14;
      else ly += 4;
      labels += "<text x=\"" + lx.toFixed(1) + "\" y=\"" + ly.toFixed(1) + "\" text-anchor=\"" + anchor + "\" class=\"rl\"><tspan>" + axes[j][0] + "</tspan><tspan class=\"rn\" dx=\"5\">" + axes[j][1] + "</tspan></text>";
    }
    var aria = axes.map(function (a) { return a[0] + " " + a[1]; }).join("，");
    return "<svg class=\"radar\" viewBox=\"0 0 360 248\" role=\"img\" aria-label=\"" + esc(aria) + "\">" + grid + spokes + data + dots + labels + "</svg>";
  }

  function profSvg() {
    var rows = [
      ["拳脚", state.prof.fist || 0],
      ["兵器", state.prof.weapon || 0],
      ["轻功", state.prof.qing || 0],
      ["内功", state.prof.nei || 0]
    ];
    var cap = 24;
    rows.forEach(function (row) { if (row[1] > cap) cap = row[1]; });
    var radius = 22;
    var circ = 2 * Math.PI * radius;
    var parts = rows.map(function (row, i) {
      var x = 14 + i * 84;
      var frac = Math.max(0, Math.min(1, row[1] / cap));
      var dash = circ * frac;
      if (frac >= 0.995) dash = circ - 0.5;
      var arc = frac > 0
        ? "<circle cx=\"32\" cy=\"30\" r=\"" + radius + "\" fill=\"none\" stroke=\"#9b2d20\" stroke-width=\"4.5\" stroke-linecap=\"round\" stroke-dasharray=\"" + dash.toFixed(2) + " " + circ.toFixed(2) + "\" transform=\"rotate(-90 32 30)\"/>"
        : "";
      return "<g transform=\"translate(" + x + ",2)\">" +
        "<circle cx=\"32\" cy=\"30\" r=\"" + radius + "\" fill=\"rgba(255,252,245,0.55)\" stroke=\"rgba(26,20,16,0.16)\" stroke-width=\"4.5\"/>" +
        arc +
        "<text x=\"32\" y=\"35\" text-anchor=\"middle\" class=\"pv\">" + row[1] + "</text>" +
        "<text x=\"32\" y=\"74\" text-anchor=\"middle\" class=\"pk\">" + row[0] + "</text></g>";
    }).join("");
    var label = rows.map(function (row) { return row[0] + " " + row[1]; }).join("，");
    return "<svg class=\"prof\" viewBox=\"0 0 348 82\" role=\"img\" aria-label=\"熟练 " + esc(label) + "\">" + parts + "</svg>";
  }

  function bagRows() {
    var n = 0;
    var rows = state.bag.map(function (it) {
      var meta = JH.ITEMS[it.id];
      if (!meta || it.qty <= 0) return "";
      var ref = (it.gear && it.gear.uid) || it.id;
      var equipped = state.equip.weapon === ref || state.equip.armor === ref || state.equip.accessory === ref;
      if (equipped) return "";
      n += 1;
      var qty = it.qty > 1 ? " ×" + it.qty : "";
      var name = JH.gearName ? JH.gearName(it) : meta.name;
      var line = it.gear && JH.gearLine ? JH.gearLine(it) : JH.itemUseLine(meta);
      var rar = it.gear && JH.RARITY[it.gear.rarity];
      var q = rar && rar.name !== "凡品" ? "<span class=\"tag " + rar.cls + "\">" + esc(rar.name) + "</span>" : (meta.quality ? "<span class=\"tag gold\">" + esc(JH.qualityLabel ? JH.qualityLabel(meta.quality) : meta.quality) + "</span>" : "");
      var tag = q;
      return "<button class=\"row\" type=\"button\" data-item=\"" + esc(ref) + "\">" + JH.itemIcon(it.id) +
        "<span class=\"item-copy\"><span class=\"name " + (rar ? rar.cls : "") + "\">" + esc(name) + qty + "</span><div class=\"sub\">" + esc(line) + "</div></span>" + tag + "</button>";
    }).join("");
    return { html: rows, n: n };
  }

  function renderChar() {
    var stageId = previewStage || JH.stageOf(state.realm);
    var st = JH.STAGES[stageId - 1];
    var realm = JH.REALMS[state.realm];
    var previewing = stageId !== JH.stageOf(state.realm);
    var need = JH.expNeed(state.level);
    var pct = Math.min(100, (state.exp / need) * 100);
    var skills = Object.keys(state.skills).map(function (id) {
      return JH.SKILLS[id].name + " " + JH.layerName(state.skills[id].lv);
    }).join(" · ");
    var slots = [["武器", "weapon"], ["防具", "armor"], ["饰品", "accessory"]].map(function (pair) {
      var ref = state.equip[pair[1]];
      var row = ref && JH.rowByRef ? JH.rowByRef(state, ref) : null;
      var meta = row ? JH.ITEMS[row.id] : (ref && JH.ITEMS[ref]);
      var mark = meta ? JH.itemIcon(meta.id || row.id) : "<span class=\"empty-ico\"></span>";
      var name = meta ? (JH.gearName ? JH.gearName(row || { id: meta.id }) : meta.name) : "未佩戴";
      var use = meta ? (row && row.gear && JH.gearLine ? JH.gearLine(row) : JH.itemUseLine(meta)) : "这一格还空着。";
      var rar = row && row.gear && JH.RARITY[row.gear.rarity] ? JH.RARITY[row.gear.rarity].cls : "";
      return "<button class=\"slot\" type=\"button\" data-slot=\"" + pair[1] + "\">" + mark +
        "<span class=\"slot-copy\"><span class=\"k\">" + pair[0] + "</span><span class=\"name " + rar + (meta ? "" : " empty") + "\">" + esc(name) + "</span><span class=\"sub\">" + esc(use) + "</span></span></button>";
    }).join("");
    var bag = bagRows();
    var sectName = state.sect && JH.SECTS[state.sect] ? JH.SECTS[state.sect].name : "散人";
    var traitLine = (state.traits || []).map(function (id) { return JH.TRAITS[id] ? JH.TRAITS[id].name : ""; }).filter(Boolean).join(" · ");
    $("screen-char").innerHTML =
      "<div class=\"identity\">" +
      "<button class=\"portrait-btn\" type=\"button\" id=\"btn-portrait\" aria-label=\"看形貌\"><img src=\"" + st.img + "\" alt=\"\">" +
      "<span class=\"preview-tag" + (previewing ? " show" : "") + "\">预览</span></button>" +
      "<div class=\"identity-copy\"><h2 class=\"id-name\"><span class=\"id-who\">" + esc(state.name) + "</span><span class=\"id-coin\">" + state.copper + "文</span></h2>" +
      "<p class=\"id-sub\">" + esc(sectName) + " · " + esc(realm.name) + " · " + state.level + " 级</p>" +
      "<div class=\"xp compact\"><div class=\"bar-meta\"><span>经验</span><span>" + state.exp + "/" + need + "</span></div><div class=\"bar-track\"><div class=\"bar-fill xp\" style=\"width:" + pct + "%\"></div></div></div></div></div>" +
      (JH.gateLine && JH.gateLine(state) ? "<p class=\"hint\" id=\"gate-line\">" + esc(JH.gateLine(state)) + "</p>" : "") +
      radarSvg() +
      "<div class=\"stat-chips\"><span class=\"stat-chip\">攻击 <b>" + JH.attackPower(state) + "</b></span><span class=\"stat-chip\">防御 <b>" + JH.defensePower(state) + "</b></span><span class=\"stat-chip\">潜能 <b>" + state.potential + "</b></span></div>" +
      "<p class=\"hint\">经验攒满升级；潜能用来提升武功层数；熟练分拳脚、兵器、轻功、内功，练得越多越顺手。</p>" +
      "<div class=\"prof-block\"><div class=\"prof-kicker\">熟练</div>" + profSvg() + "</div>" +
      (skills ? "<div class=\"mini-skills\">" + esc(skills) + "</div>" : "") +
      (traitLine ? "<div class=\"mini-skills\">这一世 · " + esc(traitLine) + "</div>" : "") +
      ((state.enyi | 0) > 0 ? "<div class=\"mini-skills\">恩义 " + (state.enyi | 0) + "</div>" : "") +
      "<div class=\"section-label\">装 备</div><div class=\"slots\">" + slots + "</div>" +
      "<div class=\"section-label bag-head\"><span>行 囊</span><span class=\"bag-n\">" + bag.n + " 种</span></div>" +
      "<div class=\"list\">" + (bag.html || "<p class=\"hint\">行囊空空。</p>") + "</div>" +
      "<div class=\"save-box\"><p>进度会自动保存在本机</p>" +
      "<div class=\"btn-row\"><button class=\"btn btn-ghost\" type=\"button\" id=\"btn-export\">导出存档</button><button class=\"btn btn-ghost\" type=\"button\" id=\"btn-import\">导入存档</button></div>" +
      "<button class=\"linkish\" type=\"button\" id=\"btn-mp\">同入江湖</button>" +
      "<button class=\"linkish\" type=\"button\" id=\"btn-reset\">另起炉灶</button>" +
      "<div class=\"fineprint\">江湖路 · 单人可离线</div></div>";
  }

  function renderSect() {
    if (!state.sect || !JH.SECTS[state.sect]) {
      $("screen-sect").innerHTML =
        "<div class=\"who\" style=\"text-align:left\"><p>尚未拜师。可以在这里空练。</p></div>" +
        drillMarkup("演练") +
        (state.insight ? "<p class=\"prose\" id=\"insight\">今日所悟 · " + esc(state.insight) + "</p>" : "") +
        "<div class=\"btn-row\"><button class=\"btn\" type=\"button\" id=\"btn-joinlist\">" + (JH.placeSect && JH.placeSect(state.place) ? "这一门的门槛" : "各派的门在哪") + "</button></div>";
      return;
    }
    var sect = JH.SECTS[state.sect];
    var info = JH.advanceInfo(state);
    var skills = Object.keys(state.skills).map(function (id) {
      var meta = JH.SKILLS[id];
      var known = state.skills[id];
      var up = JH.canUpgrade(state, id);
      var active = JH.activeSkillId(state) === id ? " · 战技" : "";
      var btn = known.lv >= 10 ? "" : "<button class=\"btn btn-ghost\" type=\"button\" data-up=\"" + id + "\"" + (up.ok ? "" : "") + ">提升</button>";
      var set = meta.role === "internal" && !sect.breath ? "" : "<button class=\"btn\" type=\"button\" data-active=\"" + id + "\">运此功</button>";
      if (meta.role === "internal" && sect.internal === id) set = "<button class=\"btn\" type=\"button\" data-active=\"" + id + "\">以劲应敌</button>";
      return "<div class=\"skill\"><div><div class=\"n\">" + esc(meta.name) + active + "</div><div class=\"exp\">" + JH.layerName(known.lv) + " · 熟练 " + known.exp + " · " + esc(up.reason) + "</div></div><div class=\"btn-row\" style=\"margin:0;flex:none\">" + set + btn + "</div></div>";
    }).join("");
    var learnable = Object.keys(JH.SKILLS).filter(function (id) {
      var meta = JH.SKILLS[id];
      return meta.sect === state.sect && !state.skills[id] && meta.learn;
    }).map(function (id) {
      var gate = JH.canLearn(state, id);
      return "<div class=\"skill\"><div><div class=\"n\">" + esc(JH.SKILLS[id].name) + "</div><div class=\"exp\">" + esc(gate.reason) + "</div></div>" +
        "<button class=\"btn btn-ink\" type=\"button\" data-learn=\"" + id + "\"" + (gate.ok ? "" : " disabled") + ">请教</button></div>";
    }).join("");
    var pages = JH.itemQty(state, "page");
    var path = "";
    if (state.sect === "jianyue") {
      path = "<p class=\"hint\">" + (state.swordPath === "jian" ? "你走的是剑途，险，也更快。" : state.swordPath === "qi" ? "你走的是气途，只温养剑心。" : "剑途与气途都还没定。修炼时若遇见分岔，要自己选。") + "</p>";
    }
    if (state.sect === "jinding") {
      path = "<p class=\"hint\">" + (state.gender === "female" ? "女弟子例行功课，出剑须存一念慈悲。" : "你以俗家身份住庵，破戒时声望跌得更重。") + (state.status.precept ? " 此刻戒律已破。" : "") + "</p>";
    }
    var advDisabled = info.ok ? "" : " disabled";
    var gate = JH.gateLine ? JH.gateLine(state) : "";
    var advHint = info.ok ? "可以进到" + info.next + "。" : (info.missing || []).join(" · ");
    $("screen-sect").innerHTML =
      "<div class=\"who\" style=\"text-align:left\"><h2>" + esc(sect.name) + "</h2><p>师父 " + esc(sect.master) + " · " + esc(sect.riskNote) + "</p></div>" +
      "<div class=\"nums\"><span>声望 " + state.rep + "</span><span>贡献 " + state.contrib + "</span><span>潜能 " + state.potential + "</span></div>" +
      drillMarkup(sect.practice) +
      (state.insight ? "<p class=\"prose\" id=\"insight\">今日所悟 · " + esc(state.insight) + "</p>" : "") +
      path +
      "<div class=\"btn-row\"><button class=\"btn\" type=\"button\" id=\"btn-advance\"" + advDisabled + ">进阶" + (info.next ? " · " + esc(info.next) : "") + "</button></div>" +
      (info.shortcut ? "<div class=\"btn-row\"><button class=\"btn btn-cinnabar\" type=\"button\" id=\"btn-shortcut\">以邪物跳阶</button></div><p class=\"hint\">用邪血晶可少两级门槛，但会种下心魔。</p>" : "") +
      "<p class=\"hint\" id=\"gate-line\">" + esc(gate || advHint) + "</p>" +
      (gate && !info.ok ? "<p class=\"hint\">" + esc(advHint) + "</p>" : "") +
      (pages >= 3 ? "<div class=\"btn-row\"><button class=\"btn\" type=\"button\" id=\"btn-pages\">拼合残页（" + pages + "）</button></div>" : (pages ? "<p class=\"hint\">九玄残页 " + pages + "/3</p>" : "")) +
      "<div class=\"section-label\">本 门 武 功</div>" + skills +
      (learnable ? "<div class=\"section-label\">可 以 请 教</div>" + learnable : "");
  }

  function renderAll() {
    if (!state) return;
    renderStatus();
    renderWorld();
    renderChar();
    renderSect();
  }

  function showTab(name) {
    if (name === "bag") name = "char";
    tab = name;
    ["world", "char", "sect"].forEach(function (id) {
      $("screen-" + id).classList.toggle("active", id === name);
    });
    Array.prototype.forEach.call(document.querySelectorAll(".tab"), function (el) {
      el.classList.toggle("on", el.dataset.tab === name);
    });
    $("main").scrollTop = 0;
    renderStatus();
  }

  function hideModal() {
    $("modal").classList.remove("show");
    $("modal").dataset.lock = "";
    modalState = null;
  }

  function showSheet(opts) {
    modalState = opts;
    var sheet = $("sheet");
    var paras = (opts.paragraphs || []).map(function (p) { return "<p>" + esc(p) + "</p>"; }).join("");
    var buttons = (opts.buttons || []).map(function (b, i) {
      var cls = b.html ? "btn icon-btn" : (b.primary || i === 0 ? "btn btn-ink" : "btn btn-ghost");
      var inner = b.html || esc(b.label || "");
      return "<button class=\"" + cls + "\" type=\"button\" data-act=\"" + esc(b.id) + "\">" + inner + "</button>";
    }).join("");
    var titleHtml = opts.title
      ? "<h3>" + esc(opts.title) + (opts.coin != null ? "<span class=\"head-coin\">" + opts.coin + "文</span>" : "") + "</h3>"
      : "";
    sheet.innerHTML = (opts.art || "") + (opts.kicker ? "<div class=\"kicker\">" + esc(opts.kicker) + "</div>" : "") +
      (opts.mark ? "<div class=\"item-hero\">" + opts.mark + "</div>" : "") +
      titleHtml + (opts.extra || "") + paras +
      "<div class=\"sheet-actions\">" + buttons + "</div>";
    $("modal").classList.add("show");
    $("modal").dataset.lock = opts.lock ? "1" : "";
  }

  function openEvent(ev, opts) {
    opts = opts || {};
    var foe = opts.foe || "对手";
    function texts(list) { return (list || []).map(function (line) { return fill(line, foe); }); }
    function ask() {
      showSheet({
        lock: true,
        kicker: "情景",
        title: ev.title,
        paragraphs: texts(ev.text),
        buttons: ev.choices.map(function (c, i) {
          var label = c.label;
          if (c.check && JH.checkOdds) {
            var p = JH.checkOdds(state, ev, c);
            if (p != null) label += "（约 " + Math.round(p * 100) + "%）";
          }
          return { id: "choice:" + c.id, label: label, primary: i === 0 };
        }),
        onAct: function (id) {
          if (id.indexOf("choice:") !== 0) return;
          var choiceId = id.slice(7);
          var result = JH.resolveChoice(state, ev, choiceId, opts.battle || battle);
          if (result.texts[0]) JH.pushLog(state, fill(result.texts[0], foe));
          commit("event", { eventId: ev.id, choiceId: choiceId, place: state.place });
          showSheet({
            lock: true,
            kicker: "结果",
            title: ev.title,
            paragraphs: texts(result.texts).concat(result.extra || []),
            buttons: [{ id: "continue", label: "继续", primary: true }],
            onAct: function () {
              hideModal();
              if (opts.onDone) opts.onDone(result);
            }
          });
        }
      });
    }
    ask();
  }

  function appendLog(text, cls) {
    var p = document.createElement("p");
    if (cls) p.className = cls;
    p.textContent = text;
    var log = $("log");
    var nearBottom = log.scrollHeight - log.scrollTop - log.clientHeight < 40;
    log.appendChild(p);
    if (nearBottom) log.scrollTop = log.scrollHeight;
  }

  function lootChip(id, label, cls) {
    var meta = JH.ITEMS[id];
    if (!meta) return "";
    return "<span class=\"loot-chip " + (cls || "") + "\">" + JH.itemIcon(id) + "<span>" + esc(label || meta.name) + "</span></span>";
  }

  function appendLoot(ids) {
    var row = document.createElement("div");
    row.className = "loot-row";
    row.innerHTML = ids.map(function (id) { return lootChip(id); }).join("");
    $("log").appendChild(row);
    $("log").scrollTop = $("log").scrollHeight;
  }

  function appendGearLoot(uid) {
    var row = JH.rowByRef(state, uid);
    if (!row) return;
    var rar = row.gear && JH.RARITY[row.gear.rarity];
    var box = document.createElement("div");
    box.className = "loot-row";
    box.innerHTML = lootChip(row.id, JH.gearName(row), rar ? rar.cls : "");
    $("log").appendChild(box);
    $("log").scrollTop = $("log").scrollHeight;
  }

  function itemButton(act, id, tail) {
    var meta = JH.ITEMS[id];
    return {
      id: act,
      html: "<span class=\"item-btn\">" + JH.itemIcon(id) +
        "<span class=\"item-copy\"><span class=\"n\">" + esc(meta.name) + esc(tail || "") + "</span><span class=\"u\">" + esc(JH.itemUseLine(meta)) + "</span></span></span>"
    };
  }

  function renderBattleBars() {
    if (!battle) return;
    setBar($("b-hp-bar"), $("b-hp-num"), state.hp, JH.maxHp(state));
    setBar($("b-mp-bar"), $("b-mp-num"), state.mp, JH.maxMp(state));
    setBar($("e-hp-bar"), $("e-hp-num"), Math.max(0, battle.hp), battle.maxHp);
    renderStatus();
  }

  function renderBattleActions() {
    var box = $("battle-actions");
    if (!battle) { box.innerHTML = ""; return; }
    if (battle.over) {
      var label = battle.nextFight ? "还有敌手" : "返回江湖";
      box.innerHTML = "<button class=\"btn btn-ink\" type=\"button\" id=\"btn-leave\">" + label + "</button>";
      return;
    }
    var sid = JH.activeSkillId(state);
    var meta = sid ? JH.SKILLS[sid] : null;
    var known = sid ? state.skills[sid] : null;
    var cost = known ? 8 + known.lv * 2 : 99;
    var noSkill = !known || state.mp < cost;
    var skillNote = !known ? " · 尚未学会运功" : (state.mp < cost ? " · 内力不足（需 " + cost + "）" : " · 耗内力 " + cost);
    var noItem = !JH.bestCombatItem(state);
    var fleePct = battle && JH.fleeChance ? Math.round(JH.fleeChance(state, battle) * 100) : null;
    box.innerHTML =
      "<button class=\"auto-btn" + (battle.auto ? " on" : "") + "\" type=\"button\" id=\"btn-auto\">" + (battle.auto ? "停止自动" : "自动出招") + "</button>" +
      "<div class=\"skill-now\">当前 · " + esc(meta ? meta.name : "寻常攻势") + skillNote + "</div>" +
      "<div class=\"btn-row\"><button class=\"btn btn-ink\" type=\"button\" id=\"btn-atk\">攻击</button>" +
      "<button class=\"btn btn-cinnabar\" type=\"button\" id=\"btn-skill\"" + (noSkill ? " disabled" : "") + ">运功</button></div>" +
      "<div class=\"btn-row\"><button class=\"btn\" type=\"button\" id=\"btn-item\"" + (noItem ? " disabled" : "") + ">用药</button>" +
      "<button class=\"btn btn-ghost\" type=\"button\" id=\"btn-flee\">逃跑" + (fleePct != null ? "（约 " + fleePct + "%）" : "") + "</button></div>";
  }

  function openItemPicker() {
    if (!battle || battle.over) return;
    var usable = ["dan", "yao", "du", "liao", "xiang", "qi"];
    var items = (state.bag || []).filter(function (it) {
      return usable.indexOf(it.id) >= 0 && it.qty > 0;
    });
    if (!items.length) { toast("怀里没有能用的药。"); return; }
    var buttons = items.map(function (it) {
      return itemButton("item:" + it.id, it.id, it.qty > 1 ? " ×" + it.qty : "");
    });
    buttons.push({ id: "cancel", label: "取消" });
    showSheet({
      kicker: "用药",
      title: "选一颗药服下",
      paragraphs: ["自己挑一颗，免得误吃了保命的药。"],
      buttons: buttons,
      onAct: function (id) {
        hideModal();
        if (id && id.indexOf("item:") === 0) act(id);
      }
    });
  }

  function stopAuto() {
    clearInterval(autoTimer);
    autoTimer = 0;
    if (battle) battle.auto = false;
  }

  function closeBattle() {
    stopAuto();
    var next = battle && battle.nextFight;
    battle = null;
    $("battle").classList.remove("show");
    $("battle").setAttribute("aria-hidden", "true");
    if (next) { startFight(next, { noEvent: true }); return; }
    renderAll();
  }

  function onLose() {
    stopAuto();
    var killer = battle && battle.name ? battle.name : "强敌";
    if (battle) battle.over = "lose";
    JH.markDeath(state, killer);
    commit("combat-resolve", { monsterId: battle ? battle.monsterId : "", result: "lose", exp: 0, drops: [], combatId: JH.net.combatId || "" });
    showDeath(false);
  }

  function grantWin() {
    var g = JH.finishVictory(state, battle);
    battle.over = "win";
    g.lines.forEach(function (line, i) { appendLog(line, i === 0 ? "sys" : "loot"); });
    if (g.drops && g.drops.length) appendLoot(g.drops);
    if (g.gear) appendGearLoot(g.gear);
    renderBattleBars();
    renderBattleActions();
    commit("combat-resolve", { monsterId: battle.monsterId, result: "win", exp: g.exp, drops: g.drops, combatId: JH.net.combatId || "" });
    if (g.spike && g.spike.length) showOffers(g.spike, "这一战有机缘", "三样里只能留一样。", false);
  }

  function onWin() {
    stopAuto();
    if (battle.afterEvent) {
      var ev = battle.afterEvent;
      battle.afterEvent = null;
      openEvent(ev, {
        foe: battle.name,
        battle: battle,
        onDone: function (result) {
          if (result.defeated) { onLose(); return; }
          if (result.revived) {
            battle.over = null;
            appendLog(battle.name + "又站了起来。");
            renderBattleBars();
            renderBattleActions();
            return;
          }
          if (result.followFight) battle.nextFight = result.followFight;
          if (result.go) showTab("world");
          grantWin();
        }
      });
      return;
    }
    grantWin();
  }

  function afterPlayer(r) {
    r.lines.forEach(function (line) { appendLog(line); });
    renderBattleBars();
    if (r.ended === "win" || battle.hp <= 0) { onWin(); return; }
    if (r.ended === "lose" || state.hp <= 0) { onLose(); return; }
    battle.busy = true;
    setTimeout(function () {
      if (!battle || battle.over) return;
      var er = JH.enemyStrike(state, battle);
      er.lines.forEach(function (line) { appendLog(line); });
      renderBattleBars();
      if (er.ended === "lose" || state.hp <= 0) { onLose(); return; }
      if (battle.hp <= 0) { onWin(); return; }
      battle.turn += 1;
      battle.busy = false;
      if (battle.midEvent && battle.turn >= 2) {
        var ev = battle.midEvent;
        battle.midEvent = null;
        var was = battle.auto;
        stopAuto();
        openEvent(ev, {
          foe: battle.name,
          battle: battle,
          onDone: function (result) {
            if (!battle) return;
            if (result.defeated || state.hp <= 0) { onLose(); return; }
            if (result.cancelFight) {
              battle.over = "yield";
              appendLog("这一架没有打完。");
              renderBattleActions();
              commit("combat-resolve", { monsterId: battle.monsterId, result: "flee", exp: 0, drops: [] });
              return;
            }
            if (result.followFight) battle.nextFight = result.followFight;
            if (battle.hp <= 0) { onWin(); return; }
            renderBattleBars();
            renderBattleActions();
            if (was) toggleAuto(true);
          }
        });
        return;
      }
      renderBattleActions();
      if (battle.auto) scheduleAuto();
    }, 420);
  }

  function act(kind) {
    if (!battle || battle.over || battle.busy) return;
    if (kind === "skill") {
      var known = state.skills[JH.activeSkillId(state)];
      var cost = known ? 8 + known.lv * 2 : 99;
      if (state.mp < cost) { toast("内力不足，难以运功。"); return; }
    }
    battle.busy = true;
    var r = JH.playerStrike(state, battle, kind);
    battle.busy = false;
    afterPlayer(r);
  }

  function scheduleAuto() {
    clearInterval(autoTimer);
    autoTimer = setInterval(function () {
      if (!battle || battle.over || battle.busy || !battle.auto) { clearInterval(autoTimer); return; }
      if ($("modal").classList.contains("show")) return;
      var known = state.skills[JH.activeSkillId(state)];
      var cost = known ? 8 + known.lv * 2 : 99;
      if (known && state.mp >= cost && battle.hp > battle.maxHp * 0.28) act("skill");
      else act("atk");
    }, 1200);
  }

  function toggleAuto(forceOn) {
    if (!battle || battle.over) return;
    battle.auto = forceOn === true ? true : !battle.auto;
    renderBattleActions();
    clearInterval(autoTimer);
    if (battle.auto) scheduleAuto();
  }

  function openBattle(monsterId, extra) {
    extra = extra || {};
    battle = JH.makeBattle(state, monsterId);
    battle.midEvent = extra.mid || null;
    battle.afterEvent = extra.after || null;
    battle.auto = false;
    battle.busy = false;
    var stage = JH.stageOf(state.realm);
    $("battle-me").src = JH.STAGES[stage - 1].img;
    $("battle-me-name").textContent = state.name;
    $("battle-foe-name").textContent = battle.name;
    battle.quest = extra.quest || "";
    if (JH.foeArt && JH.foeArt(monsterId)) $("foe-art").innerHTML = JH.foeArt(monsterId);
    else $("foe-art").innerHTML = "<div class=\"glyph\">" + esc(battle.glyph || "敌") + "</div>";
    $("log").innerHTML = "";
    $("battle").classList.add("show");
    $("battle").setAttribute("aria-hidden", "false");
    appendLog(battle.intro);
    if (battle.tell) appendLog(battle.tell);
    renderBattleBars();
    renderBattleActions();
    commit("combat-start", { monsterId: monsterId, place: state.place, level: state.level });
  }

  function startFight(monsterId, opts) {
    opts = opts || {};
    previewStage = null;
    var monster = JH.MONSTERS[monsterId];
    if (!monster) return;
    if (!opts.force && JH.foeStatus && JH.foeStatus(state, monsterId)) {
      toast(JH.foeAwayText(state, monsterId));
      return;
    }
    var plan = opts.noEvent ? { event: null, phase: null } : JH.planCombatEvent(state, monster);
    if (plan.event && plan.phase === "before") {
      openEvent(plan.event, {
        foe: monster.name,
        onDone: function (result) {
          if (result.defeated || state.hp <= 0) {
            JH.markDeath(state, monster.name);
            commit("combat-resolve", { monsterId: monsterId, result: "lose", exp: 0, drops: [] });
            showDeath(false);
            return;
          }
          if (result.cancelFight && !result.followFight) {
            renderAll();
            return;
          }
          if (result.go) showTab("world");
          openBattle(result.followFight || monsterId, { noEvent: true, quest: opts.quest || "" });
        }
      });
      return;
    }
    openBattle(monsterId, {
      mid: plan.phase === "mid" ? plan.event : null,
      after: plan.phase === "after" ? plan.event : null,
      quest: opts.quest || ""
    });
  }

  function drillMarkup(label) {
    var gate = JH.canDrill(state);
    var left = JH.drillsLeft(state);
    var cap = JH.drillCap(state);
    var word = gate.ok ? label : (((state.drills | 0) >= cap) ? "气尽" : "内力不足");
    var why = gate.ok ? "" : gate.text;
    var extra = "";
    if (state.yangqi) extra += "养气丹还垫着今日这一坐。";
    if ((state.peiyuan | 0) > 0) extra += "培元已入骨，每日多 " + (state.peiyuan | 0) + " 坐。";
    return "<div class=\"btn-row\"><button class=\"btn btn-ink\" type=\"button\" id=\"btn-train\"" + (gate.ok ? "" : " disabled") + ">" + esc(word) + "</button></div>" +
      "<p class=\"hint\" id=\"drill-hint\">今日还能坐 " + left + "/" + cap + " 回。" + extra + esc(why) + "</p>";
  }

  function showOffers(list, title, lead, isBoon) {
    showSheet({
      lock: true,
      kicker: "机缘",
      title: title,
      paragraphs: [lead],
      buttons: list.map(function (offer, i) {
        var icon = offer.kind === "item" ? JH.itemIcon(offer.id) : (JH.traitIcon ? JH.traitIcon(offer.id) : "<span class=\"empty-ico\"></span>");
        return {
          id: "offer:" + i,
          html: "<span class=\"item-btn\">" + icon + "<span class=\"item-copy\"><span class=\"n\">" + esc(offer.name) + "</span><span class=\"u\">" + esc(offer.line) + "</span></span></span>"
        };
      }),
      onAct: function (act) {
        if (act.indexOf("offer:") !== 0) return;
        var offer = list[Number(act.slice(6))];
        if (!offer) return;
        var res = JH.applyOffer(state, offer);
        if (isBoon) state.flags.boon = 1;
        hideModal();
        toast(res.text);
        commit("inventory");
        renderAll();
      }
    });
  }

  function doPractice() {
    var gate = JH.beginDrill(state);
    if (!gate.ok) { toast(gate.text); renderAll(); return; }
    var rolled = JH.rollPractice(state);
    if (rolled.event) {
      openEvent(rolled.event, {
        foe: "自己",
        onDone: function (result) {
          state.potential += 2;
          if (result.defeated || state.hp <= 0) {
            JH.markDeath(state, "走火");
            commit("practice", { sect: state.sect || "", place: state.place, potentialGain: 0 });
            showDeath(false);
            return;
          }
          if (!result.backlash) {
            var willLines = [];
            JH.noteCleanPractice(state, willLines);
            if (willLines[0]) JH.pushLog(state, willLines[0]);
          }
          if (result.followFight) startFight(result.followFight, { noEvent: true });
          if (result.go) showTab("world");
          state.insight = JH.composeInsight(state, { label: result.choiceLabel, insight: result.insight }, result.backlash);
          commit("practice", { sect: state.sect, place: state.place, potentialGain: 0 });
          renderAll();
        }
      });
      return;
    }
    var r = JH.standardPractice(state);
    state.insight = JH.composeInsight(state, null, !!r.bad);
    commit("practice", { sect: state.sect, place: state.place, potentialGain: r.potential });
    renderAll();
    if (r.bad) {
      showSheet({
        kicker: "修炼",
        title: JH.SECTS[state.sect].practice,
        paragraphs: r.lines,
        buttons: [{ id: "ok", label: "知道了", primary: true }],
        onAct: function () { hideModal(); }
      });
    } else toast(r.lines[0]);
  }

  function showItem(ref) {
    var row = JH.rowByRef ? JH.rowByRef(state, ref) : null;
    var id = row ? row.id : ref;
    var meta = JH.ITEMS[id];
    if (!meta) return;
    var stored = row && row.gear ? row.gear.uid : id;
    var equipped = state.equip.weapon === stored || state.equip.armor === stored || state.equip.accessory === stored;
    var name = JH.gearName ? JH.gearName(row || { id: id }) : meta.name;
    var line = row && row.gear && JH.gearLine ? JH.gearLine(row) : JH.itemUseLine(meta);
    var paragraphs = [line, meta.desc];
    if (meta.slot && state.equip[meta.slot] && state.equip[meta.slot] !== stored && JH.worn) {
      var worn = JH.worn(state, meta.slot);
      if (worn) paragraphs.push("身上这件：" + worn.name + "。" + (worn.row && JH.gearLine ? JH.gearLine(worn.row) : ""));
    }
    var buttons = [];
    if (!row || !row.gear) {
      if (meta.kind === "use") buttons.push({ id: "use", label: "使用", primary: true });
      if (meta.kind === "manual") buttons.push({ id: "use", label: "研读", primary: true });
    }
    if (meta.slot) buttons.push({ id: "equip", label: equipped ? "卸下" : "装备", primary: !buttons.length });
    buttons.push({ id: "drop", label: "丢弃" });
    buttons.push({ id: "close", label: "取消" });
    showSheet({
      mark: JH.itemIcon(id),
      title: name,
      paragraphs: paragraphs,
      buttons: buttons,
      onAct: function (act) {
        if (act === "close") { hideModal(); return; }
        var res = null;
        if (act === "use") res = JH.useItem(state, id);
        if (act === "equip") res = JH.equipItem(state, stored);
        if (act === "drop") res = JH.discardItem(state, stored);
        hideModal();
        if (res) toast(res.text);
        commit("inventory", { reason: act });
        renderAll();
      }
    });
  }

  function maybeLife(moment, resume) {
    if (!state || state.dead) return false;
    if ($("battle").classList.contains("show")) return false;
    if ($("modal").classList.contains("show") && $("modal").dataset.lock === "1") return false;
    var ev = JH.rollLife ? JH.rollLife(state, moment) : null;
    if (!ev) return false;
    openEvent(ev, {
      foe: "路人",
      onDone: function (result) {
        if (result.defeated || state.hp <= 0) {
          JH.markDeath(state, "路途");
          commit("event", { eventId: ev.id, place: state.place });
          showDeath(false);
          return;
        }
        commit("event", { eventId: ev.id, place: state.place });
        renderAll();
        if (result.followFight) startFight(result.followFight, { noEvent: true });
        else if (resume) resume();
      }
    });
    return true;
  }

  function showStages() {
    var current = JH.stageOf(state.realm);
    var stageId = previewStage || current;
    var cards = JH.STAGES.map(function (s) {
      var on = s.id === stageId ? " on" : "";
      return "<button class=\"stage-card" + on + "\" type=\"button\" data-act=\"stage:" + s.id + "\"><img src=\"" + s.img + "\" alt=\"" + esc(s.name) + "\"><span>" + esc(s.name) + "</span></button>";
    }).join("");
    showSheet({
      kicker: "形貌",
      title: state.name,
      coin: state.copper,
      extra: "<div class=\"stage-switch\">" + cards + "</div>",
      paragraphs: ["点一档，看走到那里是什么样子。眼下这一身是" + JH.STAGES[current - 1].name + "。"],
      buttons: [{ id: "close", label: "收回", primary: true }],
      onAct: function (act) {
        if (act.indexOf("stage:") === 0) {
          var id = Number(act.slice(6));
          previewStage = id === current ? null : id;
          hideModal();
          renderChar();
          return;
        }
        hideModal();
      }
    });
  }

  function showShop(shopId) {
    var shop = JH.SHOPS[shopId];
    var goods = JH.shopGoods ? JH.shopGoods(state, shopId) : shop.goods;
    var buttons = goods.map(function (g) {
      return itemButton("buy:" + g.id, g.id, " · " + g.price + "文");
    });
    buttons.push({ id: "close", label: "离开", primary: false });
    var lead = shopId === "smith"
      ? "今日柜上是这些。剑、刀、甲总有一件。过一个时辰，货会换几样。材料够，每类都能打到行中。"
      : "要什么，说一声。";
    showSheet({
      kicker: shop.name,
      title: state.name,
      coin: state.copper,
      paragraphs: [lead],
      buttons: buttons,
      onAct: function (act) {
        if (act === "close") { hideModal(); return; }
        if (act.indexOf("buy:") === 0) {
          var res = JH.buy(state, shopId, act.slice(4));
          toast(res.text);
          commit("inventory", { reason: "buy" });
          hideModal();
          renderAll();
        }
      }
    });
  }

  function showSell(shopId) {
    var shop = JH.SHOPS[shopId];
    var offers = (shop.buy || []).filter(function (g) { return JH.itemQty(state, g.id) > 0; });
    var buttons = offers.map(function (g) {
      return itemButton("sell:" + g.id, g.id, " · 卖 " + g.price + "文");
    });
    buttons.push({ id: "close", label: "离开", primary: false });
    showSheet({
      kicker: shop.name + " · 收购",
      title: state.name,
      coin: state.copper,
      paragraphs: [offers.length ? "一件一件收。" : "你身上没有这里要收的材料。"],
      buttons: buttons,
      onAct: function (act) {
        if (act === "close") { hideModal(); return; }
        if (act.indexOf("sell:") === 0) {
          var res = JH.sell(state, shopId, act.slice(5));
          toast(res.text);
          commit("inventory", { reason: "sell" });
          renderAll();
          showSell(shopId);
        }
      }
    });
  }

  function forgeNeed(recipe) {
    return (recipe.mats || []).map(function (m) { return JH.ITEMS[m.id].name + "×" + m.n; }).join("、") + "，" + recipe.cost + "文";
  }

  function showForge(shopId) {
    var shop = JH.SHOPS[shopId];
    var buttons = (shop.forge || []).map(function (recipe) {
      var info = JH.forgeInfo(state, shopId, recipe.id);
      return itemButton("forge:" + recipe.id, recipe.id, " · " + forgeNeed(recipe) + (info.ok ? "" : " · 还不行"));
    });
    buttons.push({ id: "close", label: "离开", primary: false });
    showSheet({
      kicker: shop.name + " · 打造",
      title: state.name,
      coin: state.copper,
      paragraphs: [buttons.length > 1 ? "材料写在每件东西下面。" : "眼下没有可打的东西。"],
      buttons: buttons,
      onAct: function (act) {
        if (act === "close") { hideModal(); return; }
        if (act.indexOf("forge:") === 0) {
          var res = JH.forge(state, shopId, act.slice(6));
          toast(res.text);
          commit("inventory", { reason: "forge" });
          renderAll();
          if (res.ok) hideModal();
          else showForge(shopId);
        }
      }
    });
  }

  function taskActId(act, npc) {
    var cut = act.indexOf(":");
    if (cut > 0) return act.slice(cut + 1);
    return (npc && npc.task) || "lessons";
  }

  function foeBust(id) {
    var html = JH.foeArt ? JH.foeArt(id) : "";
    if (!html) return "";
    return "<div class=\"npc-bust-wrap\">" + html.replace("<img ", "<img class=\"npc-bust\" ") + "</div>";
  }

  function openNamed(id) {
    var m = JH.MONSTERS[id];
    if (!m) return;
    var view = JH.namedView ? JH.namedView(state, id) : null;
    if (view) {
      var buttons = (view.actions || []).map(function (a, i) { return { id: a.id, label: a.label, primary: i === 0 }; });
      if (!view.noFight) buttons.push({ id: "fight", label: "动手" });
      if (!view.noSpare) buttons.push({ id: "spare", label: "放过" });
      buttons.push({ id: "close", label: "先不惹" });
      showSheet({
        art: foeBust(id),
        kicker: "过客",
        title: view.title || m.name,
        paragraphs: [view.text],
        buttons: buttons,
        onAct: function (act) {
          if (act === "close") { hideModal(); return; }
          if (act === "spare") {
            var spared = JH.spareFoe(state, id);
            commit("presence");
            renderAll();
            presentLine(view.title || m.name, spared.text);
            return;
          }
          if (act === "fight") {
            hideModal();
            startFight(id, { force: true });
            return;
          }
          var res = JH.personAct ? JH.personAct(state, id, act) : null;
          if (res && res.fight && JH.foeStatus && JH.foeStatus(state, res.fight)) {
            hideModal();
            toast(JH.foeAwayText(state, res.fight));
            commit("presence");
            renderAll();
            return;
          }
          commit("presence");
          renderAll();
          if (res && res.fight) {
            if (res.text) toast(res.text);
            hideModal();
            startFight(res.fight);
            return;
          }
          if (res && res.text) presentLine(view.title || m.name, res.text);
          else hideModal();
        }
      });
      return;
    }
    showSheet({
      kicker: "过客",
      title: m.name,
      paragraphs: [m.intro || "他看着你。"],
      buttons: [
        { id: "fight", label: "动手", primary: true },
        { id: "spare", label: "放过" },
        { id: "close", label: "先不惹" }
      ],
      onAct: function (act) {
        if (act === "close") { hideModal(); return; }
        if (act === "spare") {
          var spared = JH.spareFoe(state, id);
          commit("presence");
          renderAll();
          presentLine(m.name, spared.text);
          return;
        }
        if (act === "fight") {
          hideModal();
          startFight(id, { force: true });
        }
      }
    });
  }

  function openRealm(id) {
    var visit = JH.realmVisitById ? JH.realmVisitById(id) : null;
    if (!visit) return;
    var proving = ((state.realm | 0) + 1) === visit.realm;
    var done = JH.visitDone ? JH.visitDone(state, id) : !!(state.flags && state.flags["realm-visit:" + id]);
    var num = proving && JH.realmNumbers ? JH.realmNumbers(state) : null;
    var blocked = num && !num.ok && !num.shortcut;
    var lead = done
      ? (proving ? "印证已经做了。回门派就能进这一境。" : (visit.again || "你已经在这里站过。"))
      : (proving ? (visit.proveLead || visit.lead) : visit.lead);
    if (proving && !done && num && num.shortcut && !num.ok) {
      lead = "数字还差一点。邪血晶跳得过这一截，跳不过印证本身。";
    }
    if (blocked) lead += "还差：" + num.missing.join("，") + "。";
    var buttons = done || blocked
      ? [{ id: "close", label: "告辞", primary: true }]
      : (visit.choices || []).map(function (c, i) { return { id: c.id, label: c.label, primary: i === 0 }; });
    if (!done && !blocked) buttons.push({ id: "close", label: "先不看" });
    showSheet({
      kicker: proving && !done ? "印证" : visit.tag,
      title: visit.name,
      paragraphs: [lead],
      buttons: buttons,
      onAct: function (act) {
        if (act === "close") { hideModal(); return; }
        var res = JH.realmAct(state, id, act);
        hideModal();
        if (res && res.text) toast(res.text);
        commit("practice");
        renderAll();
      }
    });
  }

  var MAP_SPOTS = {
    sanctum: [88, 10], forbid: [58, 18], fort: [118, 18], liehuo: [36, 26],
    waste: [140, 28], ravine: [100, 32], duzhao: [156, 36], temple: [48, 40],
    ferry: [128, 40], woods: [40, 50], valley: [108, 50], biyu: [148, 52],
    youling: [22, 58], yunhe: [128, 60], forest: [52, 64], slope: [96, 62],
    jianyue: [132, 68], chanwu: [70, 70], road: [108, 76], qingwei: [150, 78],
    chanroad: [70, 80], path: [78, 90], backhill: [40, 96], town: [88, 102],
    court: [62, 104], southroad: [90, 116], jinding: [90, 130]
  };

  function placeTitle(id) {
    var p = JH.PLACES[id];
    if (!p) return id;
    return typeof p.name === "function" ? p.name() : p.name;
  }

  function mapVisible(id) {
    if (id === "youling") return !!(state.flags && state.flags["found-youling"]);
    if (id === "yunhe") return !!(state.flags && state.flags["found-yunhe"]);
    return true;
  }

  function showMap() {
    var marks = Object.keys(MAP_SPOTS).filter(mapVisible).map(function (id) {
      var spot = MAP_SPOTS[id];
      var left = ((spot[0] + 3) / 180) * 100;
      var top = ((spot[1] + 6) / 148) * 100;
      return "<span class=\"map-mark\" title=\"" + esc(placeTitle(id)) + "\" style=\"left:" + left + "%;top:" + top + "%\"><img alt=\"\" src=\"img/badges/" + id + ".png\"></span>";
    }).join("");
    var names = Object.keys(MAP_SPOTS).filter(mapVisible).map(function (id) {
      return "<div class=\"map-name\"><img alt=\"\" src=\"img/badges/" + id + ".png\"><span>" + esc(placeTitle(id)) + "</span></div>";
    }).join("");
    showSheet({
      kicker: "只看不走",
      title: "江湖总图",
      extra: "<div class=\"map-board\"><img alt=\"\" src=\"img/map/jianghu.png\">" + marks + "</div><div class=\"map-names\">" + names + "</div>",
      paragraphs: ["青石镇在中间。越往北越荒。这张图只用来看，赶路仍走原来的路口。"],
      buttons: [{ id: "close", label: "收起" }],
      onAct: function () { hideModal(); }
    });
  }

  function showNpc(id) {
    var view = JH.npcView(state, id);
    var buttons = (view.actions || []).map(function (a, i) { return { id: a.id, label: a.label, primary: i === 0 }; });
    buttons.push({ id: "close", label: "告辞" });
    var npcMeta = JH.NPCS[id];
    var coin = npcMeta && (npcMeta.role === "shop" || npcMeta.role === "inn") ? state.copper : null;
    showSheet({
      art: JH.npcArt ? JH.npcArt(id, state) : "",
      title: view.title,
      coin: coin,
      paragraphs: [view.text],
      buttons: buttons,
      onAct: function (act) {
        if (act === "close") { hideModal(); return; }
        var npc = JH.NPCS[id];
        if (act === "shop") { showShop(npc.shop); return; }
        if (act === "sell") { showSell(npc.shop); return; }
        if (act === "forge") { showForge(npc.shop); return; }
        var res = null;
        var fromPerson = false;
        if (act === "heal" && npc && npc.role === "shop") res = JH.clinic(state);
        else if (act === "heal") res = JH.masterHeal(state);
        else if (act === "rest") res = JH.rest(state);
        else if (act === "meal") res = JH.meal(state);
        else if (act === "brew") res = JH.brew(state);
        else if (act.indexOf("accept") === 0) res = JH.acceptTask(state, taskActId(act, npc));
        else if (act.indexOf("turnin") === 0) res = JH.turnIn(state, taskActId(act, npc));
        else if (JH.personAct) { res = JH.personAct(state, id, act); fromPerson = true; }
        if (res && res.fight) {
          if (JH.foeStatus && JH.foeStatus(state, res.fight)) {
            hideModal();
            toast(JH.foeAwayText(state, res.fight));
            commit("presence");
            renderAll();
            return;
          }
          if (res.text) toast(res.text);
          hideModal();
          commit("presence");
          renderAll();
          startFight(res.fight);
          return;
        }
        commit(act === "buy" ? "inventory" : "presence");
        renderAll();
        if (fromPerson && res && res.text) presentLine(view.title, res.text);
        else {
          hideModal();
          if (res && res.text) toast(res.text);
        }
        if (res && res.ok !== false) {
          var moment = (act === "rest" || act === "meal") ? "rest" : (act.indexOf("turnin") === 0) ? "errand" : "";
          if (moment) maybeLife(moment);
        }
      }
    });
  }

  function mpStatusText() {
    var cfg = JH.loadNetConfig();
    if (!cfg.httpBase && !cfg.wsBase) return JH.OFFLINE_MESSAGE;
    if (JH.net.lastStatus && JH.net.lastStatus.message) return JH.net.lastStatus.message;
    return "已填写服务器地址，还没有试连。";
  }

  function showMp() {
    var cfg = JH.loadNetConfig();
    showSheet({
      lock: true,
      kicker: "同入江湖",
      title: "多人预留",
      paragraphs: [mpStatusText(), "协议第 " + JH.CONTRACT.protocol + " 版。HTTP 默认端口 " + JH.CONTRACT.ports.http + "，WebSocket 默认端口 " + JH.CONTRACT.ports.ws + "。没有服务器时，仍走单人。"],
      buttons: [
        { id: "try", label: "保存并试连", primary: true },
        { id: "chat", label: "送出传讯" },
        { id: "mail", label: "留一封信" },
        { id: "match", label: "寻人同修" },
        { id: "local", label: "继续单人" }
      ],
      onAct: function (act) { mpAct(act); }
    });
    var sheet = $("sheet");
    var box = document.createElement("div");
    box.innerHTML =
      "<div class=\"field\"><label>HTTP 接口</label><input id=\"mp-http\" placeholder=\"" + esc(JH.devHttpDefault()) + "\"></div>" +
      "<div class=\"field\"><label>WebSocket</label><input id=\"mp-ws\" placeholder=\"" + esc(JH.devWsDefault()) + "\"></div>" +
      "<div class=\"field\"><label>传讯或信件</label><input id=\"mp-text\" placeholder=\"写给同道的一句话\" maxlength=\"200\"></div>";
    var actions = sheet.querySelector(".sheet-actions");
    sheet.insertBefore(box, actions);
    $("mp-http").value = cfg.httpBase || "";
    $("mp-ws").value = cfg.wsBase || "";
  }

  function readMpFields() {
    var http = ($("mp-http") && $("mp-http").value || "").trim();
    var ws = ($("mp-ws") && $("mp-ws").value || "").trim();
    var text = ($("mp-text") && $("mp-text").value || "").trim();
    return { http: http, ws: ws, text: text };
  }

  function bootMp(act) {
    var http = ($("mp-http") && $("mp-http").value || "").trim();
    var ws = ($("mp-ws") && $("mp-ws").value || "").trim();
    var text = ($("mp-text") && $("mp-text").value || "").trim();
    function show(msg) {
      draft.mpNote = msg;
      renderBoot();
      if ($("mp-http")) $("mp-http").value = http;
      if ($("mp-ws")) $("mp-ws").value = ws;
      if ($("mp-text")) $("mp-text").value = text;
    }
    if (!http && !ws) { show(JH.OFFLINE_MESSAGE); return; }
    if (http && !/^https?:\/\//i.test(http)) { show("HTTP 地址要以 http:// 或 https:// 开头。"); return; }
    if (ws && !/^wss?:\/\//i.test(ws)) { show("WebSocket 地址要以 ws:// 或 wss:// 开头。"); return; }
    JH.saveNetConfig({ httpBase: http, wsBase: ws });
    if (act === "chat" || act === "match") {
      var job = act === "match" ? JH.net.matchmake("spar") : JH.net.chat(text || "有人在江湖路上。", "gate");
      job.then(function (res) { show(res.message || JH.OFFLINE_MESSAGE); });
      return;
    }
    show("正在试连…");
    JH.net.tryConnect({ name: draft.name, sect: draft.sect, gender: draft.gender }).then(function (res) {
      draft.mode = res.ok ? "online" : "local";
      show(res.message || JH.OFFLINE_MESSAGE);
    });
  }

  function mpAct(act) {
    if (act === "local") {
      if (state) state.mode = "local";
      draft.mode = "local";
      JH.net.disconnect();
      hideModal();
      if (state) { commit(); renderAll(); }
      toast("继续单人。进度在这台设备上。");
      return;
    }
    var fields = readMpFields();
    if (act === "try") {
      if (!fields.http && !fields.ws) {
        showMp();
        var note = $("sheet").querySelector("p");
        if (note) note.textContent = JH.OFFLINE_MESSAGE;
        return;
      }
      if (fields.http && !/^https?:\/\//i.test(fields.http)) { toast("HTTP 地址要以 http:// 或 https:// 开头。"); return; }
      if (fields.ws && !/^wss?:\/\//i.test(fields.ws)) { toast("WebSocket 地址要以 ws:// 或 wss:// 开头。"); return; }
      JH.saveNetConfig({ httpBase: fields.http, wsBase: fields.ws });
      toast("正在试连…");
      JH.net.tryConnect(state || { name: draft.name, sect: draft.sect, gender: draft.gender }).then(function (res) {
        if (state && res.ok) state.mode = "online";
        draft.mode = res.ok ? "online" : "local";
        syncWarned = false;
        showMp();
        var ps = $("sheet").querySelectorAll("p");
        if (ps[0]) ps[0].textContent = res.message || JH.OFFLINE_MESSAGE;
        if (res.ok && state) commit("presence");
      });
      return;
    }
    if (!JH.isNetConfigured() && !fields.http) {
      showMp();
      var p0 = $("sheet").querySelector("p");
      if (p0) p0.textContent = JH.OFFLINE_MESSAGE;
      return;
    }
    if (fields.http || fields.ws) JH.saveNetConfig({ httpBase: fields.http, wsBase: fields.ws });
    var talk = fields.text || "有人在江湖路上。";
    var job = act === "mail" ? JH.net.mail("sect", talk) : act === "match" ? JH.net.matchmake("spar") : JH.net.chat(talk, state ? state.place : "gate");
    job.then(function (res) {
      showMp();
      var ps = $("sheet").querySelectorAll("p");
      if (ps[0]) ps[0].textContent = res.message || JH.OFFLINE_MESSAGE;
    });
  }

  function randomName() {
    var sur = "陆沈江顾叶周林白苏陈谢赵韩".split("");
    var given = draft.gender === "female"
      ? ["晚晴", "疏影", "照雪", "清婉", "听澜", "微雨", "宁秋", "疏桐"]
      : ["衡", "青崖", "晚舟", "无咎", "行止", "寒川", "明川", "疏狂"];
    draft.name = sur[Math.floor(Math.random() * sur.length)] + given[Math.floor(Math.random() * given.length)];
  }

  function renderBoot() {
    var boot = $("boot");
    boot.classList.remove("hidden");
    $("main").setAttribute("hidden", "");
    var tabs = document.querySelector(".tabs");
    if (tabs) tabs.setAttribute("hidden", "");
    if (draft.step === "mode") {
      boot.innerHTML =
        "<h1>江湖路</h1><p class=\"boot-lead\">一个人走，或把位子留给以后的同道。进度存在这台设备上。</p>" +
        "<div class=\"boot-scroll\">" +
        "<button class=\"btn btn-ink mode-card\" type=\"button\" data-mode=\"local\">独行江湖<span class=\"sub\">单人。打怪、修炼、存档，都不需要服务器。</span></button>" +
        "<button class=\"btn mode-card\" type=\"button\" data-mode=\"online\">同入江湖<span class=\"sub\">多人接口已预留。没接上服务器时，会明白告诉你。</span></button>" +
        "</div><p class=\"fineprint\">协议第 " + JH.CONTRACT.protocol + " 版 · HTTP " + JH.CONTRACT.ports.http + " · WebSocket " + JH.CONTRACT.ports.ws + "</p>";
      return;
    }
    if (draft.step === "mp") {
      var cfg = JH.loadNetConfig();
      boot.innerHTML =
        "<h1>同入江湖</h1><p class=\"boot-lead\" id=\"mp-lead\"></p>" +
        "<div class=\"boot-scroll\">" +
        "<div class=\"field\"><label>HTTP 接口</label><input id=\"mp-http\" placeholder=\"" + esc(JH.devHttpDefault()) + "\"></div>" +
        "<div class=\"field\"><label>WebSocket</label><input id=\"mp-ws\" placeholder=\"" + esc(JH.devWsDefault()) + "\"></div>" +
        "<div class=\"field\"><label>传讯</label><input id=\"mp-text\" maxlength=\"200\" placeholder=\"写给同道的一句话\"></div>" +
        "<div class=\"btn-row\"><button class=\"btn btn-ink\" type=\"button\" id=\"mp-try\">保存并试连</button></div>" +
        "<div class=\"btn-row\"><button class=\"btn\" type=\"button\" id=\"mp-chat\">送出传讯</button><button class=\"btn\" type=\"button\" id=\"mp-match\">寻人同修</button></div>" +
        "</div><div class=\"boot-foot\"><button class=\"btn btn-ghost\" type=\"button\" id=\"mp-solo\">先去起名，单人游玩</button>" +
        "<p class=\"fineprint\">协议第 " + JH.CONTRACT.protocol + " 版 · 端口 " + JH.CONTRACT.ports.http + " / " + JH.CONTRACT.ports.ws + "</p></div>";
      $("mp-lead").textContent = draft.mpNote || JH.OFFLINE_MESSAGE;
      $("mp-http").value = cfg.httpBase || "";
      $("mp-ws").value = cfg.wsBase || "";
      return;
    }
    if (draft.step === "name") {
      boot.innerHTML =
        "<h1>起名</h1><p class=\"boot-lead\">先起一个名字。门派要自己挣，开局拜不进去。</p>" +
        "<div class=\"boot-scroll\"><div class=\"field\"><label>姓名</label><input id=\"name-input\" maxlength=\"8\" placeholder=\"比如陆衡\"></div>" +
        "<div class=\"gender\"><button class=\"btn" + (draft.gender === "male" ? " on" : "") + "\" type=\"button\" data-gender=\"male\">男</button>" +
        "<button class=\"btn" + (draft.gender === "female" ? " on" : "") + "\" type=\"button\" data-gender=\"female\">女</button></div>" +
        "<div class=\"btn-row\"><button class=\"btn btn-ghost\" type=\"button\" id=\"btn-random\">随缘</button></div></div>" +
        "<div class=\"boot-foot\"><button class=\"btn btn-ink\" type=\"button\" id=\"btn-start\">确认姓名</button>" +
        "<p class=\"hint\">你还是白身。名字定了，先听这一世从哪一脚迈出去。</p></div>";
      $("name-input").value = draft.name;
      return;
    }
    if (draft.step === "tale") {
      var pages = talePages(draft.name, draft.gender);
      var page = pages[draft.tale] || pages[0];
      var last = draft.tale >= pages.length - 1;
      var paras = page.paragraphs.map(function (p) { return "<p>" + esc(p) + "</p>"; }).join("");
      boot.innerHTML =
        "<div class=\"tale-mark\">" + esc(page.kicker) + " · " + (draft.tale + 1) + " / " + pages.length + "</div>" +
        "<h1 class=\"tale-title\">" + esc(page.title) + "</h1>" +
        "<div class=\"boot-scroll tale\">" + paras + "</div>" +
        "<div class=\"boot-foot\"><button class=\"btn btn-ink\" type=\"button\" id=\"btn-tale\">" + (last ? "踏入青石镇" : "继续") + "</button></div>";
    }
  }

  function talePages(name, gender) {
    var ta = gender === "female" ? "她" : "他";
    var youth = gender === "female" ? "少女" : "少年";
    return [
      {
        kicker: "序",
        title: "起风",
        paragraphs: [
          name + "顺着官道往南走，踏进青石镇。风从镇北的山道压下来，有铁腥，也有药铺的苦味。",
          youth + "是散人。白身，没有门派，没有师父，没有信物。腰间一柄粗铁刀，怀里两瓶金创药。路边还捡来一份机缘：续命丹、养气玉或手沉，三样里只能留一样。",
          "这一世有三样要攒的东西，各管各的：经验攒满就升级，气血内力跟着长；潜能用来把武功往上提层；熟练分拳脚、兵器、轻功、内功，练得越多越顺手。谁也替不了谁。"
        ]
      },
      {
        kicker: "序",
        title: "各处的门",
        paragraphs: [
          "门不在同一条路上。云游帮在青石镇的市集里。禅武院在镇北更远的山路上，金顶庵在镇南。清微和剑岳是两座山。碧屿要坐船。毒沼在荒原西，烈火在禁地边上。还有两处，路口没有牌子。",
          "守门人只认门槛。不够格可以在门外看，不能拜进去。结了仇的门，不会当你是过路的。各路人马各有旧账。你不是天命主角，只是闯进局里的外人。可以仗义，可以贪利，可以做小人，也可以一走了之。"
        ]
      },
      {
        kicker: "序",
        title: name,
        paragraphs: [
          "青石镇清晨有人扫石阶，黄昏茶棚收桌子。夜里铺门紧闭，只剩客栈一盏灯，和西市深处一下一下的砸掌声。药铺、铁匠铺、客栈挨在一起。",
          name + "在镇口停了停。这一世还没有师父。" + ta + "先落脚。若在路上被打死、走火，或遭了暗算，这一世便作罢，进度不留，唯有重生再起。"
        ]
      }
    ];
  }

  function openTale() {
    var input = $("name-input");
    if (input) draft.name = input.value;
    var name = (draft.name || "").trim();
    if (!name || name.length > 8) {
      toast("先起一个一到八字的名字。");
      draft.step = "name";
      renderBoot();
      return;
    }
    draft.name = name;
    draft.tale = 0;
    draft.step = "tale";
    renderBoot();
  }

  function advanceTale() {
    var pages = talePages(draft.name, draft.gender);
    if ((draft.tale || 0) < pages.length - 1) {
      draft.tale += 1;
      renderBoot();
      return;
    }
    beginGame();
  }

  function renderJoinList() {
    var id = JH.placeSect && JH.placeSect(state.place);
    if (!id || !JH.SECTS[id]) {
      showSheet({
        kicker: "拜师",
        title: "十派的门",
        paragraphs: [
          "门和门槛都在下面。数字是初入的门槛，已入一门再改投，各项还要再高一点。",
          "云游帮——青石镇西市敞院。力量 11、拳脚熟练 12。",
          "禅武院——镇北山路尽头。力量 12、根骨 11、拳脚熟练 16。",
          "清微观——官道东北东岭。悟性 13、心性 12、内功熟练 16、兵器熟练 12。",
          "剑岳门——北坡东边崖上。身法 12、悟性 12、兵器熟练 26。",
          "幽陵派——苍莽林背阴的坡里，路口没牌子，要自己找。身法 13、心性 12、轻功熟练 20。",
          "碧屿居——清溪或北渡摇船。悟性 15、内功熟练 18。",
          "云鹤谷——谷口雾不散，不入名录，要自己找或有人带。身法 13、心性 13、轻功熟练 16、内功熟练 12。",
          "金顶庵——镇南土路尽头。心性 15、兵器熟练 18、声望 6。",
          "毒沼宗——雁门荒原西北。悟性 11、内功熟练 8，还要过试炼「沼边毒虫」。",
          "烈火教——禁地外围西侧。力量 12、心性 9，还要过试炼「外坛弟子」。",
          "云鹤谷和幽陵派不写在任何帖上。你得自己找到，或有人带你去。"
        ],
        buttons: [{ id: "ok", label: "知道了", primary: true }],
        onAct: function () { hideModal(); }
      });
      return;
    }
    var sect = JH.SECTS[id];
    var req = JH.JOIN[id] || { blurb: "门槛未定。" };
    var check = JH.joinCheck(state, id);
    var stance = JH.doorStance ? JH.doorStance(state, id) : null;
    var paras = [sect.gateDesc, req.blurb + (req.trial ? " 试炼：" + req.trialName + "。" : "")];
    if (stance && stance.line) paras.push(stance.line);
    paras.push(check.ok ? "门槛你够了。" : check.missing.join("；"));
    var buttons = [{ id: "close", label: "离开" }];
    if (check.ok && !(stance && stance.block)) buttons.unshift({ id: "do-join", label: "请求拜师", primary: true });
    showSheet({
      kicker: "门槛",
      title: sect.name,
      paragraphs: paras,
      buttons: buttons,
      onAct: function (act) {
        hideModal();
        if (act !== "do-join") return;
        var did = JH.joinSect(state, id);
        toast(did.text);
        if (!did.ok) return;
        commit();
        showTab("sect");
        renderAll();
        var way = JH.SECT_WAY && JH.SECT_WAY[state.sect];
        if (!way) { maybeLife("join"); return; }
        showSheet({
          kicker: "拜师",
          title: JH.SECTS[state.sect].name,
          paragraphs: [way.rite, "门规 · " + way.rule],
          buttons: [{ id: "ok", label: "记下了", primary: true }],
          onAct: function () { hideModal(); maybeLife("join"); }
        });
      }
    });
  }

  function showDeath(confirming) {
    if (!state || !state.epitaph) return;
    var ep = state.epitaph;
    var box = $("death");
    var body = "<h1>身死</h1><p class=\"boot-lead\">" + esc(ep.name) + " · " + esc(ep.sectName) + "</p>" +
      "<p class=\"prose\">" + esc(ep.realmName) + " · " + ep.level + " 级</p>" +
      "<p class=\"prose\">死于" + esc(ep.killer) + "。</p>" +
      "<p class=\"hint\">这一世就此作罢，进度不留。活着时导出过的存档没有作废：重生起名之后，可以在人物页用「导入存档」把它找回来。这页上没有入口。</p>";
    if (!confirming) {
      body += "<div class=\"boot-foot\"><button class=\"btn btn-cinnabar\" type=\"button\" id=\"btn-rebirth\">重生</button></div>";
    } else {
      body += "<p class=\"prose\">确定抹去这一世，从起名重新开始？</p>" +
        "<div class=\"boot-foot\"><button class=\"btn btn-cinnabar\" type=\"button\" id=\"btn-rebirth-yes\">确定重生</button>" +
        "<button class=\"btn btn-ghost\" type=\"button\" id=\"btn-rebirth-no\">再看一眼</button></div>";
    }
    box.innerHTML = body;
    box.classList.remove("hidden");
    $("battle").classList.remove("show");
    $("boot").classList.add("hidden");
    hideModal();
  }

  function rebirth() {
    if (session) session.clear();
    stopAuto();
    battle = null;
    state = null;
    deathConfirm = false;
    $("death").classList.add("hidden");
    $("battle").classList.remove("show");
    draft = { mode: "local", name: "", gender: "male", sect: "", step: "name", mpNote: "", look: "yunyou" };
    renderBoot();
  }

  function beginGame() {
    var name = (draft.name || "").trim();
    if (!name || name.length > 8) { toast("先起一个一到八字的名字。"); draft.step = "name"; renderBoot(); return; }
    state = JH.newGame({ name: name, gender: draft.gender, sect: draft.sect, mode: draft.mode });
    if (draft.mode === "online" && JH.isNetConfigured()) {
      JH.net.tryConnect(state).then(function (res) {
        if (!res.ok) {
          state.mode = "local";
          toast(res.message || JH.OFFLINE_MESSAGE);
        } else toast(res.message);
        commit("presence");
      });
    }
    revealPlay();
    showTab("world");
    renderAll();
    commit("presence");
    if (!state.flags.boon) showOffers(JH.starterOffers(), "路边的机缘", "续命丹、养气玉、手沉，三样里留一样。", true);
  }

  function exportSave() {
    var blob = new Blob([session.exportText(state)], { type: "application/json" });
    var a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "jianghu-lu-save.json";
    a.click();
    URL.revokeObjectURL(a.href);
    toast("存档已导出。");
  }

  function wire() {
    document.addEventListener("click", function (e) {
      var acted = e.target.closest("[data-act]");
      if (acted && modalState && modalState.onAct) {
        e.preventDefault();
        modalState.onAct(acted.dataset.act);
        return;
      }
      if (e.target.id === "modal" && $("modal").dataset.lock !== "1") { hideModal(); return; }
      if (e.target.id === "toast-x") {
        $("toast").classList.remove("show");
        clearTimeout(toastTimer);
        return;
      }

      var mode = e.target.closest("[data-mode]");
      if (mode && !state) {
        if (mode.dataset.mode === "online") { draft.step = "mp"; draft.mpNote = JH.OFFLINE_MESSAGE; renderBoot(); return; }
        draft.mode = "local";
        draft.step = "name";
        renderBoot();
        return;
      }
      var gender = e.target.closest("[data-gender]");
      if (gender && !state) {
        draft.gender = gender.dataset.gender;
        var input = $("name-input");
        if (input) draft.name = input.value;
        renderBoot();
        return;
      }
      if (e.target.id === "mp-solo") {
        draft.mode = "local";
        draft.step = "name";
        renderBoot();
        return;
      }
      if (e.target.id === "mp-try" || e.target.id === "mp-chat" || e.target.id === "mp-match") {
        bootMp(e.target.id === "mp-try" ? "try" : e.target.id === "mp-match" ? "match" : "chat");
        return;
      }
      if (e.target.id === "btn-random") { randomName(); renderBoot(); return; }
      if (e.target.id === "btn-to-sect") {
        draft.name = $("name-input") ? $("name-input").value : draft.name;
        if (!(draft.name || "").trim()) { toast("先起一个名字。"); return; }
        draft.step = "sect";
        renderBoot();
        return;
      }
      var sectBtn = e.target.closest("[data-sect]");
      if (sectBtn && !state) { draft.sect = sectBtn.dataset.sect; renderBoot(); return; }
      if (e.target.id === "btn-rebirth") { showDeath(true); return; }
      if (e.target.id === "btn-rebirth-no") { showDeath(false); return; }
      if (e.target.id === "btn-rebirth-yes") { rebirth(); return; }
      if (state && state.dead) return;

      if (e.target.id === "btn-continue") {
        revealPlay();
        showTab("world");
        renderAll();
        return;
      }
      if (e.target.id === "btn-fresh") {
        session.clear();
        state = null;
        battle = null;
        revealPlay();
        renderBoot();
        return;
      }
      if (e.target.id === "btn-start") { openTale(); return; }
      if (e.target.id === "btn-tale") { advanceTale(); return; }
      if (e.target.id === "btn-join-close") { $("boot").classList.add("hidden"); return; }
      if (e.target.id === "btn-join-do") {
        var joined = JH.joinSect(state, draft.look);
        toast(joined.text);
        if (joined.ok) {
          $("boot").classList.add("hidden");
          commit();
          showTab("sect");
          renderAll();
          var way = JH.SECT_WAY && JH.SECT_WAY[state.sect];
          if (way) {
            showSheet({
              kicker: "拜师",
              title: JH.SECTS[state.sect].name,
              paragraphs: [way.rite, "门规 · " + way.rule],
              buttons: [{ id: "ok", label: "记下了", primary: true }],
              onAct: function () {
                hideModal();
                maybeLife("join");
              }
            });
          } else maybeLife("join");
        } else renderJoinList();
        return;
      }
      var pick = e.target.closest("[data-join-pick]");
      if (pick && state) { draft.look = pick.dataset.joinPick; renderJoinList(); return; }

      if (!state) return;
      var tabBtn = e.target.closest(".tab");
      if (tabBtn && !$("battle").classList.contains("show")) { showTab(tabBtn.dataset.tab); return; }

      var mapBtn = e.target.closest("[data-map]");
      if (mapBtn) { showMap(); return; }
      var go = e.target.closest("[data-go]");
      if (go) {
        var moved = JH.travel(state, go.dataset.go);
        if (!moved.ok) { toast(moved.text || "走不过去。"); return; }
        var arrived = [moved.dawn, moved.warn].filter(Boolean).join("");
        if (arrived) toast(arrived);
        commit("presence");
        renderAll();
        $("main").scrollTop = 0;
        var tags = (JH.PLACES[state.place] && JH.PLACES[state.place].tags) || [];
        maybeLife(tags.indexOf("town") >= 0 ? "town" : "travel");
        return;
      }
      var fight = e.target.closest("[data-fight]");
      if (fight) {
        var fid = fight.dataset.fight;
        if (JH.foeStatus && JH.foeStatus(state, fid)) {
          toast(JH.foeAwayText(state, fid));
          return;
        }
        var named = JH.MONSTERS[fid];
        if (named && named.tags && named.tags.indexOf("named") >= 0 && !fight.dataset.quest) {
          openNamed(fid);
          return;
        }
        var foe = JH.MONSTERS[fid];
        showSheet({
          kicker: "动手之前",
          title: foe ? foe.name : "对手",
          paragraphs: [
            (foe ? JH.monsterTell(foe) : "") + "（" + (foe ? JH.monsterMark(foe) : "可战") + " · " + (foe ? foe.level : "?") + " 级，你 " + state.level + " 级）",
            "要动手吗？打赢了有经验和铜钱，打输了会死。"
          ],
          buttons: [{ id: "fight", label: "打", primary: true }, { id: "leave", label: "离开" }],
          onAct: function (id) {
            hideModal();
            if (id === "fight") startFight(fid, { quest: fight.dataset.quest || "" });
          }
        });
        return;
      }
      var realmBtn = e.target.closest("[data-realm]");
      if (realmBtn) { openRealm(realmBtn.dataset.realm); return; }
      var siteBtn = e.target.closest("[data-site]");
      if (siteBtn) {
        var seen = JH.survey(state, siteBtn.dataset.site);
        toast(seen.text);
        commit("inventory");
        renderAll();
        return;
      }
      if (e.target.closest("[data-explore]")) {
        var ex = JH.explore(state);
        if (ex.type === "fight") {
          toast(ex.text);
          startFight(ex.monsterId);
        } else {
          toast(ex.text);
          commit("inventory");
          renderAll();
        }
        return;
      }
      var npc = e.target.closest("[data-npc]");
      if (npc) {
        var npcId = npc.dataset.npc;
        var openNpc = function () {
          if (JH.noteSeen) JH.noteSeen(state, npcId);
          showNpc(npcId);
        };
        if (!maybeLife("talk", openNpc)) openNpc();
        return;
      }
      var ail = e.target.closest("[data-ail]");
      if (ail) {
        var ailText = JH.AILMENT_TEXT && JH.AILMENT_TEXT[ail.dataset.ail];
        if (ail.dataset.ail === "伤势" && state.status.injury > 0) {
          ailText = "这是打出来的暗伤，不是结局。余伤 ×" + state.status.injury + " 处，气血上限 −14%。住店、喝热汤、请师父看伤各消一处，药铺花 22 文一次清掉，疗伤散也一次清完。";
        }
        if (ailText) {
          showSheet({
            kicker: "身上",
            title: ail.dataset.ail,
            paragraphs: [ailText],
            buttons: [{ id: "ok", label: "知道了", primary: true }],
            onAct: function () { hideModal(); }
          });
        }
        return;
      }
      if (e.target.closest("[data-joinlist]") || e.target.id === "btn-joinlist") { renderJoinList(); return; }
      var traceBtn = e.target.closest("[data-trace]");
      if (traceBtn) {
        var traced = JH.followTrace(state, traceBtn.dataset.trace);
        toast(traced.text);
        commit("presence");
        renderAll();
        return;
      }
      var gateBtn = e.target.closest("[data-gate]");
      if (gateBtn) {
        state.visiting = gateBtn.dataset.gate;
        var entered = JH.travel(state, "gate");
        if (entered.warn) toast(entered.warn);
        commit("presence");
        renderAll();
        maybeLife("travel");
        return;
      }
      var trialBtn = e.target.closest("[data-trial]");
      if (trialBtn) {
        state.pendingTrial = trialBtn.dataset.trial;
        var trialId = JH.JOIN[state.pendingTrial].trial;
        startFight(trialId, { noEvent: true });
        return;
      }
      var joinBtn = e.target.closest("[data-join]");
      if (joinBtn) {
        var did = JH.joinSect(state, joinBtn.dataset.join);
        toast(did.text);
        if (did.ok) { commit(); renderAll(); }
        return;
      }

      if (e.target.closest("#btn-portrait")) { showStages(); return; }
      var slot = e.target.closest("[data-slot]");
      if (slot && state.equip[slot.dataset.slot]) {
        showItem(state.equip[slot.dataset.slot]);
        return;
      }
      if (e.target.id === "btn-export") { if (!state.dead) exportSave(); return; }
      if (e.target.id === "btn-import") { $("import-file").click(); return; }
      if (e.target.id === "btn-mp" || e.target.id === "btn-mp-sect") { showMp(); return; }
      if (e.target.id === "btn-reset") {
        showSheet({
          title: "另起炉灶",
          paragraphs: ["当前人物会从这台设备上抹掉。导出过的 JSON 还在你自己手里。"],
          buttons: [{ id: "yes", label: "确定重来", primary: true }, { id: "no", label: "取消" }],
          onAct: function (a) {
            hideModal();
            if (a !== "yes") return;
            session.clear();
            JH.net.disconnect();
            state = null;
            battle = null;
            draft = { mode: "local", name: "", gender: "male", sect: "chanwu", step: "mode" };
            renderBoot();
          }
        });
        return;
      }
      var item = e.target.closest("[data-item]");
      if (item) { showItem(item.dataset.item); return; }

      if (e.target.id === "btn-train") { doPractice(); return; }
      if (e.target.id === "btn-advance" || e.target.id === "btn-shortcut") {
        var adv = JH.advance(state, e.target.id === "btn-shortcut");
        previewStage = null;
        commit();
        renderAll();
        if (adv.ok && adv.passage) {
          showSheet({
            kicker: "进境",
            title: adv.realmName,
            paragraphs: [adv.passage, adv.sits],
            buttons: [{ id: "ok", label: "记下了", primary: true }],
            onAct: function () { hideModal(); }
          });
        } else toast(adv.text);
        return;
      }
      if (e.target.id === "btn-pages") {
        var comb = JH.combinePages(state);
        toast(comb.text);
        commit("inventory");
        renderAll();
        return;
      }
      var up = e.target.closest("[data-up]");
      if (up) {
        var u = JH.upgradeSkill(state, up.dataset.up);
        toast(u.text || u.reason);
        commit();
        renderAll();
        return;
      }
      var learn = e.target.closest("[data-learn]");
      if (learn) {
        var ln = JH.learnSkill(state, learn.dataset.learn);
        toast(ln.text || ln.reason);
        commit();
        renderAll();
        return;
      }
      var active = e.target.closest("[data-active]");
      if (active) {
        state.activeSkill = active.dataset.active;
        toast("应敌时优先运" + JH.SKILLS[state.activeSkill].name + "。");
        commit();
        renderAll();
        return;
      }

      if (e.target.id === "btn-atk") { act("atk"); return; }
      if (e.target.id === "btn-skill") { act("skill"); return; }
      if (e.target.id === "btn-item") { openItemPicker(); return; }
      if (e.target.id === "btn-flee") {
        if (!battle || battle.over) return;
        var fled = JH.tryFlee(state, battle);
        fled.lines.forEach(function (line) { appendLog(line, fled.ok ? "sys" : ""); });
        if (fled.ok) {
          stopAuto();
          state.pendingTrial = null;
          if (JH.markFoeFought) JH.markFoeFought(state, battle.monsterId, false);
          battle.over = "flee";
          renderBattleActions();
          commit("combat-resolve", { monsterId: battle.monsterId, result: "flee", exp: 0, drops: [] });
        } else {
          var graze = Math.max(1, battle.level | 0);
          state.hp -= graze;
          appendLog("没能脱身，对方顺手带了你一下。（-" + graze + "）");
          renderBattleBars();
          if (state.hp <= 0) onLose();
        }
        return;
      }
      if (e.target.id === "btn-auto") { toggleAuto(); return; }
      if (e.target.id === "btn-leave") { closeBattle(); return; }
    });

    $("import-file").addEventListener("change", function (e) {
      var file = e.target.files && e.target.files[0];
      e.target.value = "";
      if (!file) return;
      var reader = new FileReader();
      reader.onload = function () {
        var res = session.importText(String(reader.result || ""));
        if (!res.ok) { toast(res.error || "这份文件不像是本游戏的存档。"); return; }
        state = res.state;
        previewStage = null;
        $("boot").classList.add("hidden");
        if (battle) { stopAuto(); battle = null; $("battle").classList.remove("show"); }
        if (state.dead) { showDeath(false); toast("这份存档里的人已经不在了。"); return; }
        showTab("char");
        renderAll();
        toast("存档已导入。");
      };
      reader.readAsText(file);
    });

    var nameBox = document.body;
    nameBox.addEventListener("input", function (e) {
      if (e.target.id === "name-input") draft.name = e.target.value;
    });
  }

  function revealPlay() {
    $("main").removeAttribute("hidden");
    var tabs = document.querySelector(".tabs");
    if (tabs) tabs.removeAttribute("hidden");
    $("boot").classList.add("hidden");
  }

  function showContinue() {
    $("main").setAttribute("hidden", "");
    var tabs = document.querySelector(".tabs");
    if (tabs) tabs.setAttribute("hidden", "");
    $("boot").classList.remove("hidden");
    $("boot").innerHTML =
      "<h1>江湖路</h1><p class=\"boot-lead\">" + esc(state.name) + "还在路上。</p>" +
      "<p class=\"hint\">可以接着这一世，也可以另起炉灶。另起会清掉本机这份进度。</p>" +
      "<div class=\"boot-foot\"><button class=\"btn btn-ink\" type=\"button\" id=\"btn-continue\">继续</button>" +
      "<button class=\"btn\" type=\"button\" id=\"btn-fresh\">新开一生</button></div>";
  }

  function init() {
    session = JH.createSession();
    try {
      if (location.search.indexOf("reset=1") >= 0) session.clear();
    } catch (e) {}
    state = session.load();
    wire();
    if (!state) renderBoot();
    else if (state.dead) showDeath(false);
    else showContinue();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
