import { useEffect, useState } from 'react';
export const inject = ['slots'];
const titles = ['Read & novelty', 'Code & validate', 'Evolve traces', 'Subtract & ablate', 'Write & compile', 'Audit I1–I4'];
export function ResearchCard({ data: d }: {
    data: any;
}) { return <section className="ost-card" data-testid="ost-card"><header><div><small>DEEPSEEK V4.1-FLASH · AUTONOMOUS RESEARCH</small><h1>Open-ScientistTwo</h1></div><b>{d.status}</b></header><div className="ost-stages">{titles.map((t, i) => <div key={t}><b>{d.stages?.find((s: any) => s.stage === i + 1)?.status === 'completed' ? '✓' : '○'} 0{i + 1}</b><span>{t}</span></div>)}</div><div className="ost-metrics"><div><small>BASELINE MSE</small><strong>{d.baseline?.toFixed(6) ?? '—'}</strong></div><span>→</span><div><small>BEST VALIDATION MSE</small><strong>{d.best?.value?.toFixed(6) ?? '—'}</strong></div><div><small>REDUCTION</small><strong>{d.improvement?.toFixed(2) ?? '—'}%</strong></div></div><h3>Subtractive ablation</h3><p style={{ fontSize: 11, color: "#557b80" }}>{d.ablationSource}</p><table><thead><tr><th>Control changes vs selected config</th><th>Validation MSE</th></tr></thead><tbody>{d.ablations?.map((x: any, i: number) => <tr key={i}><td><code>{Object.entries(x.config).filter(([k, v]) => d.best?.config?.[k] !== v).map(([k, v]) => `${k}=${JSON.stringify(v)}`).join(', ') || 'Selected pruned configuration (identical)'}</code></td><td>{x.value.toFixed(6)}</td></tr>)}</tbody></table><h3>Integrity gates</h3><div className="ost-audits">{['I1', 'I2', 'I3', 'I4'].map(k => <div key={k}><b>{k}</b><span>{d.audits ? (d.audits[k]?.pass_ === true || d.audits[k]?.aligned === true) ? '✓ PASS' : '✕ NOT PASSED' : 'pending'}</span></div>)}</div><h3>Candidate validation trajectory</h3><table><thead><tr><th>Candidate</th><th>Split</th><th>MSE</th><th>Verdict</th></tr></thead><tbody>{d.trajectory?.filter((x: any) => x.stage === 2).map((x: any, i: number) => <tr key={i}><td>{x.label}</td><td>{x.mode}</td><td>{x.value?.toFixed(6) ?? 'failed'}</td><td>{x.decision}</td></tr>)}</tbody></table><details><summary>Candidate evolution · {d.trajectory?.length ?? 0} events</summary><pre>{JSON.stringify(d.trajectory, null, 2)}</pre></details><footer><h3>manuscript.pdf</h3><p>{d.pdf ? `${d.pdf.pages} pages · ${(d.pdf.bytes / 1024).toFixed(1)} KiB · ${d.selfCheck?.sixSections} sections` : 'Pending compilation'}</p><code>{d.pdf?.path ?? d.path}</code>{d.localReview && <p>Local reviewer: {d.localReview.total.toFixed(2)} / 10 · {d.localReview.decision} · uncalibrated proxy</p>}<p>{d.lifecycle?.seconds ? `Wall time ${d.lifecycle.seconds.toFixed(1)} s · ` : ''}{d.claims ?? 0} reproducible metric claims</p></footer></section>; }
function ToolView(p: any) { if (p.phase !== 'result')
    return <p>Open-ScientistTwo · {p.phase}</p>; return p.block.meta?.kind === 'open-scientist-dashboard' ? <ResearchCard data={p.block.meta}/> : <pre>{JSON.stringify(p.block.content)}</pre>; }
function Panel() {
    const [open, setOpen] = useState(false), [run, setRun] = useState(''), [runs, setRuns] = useState<any[]>([]), [taskList, setTaskList] = useState<any[]>([]), [newTask, setNewTask] = useState('examples/toy_ridge_ood'), [newPrompt, setNewPrompt] = useState(''), [fastDemo, setFastDemo] = useState(true), [launching, setLaunching] = useState(false), [data, setData] = useState<any>(null), [error, setError] = useState('');
    async function refreshRuns(preferred?: string) {
        const r = await fetch('/api/ost/tool', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ tool: 'ost_list_runs', args: {} }) });
        const v = await r.json();
        const list = v?.meta?.runs ?? [];
        setRuns(list);
        const def = preferred || run || (list.find((x: any) => x.status === 'completed') ?? list[0])?.id || '';
        if (def) {
            setRun(def);
            await inspect(def);
        }
    }
    async function inspect(targetRun?: string) {
        try {
            setError('');
            const chosen = targetRun !== undefined ? targetRun : run;
            const r = await fetch('/api/ost/tool', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ tool: 'ost_inspect_run', args: { run: chosen } }) });
            const v = await r.json();
            if (!r.ok || v.isError)
                throw Error(JSON.stringify(v));
            setData(v.meta);
            if (!chosen && v.meta?.run)
                setRun(v.meta.run);
        }
        catch (e) {
            setError(String(e));
        }
    }
    async function startExperiment() {
        try {
            setError('');
            setLaunching(true);
            const r = await fetch('/api/ost/tool', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ tool: 'ost_run_experiment', args: { task: newTask, prompt: newPrompt || undefined, fastDemo, background: true } }) });
            const v = await r.json();
            if (!r.ok || v.isError)
                throw Error(JSON.stringify(v));
            if (v?.meta?.run)
                await refreshRuns(v.meta.run);
        }
        catch (e) {
            setError(String(e));
        }
        finally {
            setLaunching(false);
        }
    }
    useEffect(() => {
        if (!open)
            return;
        (async () => {
            try {
                fetch('/api/ost/tool', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ tool: 'ost_list_tasks', args: {} }) }).then(r => r.json()).then(v => setTaskList(v?.meta?.tasks ?? [])).catch(() => {});
                await refreshRuns();
            }
            catch (e) {
                setError(String(e));
            }
        })();
    }, [open]);
    return <div className="ost-panel"><button onClick={() => setOpen(!open)}>Open Scientist · Research dashboard</button>{open && <div className="ost-dialog"><details style={{ marginBottom: 14, background: '#e3eeee', padding: '10px 14px', borderRadius: 10 }}><summary style={{ cursor: 'pointer', fontWeight: 600 }}>+ Start New 6-Stage Research</summary><div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center', marginTop: 10 }}><input aria-label="Task ID or path" value={newTask} onChange={e => setNewTask(e.target.value)} placeholder="Built-in task ID or /path/to/my_task" list="ost-builtin-tasks" style={{ width: 290, margin: 0 }}/><datalist id="ost-builtin-tasks">{taskList.map((t: any) => <option key={t.id} value={t.id}/>)}</datalist><input aria-label="Research prompt" value={newPrompt} onChange={e => setNewPrompt(e.target.value)} placeholder="Optional research direction / hypothesis prompt" style={{ width: 340, margin: 0 }}/><label style={{ fontSize: 13 }}><input type="checkbox" checked={fastDemo} onChange={e => setFastDemo(e.target.checked)} style={{ width: 'auto', margin: '0 6px 0 0' }}/>Fast mode</label><button disabled={launching} onClick={startExperiment}>{launching ? 'Launching...' : 'Launch in background'}</button></div></details><div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}><label>Experiment directory<input aria-label="Experiment directory" value={run} placeholder="Latest completed run" onChange={e => setRun(e.target.value)}/></label>{runs.length > 0 && <select aria-label="Select recorded run" value={run} onChange={e => { setRun(e.target.value); inspect(e.target.value); }} style={{ padding: '9px 10px', borderRadius: 6, border: '1px solid #b8cccd' }}>{runs.map((x: any) => <option key={x.id} value={x.id}>{x.id} ({x.status})</option>)}</select>}<button onClick={() => inspect()}>Refresh / Inspect</button></div>{error && <p role="alert">{error}</p>}{data && <ResearchCard data={data}/>}</div>}</div>;
}
export function apply(ctx: any) { ctx.slots.inject('tool.call.toolview', function* () { for (const key of ['ost_run_experiment', 'ost_inspect_run'])
    yield ctx.slots.register({ name: 'tool.call.toolview', key }, ToolView); }); ctx.slots.inject('shell.overlay', () => ctx.slots.register({ name: 'shell.overlay', id: 'ost-dashboard' }, Panel)); const style = document.createElement('style'); style.textContent = `.ost-panel{position:fixed;right:20px;bottom:20px;z-index:1000;font:14px system-ui}.ost-panel button{background:#133e44;color:#fff;border:0;border-radius:8px;padding:12px;cursor:pointer}.ost-dialog{position:absolute;bottom:52px;right:0;width:min(1060px,94vw);max-height:90vh;overflow:auto;background:#eff4f4;border:1px solid #c8d8d9;border-radius:16px;padding:20px;color:#142f34;box-shadow:0 15px 70px #0004}.ost-dialog input{margin:0 12px;padding:9px;width:450px}.ost-card{background:#fcfefd;color:#18373c;border:1px solid #ccdddd;border-radius:14px;padding:28px;font:14px/1.5 system-ui;margin-top:16px}.ost-card header{display:flex;justify-content:space-between;align-items:center}.ost-card h1{font-size:32px;margin:4px 0 20px}.ost-card small{letter-spacing:1.4px;font-size:10px;color:#557b80}.ost-card header>b{background:#d9f5df;padding:6px 14px;border-radius:20px}.ost-stages{display:grid;grid-template-columns:repeat(6,1fr);gap:7px}.ost-stages div{background:#e8f3f0;padding:10px;border-radius:8px}.ost-stages span{display:block;font-size:11px;margin-top:8px}.ost-stages b{color:#13745b}.ost-metrics{display:flex;justify-content:space-between;align-items:center;background:#133e44;color:white;margin:22px 0;padding:22px;border-radius:10px}.ost-metrics small{display:block;color:#abd4d4}.ost-metrics strong{font-size:30px}.ost-card table{width:100%;border-collapse:collapse}.ost-card th{text-align:left;color:#577b80;font-size:11px;text-transform:uppercase}.ost-card td,.ost-card th{padding:9px;border-bottom:1px solid #dbe6e5}.ost-card code{font-size:11px;overflow-wrap:anywhere}.ost-audits{display:grid;grid-template-columns:repeat(4,1fr);gap:10px}.ost-audits div{border:1px solid #b9dbcb;background:#edf9f1;border-radius:8px;padding:12px;overflow-wrap:anywhere}.ost-audits span{display:block;font-size:11px}.ost-card details{margin:16px 0}.ost-card pre{white-space:pre-wrap;max-height:200px;overflow:auto}.ost-card footer{border-top:1px solid #dbe6e5;color:#557b80}.ost-card h3{font-size:14px}`; document.head.append(style); ctx.on('dispose', () => style.remove()); }
