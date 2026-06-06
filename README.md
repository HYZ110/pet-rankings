# 宠物星光榜

精美宠物排行榜前端原型，包含开放投稿、综合热度榜、模拟打赏、举报、个人中心和运营管理后台。项目使用 React + Vite + TypeScript，Supabase 配置存在时会连接云端；未配置时自动使用浏览器本地演示数据。

## 本地运行

```bash
npm install
npm run dev -- --host 127.0.0.1 --port 5175
```

当前已验证的本地地址：

```text
http://127.0.0.1:5175
```

## Supabase 接入

1. 复制环境变量：

```bash
cp .env.example .env
```

2. 填写：

```text
VITE_SUPABASE_URL=https://uzcuukppomkzlpqichgo.supabase.co
VITE_SUPABASE_ANON_KEY=你的 publishable/anon key
VITE_ADMIN_EMAILS=管理员邮箱，多个用英文逗号分隔
```

3. 在 Supabase SQL Editor 执行 `supabase/schema.sql`。

4. 开启 Supabase Auth 的 Email OTP 登录，并确认 `pet-images` Storage bucket 已创建。

注意：不要把邮箱授权码、SMTP 密码、service role key 或 secret key 写进前端环境变量或提交到仓库。

## Codex / Supabase MCP

Supabase Agent Skills 已安装到 `.agents/skills/`。本机执行下面命令时被系统拒绝：

```bash
codex mcp add supabase --url https://mcp.supabase.com/mcp?project_ref=uzcuukppomkzlpqichgo
```

如果你在可执行 Codex CLI 的终端中操作，可重新运行：

```bash
codex mcp add supabase --url https://mcp.supabase.com/mcp?project_ref=uzcuukppomkzlpqichgo
codex mcp login supabase
```

## 已实现功能

- 首页：精美首屏、今日冠军、平台指标、高光宠物。
- 排行榜：今日榜、总榜、新秀榜、猫咪榜，使用综合热度排序。
- 详情：宠物故事、标签、点赞、举报、模拟打赏。
- 投稿：开放投稿，支持图片上传或图片 URL。
- 登录：Supabase 邮箱 OTP；未配置 Supabase 时提供演示登录。
- 个人中心：查看投稿、点赞和打赏概览。
- 管理后台：管理员推荐、恢复、下架宠物，处理举报。
- 数据层：Supabase schema + RLS + Storage policy；演示模式用 localStorage 持久化。

## 验证

```bash
npm run lint
npm run build
```

Playwright 截图输出在 `output/playwright/`，已检查桌面和移动端首页、排行榜、投稿和后台页面。
