# 实测开发报告

运行 ID：`2026-12-01T04-53-44-115Z-71f4ea`。全部数值来自磁盘实测产物，无模拟分数。

## 真实结果

- 官方模型：`deepseek-flash` / DeepSeek-V4.1-Flash，reasoning effort `low`。
- 科研引擎耗时：**1831.587 秒**；宿主总耗时：**1831.736 秒**。
- 科研角色调用：**34**；全部使用 dsh headless + DeepSeek。
- Baseline full validation MSE：**1.990690571537**。
- 最优 full validation MSE：**0.040615199966**；下降 **97.959743%**。
- Held-out test MSE：**0.038760481291**；未用于模型选择。
- 最终配置：`{"method": "lts_csteps", "trim_fraction": 0.12, "h_fraction": 0.88, "n_starts": 1, "c_steps": 20, "seed": 0, "standardize": true, "rank_tol": 1e-10, "diagnostics": true, "use_trimming": true, "use_csteps": true, "use_multistart": false, "use_standardization": false}`。

## 余额与费用

- 起始：¥19.27，查询时间 `2026-12-01T04:48:05.520650+00:00`。
- 结束：¥17.61，查询时间 `2026-12-01T05:31:21.730668+00:00`。
- 官方余额差：**¥1.66 CNY**。接口返回精度为分；该差值涵盖此次开发 smoke、失败集成尝试、完整科研和 Web 对话测试。它不是按 token 估算的费用，也不能分离同一密钥在期间的其他并发消费。

## 候选轨迹

| Candidate | Mode | MSE | Verdict |
|---|---|---:|---|
| initial | subset | 0.07364449366471411 | Good |
| initial | full | 0.04063379034126304 | Good |
| seed0 | subset | 0.042844256714704446 | Good |
| seed0 | full | 0.04082580390885812 | Good |
| evolved0 | subset | 0.0428442560582288 | Good |
| evolved0 | full | 0.04082580388696997 | Good |

## 减法消融

以下额外控制全部围绕最终冻结配置，仅关闭真实活动机制；每项评测独立执行两次并对账。它们独立于上游论文 I1 清单，未用于重新选择模型。原框架剪枝前的消融保留在 state.json。

| 实际配置 | Full validation MSE |
|---|---:|
| `{"method": "lts_csteps", "trim_fraction": 0.12, "h_fraction": 0.88, "n_starts": 1, "c_steps": 20, "seed": 0, "standardize": true, "rank_tol": 1e-10, "diagnostics": true, "use_trimming": false, "use_csteps": true, "use_multistart": false, "use_standardization": false}` | 1.990690571537 |
| `{"method": "lts_csteps", "trim_fraction": 0.12, "h_fraction": 0.88, "n_starts": 1, "c_steps": 20, "seed": 0, "standardize": true, "rank_tol": 1e-10, "diagnostics": true, "use_trimming": true, "use_csteps": false, "use_multistart": false, "use_standardization": false}` | 4727.568620581077 |
| `{"method": "lts_csteps", "trim_fraction": 0.12, "h_fraction": 0.88, "n_starts": 1, "c_steps": 20, "seed": 0, "standardize": true, "rank_tol": 1e-10, "diagnostics": true, "use_trimming": false, "use_csteps": false, "use_multistart": false, "use_standardization": false}` | 1.990690571537 |

## 四项审计

- I1：PASS，19 个冻结指标声明全部真实重放并与论文表格核对。
- I2：PASS，受保护源文件和快照哈希保持一致；额外 worker 工具与文件变更记录在 `outputs/2026-12-01T04-53-44-115Z-71f4ea/worker-audit/`。
- I3：PASS，1 条参考文献逐条核验 DOI/标题。
- I4：PASS。原始证据：Config.json and model.py match the manuscript's described execution. In the selected config method=lts_csteps, trim_fraction=0.12, h_fraction=0.88, n_starts=1, c_steps=20, seed=0, rank_tol=1e-10, use_trimming=true, use_csteps=true, use_multistart=false, use_standardization=false. Code computes h once as max(1,min(n,min(floor(0.88n),floor(0.88n)))) and raises it to min(n,p) only when h<p and n>=p; standardization is the conjunction standardize AND use_standardization, so it is off; n_starts_used is forced to 1 because use_multistart is false; steps_used is 20; rng=default_rng(0) draws one subset of size min(p,n). _svd_solve computes rank as count(s > rank_tol*s[0]) and returns V_r Sigma_r^{-1} U_r^T y, with strict rejection only if requested; default auto returns the truncated solution. The concentration loop selects the h smallest squared residuals, stops on an unchanged subset, then performs the described final refit and scores the final h-smallest residual sum. Diagnostics expose h, n_starts, c_steps, rank, n_zero_scale, n_inliers, objective, best_start, and condition, with no retained indices. The untrimmed path solves the full design, and the manuscript correctly discloses that multistart and standardization are inactive and does not claim ablations for them. No substantive contradiction or unimplemented active mechanism found.
- I4 真实审计轨迹：[False, False, True]；失败反馈和修订前提保留在 trace.jsonl，未跳过审计。
- 本地审稿：3.428571/10，Reject。此为未校准七维平均近似，不是 Stanford 官方评分。

## 论文与 Web 证据

- 论文：`outputs/2026-12-01T04-53-44-115Z-71f4ea/research/manuscript.pdf`。
- 原生数学编译：`{"native_math": true, "returncodes": [0, 0], "fallback": false}`。
- PDF 字节：230975；六个编号正文节均由真实 Writer 输出。
- 卡片：`docs/web-ui-card.png`；Web 会话全景：`docs/web-ui-session.png`。
- `artifacts/web-session-validation.json` 证明真实 DeepSeek Web 会话调用 keyed tool view。

```text
Title:           
Subject:         
Keywords:        
Author:          
Creator:         LaTeX with hyperref
Producer:        pdfTeX-1.40.25
CreationDate:    Tue Dec  1 13:21:15 2026 CST
ModDate:         Tue Dec  1 13:21:15 2026 CST
Custom Metadata: yes
Metadata Stream: no
Tagged:          no
UserProperties:  no
Suspects:        no
Form:            none
JavaScript:      no
Pages:           7
Encrypted:       no
Page size:       595.276 x 841.89 pts (A4)
Page rot:        0
File size:       230975 bytes
Optimized:       no
PDF version:     1.5
```

## 工程实现

- 树外 bundle + client 双入口，Host 三工具 → custom backend → 受限 dsh worker → presentationMeta → keyed React 卡片。
- ctx.jobs 提供后台任务，持久 lifecycle 记录状态、失败原因与真实耗时；同步模式由 headless 调用实测。
- 72 行工蜂协议通过 system prompt 注入，避免破坏原框架 AGENTS.md 的哈希保护。
- AST 与函数签名检查、三类合成输入检查、角色前后文件哈希和工具事件 allowlist 共同约束 worker。
- 本轮发现 1 份项数/占位内容不合法的可选剪枝规划，原框架未执行这些提案；计数来自 trace.jsonl。本项目另补做最终配置的三项真实减法控制及逐项重放，未将未执行提案算作实验。
- 六章适配仅添加 Conclusion 字段和内存中的模板节列表；未改上游仓库。
- toy 训练矩阵 400×4 float64 为 12,800 字节，增广矩阵 400×5 为 16,000 字节；五种子串行评估，固定单线程 BLAS，无 GPU。

## 开发中实际修复的契约错误

- 最初提前创建了上游必须不存在的输出目录，已改用 run/research 分层。
- headless 不自动组合声明的 agent preset；worker 工具已作为 profile 直接贡献，显式关闭通用工具。
- 未完成指标原先为 undefined，被 dsh 无损 JSON 校验拒绝；现显式使用 null。
- Web list slot 需要 options.id；已按原生 slots API 修正，并通过真实浏览器验证。

## 验证和复现

```bash
cd /home/lmxxf/work/dsh-open-scientist
npm run build && npm run typecheck && npm test
./start.sh
OST_RUN=2026-12-01T04-53-44-115Z-71f4ea npm run test:web
OST_RUN=2026-12-01T04-53-44-115Z-71f4ea node tests/web-session.mjs
./scripts/run.sh
```

- 测试原始输出：`artifacts/unit-tests.txt`、`artifacts/pack-check.txt`、`artifacts/web-validation.json`。
- `artifacts/source-status-before.txt` 与 `artifacts/source-status-after.txt` 相同，外部 Git 工作区未被此任务修改。
- 未触碰网络代理服务、VPN 配置或指定记忆项目。
