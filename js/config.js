var JH = globalThis.JH || (globalThis.JH = {});

/**
 * Single place for client network settings.
 * Static pages cannot read process.env. Override order:
 *   1. ?api=http://127.0.0.1:8787&ws=ws://127.0.0.1:8788
 *   2. localStorage key jianghu-lu-net-v1
 *   3. window.JIANGHU_SERVER = { httpBase, wsBase }
 * Empty httpBase means "not configured" — the game stays on the local adapter.
 * Dev defaults (fill them in the 同入江湖 panel, they are not auto-connected):
 *   http://127.0.0.1:8787
 *   ws://127.0.0.1:8788
 * Stub server env: JIANGHU_HTTP_PORT, JIANGHU_WS_PORT.
 */
JH.CLIENT_VERSION = "1.0.0";
JH.SAVE_KEY = "jianghu-lu-save-v1";
JH.NET_KEY = "jianghu-lu-net-v1";
JH.OFFLINE_MESSAGE = "联机尚未接入。多人模式已预留（HTTP " + JH.CONTRACT.ports.http + "、WebSocket " + JH.CONTRACT.ports.ws + "），当前没有配置服务器。";

function netBucket() {
  if (typeof localStorage !== "undefined") return localStorage;
  if (!globalThis.__jhMem) globalThis.__jhMem = new Map();
  var mem = globalThis.__jhMem;
  return {
    getItem: function (k) { return mem.has(k) ? mem.get(k) : null; },
    setItem: function (k, v) { mem.set(k, String(v)); },
    removeItem: function (k) { mem.delete(k); }
  };
}
JH.storageBucket = netBucket;

JH.loadNetConfig = function () {
  var cfg = {
    protocol: JH.CONTRACT.protocol,
    httpPort: JH.CONTRACT.ports.http,
    wsPort: JH.CONTRACT.ports.ws,
    httpBase: "",
    wsBase: ""
  };
  try {
    var saved = JSON.parse(netBucket().getItem(JH.NET_KEY) || "null");
    if (saved && typeof saved === "object") {
      if (typeof saved.httpBase === "string") cfg.httpBase = saved.httpBase.trim();
      if (typeof saved.wsBase === "string") cfg.wsBase = saved.wsBase.trim();
    }
  } catch (e) { /* ignore broken config */ }
  try {
    if (typeof location === "object" && location && location.search) {
      var q = new URLSearchParams(location.search);
      if (q.get("api")) cfg.httpBase = q.get("api").trim();
      if (q.get("ws")) cfg.wsBase = q.get("ws").trim();
    }
  } catch (e2) { /* no location */ }
  var injected = globalThis.JIANGHU_SERVER;
  if (injected && typeof injected === "object") {
    if (injected.httpBase) cfg.httpBase = String(injected.httpBase).trim();
    if (injected.wsBase) cfg.wsBase = String(injected.wsBase).trim();
  }
  cfg.httpBase = cfg.httpBase.replace(/\/$/, "");
  cfg.wsBase = cfg.wsBase.replace(/\/$/, "");
  return cfg;
};

JH.saveNetConfig = function (partial) {
  var cfg = JH.loadNetConfig();
  if (partial.httpBase != null) cfg.httpBase = String(partial.httpBase).trim().replace(/\/$/, "");
  if (partial.wsBase != null) cfg.wsBase = String(partial.wsBase).trim().replace(/\/$/, "");
  netBucket().setItem(JH.NET_KEY, JSON.stringify({ httpBase: cfg.httpBase, wsBase: cfg.wsBase }));
  return cfg;
};

JH.clearNetConfig = function () {
  netBucket().removeItem(JH.NET_KEY);
};

JH.isNetConfigured = function (cfg) {
  cfg = cfg || JH.loadNetConfig();
  return !!(cfg.httpBase || cfg.wsBase);
};

JH.devHttpDefault = function () {
  return "http://127.0.0.1:" + JH.CONTRACT.ports.http;
};
JH.devWsDefault = function () {
  return "ws://127.0.0.1:" + JH.CONTRACT.ports.ws;
};
