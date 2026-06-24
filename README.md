# MoodDock FM

一个中文优先的自托管 AI 音乐电台 Square Console，会根据天气、时间、心情和实时反馈调整电台氛围。

MoodDock FM 像一个悬浮在桌面上的方形 AI 音乐电台窗口。它不是静态歌单生成器，而是会听见你一天里的状态变化，并实时调整音乐氛围。天气不会变，但心情会变，所以电台也应该实时转向。

![MoodDock FM V0.4 square console screenshot](public/screenshots/mooddock-placeholder.png)

V0.5.2 在 `Square Console Layout` 基础上接入并稳定化 DeepSeek 大模型调频：用户可以用中文自然语言让电台实时转向。没有 API Key 或模型返回异常时，仍会自动回退到本地 demo 规则。

## Core idea / 核心观点

天气、城市和时间是外部环境；心情、事件和压力是内部状态。MoodDock FM 会保留外部环境，同时根据你的实时反馈重调电台。天气不会变，但心情会变，所以电台也应该实时转向。

典型演示：

1. 默认状态：上海、雨天、低落、工作。
2. MoodDock 创建一个雨天轻柔电台。
3. 输入：`我刚刚收到 offer 了，开心一点但不要太吵`。
4. 电台切换为开心 / 庆祝，但保留下雨氛围，并控制能量不过高。
5. AI 主播解释这次情绪转向，播放队列随之变化。

## Features / 功能

- `Square Console Layout`：约 980px × 680px 的桌面方形电台面板，居中悬浮展示。
- 左侧主播放区：像素时间、日期、地点/天气/时段、当前心情、当前播放和播放控制。
- `歌词 / 氛围文字`：未来可接真实歌词；当前使用本地 demo atmosphere lines 兜底，当前行高亮，上下行弱化。
- 右侧智能信息区：情绪转向、AI 主播、播放队列。
- 底部 AI 对话区：展示最近 1–2 轮轻量对话，证明用户可以用自然语言给电台调频。
- 主界面删除常驻 quick prompts，避免 Demo 看起来像测试面板。
- 中文优先界面，中文 AI 主播文案和中文状态标签。
- 本地 deterministic station generator 和规则化实时情绪转向解析。
- DeepSeek AI 调频：配置 API Key 后，`/api/dj` 会调用 DeepSeek 生成电台名、情绪转向、AI 主播文案、氛围文字和 demoTracks 排序策略。
- LLM 输出稳定化：服务端会解析 Markdown JSON、补齐缺失字段、裁剪 energy、归一化 mood/scene/tempo，并限制主播文案和氛围文字长度。
- 无 API Key fallback：开源 clone 后不配置任何 key 也能运行，聊天会使用本地 mock transition。
- 支持中英文反馈关键词：offer、好消息、专注、学习、工作、赶 ddl、疲惫、睡前放松、下雨感、不要太吵等。
- 本地 demo track metadata，不内置版权音乐，不需要 API Key。
- `ClientClock` 避免服务端直接渲染动态日期/时间，修复 Next.js hydration mismatch 风险。

## Tech stack

- Next.js
- React
- TypeScript
- Tailwind CSS
- Zustand
- Vitest
- Local TypeScript seed data

## Quick start

Prerequisite: Node.js 20+ with npm. On a new Mac, install Node.js from [nodejs.org](https://nodejs.org/) or your preferred package manager first.

```bash
cd mooddock-fm
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

Run tests:

```bash
npm test
```

Build for production:

```bash
npm run build
```

## DeepSeek API

V0.5.2 不要求 API Key。没有 key 时，项目仍然可以本地运行，并使用本地规则完成调频。

推荐本地开发使用 `.env.local`：

```bash
DEEPSEEK_API_KEY=your_deepseek_api_key_here
DEEPSEEK_MODEL=deepseek-v4-pro
```

也支持本地文件 `api.txt`，优先读取项目根目录；如果你把 `api.txt` 放在项目父目录，开发环境也能读取。格式：

```txt
deepseek_api=your_deepseek_api_key_here
```

读取优先级：

1. `process.env.DEEPSEEK_API_KEY`
2. 项目根目录 `api.txt`
3. 项目父目录 `api.txt`
4. 如果都没有，自动使用本地 fallback

不要把真实 key 提交到 GitHub。`.gitignore` 已忽略 `.env.local` 和 `api.txt`。

前端不会读取 API Key。聊天框只调用服务端 `/api/dj` route，由服务端读取 key 并调用 DeepSeek。

## Project structure

```txt
mooddock-fm/
  public/
    audio/
    screenshots/
  src/
    app/
      api/
      globals.css
      layout.tsx
      page.tsx
    components/
    lib/
      dj/
      llm/
      music/
      station/
      weather/
      utils/
    store/
    styles/
  tests/
```

## Metadata/demo mode and music copyright

MoodDock FM V0.5.2 仍然是 metadata/demo mode。项目不内置版权音乐，也不连接网易云、QQ 音乐、Spotify、Apple Music 或任何版权音乐平台。`demoTracks` 只是本地元数据，占位路径指向 `/public/audio`，并带有中文氛围文字 `atmosphereLines` 供界面展示。如果要公开展示真实播放，请添加你有权使用的 royalty-free 或自有音频文件。

## Roadmap

- Real OpenWeather integration.
- User-provided local music folder scanning.
- Additional OpenAI, Claude, or Gemini DJ host adapters.
- Real HTML5 audio playback with generated waveforms.
- AI DJ persona selection.
- Shareable daily radio card.
- Emotion timeline.
- Lyrics panel.
- Desktop side-dock mode with Tauri or Electron.
- Multi-provider music adapter system.

## License

MIT. Use it, remix it, and replace the placeholder music with tracks you have the right to use.
