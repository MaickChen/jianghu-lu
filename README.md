# 江湖路

单人、手机优先的武侠网页游戏。纯静态页面，进度存在本机，可导出 JSON。没有账号，也没有必须启动的服务器。

## 本地预览

在仓库根目录起一个静态服务（不要只用 `file://`，否则部分浏览器会拦截存档）：

```bash
python3 -m http.server 8080
```

浏览器打开 <http://127.0.0.1:8080> 。桌面宽度下会看到 390×844 的手机框；手机上则铺满屏幕。当前界面截图在 `docs/shots/`。

想清空本机进度再开一局，打开 <http://127.0.0.1:8080/?reset=1> 。

## 部署到 GitHub Pages

1. 把这个仓库推到 GitHub。
2. Settings → Pages → Build and deployment 选 GitHub Actions，或选 “Deploy from a branch”，分支用含 `index.html` 的那一支，目录选 `/ (root)`。
3. 站点地址形如 `https://<user>.github.io/<repo>/`。所有资源都是相对路径，项目页和个人页都能打开。
4. 仓库里已放 `.nojekyll`，避免 Jekyll 忽略下划线文件。

不需要构建步骤，也不要配置后端。

## 怎么玩

底栏四个页：**江湖 / 角色 / 行囊 / 门派**。战斗是盖在上面的全屏层。

1. 起名、选男女。你先是散人，落在青石镇。拜师要去镇北山道，够了门槛才进得去。
2. **江湖**里用出口赶路。看见「可挑战」再动手，也可以「四处看看」。高处会提示推荐境界，硬闯会疼，但不会删档。
3. 战斗里可以攻击、运功、用药、逃跑，或打开自动。战报按门派的口气来写。
4. 打怪主要得**经验**（升级，加气血、内力和少量属性）和一点**潜能**、铜钱、装备。
5. **门派**页只有一颗主修炼按钮，文案和风险各派不同。修炼主要得**潜能**和拳脚 / 兵器 / 轻功 / 内功的**熟练**。
6. 潜能用来把武功从一层提升到更高。境界在门派页「进阶」。
7. 修炼大约每两三次、战斗大约每两到四场，会插入一段情景。两个选择的结果不一样。
8. **角色**页可导出 / 导入 JSON。平时自动写入本机，键名 `jianghu-lu-save-v1`。

五分钟可以这样走：拜入禅武院 → 青石镇 → 官道 → 打一头山野狼 → 打开门派，点「打坐」直到出现情景并选一次 → 潜能够了就提升金身罗汉拳 → 导出存档再导入。

## 多人（只预留，没有正式服务器）

开局可以点「同入江湖」，进游戏后在角色页或门派页也有入口。没有填写服务器时，会直接写明：联机尚未接入。不会假装已经连上。

默认端口写在 `js/contract.js` 和 `server/contract.json`：

| 用途 | 端口 | 地址示例 |
| --- | --- | --- |
| HTTP API | 8787 | `http://127.0.0.1:8787` |
| WebSocket | 8788 | `ws://127.0.0.1:8788` |

客户端只通过 `js/net.js` 发请求，游戏逻辑只通过 `js/storage.js` 的会话适配器存档。单人模式不访问网络。协议版本是 **1**，路径都在 `/v1/` 下面。

已约定、但没有实装权威服务器的接口：

- `POST /v1/session/handshake` 会话握手
- `POST /v1/session/heartbeat` 心跳
- `GET` / `PUT /v1/character/snapshot` 角色快照
- `POST /v1/world/presence`、`GET /v1/world/room` 房间在场
- `POST /v1/combat/start`、`POST /v1/combat/resolve` 战斗开始与结果
- `POST /v1/practice` 修炼
- `POST /v1/events/choose` 情景选择
- `POST /v1/inventory/sync` 行囊
- `POST /v1/chat`、`POST /v1/mail` 传讯与信件槽
- `POST /v1/matchmaking/queue`、`POST /v1/matchmaking/cancel` 匹配占位

WebSocket 路径是 `/v1/ws`。请求体包一层 `{ protocol, requestId, sentAt, body }`。

以后若要接上，可以用 Cloudflare Worker 提供上面的 HTTP 路径，再用一个 Durable Object 或独立进程提供 8788 的 WebSocket。把地址填进「同入江湖」即可。当前结算始终在玩家自己的浏览器里，服务器即使应答，也只表示接口占位，不会改战斗结果。

数值和事件规则见 [DESIGN.md](DESIGN.md)。
