// src/worker.ts
import { defineTool } from "@deepseek-ai/dsh-tools";
import { readFile, writeFile, realpath, readdir } from "node:fs/promises";
import { resolve, relative, isAbsolute } from "node:path";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
var inject = ["tools", "systemPrompt"];
async function apply(ctx) {
  const root = await realpath(process.cwd());
  let readModel = false;
  const safe = async (p) => {
    if (isAbsolute(p) || p.split(/[\\/]/).includes(".."))
      throw Error("I2 forbidden path");
    const r = await realpath(resolve(root, p));
    if (relative(root, r).startsWith("..") || r === root)
      throw Error("I2 forbidden path");
    if (!/^(AGENTS\.md|model\.py|baseline_paper\.md|task_spec\.json|public_api\.py|state\.json|related_work\.xml|references\.json|manuscript\.md|manuscript_sections\.json|review_retrieval\.json|[^/]+_metrics\.json|snapshots\/[^/]+\/(model\.py|config\.json))$/.test(p))
      throw Error("I2 file not on allowlist");
    return r;
  };
  ctx.systemPrompt.section({ name: "deepseek-worker-discipline", order: 999, text: await readFile(new URL("../templates/AGENTS.deepseek.md", import.meta.url), "utf8") });
  const register = (name, description, parameters, execute) => ctx.tools.register(defineTool({ name, description, parameters, output: { schema: { type: "string" }, render: (_a, v) => [{ type: "text", text: v }] }, async execute(a) {
    return execute(a);
  } }));
  register("read_workspace", "Read full allowed workspace files; explicit relative paths only. Use @list to list allowed filenames (including snapshots).", { paths: { type: "array", items: { type: "string" }, required: true } }, async (a) => {
    const out = [];
    for (const p of a.paths) {
      if (p === "@list") {
        const names = await readdir(root);
        const snapshots = names.includes("snapshots") ? await readdir(resolve(root, "snapshots")) : [];
        out.push({ files: names.filter((n) => !n.startsWith(".") && !n.startsWith("role_") && n !== "trace.jsonl"), snapshots });
        continue;
      }
      const text = await readFile(await safe(p), "utf8");
      if (p === "model.py")
        readModel = true;
      out.push({ path: p, text });
    }
    return JSON.stringify(out);
  });
  register("write_model", "Replace model.py only; restricted to Coding Agent or Engineering refiner.", { source: { type: "string", required: true } }, async (a) => {
    if (process.env.OST_CAN_EDIT !== "1" || !readModel)
      throw Error("I2 edit forbidden or original model unread");
    await new Promise((yes, no) => {
      const proc = execFile(process.env.OST_PYTHON, ["-B", new URL("../scripts/validate_source.py", import.meta.url).pathname], { cwd: root, timeout: 1e4 }, (e, _out, err) => e ? no(Error(err)) : yes());
      proc.stdin.end(a.source);
    });
    await writeFile(await safe("model.py"), a.source);
    return "model.py updated; run check_model";
  });
  register("check_model", "Run host-controlled synthetic contract and finite-output checks; creates no files.", { config: { type: "json", required: true } }, async (a) => {
    const { stdout } = await promisify(execFile)(process.env.OST_PYTHON, ["-B", new URL("../scripts/check_model.py", import.meta.url).pathname, JSON.stringify(a.config)], { cwd: root, env: { ...process.env, PYTHONDONTWRITEBYTECODE: "1", OPENBLAS_NUM_THREADS: "1" }, timeout: 2e4 });
    return stdout;
  });
}
export {
  apply,
  inject
};
//# sourceMappingURL=worker.js.map
