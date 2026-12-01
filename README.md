# dsh-open-scientist

简体中文 | [English](README_en.md)

**面向 [DeepSeek Harness (`dsh`)](https://github.com/deepseek-ai/deepseek-harness) 的六阶段闭卷自主科研插件。**

将 [`Open-ScientistTwo`](https://github.com/lmxxf/open-scientisttwo)（防偷看六阶段自主科研状态机：**读题查重 $\rightarrow$ 改代码与大小集验证 $\rightarrow$ 轨迹进化 $\rightarrow$ 二阶减法消融 $\rightarrow$ 六章数学 LaTeX/PDF 编译 $\rightarrow$ `I1–I4` 四道反作弊审计**）打包为一个**零外部路径依赖、一行命令可装可卸**的标准 `dsh` 全栈组合包（Host 工具 + Web 聊天内联卡片 + 右下角科研看板抽屉）。

- **不碰坏你现有的 `dsh` 环境**：标准树外插件形态（已随包附带预构建 `lib/` 与内置 `vendor/open-scientisttwo` 引擎），只挂载到你指定的 `profile`，一行 `dsh plugin remove` 即可无损卸载。
- **100% 纯血 DeepSeek 闭环实测**：无需 `Codex` 或 `Claude Code`，底层科研小工直接复用 `dsh` 自身的无头模式（配合专为 `DeepSeek-V4.1-Flash` 野马脾气定制的 72 行 [`AGENTS.deepseek.md`](templates/AGENTS.deepseek.md) 铁笼协议）。实测跑穿完整 34 步六阶段科研并编出 7 页英文数学论文 [`docs/manuscript.pdf`](docs/manuscript.pdf)，在 `12%` 脏数据污染回归任务上将验证集 MSE 从 `1.990691` 压至 **`0.040615`（下降 `97.96%`）**，`I1–I4` 四项审计全绿，全程 API 真实账单仅 **`¥1.66` 元人民币**（详单见 [`DEV_REPORT.md`](DEV_REPORT.md)）。

![DeepSeek Harness Web 会话与科研看板实拍](docs/web-ui-session.png)

---

## 一、往你现有的 `dsh` 里安装与卸载（标准插件用法）

### 1. 前置条件
- 你机器上已安装好 DeepSeek Harness（`dsh`，版本 `0.2.3-alpha.3`）并配好了 `DEEPSEEK_API_KEY`；
- 系统有 `python3`（若系统未装 `numpy`，首次跑实验时插件会在自身私有目录自动建轻量虚拟环境补齐）；若需把论文编译成 PDF，系统需装有 `pdflatex` 与 `poppler-utils`（Ubuntu/Debian：`sudo apt-get install -y texlive-latex-base texlive-latex-extra texlive-fonts-recommended poppler-utils`）。

### 2. 一行命令安装到你的 `web` Profile

克隆本插件仓库，用 `dsh` 官方插件命令挂载到你正在用的 profile（例如默认的 `web`）：

```bash
git clone https://github.com/lmxxf/dsh-open-scientist.git
dsh plugin --profile web add file:./dsh-open-scientist
```

> 💡 **为什么不会污染你的环境？**  
> 本插件不会修改 `dsh` 核心文件，也不会往你的 `~/.dsh/profiles/` 下偷偷塞多余配置；跑科研实验所需的受限沙箱小工（`ost-worker`）会在首次运行实验时自动关在插件目录自身的 `.runtime/` 私有文件夹里。

### 3. 启动你的 `dsh` 直接使用

照常启动你的 `dsh web`：

```bash
dsh --profile web
```

打开浏览器后有两种交互方式：
1. **直接在聊天框用自然语言使唤 AI**：
   - *“调用 `ost_list_tasks` 看看内置了哪些科研题目”*
   - *“用快速模式（`fastDemo: true`）跑一轮 `examples/toy_ridge_ood` 实验”*
   - *“用 `ost_inspect_run` 查看刚才跑完的实验结果”*（对话流内会自动渲染出专属绿色六阶段科研成绩单卡片）
2. **随时点右下角悬浮按钮 `Open Scientist · Research dashboard`**：
   免消耗对话 Token，直接下拉切换并查看所有历史实验的指标下降幅度、减法消融对照表、`I1–I4` 四道审计状态与生成的 `manuscript.pdf` 路径。

### 4. 一行命令无损卸载

不想用了，随时从你的 `web` profile 移除并删掉克隆的文件夹即可，你的原有 `dsh` 会话与配置 100% 恢复原样：

```bash
dsh plugin --profile web remove dsh-open-scientist
rm -rf ./dsh-open-scientist
```

---

## 二、插件往 `dsh` 里注入了什么？

| 组件 | 位置 | 作用 |
| :--- | :--- | :--- |
| **`ost_list_tasks`** | Host 工具 (`ctx.tools`) | 列出内置的入门玩具题 `examples/toy_ridge_ood` 与 7 道 `ICLR 2026` 顶会基准课题 |
| **`ost_run_experiment`** | Host 工具 (`ctx.tools` / `ctx.jobs`) | 启动完整六阶段闭卷科研流程（支持同步等待或 `background: true` 后台异步任务） |
| **`ost_inspect_run` / `ost_list_runs`** | Host 工具 (`ctx.tools`) | 读取实验产物、消融表、`I1–I4` 审计状态与 `manuscript.pdf` 信息，经 `output.presentationMeta` 传给前端 |
| **内联卡片 + 悬浮看板** | Web Client (`src/client.tsx`) | 向 `tool.call.toolview` 与 `shell.overlay` 注册可视化六阶段科研成绩单组件 |
| **受限科研小工沙箱** | Worker (`src/worker.ts` + `AGENTS.deepseek.md`) | 禁用危险通用 `bash/write`，只暴露 `read_workspace`、`write_model`（写前强制已读原文件 + AST 函数签名守卫）、`check_model` 三个受限工具 |

```mermaid
flowchart LR
  U["dsh Web 聊天框 / 悬浮看板"] --> T["插件 Host 工具 (src/index.ts)"]
  T --> P["内置 Open-ScientistTwo 六阶段状态机"]
  P --> W["角色适配器 (scripts/worker.py)"]
  W --> D["受限小工 dsh headless (src/worker.ts)"]
  D --> M["DeepSeek-V4.1-Flash + AGENTS.deepseek.md"]
  P --> A["闭卷评测 / 减法消融 / pdflatex / I1-I4 审计"]
  A --> C["Web UI 专属科研成绩单卡片 (src/client.tsx)"]
```

---

## 三、插件二次开发与独立沙箱自测（可选）

如果你还没在全局安装 `dsh`，或者想修改本插件的 TypeScript / React 源码做二次开发，可以在仓库目录内自建一套不碰 `~/.dsh` 的本地测试沙箱：

```bash
cd dsh-open-scientist
npm install
npm run build && npm run typecheck && npm test

# 可选：在 .runtime 和 .dsh 隐藏目录内自备一套隔离 dsh 进行本地联调
npm install --prefix .runtime @deepseek-ai/dsh@0.2.3-alpha.3
node scripts/setup-profiles.mjs
DSH_HOME="$PWD/.dsh" .runtime/node_modules/.bin/dsh plugin --profile ost-web add "file:$PWD"
export DEEPSEEK_API_KEY="sk-your-key"
./start.sh
```

## 许可证

[MIT](LICENSE)
