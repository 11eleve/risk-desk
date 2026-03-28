# 风险工作台

风险工作台是一个面向个人交易者的本地化 MVP，覆盖 A 股和港股，聚焦 1 到 10 个交易日的风险预警、证据链展示和关联标的扩散。

## 当前包含的内容

- 一个基于 Next.js 的网页工作台，包含总览、预警、自选池、个股详情和事件详情页面
- 开箱即用的本地演示数据，位于 `data/` 目录
- 一个 Python worker，在本机有 Python 时可以重新生成 `data/events.json` 和 `data/alerts.json`
- 可继续扩展的评分、关系映射和来源模块
- 已保留 Prisma schema，方便后续迁移到 SQLite

## 快速开始

1. 安装依赖：

```powershell
npm.cmd install
```

2. 启动项目：

```powershell
npm.cmd run dev
```

3. 打开 `http://localhost:3000`

页面会直接展示 `data/` 目录中的初始预警数据。

## 可选：重新生成演示数据

如果你的机器上安装了 Python，可以重新生成本地事件和预警文件：

```powershell
python worker/main.py
```

会重写以下文件：

- `data/events.json`
- `data/alerts.json`

## 项目结构

- `src/app`：页面入口
- `src/components`：界面组件与数据适配层
- `src/lib`：评分、关系、类型与来源模块
- `worker`：Python 研究流水线
- `data`：本地自选池、关联标的、事件与预警数据
- `prisma`：后续 SQLite 迁移用的 schema

## 当前限制

- 自选池编辑界面目前仍以展示为主，底层读取的是本地文件而不是在线数据库
- worker 依赖本机 Python 运行时，当前项目没有内置 Python
- 当前会话环境对部分子进程有限制，所以虽然 TypeScript 检查已通过，但 `next build` 没能在这个沙箱里完整验证
