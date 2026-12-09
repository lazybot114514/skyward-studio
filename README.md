<div align="center">

# ☁️ 云端空岛工作台 · Skyward Studio

**一座零构建、零外部 npm 依赖的吉卜力 × 动森微缩 3D 云端工作台**

[![Zero Dependencies](https://img.shields.io/badge/Dependencies-0%20npm%20packages-47a675?style=flat-square)](#快速启动)
[![Node.js](https://img.shields.io/badge/Node.js-%3E%3D%2018-3c873a?style=flat-square&logo=node.js&logoColor=white)](#快速启动)
[![Three.js PBR](https://img.shields.io/badge/3D-Three.js%20PBR%20%2B%209--Bone%20Rig-4c88c2?style=flat-square)](#核心特性)
[![Native IMAP & MCP](https://img.shields.io/badge/Connectors-IMAP--TLS%20%7C%20RSS%20%7C%20MCP-d97d54?style=flat-square)](#核心特性)

<br/>

![云端空岛晴空主视觉](./docs/screenshots/01_hero_daylight.jpg)

*漂浮在吉卜力云海之上的 3D 多空岛微缩沙盘：晴空 / 晨雾 / 柔金 / 星夜四档物理天光、PBR 石材与木纹质感、可拖拽缩放的群岛小地图，以及会自主巡岛、实时追踪视线、拥有 12 种动森原版表情与 3D 反应特效的 AI 伙伴「雪美」。*

</div>

---

## ✨ 动森级 3D 伙伴「雪美」· 12 种动态表情 × 3D 反应特效

`assets/flurry.glb` 采用**任天堂同款双材质蒙皮管线**（保留 9 根完整骨骼与 7 套骨骼动画 + 独立贴合脸颊弧度的 1024×1024 透明动态面部层），实现 **60fps 眼珠实时追踪、自然三段式眨眼、Animalese 动森语音音节口型同步、耳朵弹簧物理**，以及全套原版 3D 反应粒子演出：

<div align="center">

![雪美动森招牌表情四宫格](./docs/screenshots/05_flurry_expressions_2x2.jpg)

</div>

> 除上图展示的 **喜悦（3D 旋转花圈）**、**震惊（招牌大白眼 + 8 道金放射线）**、**生气（V 眉怒眼 + 双侧喷白烟）**、**犯困（3D 半透明呼吸鼻涕泡）** 外，还完整内置 **欢呼 / 害羞（飘粉红爱心）/ 思考（发光小灯泡）/ 得意（金色星星）/ 委屈（3D 蓝汗滴）/ 难过（泪眼滴落）/ 偷笑 / 乖巧** 共 **12 种动态表情**。

---

## 🖼️ 更多实机画面

| 🌌 星夜模式 × 拖拽缩放群岛小地图 | 💬 双击雪美轻盈气泡 × 自填大模型 API |
| :---: | :---: |
| ![星夜模式与小地图](./docs/screenshots/02_starlight_night.jpg) | ![雪美AI轻气泡](./docs/screenshots/04_flurry_chat.jpg) |
| 深夜自动切换星空穹顶与暖光灯笼，左下角小地图支持平移缩放与点击空岛一键传送 | 双击雪美浮出轻盈奶油气泡，支持 DeepSeek / OpenAI / 通义千问 / Kimi / Ollama 等自定义 Key，全站敲字自带机械打字机与回车铃声 |

<div align="center">

### 🏡 33 件世界风格 3D 家具图鉴 × 4×4 自由摆放与 90° 旋转

![3D家具图鉴与4x4摆放台](./docs/screenshots/03_decor_catalog.jpg)

*底部非遮挡三栏装扮工作台（空岛配置 / 服务连接 / 3D 装饰图鉴）：涵盖 **京都和风 · 北欧极简 · 新中式江南 · 未来工坊** 4 大世界风格，完成邮件/待办/任务赢取云币与 5 大里程碑成就解锁，右侧 4×4 微格位支持即时移动与 `R` 键 90° 旋转。*

</div>

---

## 🌟 核心特性

- **动态多空岛空间**：悬停任意空岛四周空白格点 **`＋`** 即可在精准坐标 `(gx, gz)` 弹起新空岛并自动铺设石桥；支持 7 种陶瓷釉色与 PBR 材质实时预览。
- **33 件世界家具图鉴 + 双轨解锁**：日常完成真实工作赚取云币（邮件已读 `+5` · 资讯已读 `+8` · 待办打卡 `+15` · 完成任务 `+30` · 守约额外 `+25`），同时解锁 5 大里程碑成就限定地标；支持将自定义 `.glb` 放进 `assets/furniture/<id>.glb` 无缝热替换。
- **活灵活现的 AI 伙伴「雪美」**：
  - 自主跨岛散步、打盹、晒太阳、根据时段与空岛状态产生真实小情绪；
  - 双击开启轻盈动森气泡：Normal 仓鼠动森语音（Animalese）逐字发声 + 12 种动态表情与 3D 粒子特效 + 读取空岛实时状态并支持一句话代记待办/定时任务；
  - 全站输入框内置复古**机械打字机音效**（含回车清脆「叮」铃声）。
- **零门槛多源连接（原生零依赖）**：
  - **多厂商邮箱直连（IMAP-over-TLS）**：QQ / 163 / Gmail / Outlook / 阿里企业邮 / 腾讯企业邮 / 自定义 IMAP，凭据仅保存本机 `secrets.local.json`；
  - **实时资讯抓取**：一键预设 AIHOT / Hacker News / 阮一峰周刊，兼容任意 RSS / Atom / JSON Feed；
  - **原生 JSON-RPC 2.0 MCP 客户端**：支持本地 `stdio` 与远程 `HTTP` MCP Server，一键 `tools/list` 识别工具；
  - **定时任务 30 分钟红灯警示**：任务临近截止自动亮起 3D 红色警示菱晶与脉冲光环。

---

## 🚀 快速启动

无需 `npm install`，无需构建工具，仅需 **Node.js >= 18**：

```bash
git clone https://github.com/lazybot114514/skyward-studio.git
cd skyward-studio

# 常规启动（国内邮箱 / 本地服务直连）
node server.mjs

# 如本机配置了 HTTP_PROXY / HTTPS_PROXY 环境变量（用于访问 Gmail / 海外资讯 / 海外 LLM）
node --use-env-proxy server.mjs
```

打开浏览器访问 **http://127.0.0.1:8789/**（可通过环境变量 `PORT=8790` 自定义端口）。

> 🤖 **AI Agent 一键托管**：直接把本仓库丢给你的 AI Agent（Antigravity / Claude Code / Cursor 等），让它阅读 [AGENT_SETUP.md](./AGENT_SETUP.md) 即可自动帮你启动并配置个人数据源。

---

## 📁 目录结构

```text
skyward-studio/
├── index.html          # 动态 3D 多空岛沙盘 + 底部三栏装扮台 + 小地图 + 雪美 AI 气泡
├── flurry.mjs          # 60fps 曲面动态五官 + 9 骨骼叠层物理 + 10 套 3D 反应特效 + 动森语音 & 打字机音效
├── furniture.mjs       # 33 件 4 大世界风格 3D 家具图鉴与 GLB 热替换加载器
├── pbr.mjs             # CC0 PBR 物理材质库（石材 / 灰泥 / 原木 / 金属 / 大理石 / 水面法线）
├── server.mjs          # 零依赖 Node 后端（空岛 / 云币成就 / 雪美 LLM 代理 / 实时同步）
├── connectors.mjs      # 原生零依赖连接器：IMAP-over-TLS + RSS/AIHOT + JSON-RPC 2.0 MCP
├── data.example.json   # 脱敏默认模板（首次启动自动生成本地 data.json）
├── assets/
│   ├── flurry.glb      # 9 骨骼 + 7 动画 + 曲面动态面部层雪美 3D 模型
│   └── textures/       # CC0 1K PBR 贴图集
├── docs/screenshots/   # 项目高清实机展示截图
├── AGENT_SETUP.md      # AI Agent 自动化接入指南
└── .gitignore          # 严格忽略 data.json 与 secrets.local.json（密钥绝不上传）
```
