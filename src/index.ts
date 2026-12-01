import type { Context } from '@deepseek-ai/cordis';
import Schema from '@deepseek-ai/schemastery';
import { defineTool } from '@deepseek-ai/dsh-tools';
import type {} from '@deepseek-ai/dsh-host-webserver';
import { brandString } from '@deepseek-ai/dsh-brand';
import type { ToolCallId } from '@deepseek-ai/dsh-llm';
import { randomUUID } from 'node:crypto';
import { readFile, readdir, mkdir, writeFile, realpath, stat } from 'node:fs/promises';
import { resolve, relative, join } from 'node:path';
import { spawn, execFile } from 'node:child_process';
import { promisify } from 'node:util';
export const name = 'open-scientist';
export const inject = ['tools'];
export interface Config {
    openScientistRoot: string;
    workerProfile: string;
    model: string;
    outputRoot: string;
}
export const Config: Schema<Config> = Schema.object({ openScientistRoot: Schema.string().required(), workerProfile: Schema.string().default('ost-worker'), model: Schema.string().default('deepseek-flash'), outputRoot: Schema.string().required() });
const packageRoot = new URL('../', import.meta.url).pathname;
async function json(p: string, fallback: any = null) { try {
    return JSON.parse(await readFile(p, 'utf8'));
}
catch (e: any) {
    if (e.code === 'ENOENT')
        return fallback;
    throw e;
} }
export async function tasks(root: string) { const dirs = ['examples/toy_ridge_ood']; for (const n of await readdir(join(root, 'benchmarks'))) {
    try {
        await stat(join(root, 'benchmarks', n, 'model.py'));
        dirs.push('benchmarks/' + n);
    }
    catch (e: any) {
        if (e.code !== 'ENOENT' && e.code !== 'ENOTDIR')
            throw e;
    }
} return Promise.all(dirs.map(async (id) => ({ id, spec: await json(join(root, id, 'task_spec.json')), baseline: (await readFile(join(root, id, 'baseline_paper.md'), 'utf8')).slice(0, 2400) }))); }
export async function inspectRun(root: string, run: string) {
    const control = await realpath(resolve(root, run)), base = await realpath(root);
    if (relative(base, control).startsWith('..'))
        throw Error('Run outside outputRoot');
    let out = control;
    try {
        out = await realpath(join(control, 'research'));
    }
    catch (e: any) {
        if (e.code !== 'ENOENT')
            throw e;
        const live = await json(join(control, 'worker-audit/workspace.json'));
        if (live?.path?.startsWith('/tmp/ost-ws-')) {
            try {
                out = await realpath(live.path);
            }
            catch (e: any) {
                if (e.code !== 'ENOENT')
                    throw e;
            }
        }
    }
    const state = await json(join(out, 'state.json'), []), claims = await json(join(out, 'claims.json'), []), receipt = await json(join(out, 'smoke_receipt.json')), audit = await json(join(out, 'audit_report.json')), four = state.findLast((x: any) => x.stage === 4);
    let pdf: any = null;
    try {
        const path = join(out, 'manuscript.pdf');
        const s = await stat(path);
        const { stdout } = await promisify(execFile)('pdfinfo', [path]);
        pdf = { path, bytes: s.size, pages: Number(stdout.match(/Pages:\s+(\d+)/)?.[1]) };
    }
    catch (e: any) {
        if (e.code !== 'ENOENT')
            throw e;
    }
    const lifecycle = await json(join(control, 'lifecycle.json')), finalControls = await json(join(control, 'final-controls.json'));
    const baseline = receipt?.baseline_full ?? claims.find((c: any) => c.label === 'baseline_full')?.value ?? null, best = receipt?.best ?? four?.best ?? null;
    return { kind: 'open-scientist-dashboard', run: relative(base, control), path: out, status: receipt?.success ? 'completed' : await json(join(out, 'failure.json')) ? 'failed' : lifecycle?.status ?? 'running', stages: [1, 2, 3, 4, 5, 6].map(n => ({ stage: n, status: state.some((x: any) => x.stage === n) ? 'completed' : 'pending' })), baseline, best, improvement: typeof baseline === 'number' && best ? 100 * (baseline - best.value) / baseline : null, trajectory: state.filter((x: any) => [2, 3].includes(x.stage)), ablations: finalControls?.controls ?? four?.ablations ?? [], ablationSource: finalControls ? 'independently replayed controls on exact final configuration' : 'upstream measured controls before final pruning', pipelineAblations: four?.ablations ?? [], audits: audit ?? null, receipt, pdf, claims: claims.length, pdfBuild: await json(join(out, 'pdf_build.json')), localReview: await json(join(out, 'stanford_review.json')), selfCheck: { type: 'structural', sixSections: pdf ? ((await readFile(join(out, 'manuscript.tex'), 'utf8')).match(/\\section\{/g) ?? []).length : null, pdfReadable: !!pdf, claimManifestPresent: claims.length > 0 }, lifecycle };
}
export function apply(ctx: Context, config: Config) {
    const output = { schema: { type: 'json' } as any, render: (_a: any, v: any) => [{ type: 'text' as const, text: JSON.stringify(v) }], presentationMeta: (_a: any, v: any) => v };
    const tool = (name: string, description: string, parameters: any, execute: any) => { ctx.tools.register(defineTool({ name, description, parameters, output, execute })); };
    tool('ost_list_tasks', 'List the built-in research tasks and immutable baseline descriptions.', {}, async () => ({ tasks: await tasks(config.openScientistRoot) }));
    tool('ost_inspect_run', 'Read actual experiment artifacts, audit results, ablations and PDF information.', { run: { type: 'string', required: true } }, async (a: any) => inspectRun(config.outputRoot, a.run));
    tool('ost_run_experiment', 'Run all six Open-ScientistTwo stages using only DeepSeek dsh workers. Set background for jobs; inspect run to collect progress.', { task: { type: 'string', required: true }, prompt: { type: 'string' }, fastDemo: { type: 'boolean' }, background: { type: 'boolean' } }, async (a: any, execution: any) => {
        if (!(await tasks(config.openScientistRoot)).some(t => t.id === a.task))
            throw Error('Unknown built-in task');
        const run = new Date().toISOString().replace(/[:.]/g, '-') + '-' + randomUUID().slice(0, 6), out = join(config.outputRoot, run);
        await mkdir(out, { recursive: true });
        const py = join(config.openScientistRoot, '.venv/bin/python');
        const args = ['-B', join(packageRoot, 'scripts/launch.py'), '--source', join(config.openScientistRoot, a.task), '--output', join(out, 'research'), '--backend', 'custom', '--model', config.model, '--role-timeout', '480'];
        if (a.fastDemo)
            args.push('--fast-demo');
        if (a.prompt)
            args.push('--prompt', a.prompt);
        args.push('--custom', 'python3', join(packageRoot, 'scripts/worker.py'));
        const controller = new AbortController();
        const started = Date.now();
        let child: any;
        const go = async () => {
            await writeFile(join(out, 'lifecycle.json'), JSON.stringify({ status: 'running', startedAt: new Date(started).toISOString(), model: config.model, workerProfile: config.workerProfile }));
            const log = await import('node:fs').then(m => m.createWriteStream(join(out, 'engine.log')));
            try {
                await new Promise<void>((yes, no) => { child = spawn(py, args, { cwd: config.openScientistRoot, env: { ...process.env, PYTHONDONTWRITEBYTECODE: '1', OPENBLAS_NUM_THREADS: '1', OMP_NUM_THREADS: '1', OST_SOURCE_ROOT: config.openScientistRoot, OST_PYTHON: py, OST_AUDIT_ROOT: join(out, 'worker-audit'), OST_WORKER_PROFILE: config.workerProfile, OST_MODEL: config.model } }); const cancel = () => child.kill('SIGTERM'); controller.signal.addEventListener('abort', cancel, { once: true }); if (controller.signal.aborted)
                    cancel(); child.stdout.pipe(log, { end: false }); child.stderr.pipe(log, { end: false }); child.on('error', no); child.on('close', (code: number) => { controller.signal.removeEventListener('abort', cancel); code === 0 ? yes() : no(Error('Scientific pipeline exited ' + code + '; inspect engine.log')); }); });
                if (a.task === 'examples/toy_ridge_ood')
                    await promisify(execFile)(py, ['-B', join(packageRoot, 'scripts/final_controls.py'), join(config.openScientistRoot, a.task), out], { timeout: 120000, env: { ...process.env, PYTHONDONTWRITEBYTECODE: '1', OPENBLAS_NUM_THREADS: '1' } });
                await writeFile(join(out, 'lifecycle.json'), JSON.stringify({ status: 'completed', seconds: (Date.now() - started) / 1000, model: config.model }));
                return await inspectRun(config.outputRoot, run);
            }
            catch (e) {
                await writeFile(join(out, 'lifecycle.json'), JSON.stringify({ status: controller.signal.aborted ? 'cancelled' : 'failed', seconds: (Date.now() - started) / 1000, error: String(e) }));
                throw e;
            }
            finally {
                log.end();
            }
        };
        if (a.background) {
            const jobs = (ctx as any).jobs;
            if (!jobs)
                throw Error('ctx.jobs unavailable');
            const jobId = jobs.start({ kind: 'ost', label: 'Open-ScientistTwo ' + a.task, run() { const done = go().then(v => ({ status: 'completed', result: JSON.stringify(v) })).catch(e => ({ status: 'failed', detail: String(e) })); return { done, cancel() { controller.abort(); } }; } });
            return { kind: 'open-scientist-dashboard', run, status: 'running', jobId, stages: [] };
        }
        const abort = () => controller.abort();
        execution.signal.addEventListener('abort', abort, { once: true });
        try {
            return await go();
        }
        finally {
            execution.signal.removeEventListener('abort', abort);
        }
    });
    ctx.inject(['webServer'], web => { web.effect(() => web.webServer.register({ kind: 'exact', path: '/api/ost/tool', auth: 'required', async handler(req, res) { res.setHeader('content-type', 'application/json'); try {
            if (req.method !== 'POST') {
                res.statusCode = 405;
                res.end('{}');
                return;
            }
            let s = '';
            for await (const c of req) {
                s += c;
                if (s.length > 16384)
                    throw Error('Request too large');
            }
            const a = JSON.parse(s);
            if (!['ost_inspect_run', 'ost_list_tasks', 'ost_run_experiment'].includes(a.tool))
                throw Error('Unknown tool');
            const r = await web.tools.execute({ calls: [{ type: 'tool-call', id: brandString<ToolCallId>(randomUUID()), name: a.tool, arguments: JSON.stringify(a.args ?? {}) }], signal: AbortSignal.timeout(3600000) });
            res.end(JSON.stringify(r.results[0]?.result));
        }
        catch (e) {
            res.statusCode = 400;
            res.end(JSON.stringify({ error: String(e) }));
        } } }), 'ost authenticated tool endpoint'); });
}
