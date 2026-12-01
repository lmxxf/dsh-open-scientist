// src/index.ts
import Schema from "@deepseek-ai/schemastery";
import { defineTool } from "@deepseek-ai/dsh-tools";
import { brandString } from "@deepseek-ai/dsh-brand";
import { randomUUID } from "node:crypto";
import { readFile, readdir, mkdir, writeFile, realpath, stat } from "node:fs/promises";
import { resolve, relative, join } from "node:path";
import { spawn, execFile } from "node:child_process";
import { promisify } from "node:util";
var name = "open-scientist";
var inject = ["tools"];
var packageRoot = new URL("../", import.meta.url).pathname;
var Config = Schema.object({ openScientistRoot: Schema.string(), workerProfile: Schema.string().default("ost-worker"), model: Schema.string().default("deepseek-flash"), outputRoot: Schema.string() });
async function resolvePython(sciRoot) {
  for (const cand of [process.env.OST_PYTHON, join(packageRoot, ".runtime/pyvenv/bin/python"), join(sciRoot, ".venv/bin/python")]) {
    if (cand && await stat(cand).then(() => true, () => false))
      return cand;
  }
  const ok = await promisify(execFile)("python3", ["-I", "-c", "import numpy"], { timeout: 1e4 }).then(() => true, () => false);
  if (ok)
    return "python3";
  const venvPy = join(packageRoot, ".runtime/pyvenv/bin/python");
  await promisify(execFile)("python3", ["-m", "venv", join(packageRoot, ".runtime/pyvenv")], { timeout: 6e4 });
  await promisify(execFile)(venvPy, ["-m", "pip", "install", "-q", "-e", `${sciRoot}[toy]`], { timeout: 18e4 });
  return venvPy;
}
async function json(p, fallback = null) {
  try {
    return JSON.parse(await readFile(p, "utf8"));
  } catch (e) {
    if (e.code === "ENOENT")
      return fallback;
    throw e;
  }
}
async function tasks(root) {
  const dirs = ["examples/toy_ridge_ood"];
  for (const n of await readdir(join(root, "benchmarks"))) {
    try {
      await stat(join(root, "benchmarks", n, "model.py"));
      dirs.push("benchmarks/" + n);
    } catch (e) {
      if (e.code !== "ENOENT" && e.code !== "ENOTDIR")
        throw e;
    }
  }
  return Promise.all(dirs.map(async (id) => ({ id, spec: await json(join(root, id, "task_spec.json")), baseline: (await readFile(join(root, id, "baseline_paper.md"), "utf8")).slice(0, 2400) })));
}
async function listRuns(root) {
  const entries = await readdir(root, { withFileTypes: true }).catch(() => []);
  const runs = [];
  for (const e of entries) {
    if (!e.isDirectory() || e.name.startsWith("."))
      continue;
    const dir = join(root, e.name);
    const lifecycle = await json(join(dir, "lifecycle.json"));
    const receipt = await json(join(dir, "research/smoke_receipt.json")) ?? await json(join(dir, "smoke_receipt.json"));
    const status = receipt?.success ? "completed" : lifecycle?.status ?? "incomplete";
    runs.push({ id: e.name, status, seconds: lifecycle?.seconds ?? null, model: lifecycle?.model ?? null });
  }
  runs.sort((a, b) => b.id.localeCompare(a.id));
  return runs;
}
async function inspectRun(root, run) {
  let target = (run ?? "").trim();
  if (!target) {
    const runs = await listRuns(root);
    target = (runs.find((r) => r.status === "completed") ?? runs[0])?.id ?? "";
    if (!target)
      throw Error("No experiment runs found in outputRoot");
  }
  const control = await realpath(resolve(root, target)), base = await realpath(root);
  if (relative(base, control).startsWith("..") || control === base)
    throw Error("Run outside outputRoot");
  let out = control;
  try {
    out = await realpath(join(control, "research"));
  } catch (e) {
    if (e.code !== "ENOENT")
      throw e;
    const live = await json(join(control, "worker-audit/workspace.json"));
    if (live?.path?.startsWith("/tmp/ost-ws-")) {
      try {
        out = await realpath(live.path);
      } catch (e2) {
        if (e2.code !== "ENOENT")
          throw e2;
      }
    }
  }
  const state = await json(join(out, "state.json"), []), claims = await json(join(out, "claims.json"), []), receipt = await json(join(out, "smoke_receipt.json")), audit = await json(join(out, "audit_report.json")), four = state.findLast((x) => x.stage === 4);
  let pdf = null;
  try {
    const path = join(out, "manuscript.pdf");
    const s = await stat(path);
    const { stdout } = await promisify(execFile)("pdfinfo", [path]);
    pdf = { path, bytes: s.size, pages: Number(stdout.match(/Pages:\s+(\d+)/)?.[1]) };
  } catch (e) {
    if (e.code !== "ENOENT")
      throw e;
  }
  const lifecycle = await json(join(control, "lifecycle.json")), finalControls = await json(join(control, "final-controls.json"));
  const baseline = receipt?.baseline_full ?? claims.find((c) => c.label === "baseline_full")?.value ?? null, best = receipt?.best ?? four?.best ?? null;
  return { kind: "open-scientist-dashboard", run: relative(base, control), path: out, status: receipt?.success ? "completed" : await json(join(out, "failure.json")) ? "failed" : lifecycle?.status ?? "incomplete", stages: [1, 2, 3, 4, 5, 6].map((n) => ({ stage: n, status: state.some((x) => x.stage === n) ? "completed" : "pending" })), baseline, best, improvement: typeof baseline === "number" && best ? 100 * (baseline - best.value) / baseline : null, trajectory: state.filter((x) => [2, 3].includes(x.stage)), ablations: finalControls?.controls ?? four?.ablations ?? [], ablationSource: finalControls ? "independently replayed controls on exact final configuration" : "upstream measured controls before final pruning", pipelineAblations: four?.ablations ?? [], audits: audit ?? null, receipt, pdf, claims: claims.length, pdfBuild: await json(join(out, "pdf_build.json")), localReview: await json(join(out, "stanford_review.json")), selfCheck: { type: "structural", sixSections: pdf ? ((await readFile(join(out, "manuscript.tex"), "utf8")).match(/\\section\{/g) ?? []).length : null, pdfReadable: !!pdf, claimManifestPresent: claims.length > 0 }, lifecycle };
}
function apply(ctx, config) {
  const sciRoot = config.openScientistRoot || join(packageRoot, "vendor/open-scientisttwo");
  const outRoot = config.outputRoot || join(packageRoot, "outputs");
  const output = { schema: { type: "json" }, render: (_a, v) => [{ type: "text", text: JSON.stringify(v) }], presentationMeta: (_a, v) => v };
  const tool = (name2, description, parameters, execute) => {
    ctx.tools.register(defineTool({ name: name2, description, parameters, output, execute }));
  };
  tool("ost_list_tasks", "List the built-in research tasks and immutable baseline descriptions.", {}, async () => ({ tasks: await tasks(sciRoot) }));
  tool("ost_list_runs", "List recorded experiment run directories and their completion status.", {}, async () => ({ runs: await listRuns(outRoot) }));
  tool("ost_inspect_run", "Read actual experiment artifacts, audit results, ablations and PDF information. Leave run empty to inspect the latest completed run.", { run: { type: "string" } }, async (a) => inspectRun(outRoot, a?.run));
  tool("ost_run_experiment", "Run all six Open-ScientistTwo stages using DeepSeek dsh workers. Accepts a built-in task id (e.g. examples/toy_ridge_ood, benchmarks/dmsqd_cma) OR an absolute/relative path to your own task directory containing model.py, eval.py, baseline_paper.md, and task_spec.json.", { task: { type: "string", required: true }, prompt: { type: "string" }, fastDemo: { type: "boolean" }, background: { type: "boolean" } }, async (a, execution) => {
    const builtin = (await tasks(sciRoot)).some((t) => t.id === a.task);
    const taskDir = builtin ? join(sciRoot, a.task) : resolve(a.task);
    for (const reqFile of ["model.py", "eval.py", "baseline_paper.md", "task_spec.json"]) {
      if (!await stat(join(taskDir, reqFile)).then((s) => s.isFile(), () => false))
        throw Error(`Invalid task "${a.task}": missing required file ${reqFile} in ${taskDir}`);
    }
    const run = (/* @__PURE__ */ new Date()).toISOString().replace(/[:.]/g, "-") + "-" + randomUUID().slice(0, 6), out = join(outRoot, run);
    await mkdir(out, { recursive: true });
    const py = await resolvePython(sciRoot);
    const args = ["-B", join(packageRoot, "scripts/launch.py"), "--source", taskDir, "--output", join(out, "research"), "--backend", "custom", "--model", config.model, "--role-timeout", "480"];
    if (a.fastDemo)
      args.push("--fast-demo");
    if (a.prompt)
      args.push("--prompt", a.prompt);
    args.push("--custom", py, join(packageRoot, "scripts/worker.py"));
    const controller = new AbortController();
    const started = Date.now();
    let child;
    const go = async () => {
      await writeFile(join(out, "lifecycle.json"), JSON.stringify({ status: "running", startedAt: new Date(started).toISOString(), model: config.model, workerProfile: config.workerProfile }));
      const log = await import("node:fs").then((m) => m.createWriteStream(join(out, "engine.log")));
      try {
        await new Promise((yes, no) => {
          child = spawn(py, args, { cwd: sciRoot, env: { ...process.env, PYTHONDONTWRITEBYTECODE: "1", OPENBLAS_NUM_THREADS: "1", OMP_NUM_THREADS: "1", OST_SOURCE_ROOT: sciRoot, OST_PYTHON: py, OST_AUDIT_ROOT: join(out, "worker-audit"), OST_WORKER_PROFILE: config.workerProfile, OST_MODEL: config.model } });
          const cancel = () => child.kill("SIGTERM");
          controller.signal.addEventListener("abort", cancel, { once: true });
          if (controller.signal.aborted)
            cancel();
          child.stdout.pipe(log, { end: false });
          child.stderr.pipe(log, { end: false });
          child.on("error", no);
          child.on("close", (code) => {
            controller.signal.removeEventListener("abort", cancel);
            code === 0 ? yes() : no(Error("Scientific pipeline exited " + code + "; inspect engine.log"));
          });
        });
        if (a.task === "examples/toy_ridge_ood")
          await promisify(execFile)(py, ["-B", join(packageRoot, "scripts/final_controls.py"), taskDir, out], { timeout: 12e4, env: { ...process.env, PYTHONDONTWRITEBYTECODE: "1", OPENBLAS_NUM_THREADS: "1" } });
        await writeFile(join(out, "lifecycle.json"), JSON.stringify({ status: "completed", seconds: (Date.now() - started) / 1e3, model: config.model }));
        return await inspectRun(outRoot, run);
      } catch (e) {
        await writeFile(join(out, "lifecycle.json"), JSON.stringify({ status: controller.signal.aborted ? "cancelled" : "failed", seconds: (Date.now() - started) / 1e3, error: String(e) }));
        throw e;
      } finally {
        log.end();
      }
    };
    if (a.background) {
      const jobs = ctx.jobs;
      if (!jobs)
        throw Error("ctx.jobs unavailable");
      const jobId = jobs.start({ kind: "ost", label: "Open-ScientistTwo " + a.task, run() {
        const done = go().then((v) => ({ status: "completed", result: JSON.stringify(v) })).catch((e) => ({ status: "failed", detail: String(e) }));
        return { done, cancel() {
          controller.abort();
        } };
      } });
      return { kind: "open-scientist-dashboard", run, status: "running", jobId, stages: [] };
    }
    const abort = () => controller.abort();
    execution.signal.addEventListener("abort", abort, { once: true });
    try {
      return await go();
    } finally {
      execution.signal.removeEventListener("abort", abort);
    }
  });
  ctx.inject(["webServer"], (web) => {
    web.effect(() => web.webServer.register({ kind: "exact", path: "/api/ost/tool", auth: "required", async handler(req, res) {
      res.setHeader("content-type", "application/json");
      try {
        if (req.method !== "POST") {
          res.statusCode = 405;
          res.end("{}");
          return;
        }
        let s = "";
        for await (const c of req) {
          s += c;
          if (s.length > 16384)
            throw Error("Request too large");
        }
        const a = JSON.parse(s);
        if (!["ost_inspect_run", "ost_list_runs", "ost_list_tasks", "ost_run_experiment"].includes(a.tool))
          throw Error("Unknown tool");
        const r = await web.tools.execute({ calls: [{ type: "tool-call", id: brandString(randomUUID()), name: a.tool, arguments: JSON.stringify(a.args ?? {}) }], signal: AbortSignal.timeout(36e5) });
        res.end(JSON.stringify(r.results[0]?.result));
      } catch (e) {
        res.statusCode = 400;
        res.end(JSON.stringify({ error: String(e) }));
      }
    } }), "ost authenticated tool endpoint");
  });
}
export {
  Config,
  apply,
  inject,
  inspectRun,
  listRuns,
  name,
  tasks
};
//# sourceMappingURL=index.js.map
