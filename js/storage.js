var JH = globalThis.JH || (globalThis.JH = {});

/**
 * Session adapter. Gameplay never touches localStorage or the network itself.
 * Local mode only writes the save key. Online mode also pushes the snapshot
 * and the matching reserved endpoint. Authority stays on this device.
 */
JH.createSession = function () {
  var bucket = JH.storageBucket();
  function readRaw() {
    try { return bucket.getItem(JH.SAVE_KEY); } catch (e) { return null; }
  }
  function writeRaw(text) {
    bucket.setItem(JH.SAVE_KEY, text);
  }
  return {
    modeOf: function (state) { return state && state.mode === "online" ? "online" : "local"; },
    load: function () {
      var raw = readRaw();
      if (!raw) return null;
      try {
        var data = JSON.parse(raw);
        var norm = JH.normalize(data);
        return norm.ok ? norm.state : null;
      } catch (e) { return null; }
    },
    exportText: function (state) {
      return JSON.stringify({
        game: "江湖路",
        version: 1,
        protocol: JH.CONTRACT.protocol,
        savedAt: new Date().toISOString(),
        state: state
      }, null, 2);
    },
    importText: function (text) {
      var data;
      try { data = JSON.parse(text); } catch (e) { return { ok: false, error: "这份文件读不出来。" }; }
      if (data && data.game && data.game !== "江湖路") return { ok: false, error: "这不是江湖路的存档。" };
      var norm = JH.normalize(data);
      if (!norm.ok) return norm;
      writeRaw(this.exportText(norm.state));
      return norm;
    },
    clear: function () {
      try { bucket.removeItem(JH.SAVE_KEY); } catch (e) {}
    },
    commit: function (state, reason, extra) {
      if (!state) return Promise.resolve({ ok: false, via: "local" });
      try { writeRaw(this.exportText(state)); } catch (e) {
        return Promise.resolve({ ok: false, via: "local", message: "本机存档写不进去。" });
      }
      if (state.mode !== "online") return Promise.resolve({ ok: true, via: "local" });
      if (!JH.isNetConfigured()) {
        return Promise.resolve({ ok: false, via: "local", code: "OFFLINE", message: JH.OFFLINE_MESSAGE });
      }
      var self = this;
      var ready = JH.net.sessionId ? Promise.resolve({ ok: true }) : JH.net.handshake(state);
      return ready.then(function (hello) {
        if (!JH.net.sessionId) return hello.ok ? hello : Object.assign({ via: "local" }, hello);
        var jobs = [JH.net.syncSnapshot(state)];
        if (reason === "presence") jobs.push(JH.net.presence(state));
        if (reason === "combat-start") jobs.push(JH.net.startCombat(extra || {}));
        if (reason === "combat-resolve") jobs.push(JH.net.resolveCombat(extra || {}));
        if (reason === "practice") jobs.push(JH.net.practice(extra || {}));
        if (reason === "event") jobs.push(JH.net.chooseEvent(extra || {}));
        if (reason === "inventory") jobs.push(JH.net.syncInventory(state, extra && extra.reason || reason || "inventory"));
        return Promise.all(jobs).then(function (results) {
          var bad = null;
          for (var i = 0; i < results.length; i++) if (!results[i].ok) bad = results[i];
          if (bad) return Object.assign({ via: "online" }, bad);
          return { ok: true, via: "online", stub: results.some(function (r) { return r.stub; }), message: results[0] && results[0].message };
        });
      }).catch(function () {
        return { ok: false, via: "local", code: "NETWORK", message: "同步失败，进度已留在本机。" };
      });
    }
  };
};
