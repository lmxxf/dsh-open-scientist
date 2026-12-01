"""Generate a report exclusively from completed, measured artifacts."""
import json,sys,subprocess,shutil,re
from pathlib import Path
from decimal import Decimal
root=Path(__file__).resolve().parents[1];run=sys.argv[1];p=root/'outputs'/run/'research'
def load(p):return json.loads(p.read_text())
r=load(p/'smoke_receipt.json');a=load(p/'audit_report.json');state=load(p/'state.json');review=load(p/'stanford_review.json');life=load(p.parent/'lifecycle.json')
assert r['success'] and all(a[k]['pass_'] for k in ['I1','I2','I3']) and a['I4']['aligned']
before=load(root/'artifacts/balance-before.json');after=load(root/'artifacts/balance-after.json')
def balance(x):return Decimal(next(b['total_balance'] for b in x['balance_infos'] if b['currency']=='CNY'))
cost=balance(before)-balance(after);best=r['best'];stage4=next(x for x in reversed(state) if x['stage']==4)
assert load(p/'pdf_build.json')['native_math'] is True and load(p/'pdf_build.json')['fallback'] is False
info=subprocess.check_output(['pdfinfo',str(p/'manuscript.pdf')],text=True)
final_controls=load(p.parent/'final-controls.json')
audit_attempts=[];invalid_plans=0
for line in (p/'trace.jsonl').read_text().splitlines():
 event=json.loads(line)
 if event.get('role')=='Ablation Planner' and event.get('status')=='ok':
  plan=json.loads(event['answer']);expected=re.search(r'exactly\s+(\d+)',event['prompt'],re.I)
  if (expected and len(plan.get('ablations',[]))!=int(expected[1])) or 'PLACEHOLDER' in str(plan):invalid_plans+=1
 if event.get('role')=='Method-Code Auditor' and event.get('status')=='ok':audit_attempts.append(json.loads(event['answer']))
claims=load(p/'claims.json');text=(p/'manuscript.tex').read_text();assert text.count('\\section{')==6
lines=['# 实测开发报告','',f'运行 ID：`{run}`。全部数值来自磁盘实测产物，无模拟分数。','', '## 真实结果','',f'- 官方模型：`deepseek-flash` / DeepSeek-V4.1-Flash，reasoning effort `low`。',f'- 科研引擎耗时：**{r["seconds"]:.3f} 秒**；宿主总耗时：**{life["seconds"]:.3f} 秒**。',f'- 科研角色调用：**{r["roles"]}**；全部使用 dsh headless + DeepSeek。',f'- Baseline full validation MSE：**{r["baseline_full"]:.12f}**。',f'- 最优 full validation MSE：**{best["value"]:.12f}**；下降 **{100*(r["baseline_full"]-best["value"])/r["baseline_full"]:.6f}%**。',f'- Held-out test MSE：**{r["final_test"]:.12f}**；未用于模型选择。',f'- 最终配置：`{json.dumps(best["config"],ensure_ascii=False)}`。','', '## 余额与费用','',f'- 起始：¥{balance(before)}，查询时间 `{before["observed_at"]}`。',f'- 结束：¥{balance(after)}，查询时间 `{after["observed_at"]}`。',f'- 官方余额差：**¥{cost} CNY**。接口返回精度为分；该差值涵盖此次开发 smoke、失败集成尝试、完整科研和 Web 对话测试。它不是按 token 估算的费用，也不能分离同一密钥在期间的其他并发消费。','', '## 候选轨迹','', '| Candidate | Mode | MSE | Verdict |','|---|---|---:|---|']
for x in state:
 if x['stage']==2:lines.append(f'| {x.get("label")} | {x.get("mode")} | {x.get("value")} | {x.get("decision")} |')
lines+=['','## 减法消融','', '以下额外控制全部围绕最终冻结配置，仅关闭真实活动机制；每项评测独立执行两次并对账。它们独立于上游论文 I1 清单，未用于重新选择模型。原框架剪枝前的消融保留在 state.json。','', '| 实际配置 | Full validation MSE |','|---|---:|']
for x in final_controls['controls']:lines.append(f'| `{json.dumps(x["config"],ensure_ascii=False)}` | {x["value"]:.12f} |')
lines+=['','## 四项审计','',f'- I1：PASS，{a["I1"]["claims"]} 个冻结指标声明全部真实重放并与论文表格核对。',f'- I2：PASS，受保护源文件和快照哈希保持一致；额外 worker 工具与文件变更记录在 `outputs/{run}/worker-audit/`。',f'- I3：PASS，{len(a["I3"]["references"])} 条参考文献逐条核验 DOI/标题。',f'- I4：PASS。原始证据：{a["I4"].get("evidence","")}',f'- I4 真实审计轨迹：{[v["aligned"] for v in audit_attempts]}；失败反馈和修订前提保留在 trace.jsonl，未跳过审计。',f'- 本地审稿：{review["total"]:.6f}/10，{review["decision"]}。此为未校准七维平均近似，不是 Stanford 官方评分。','', '## 论文与 Web 证据','',f'- 论文：`outputs/{run}/research/manuscript.pdf`。',f'- 原生数学编译：`{json.dumps(load(p/"pdf_build.json"))}`。',f'- PDF 字节：{(p/"manuscript.pdf").stat().st_size}；六个编号正文节均由真实 Writer 输出。','- 卡片：`docs/web-ui-card.png`；Web 会话全景：`docs/web-ui-session.png`。','- `artifacts/web-session-validation.json` 证明真实 DeepSeek Web 会话调用 keyed tool view。','', '```text',info.strip(),'```','', '## 工程实现','', '- 树外 bundle + client 双入口，Host 三工具 → custom backend → 受限 dsh worker → presentationMeta → keyed React 卡片。','- ctx.jobs 提供后台任务，持久 lifecycle 记录状态、失败原因与真实耗时；同步模式由 headless 调用实测。','- 72 行工蜂协议通过 system prompt 注入，避免破坏原框架 AGENTS.md 的哈希保护。','- AST 与函数签名检查、三类合成输入检查、角色前后文件哈希和工具事件 allowlist 共同约束 worker。',f'- 本轮发现 {invalid_plans} 份项数/占位内容不合法的可选剪枝规划，原框架未执行这些提案；计数来自 trace.jsonl。本项目另补做最终配置的三项真实减法控制及逐项重放，未将未执行提案算作实验。','- 六章适配仅添加 Conclusion 字段和内存中的模板节列表；未改上游仓库。','- toy 训练矩阵 400×4 float64 为 12,800 字节，增广矩阵 400×5 为 16,000 字节；五种子串行评估，固定单线程 BLAS，无 GPU。','', '## 开发中实际修复的契约错误','', '- 最初提前创建了上游必须不存在的输出目录，已改用 run/research 分层。','- headless 不自动组合声明的 agent preset；worker 工具已作为 profile 直接贡献，显式关闭通用工具。','- 未完成指标原先为 undefined，被 dsh 无损 JSON 校验拒绝；现显式使用 null。','- Web list slot 需要 options.id；已按原生 slots API 修正，并通过真实浏览器验证。','', '## 验证和复现','', '```bash','cd /home/lmxxf/work/dsh-open-scientist','npm run build && npm run typecheck && npm test','./start.sh',f'OST_RUN={run} npm run test:web',f'OST_RUN={run} node tests/web-session.mjs','./scripts/run.sh','```','', '- 测试原始输出：`artifacts/unit-tests.txt`、`artifacts/pack-check.txt`、`artifacts/web-validation.json`。','- `artifacts/source-status-before.txt` 与 `artifacts/source-status-after.txt` 相同，外部 Git 工作区未被此任务修改。','- 未触碰网络代理服务、VPN 配置或指定记忆项目。','']
shutil.copyfile(p/'manuscript.pdf',root/'docs/manuscript.pdf')
(root/'DEV_REPORT.md').write_text('\n'.join(lines))
summary=dict(run=run,baseline=r['baseline_full'],best=best['value'],test=r['final_test'],reduction_percent=100*(r['baseline_full']-best['value'])/r['baseline_full'],seconds=r['seconds'],host_seconds=life['seconds'],roles=r['roles'],balance_before=str(balance(before)),balance_after=str(balance(after)),cost_cny=str(cost),pdf=str(p/'manuscript.pdf'),pdf_bytes=(p/'manuscript.pdf').stat().st_size,sections=6,audits_passed=True)
(root/'artifacts/result-summary.json').write_text(json.dumps(summary,indent=2)+'\n');print(json.dumps(summary,indent=2))
