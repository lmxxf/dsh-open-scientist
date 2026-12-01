# dsh-open-scientist

DeepSeek Harness **0.2.3-alpha.3** 的树外全栈科研插件。科研角色、编码、审稿和 Web 对话全部调用官方 `deepseek-flash`（DeepSeek-V4.1-Flash，low effort）；不调用 Codex、Claude、Gemini 或其他模型。

## 启动与复现

本机已准备好运行环境：Node 24.23.0、pnpm 11.28.5、浏览器缓存、Open-ScientistTwo 的 Python venv、TeX 和 Poppler。密钥只保存在忽略的 `.runtime/secret.env`，不会打包或进入 Git。

```bash
cd /home/lmxxf/work/dsh-open-scientist
export PATH="$HOME/.nvm/versions/node/v24.23.0/bin:$PATH"
# 新环境请自行设置，勿将密钥写入源码：
# export DEEPSEEK_API_KEY='your-key'
npm run build
npm test
npm run typecheck
./start.sh                     # 127.0.0.1:3080；终端输出认证链接
```

另开终端，一键运行真实六阶段实验并记录前后余额：

```bash
cd /home/lmxxf/work/dsh-open-scientist
./scripts/run.sh
```

新 checkout 初始化：

```bash
npm install
npm install --prefix .runtime @deepseek-ai/dsh@0.2.3-alpha.3
node scripts/setup-profiles.mjs
export DSH_HOME="$PWD/.dsh"
for profile in ost-worker ost-headless ost-web; do
  .runtime/node_modules/.bin/dsh plugin --profile "$profile" add "$PWD"
done
npm run build
```

外部依赖路径由 `cordis.patch.yml` 的 `openScientistRoot` 配置；默认读取 `/home/lmxxf/work/ai-theorys-study/wechat/assets/383/open-scientisttwo`，从不修改它。新机器需安装其 Python 依赖、`pdflatex`、`pdfinfo`、`pdftotext`。浏览器测试可用 `CHROMIUM_PATH` 指向兼容的 Chromium；本机复用缓存中的 ARM64 headless shell。

## 三个宿主工具

| 工具 | 输入 | 行为 |
|---|---|---|
| `ost_list_tasks` | 无 | 读取 toy 和 7 个 ICLR 2026 benchmark 的基线描述 |
| `ost_run_experiment` | `task`, `prompt?`, `fastDemo?`, `background?` | 同步等待，或通过 `ctx.jobs.start()` 返回 jobId 和 run |
| `ost_inspect_run` | `run` | 读取真实状态、候选、消融、审计、PDF 元信息及结构自检 |

`fastDemo: true` 缩小探索预算为 K=1，保留子集/全量验证、轨迹进化、三项减法消融、同行评审、独立 test、PDF 编译及 I1–I4 审计，不跳过科研阶段。7 个 benchmark 已接入目录扫描和执行入口；本项目实测交付的是 toy，合成契约自检目前专门适配 `fit_predict`，其他任务会明确报不支持，而不会伪装通过。

后台任务可使用 dsh 的 jobs 工具查询、等待或取消；磁盘 `lifecycle.json` 保存运行/完成/失败状态，运行中读取宿主记录的临时工作区状态，结束后读取归集目录。宿主进程重启不会自动恢复已退出的后台执行。

## 架构与边界

```mermaid
flowchart LR
  U[DeepSeek Web / headless] --> T[Host ost tools]
  T --> J[同步执行 / ctx.jobs]
  J --> P[只读上游 Open-ScientistTwo]
  P --> W[custom worker.py]
  W --> D[dsh ost-worker headless]
  D --> M[官方 deepseek-flash · low]
  D --> R[白名单读取 / model.py 写入 / 合成检查]
  P --> A[真实评测 / 消融 / PDF / I1-I4]
  A --> I[ost_inspect_run presentationMeta]
  I --> C[Web tool.call.toolview 科研卡片]
```

- `package.json` 的 `dsh.bundle.patch` 组合宿主插件；`dsh.client` 声明 Web 依赖，`./client` 是独立构建入口。
- `scripts/build.mjs` 生成 ESM 宿主模块及 dsh ModuleLoader 客户端模块，不改 Harness 源码。
- `output.presentationMeta` 保存领域数据；客户端注册两个 keyed tool view，并提供认证科研面板，复用同一卡片。
- worker 是独立 headless profile，不继承通用 shell、文件写入、网络、子代理工具；实际只暴露 `read_workspace`、`write_model`、`check_model`。
- `templates/AGENTS.deepseek.md` 共 72 行，通过 system prompt 注入。锁住原接口、数值有限性、真实减法消融和裸 JSON/双反斜杠输出；不修改上游锁定的工作区 AGENTS.md。
- wrapper 仅把最终合法 JSON 对象写到 stdout；原始 dsh 事件、工具调用与完整性记录保存在宿主 `worker-audit/`。非法输出保留错误记录，并在同一 dsh 会话显式请求一次格式修复；仍失败即终止。消融规划另校验准确项数并拒绝占位内容。
- 写入前宿主检查 AST、公有函数签名和外部访问原语；只允许 Coding/Engineering 角色在完整读取原文件后写 `model.py`。每次角色调用前后对工作区文件做哈希比较，不允许临时脚本、缓存或其他文件变更。
- 合成检查由宿主 `python -B` 运行，固定随机种子，检查正常/常量/极小样本的形状、有限性与耗时，不接触隐藏评测数据。
- 上游的 `--output` 必须不存在。项目将控制文件放在 run 根目录，科研输出放在其 `research/` 子目录。
- 上游原模板有五个正文节。外置 `scripts/launch.py` 在内存中增加第六节 Conclusion，并要求 Writer 返回该字段；没有替换评测、选择、保护或审计函数。
- I1 重放所有指标与论文表格；I2 保护源码/数据/冻结快照；I3 核验真实参考文献；I4 由 DeepSeek 对照最终代码与配置审核论文。I4 是模型审计，不是形式证明。
- 最终 toy 方案另做三项严格围绕冻结配置的减法控制，每项独立重放两次，保存在 `final-controls.json`；它们不冒充上游论文 I1 清单的一部分。
- `stanford_review.json` 是上游本地七维审稿近似；本项目展示其原始标签与校准限制，不调用默认使用其他模型的独立 verifier CLI。`selfCheck` 另外给出 PDF 可读性、六节结构和指标清单检查。

每次新实验的模型提案可能不同，冻结快照和已记录配置才是确定性重放对象。科研实验使用已知鲁棒回归方法；toy 的意义是验证研究工程闭环，不声称发现新算法。

## 验证与证据

```bash
npm test
npm run typecheck
npm run pack:check
node scripts/inspect.mjs '<run-id>'
OST_RUN='<run-id>' npm run test:web
OST_RUN='<run-id>' node tests/web-session.mjs
```

原生聊天过程组默认折叠，并限制展开高度。浏览器测试先打开过程组验证 keyed 工具卡片，再在同一真实对话中打开科研面板，完整截取共用的卡片组件，所有数据仍来自真实 Host 工具。

`tests/web.mjs` 在真实认证 Web 页面经 Host 工具接口读取产物；`tests/web-session.mjs` 新建真实 Web 会话，让 DeepSeek 调用工具并验证专属卡片，后者会产生少量模型费用。

- 六节英文数学论文：[`docs/manuscript.pdf`](docs/manuscript.pdf)
- 实测报告与全部读数：[`DEV_REPORT.md`](DEV_REPORT.md)
- 工蜂协议：[`templates/AGENTS.deepseek.md`](templates/AGENTS.deepseek.md)
- 真实 Web 会话卡片：[`docs/web-ui-card.png`](docs/web-ui-card.png)
- 完整性、单元测试、打包与浏览器证据：`artifacts/`
- 每轮论文、快照、指标及日志：`outputs/<run-id>/research/`

MIT license；外部 Harness 和科研框架保留其各自许可。
