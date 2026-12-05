var JH = globalThis.JH || (globalThis.JH = {});

/** Protocol v1. Keep in sync with server/contract.json (tests compare them). */
JH.CONTRACT = {
  protocol: 1,
  ports: { http: 8787, ws: 8788 },
  wsPath: "/v1/ws",
  envelope: {
    request: ["protocol", "requestId", "sentAt", "body"],
    response: ["protocol", "requestId", "ok", "stub", "error", "body"]
  },
  endpoints: [
    { id: "handshake", method: "POST", path: "/v1/session/handshake", summary: "会话握手。未来由服务器签发 sessionId 与 token；当前只占位。", request: { name: "string", sect: "string", gender: "male|female", clientVersion: "string" }, response: { sessionId: "string", playerId: "string", stub: "boolean" } },
    { id: "heartbeat", method: "POST", path: "/v1/session/heartbeat", summary: "心跳。在线时约每 20 秒一次。", request: { sessionId: "string" }, response: { serverTime: "number", status: "ok" } },
    { id: "snapshot-get", method: "GET", path: "/v1/character/snapshot", summary: "拉取角色快照。", request: { sessionId: "query" }, response: { state: "object|null", updatedAt: "number|null" } },
    { id: "snapshot-put", method: "PUT", path: "/v1/character/snapshot", summary: "推送角色快照。当前权威仍在客户端。", request: { sessionId: "string", state: "object" }, response: { updatedAt: "number", accepted: "boolean" } },
    { id: "presence", method: "POST", path: "/v1/world/presence", summary: "上报所在房间。", request: { sessionId: "string", place: "string", time: "number", name: "string" }, response: { place: "string", occupants: "array" } },
    { id: "room", method: "GET", path: "/v1/world/room", summary: "查询房间里有哪些人。", request: { sessionId: "query", place: "query" }, response: { place: "string", occupants: "array" } },
    { id: "combat-start", method: "POST", path: "/v1/combat/start", summary: "声明一场战斗开始。结算仍在本地。", request: { sessionId: "string", monsterId: "string", place: "string", level: "number" }, response: { combatId: "string", accepted: "boolean" } },
    { id: "combat-resolve", method: "POST", path: "/v1/combat/resolve", summary: "上报战斗结果、经验与掉落。", request: { sessionId: "string", combatId: "string", monsterId: "string", result: "win|lose|flee", exp: "number", drops: "array" }, response: { accepted: "boolean" } },
    { id: "practice", method: "POST", path: "/v1/practice", summary: "上报一次修炼。", request: { sessionId: "string", sect: "string", place: "string", potentialGain: "number" }, response: { accepted: "boolean" } },
    { id: "event-choose", method: "POST", path: "/v1/events/choose", summary: "上报情景事件的选项。", request: { sessionId: "string", eventId: "string", choiceId: "string", place: "string" }, response: { accepted: "boolean" } },
    { id: "inventory", method: "POST", path: "/v1/inventory/sync", summary: "同步行囊与装备。", request: { sessionId: "string", bag: "array", equip: "object", reason: "string" }, response: { accepted: "boolean" } },
    { id: "chat", method: "POST", path: "/v1/chat", summary: "房间传讯。", request: { sessionId: "string", text: "string", place: "string" }, response: { id: "string", accepted: "boolean" } },
    { id: "mail", method: "POST", path: "/v1/mail", summary: "信件槽。to 预留给未来的玩家或门派。", request: { sessionId: "string", to: "string", text: "string" }, response: { id: "string", accepted: "boolean" } },
    { id: "match-queue", method: "POST", path: "/v1/matchmaking/queue", summary: "匹配占位。没有正式对局。", request: { sessionId: "string", mode: "spar|co-op" }, response: { status: "reserved", ticket: "string" } },
    { id: "match-cancel", method: "POST", path: "/v1/matchmaking/cancel", summary: "离开匹配队列。", request: { sessionId: "string", ticket: "string" }, response: { status: "cancelled" } }
  ],
  wsTypes: ["hello", "welcome", "presence", "chat", "mail", "combat", "practice", "event", "heartbeat", "snapshot", "match", "error", "ping", "pong"]
};

JH.endpoint = function (id) {
  return JH.CONTRACT.endpoints.find(function (e) { return e.id === id; }) || null;
};
