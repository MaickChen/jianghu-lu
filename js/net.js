var JH = globalThis.JH || (globalThis.JH = {});

/**
 * All future online calls go through this module.
 * When httpBase is empty, every method resolves with OFFLINE and the Chinese
 * reserved-mode message. Nothing here is allowed to change combat math.
 *
 * @typedef {Object} NetResult
 * @property {boolean} ok
 * @property {string} [code]
 * @property {string} [message]
 * @property {boolean} [stub]
 * @property {number} [protocol]
 * @property {Object} [body]
 */

JH.net = {
  sessionId: null,
  playerId: null,
  stub: false,
  socket: null,
  heartbeatTimer: null,
  lastTicket: null,
  lastStatus: null
};

function rid() {
  return "r" + Date.now().toString(36) + Math.floor(Math.random() * 1e6).toString(36);
}

function offlineResult() {
  return {
    ok: false,
    code: "OFFLINE",
    message: JH.OFFLINE_MESSAGE,
    protocol: JH.CONTRACT.protocol,
    stub: false,
    body: null
  };
}

function badUrl(kind) {
  return {
    ok: false,
    code: "BAD_URL",
    message: kind === "ws" ? "WebSocket 地址要以 ws:// 或 wss:// 开头。" : "HTTP 地址要以 http:// 或 https:// 开头。",
    protocol: JH.CONTRACT.protocol
  };
}

function remember(result) {
  JH.net.lastStatus = result;
  return result;
}

JH.net.isConfigured = function () { return JH.isNetConfigured(); };

function request(endpointId, body, query) {
  var cfg = JH.loadNetConfig();
  if (!cfg.httpBase) return Promise.resolve(remember(offlineResult()));
  if (!/^https?:\/\//i.test(cfg.httpBase)) return Promise.resolve(remember(badUrl("http")));
  var ep = JH.endpoint(endpointId);
  if (!ep) return Promise.resolve(remember({ ok: false, code: "UNKNOWN", message: "客户端没有这个接口。" }));
  var url = cfg.httpBase + ep.path;
  if (query) {
    var q = new URLSearchParams();
    Object.keys(query).forEach(function (k) {
      if (query[k] != null && query[k] !== "") q.set(k, String(query[k]));
    });
    var qs = q.toString();
    if (qs) url += "?" + qs;
  }
  var payload = {
    protocol: JH.CONTRACT.protocol,
    requestId: rid(),
    sentAt: Date.now(),
    body: body || {}
  };
  var ctrl = typeof AbortController !== "undefined" ? new AbortController() : null;
  var timer = ctrl ? setTimeout(function () { ctrl.abort(); }, 4000) : null;
  var init = {
    method: ep.method,
    headers: { "Content-Type": "application/json" }
  };
  if (ep.method !== "GET") init.body = JSON.stringify(payload);
  if (ctrl) init.signal = ctrl.signal;
  return fetch(url, init).then(function (res) {
    return res.json().catch(function () { return {}; }).then(function (data) {
      if (data && data.protocol && data.protocol !== JH.CONTRACT.protocol) {
        return remember({ ok: false, code: "PROTOCOL", message: "服务器协议版本与客户端不一致。", protocol: data.protocol, body: data.body || null });
      }
      var err = data && data.error;
      var errMsg = err && typeof err === "object" ? err.message : (typeof err === "string" ? err : "");
      var errCode = err && typeof err === "object" ? err.code : (data && data.code);
      if (!res.ok || (data && data.ok === false)) {
        return remember({
          ok: false,
          code: errCode || "HTTP",
          message: errMsg || "服务器没有接受这次请求。",
          stub: !!(data && data.stub),
          protocol: data && data.protocol,
          body: data && data.body
        });
      }
      if (data && data.body && data.body.sessionId) JH.net.sessionId = data.body.sessionId;
      if (data && data.body && data.body.playerId) JH.net.playerId = data.body.playerId;
      if (data && data.stub) JH.net.stub = true;
      var message = data && data.stub
        ? "已连上预留接口。对局仍在本地结算，服务器只作占位。"
        : "服务器已应答。当前仍由本地结算。";
      return remember({ ok: true, stub: !(data && data.stub === false), message: message, protocol: data && data.protocol, body: (data && data.body) || {} });
    });
  }).catch(function () {
    return remember({ ok: false, code: "NETWORK", message: "连不上服务器。进度已留在本机，联机接口没有应答。" });
  }).then(function (result) {
    if (timer) clearTimeout(timer);
    return result;
  });
}

JH.net.handshake = function (state) {
  var cfg = JH.loadNetConfig();
  if (!cfg.httpBase) return Promise.resolve(remember(offlineResult()));
  return request("handshake", {
    name: state && state.name || "",
    sect: state && state.sect || "",
    gender: state && state.gender || "",
    clientVersion: JH.CLIENT_VERSION
  }).then(function (res) {
    if (res.ok && res.body) {
      JH.net.sessionId = res.body.sessionId || JH.net.sessionId;
      JH.net.playerId = res.body.playerId || JH.net.playerId;
    }
    return res;
  });
};

JH.net.heartbeat = function () {
  if (!JH.net.sessionId) return Promise.resolve(offlineResult());
  return request("heartbeat", { sessionId: JH.net.sessionId });
};

JH.net.syncSnapshot = function (state) {
  if (!JH.net.sessionId) return Promise.resolve(offlineResult());
  return request("snapshot-put", { sessionId: JH.net.sessionId, state: state });
};

JH.net.pullSnapshot = function () {
  if (!JH.net.sessionId) return Promise.resolve(offlineResult());
  return request("snapshot-get", null, { sessionId: JH.net.sessionId });
};

JH.net.presence = function (state) {
  if (!JH.net.sessionId) return Promise.resolve(offlineResult());
  return request("presence", {
    sessionId: JH.net.sessionId,
    place: state.place,
    time: state.time,
    name: state.name
  });
};

JH.net.room = function (place) {
  if (!JH.net.sessionId) return Promise.resolve(offlineResult());
  return request("room", null, { sessionId: JH.net.sessionId, place: place || "" });
};

JH.net.startCombat = function (info) {
  if (!JH.net.sessionId) return Promise.resolve(offlineResult());
  return request("combat-start", {
    sessionId: JH.net.sessionId,
    monsterId: info.monsterId || "",
    place: info.place || "",
    level: info.level || 1
  }).then(function (res) {
    if (res.ok && res.body && res.body.combatId) JH.net.combatId = res.body.combatId;
    return res;
  });
};

JH.net.resolveCombat = function (info) {
  if (!JH.net.sessionId) return Promise.resolve(offlineResult());
  return request("combat-resolve", {
    sessionId: JH.net.sessionId,
    combatId: info.combatId || JH.net.combatId || "",
    monsterId: info.monsterId || "",
    result: info.result || "",
    exp: info.exp || 0,
    drops: info.drops || []
  });
};

JH.net.practice = function (info) {
  if (!JH.net.sessionId) return Promise.resolve(offlineResult());
  return request("practice", {
    sessionId: JH.net.sessionId,
    sect: info.sect || "",
    place: info.place || "",
    potentialGain: info.potentialGain || 0
  });
};

JH.net.chooseEvent = function (info) {
  if (!JH.net.sessionId) return Promise.resolve(offlineResult());
  return request("event-choose", {
    sessionId: JH.net.sessionId,
    eventId: info.eventId || "",
    choiceId: info.choiceId || "",
    place: info.place || ""
  });
};

JH.net.syncInventory = function (state, reason) {
  if (!JH.net.sessionId) return Promise.resolve(offlineResult());
  return request("inventory", {
    sessionId: JH.net.sessionId,
    bag: state.bag,
    equip: state.equip,
    reason: reason || "sync"
  });
};

JH.net.chat = function (text, place) {
  if (!JH.isNetConfigured()) return Promise.resolve(remember(offlineResult()));
  if (!JH.net.sessionId) return JH.net.handshake({ name: "", sect: "", gender: "" }).then(function (h) {
    if (!h.ok) return h;
    return JH.net.chat(text, place);
  });
  return request("chat", { sessionId: JH.net.sessionId, text: String(text || "").slice(0, 200), place: place || "" });
};

JH.net.mail = function (to, text) {
  if (!JH.isNetConfigured()) return Promise.resolve(remember(offlineResult()));
  if (!JH.net.sessionId) return JH.net.handshake({ name: "", sect: "", gender: "" }).then(function (h) {
    if (!h.ok) return h;
    return JH.net.mail(to, text);
  });
  return request("mail", { sessionId: JH.net.sessionId, to: to || "sect", text: String(text || "").slice(0, 400) });
};

JH.net.matchmake = function (mode) {
  if (!JH.isNetConfigured()) return Promise.resolve(remember(offlineResult()));
  if (!JH.net.sessionId) return JH.net.handshake({ name: "", sect: "", gender: "" }).then(function (h) {
    if (!h.ok) return h;
    return JH.net.matchmake(mode);
  });
  return request("match-queue", { sessionId: JH.net.sessionId, mode: mode || "spar" }).then(function (res) {
    if (res.ok && res.body && res.body.ticket) JH.net.lastTicket = res.body.ticket;
    return res;
  });
};

JH.net.cancelMatch = function () {
  if (!JH.isNetConfigured()) return Promise.resolve(remember(offlineResult()));
  return request("match-cancel", { sessionId: JH.net.sessionId, ticket: JH.net.lastTicket || "" });
};

JH.net.connectSocket = function () {
  var cfg = JH.loadNetConfig();
  if (!cfg.wsBase) return Promise.resolve(remember(offlineResult()));
  if (!/^wss?:\/\//i.test(cfg.wsBase)) return Promise.resolve(remember(badUrl("ws")));
  if (typeof WebSocket === "undefined") {
    return Promise.resolve(remember({ ok: false, code: "NO_WS", message: "这个环境没有 WebSocket。" }));
  }
  var url = cfg.wsBase + JH.CONTRACT.wsPath;
  return new Promise(function (resolve) {
    var done = false;
    var ws;
    try { ws = new WebSocket(url); } catch (e) {
      resolve(remember({ ok: false, code: "NETWORK", message: "WebSocket 连不上。HTTP 若已通，单人进度不受影响。" }));
      return;
    }
    var timer = setTimeout(function () {
      if (done) return;
      done = true;
      try { ws.close(); } catch (e2) {}
      resolve(remember({ ok: false, code: "NETWORK", message: "WebSocket 没有在限定时间内接通。" }));
    }, 4000);
    ws.onopen = function () {
      ws.send(JSON.stringify({
        protocol: JH.CONTRACT.protocol,
        type: "hello",
        sessionId: JH.net.sessionId || "",
        sentAt: Date.now()
      }));
    };
    ws.onmessage = function (ev) {
      if (done) return;
      var data = {};
      try { data = JSON.parse(ev.data); } catch (e3) { data = {}; }
      if (data.protocol && data.protocol !== JH.CONTRACT.protocol) {
        done = true;
        clearTimeout(timer);
        resolve(remember({ ok: false, code: "PROTOCOL", message: "WebSocket 协议版本不一致。" }));
        return;
      }
      if (data.type === "welcome" || data.type === "hello") {
        done = true;
        clearTimeout(timer);
        JH.net.socket = ws;
        resolve(remember({ ok: true, stub: !!data.stub, message: "WebSocket 已接通（占位）。", body: data }));
      }
    };
    ws.onerror = function () {
      if (done) return;
      done = true;
      clearTimeout(timer);
      resolve(remember({ ok: false, code: "NETWORK", message: "WebSocket 连不上。HTTP 若已通，单人进度不受影响。" }));
    };
  });
};

JH.net.disconnect = function () {
  if (JH.net.heartbeatTimer) {
    clearInterval(JH.net.heartbeatTimer);
    JH.net.heartbeatTimer = null;
  }
  if (JH.net.socket) {
    try { JH.net.socket.close(); } catch (e) {}
    JH.net.socket = null;
  }
};

JH.net.startHeartbeat = function () {
  if (JH.net.heartbeatTimer) clearInterval(JH.net.heartbeatTimer);
  JH.net.heartbeatTimer = setInterval(function () {
    if (JH.net.sessionId) JH.net.heartbeat();
    if (JH.net.socket && JH.net.socket.readyState === 1) {
      JH.net.socket.send(JSON.stringify({ protocol: JH.CONTRACT.protocol, type: "heartbeat", sessionId: JH.net.sessionId, sentAt: Date.now() }));
    }
  }, 20000);
};

JH.net.tryConnect = function (state) {
  JH.net.disconnect();
  JH.net.sessionId = null;
  if (!JH.isNetConfigured()) return Promise.resolve(remember(offlineResult()));
  return JH.net.handshake(state || {}).then(function (httpRes) {
    if (!httpRes.ok) return httpRes;
    return JH.net.connectSocket().then(function (wsRes) {
      JH.net.startHeartbeat();
      if (!wsRes.ok) {
        return {
          ok: true,
          stub: httpRes.stub,
          message: "HTTP 已接通，WebSocket 未接通。对局仍在本地。" + (wsRes.message || ""),
          body: httpRes.body
        };
      }
      return {
        ok: true,
        stub: !!(httpRes.stub || wsRes.stub),
        message: httpRes.stub ? "已连上桩服务。多人规则还没实装，这一局仍在你自己的设备上算。" : "服务器已握手。结算仍在本地，只是把进度同步过去。",
        body: httpRes.body
      };
    });
  });
};
