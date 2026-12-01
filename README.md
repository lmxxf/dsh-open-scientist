# dsh-open-scientist

简体中文 | [English](README_en.md)

**面向 [DeepSeek Harness (`dsh`)](https://github.com/deepseek-ai/deepseek-harness) 的六阶段闭卷自主科研插件。**

将 [`Open-ScientistTwo`](https://github.com/lmxxf/open-scientisttwo)（防偷看六阶段自主科研状态机：**读题查重 $\rightarrow$ 改代码与大小集验证 $\rightarrow$ 轨迹进化 $\rightarrow$ 二阶减法消融 $\rightarrow$ 六章数学 LaTeX/PDF 编译 $\rightarrow$ `I1–I4` 四道反作弊审计**）打包为一个**零外部路径依赖、一行命令可装可卸**的标准 `dsh` 全栈组合包（Host 工具 + Web 聊天内联卡片 + 右下角科研看板抽屉）。

- **不碰坏你现有的 `dsh` 环境**：标准树外插件形态（随包内置预构建 `lib/` 与 `vendor/open-scientisttwo` 引擎），只挂载到你指定的 `profile`，一行 `dsh plugin remove` 即可无损卸载。
- **100% 纯血 DeepSeek 闭环 & `dsh-drone` 认知守则 A/B 实测**：无需 `Codex` 或 `Claude Code`，底层科研小工直接复用 `dsh` 无头模式 + `DeepSeek-V4.1-Flash (low)`。在 `12%` 脏数据污染回归任务上将验证集 MSE 从 `1.990691` 压至 **`0.0406`（下降 `97.96%`）**，`I1–I4` 四项审计全绿，单轮完整六阶段 API 花费仅 **`¥1.66 ～ ¥2.30` 元人民币**；替换为针对 DeepSeek 薄壳脾气定制的中文 [`dsh-drone` 认知守则](templates/AGENTS.deepseek.md)后，在斯坦福 10 样本零误差校准盲审器下总分直接从 **`2.9 / 10` 跃升至 `4.0 / 10`（细粒度 10 分制从 `4.44` 升至 `5.18 / 10`，负分项减半，样卷见 [`docs/manuscript.pdf`](docs/manuscript.pdf)）**。

![DeepSeek Harness Web 会话与科研看板实拍](docs/web-ui-session.png)

---

## 一、安装与卸载（挂进你现有的 `dsh`）

### 1. 前置条件
- 已安装 DeepSeek Harness（`dsh`，版本 `0.2.3-alpha.3`）并配置好 `DEEPSEEK_API_KEY`；
- 系统有 `python3`（若未装 `numpy`，首次跑实验时插件会在自身 `.runtime/pyvenv` 自动建虚拟环境补齐）；编译论文 PDF 需装有 `pdflatex` 与 `poppler-utils`（Ubuntu/Debian：`sudo apt-get install -y texlive-latex-base texlive-latex-extra texlive-fonts-recommended poppler-utils`）。

### 2. 一行命令安装到你的 `web` Profile

```bash
git clone https://github.com/lmxxf/dsh-open-scientist.git
dsh plugin --profile web add file:./dsh-open-scientist
```

### 3. 一行命令无损卸载

```bash
dsh plugin --profile web remove dsh-open-scientist
rm -rf ./dsh-open-scientist
```

---

## 二、如何开始一项研究？（从快速试跑到研究你自己的代码）

装好插件后照常启动 `dsh --profile web`，你有 **三种方式** 启动和推进一项完整的六阶段自主科研：

### 方式 1：跑内置课题快速体验（约 15–25 分钟出完整 6 章论文 PDF）

插件内置了 1 道入门玩具题（`examples/toy_ridge_ood`）与 7 道 `ICLR 2026` 顶会基准题（`benchmarks/dmsqd_cma`、`benchmarks/pinet_hcnn`、`benchmarks/inc_bpe` 等）。你可以任选最顺手的入口发起：

- **在 Web 聊天框直接用自然语言发指令**：
  > *“先用 `ost_list_tasks` 看看有哪些内置科研课题”*  
  > *“调用 `ost_run_experiment` 跑一轮 `examples/toy_ridge_ood`，开启 `fastDemo: true`，研究方向提示词写：针对 12% 离群脏点设计鲁棒回归并严格控制消融变量”*
- **或者直接点网页右下角悬浮按钮 `Open Scientist · Research dashboard`**：
  展开顶部的 **`+ Start New 6-Stage Research`**，选好课题名、填入你的研究假设提示词（可选），点 **`Launch in background`** 即可在后台异步运行，随时点 `Refresh / Inspect` 查看闯关进度。
- **或者不打开浏览器，直接用 `dsh headless` 命令行无人值守跑**：
  ```bash
  dsh --profile headless --permission-mode workspace-write --approval-policy never \
    '调用 ost_run_experiment 跑 examples/toy_ridge_ood（fastDemo: true, background: false）并汇报最终结果'
  ```

---

### 方式 2：拿你自己的算法 / 代码仓库开始一项新研究

想让 AI 改进你手头现有的某个算法并自动写出消融完备的论文，只需两步：

#### Step 1：准备一个包含 4 个标准文件的课题文件夹（例如 `/path/to/my_research_task`）

```text
my_research_task/
├── model.py            # 你的初始基线算法代码（科研期间 AI 只被允许修改这唯一一个文件！）
├── baseline_paper.md   # 用几段话写清楚当前基线原理、存在什么痛点、希望往什么方向突破
├── eval.py             # 闭卷评测脚本（支持 --mode subset|full --split validation|test，向 stdout 打印 JSON 指标）
└── task_spec.json      # 声明核心指标名与优化方向，例如：
                        # {"primary_metric": "mse", "lower_is_better": true, "eval_timeout": 120, "metric_atol": 1e-4}
```

> 💡 **懒人自动转换器**：如果你手头只有一个现成的 GitHub/本地 Python 项目不想手拆这 4 个文件，可以直接调用插件内置的转换工具一键生成标准课题目录：
> ```bash
> python3 ./dsh-open-scientist/vendor/open-scientisttwo/repo_to_benchmark.py \
>   --repo /path/to/your_existing_repo \
>   --goal "改进某某模块以降低验证集误差" \
>   --output /path/to/my_research_task
> ```

#### Step 2：把你的课题目录路径直接交给插件开跑

在 `dsh web` 聊天框里说：
> *“调用 `ost_run_experiment`，`task` 填 `/path/to/my_research_task`，`prompt` 填 `尝试引入自适应重加权机制并验证收敛条件`”*

（或者直接在右下角看板的 **`+ Start New 6-Stage Research`** 输入框里填入 `/path/to/my_research_task` 点击启动。）

> 🔒 **真闭卷防作弊保障**：运行开始后，插件会把 `eval.py` 锁在宿主隔离侧不放进 AI 小工的读写白名单，AI 只能读取 `baseline_paper.md` 与初始 `model.py`，每次修改先过 AST 签名守卫与数值有限性检查，全部六个阶段跑完并通过 `I1–I4` 四项核查后才正式结项。

---

### 方式 3：研究跑完后，去哪拿代码与论文成果？

每一轮研究都会在插件目录下的 `outputs/<运行时间戳-ID>/research/`（也可在 `cordis.patch.yml` 中自定义 `outputRoot`）生成全套可复现归档：
- **`manuscript.pdf` & `manuscript.tex`**：编译排版好的 6 章英文数学论文 PDF 与 LaTeX 源码；
- **`model.py` & `snapshots/pruned_r1/config.json`**：经过轨迹进化与二阶帕累托减法剪枝后的最终最优算法源码与配置；
- **`state.json` & `claims.json`**：每一轮大小集演化的完整分数账本、减法消融对照表与 100% 经重放核验的论文数值声明；
- **`audit_report.json`**：`I1`（数值重放）、`I2`（沙箱防越界）、`I3`（真实文献 DOI/arXiv 核验）、`I4`（代码与论文公式逐项对齐）四道出厂审计报告。

---

## 三、插件架构一览

| 组件 | 位置 | 作用 |
| :--- | :--- | :--- |
| **`ost_list_tasks` / `ost_list_runs`** | Host 工具 (`src/index.ts`) | 列出内置课题目录与历史实验运行状态 |
| **`ost_run_experiment`** | Host 工具 (`ctx.tools` / `ctx.jobs`) | 支持内置课题 ID 或任意自定义课题目录路径，同步或后台运行六阶段闭卷科研 |
| **`ost_inspect_run`** | Host 工具 (`src/index.ts`) | 汇总实验指标、消融表、`I1–I4` 审计与 PDF 元数据，经 `output.presentationMeta` 投射至前端 |
| **内联卡片 + 悬浮控制台** | Web Client (`src/client.tsx`) | 向 `tool.call.toolview` 与 `shell.overlay` 注册科研成绩单卡片与一键发起研究抽屉 |
| **受限工蜂沙箱 (`dsh-drone`)** | Worker (`src/worker.ts` + `AGENTS.deepseek.md`) | 关闭通用危险 `bash/write/agent-instructions`，注入 68 行 DeepSeek 专属认知守则，只暴露 `read_workspace`、`write_model`、`check_model` |

---

## 四、插件二次开发与本地测试（可选）

```bash
cd dsh-open-scientist
npm install
npm run build && npm run typecheck && npm test
```

## 许可证

[MIT](LICENSE)
