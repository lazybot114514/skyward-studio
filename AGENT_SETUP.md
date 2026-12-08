# AGENT_SETUP.md — AI Agent 接入指南

> 当用户把 `skyward-squares/` 仓库交给你，希望启动工作台、接入自己的邮箱 / 资讯 / MCP，或为 AI 岛民「雪美」配置大模型接口时，请按以下流程操作。

## 1. 启动服务（零构建、零外部依赖）

```bash
# 推荐带上 --use-env-proxy 以自动兼容用户本机的代理环境变量
node --use-env-proxy server.mjs
```

- 默认监听：`http://127.0.0.1:8789/`（可用环境变量 `PORT` 覆盖）。
- 首次启动会自动从 `data.example.json` 生成本机 `data.json`。
- 所有邮箱授权码、MCP Token 及雪美的 LLM API Key 均严格保存在本机 `secrets.local.json`（已在 `.gitignore` 中忽略），不会提交到 Git，也不会以明文回传前端。

## 2. 引导用户在网页里可视化完成配置

打开 `http://127.0.0.1:8789/` 后，用户无需手改代码即可完成全部配置：

1. **连接邮箱 / 资讯 / MCP**：踩上任意空岛点击右上角 **「⚙ 装扮」** → 切到 **「服务连接」** 标签页：
   - 邮箱：点选 QQ / 163 / Gmail / Outlook / 阿里/腾讯企业邮 → 填邮箱和授权码 → **「保存并同步」**；
   - 资讯：一键选 AIHOT / HN / 阮一峰周刊，或粘贴任意 RSS/Atom URL；
   - MCP：填本地 `stdio` 命令或在线 `HTTP` 地址 → 点 **「🔍 识别功能」** 自动拉取 `tools/list` 并选择工具。
2. **扩建新空岛 & 3D 家具装扮**：悬停空岛四周空白格点 **`＋`** 即可长出新岛；切到 **「3D 装饰图鉴」** 标签页，完成真实邮件/待办/任务赚取云币解锁 33 件世界家具，在右侧 4×4 自由摆放格移动或按 `R` 键 90° 旋转。
3. **配置 AI 岛民「雪美」**：在 3D 世界里**双击雪美**（或点右下角 `💬 雪美`）→ 点气泡右上角 **`⚙ API`** → 选 DeepSeek / OpenAI / 通义千问 / Kimi / 硅基流动 / 本地 Ollama 或自定义 OpenAI 兼容 URL，填入 API Key 保存即可。
4. **自定义 3D 模型热替换**：如需替换为混元 3D 等生成的 `.glb` 模型，直接放到 `assets/flurry.glb` 或 `assets/furniture/<家具ID>.glb` 刷新页面即可。

## 3. Agent 主动推送兜底接口（`POST /api/push`）

若用户公司内部邮箱或系统无法走标准 IMAP / MCP，Agent 读取到真实数据后可直接推送到对应空岛（**严禁编造虚假任务或假数据**）：

```json
POST http://127.0.0.1:8789/api/push
{
  "islandId": "inbox_main",
  "items": [
    {
      "id": "unique_id",
      "sender": "发件人",
      "subject": "原始邮件主题",
      "snippet": "摘要",
      "date": "12/08 10:00",
      "url": "https://..."
    }
  ]
}
```
