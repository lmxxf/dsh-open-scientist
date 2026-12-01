window.__ModuleLoader__.load({id:"dsh-open-scientist",factory:(require)=>{var module={exports:{}};var exports=module.exports;
"use strict";
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// src/client.tsx
var client_exports = {};
__export(client_exports, {
  ResearchCard: () => ResearchCard,
  apply: () => apply,
  inject: () => inject
});
module.exports = __toCommonJS(client_exports);
var import_react = require("react");
var import_jsx_runtime = require("react/jsx-runtime");
var inject = ["slots"];
var titles = ["Read & novelty", "Code & validate", "Evolve traces", "Subtract & ablate", "Write & compile", "Audit I1\u2013I4"];
function ResearchCard({ data: d }) {
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { className: "ost-card", "data-testid": "ost-card", children: [
    /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", { children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("small", { children: "DEEPSEEK V4.1-FLASH \xB7 AUTONOMOUS RESEARCH" }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", { children: "Open-ScientistTwo" })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: d.status })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "ost-stages", children: titles.map((t, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("b", { children: [
        d.stages?.find((s) => s.stage === i + 1)?.status === "completed" ? "\u2713" : "\u25CB",
        " 0",
        i + 1
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: t })
    ] }, t)) }),
    /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "ost-metrics", children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("small", { children: "BASELINE MSE" }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: d.baseline?.toFixed(6) ?? "\u2014" })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "\u2192" }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("small", { children: "BEST VALIDATION MSE" }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: d.best?.value?.toFixed(6) ?? "\u2014" })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("small", { children: "REDUCTION" }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", { children: [
          d.improvement?.toFixed(2) ?? "\u2014",
          "%"
        ] })
      ] })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", { children: "Subtractive ablation" }),
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { style: { fontSize: 11, color: "#557b80" }, children: d.ablationSource }),
    /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", { children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "Control changes vs selected config" }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "Validation MSE" })
      ] }) }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", { children: d.ablations?.map((x, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("code", { children: Object.entries(x.config).filter(([k, v]) => d.best?.config?.[k] !== v).map(([k, v]) => `${k}=${JSON.stringify(v)}`).join(", ") || "Selected pruned configuration (identical)" }) }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", { children: x.value.toFixed(6) })
      ] }, i)) })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", { children: "Integrity gates" }),
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "ost-audits", children: ["I1", "I2", "I3", "I4"].map((k) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: k }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: d.audits ? d.audits[k]?.pass_ === true || d.audits[k]?.aligned === true ? "\u2713 PASS" : "\u2715 NOT PASSED" : "pending" })
    ] }, k)) }),
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", { children: "Candidate validation trajectory" }),
    /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", { children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "Candidate" }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "Split" }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "MSE" }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "Verdict" })
      ] }) }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", { children: d.trajectory?.filter((x) => x.stage === 2).map((x, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", { children: x.label }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", { children: x.mode }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", { children: x.value?.toFixed(6) ?? "failed" }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", { children: x.decision })
      ] }, i)) })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("details", { children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("summary", { children: [
        "Candidate evolution \xB7 ",
        d.trajectory?.length ?? 0,
        " events"
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("pre", { children: JSON.stringify(d.trajectory, null, 2) })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("footer", { children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", { children: "manuscript.pdf" }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: d.pdf ? `${d.pdf.pages} pages \xB7 ${(d.pdf.bytes / 1024).toFixed(1)} KiB \xB7 ${d.selfCheck?.sixSections} sections` : "Pending compilation" }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("code", { children: d.pdf?.path ?? d.path }),
      d.localReview && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
        "Local reviewer: ",
        d.localReview.total.toFixed(2),
        " / 10 \xB7 ",
        d.localReview.decision,
        " \xB7 uncalibrated proxy"
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
        d.lifecycle?.seconds ? `Wall time ${d.lifecycle.seconds.toFixed(1)} s \xB7 ` : "",
        d.claims ?? 0,
        " reproducible metric claims"
      ] })
    ] })
  ] });
}
function ToolView(p) {
  if (p.phase !== "result")
    return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
      "Open-ScientistTwo \xB7 ",
      p.phase
    ] });
  return p.block.meta?.kind === "open-scientist-dashboard" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ResearchCard, { data: p.block.meta }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("pre", { children: JSON.stringify(p.block.content) });
}
function Panel() {
  const [open, setOpen] = (0, import_react.useState)(false), [run, setRun] = (0, import_react.useState)(""), [runs, setRuns] = (0, import_react.useState)([]), [taskList, setTaskList] = (0, import_react.useState)([]), [newTask, setNewTask] = (0, import_react.useState)("examples/toy_ridge_ood"), [newPrompt, setNewPrompt] = (0, import_react.useState)(""), [fastDemo, setFastDemo] = (0, import_react.useState)(true), [launching, setLaunching] = (0, import_react.useState)(false), [data, setData] = (0, import_react.useState)(null), [error, setError] = (0, import_react.useState)("");
  async function refreshRuns(preferred) {
    const r = await fetch("/api/ost/tool", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ tool: "ost_list_runs", args: {} }) });
    const v = await r.json();
    const list = v?.meta?.runs ?? [];
    setRuns(list);
    const def = preferred || run || (list.find((x) => x.status === "completed") ?? list[0])?.id || "";
    if (def) {
      setRun(def);
      await inspect(def);
    }
  }
  async function inspect(targetRun) {
    try {
      setError("");
      const chosen = targetRun !== void 0 ? targetRun : run;
      const r = await fetch("/api/ost/tool", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ tool: "ost_inspect_run", args: { run: chosen } }) });
      const v = await r.json();
      if (!r.ok || v.isError)
        throw Error(JSON.stringify(v));
      setData(v.meta);
      if (!chosen && v.meta?.run)
        setRun(v.meta.run);
    } catch (e) {
      setError(String(e));
    }
  }
  async function startExperiment() {
    try {
      setError("");
      setLaunching(true);
      const r = await fetch("/api/ost/tool", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ tool: "ost_run_experiment", args: { task: newTask, prompt: newPrompt || void 0, fastDemo, background: true } }) });
      const v = await r.json();
      if (!r.ok || v.isError)
        throw Error(JSON.stringify(v));
      if (v?.meta?.run)
        await refreshRuns(v.meta.run);
    } catch (e) {
      setError(String(e));
    } finally {
      setLaunching(false);
    }
  }
  (0, import_react.useEffect)(() => {
    if (!open)
      return;
    (async () => {
      try {
        fetch("/api/ost/tool", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ tool: "ost_list_tasks", args: {} }) }).then((r) => r.json()).then((v) => setTaskList(v?.meta?.tasks ?? [])).catch(() => {
        });
        await refreshRuns();
      } catch (e) {
        setError(String(e));
      }
    })();
  }, [open]);
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "ost-panel", children: [
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { onClick: () => setOpen(!open), children: "Open Scientist \xB7 Research dashboard" }),
    open && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "ost-dialog", children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("details", { style: { marginBottom: 14, background: "#e3eeee", padding: "10px 14px", borderRadius: 10 }, children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("summary", { style: { cursor: "pointer", fontWeight: 600 }, children: "+ Start New 6-Stage Research" }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { style: { display: "flex", flexWrap: "wrap", gap: 10, alignItems: "center", marginTop: 10 }, children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", { "aria-label": "Task ID or path", value: newTask, onChange: (e) => setNewTask(e.target.value), placeholder: "Built-in task ID or /path/to/my_task", list: "ost-builtin-tasks", style: { width: 290, margin: 0 } }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("datalist", { id: "ost-builtin-tasks", children: taskList.map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { value: t.id }, t.id)) }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", { "aria-label": "Research prompt", value: newPrompt, onChange: (e) => setNewPrompt(e.target.value), placeholder: "Optional research direction / hypothesis prompt", style: { width: 340, margin: 0 } }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { style: { fontSize: 13 }, children: [
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", { type: "checkbox", checked: fastDemo, onChange: (e) => setFastDemo(e.target.checked), style: { width: "auto", margin: "0 6px 0 0" } }),
            "Fast mode"
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { disabled: launching, onClick: startExperiment, children: launching ? "Launching..." : "Launch in background" })
        ] })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { style: { display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }, children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { children: [
          "Experiment directory",
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", { "aria-label": "Experiment directory", value: run, placeholder: "Latest completed run", onChange: (e) => setRun(e.target.value) })
        ] }),
        runs.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", { "aria-label": "Select recorded run", value: run, onChange: (e) => {
          setRun(e.target.value);
          inspect(e.target.value);
        }, style: { padding: "9px 10px", borderRadius: 6, border: "1px solid #b8cccd" }, children: runs.map((x) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", { value: x.id, children: [
          x.id,
          " (",
          x.status,
          ")"
        ] }, x.id)) }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { onClick: () => inspect(), children: "Refresh / Inspect" })
      ] }),
      error && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { role: "alert", children: error }),
      data && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ResearchCard, { data })
    ] })
  ] });
}
function apply(ctx) {
  ctx.slots.inject("tool.call.toolview", function* () {
    for (const key of ["ost_run_experiment", "ost_inspect_run"])
      yield ctx.slots.register({ name: "tool.call.toolview", key }, ToolView);
  });
  ctx.slots.inject("shell.overlay", () => ctx.slots.register({ name: "shell.overlay", id: "ost-dashboard" }, Panel));
  const style = document.createElement("style");
  style.textContent = `.ost-panel{position:fixed;right:20px;bottom:20px;z-index:1000;font:14px system-ui}.ost-panel button{background:#133e44;color:#fff;border:0;border-radius:8px;padding:12px;cursor:pointer}.ost-dialog{position:absolute;bottom:52px;right:0;width:min(1060px,94vw);max-height:90vh;overflow:auto;background:#eff4f4;border:1px solid #c8d8d9;border-radius:16px;padding:20px;color:#142f34;box-shadow:0 15px 70px #0004}.ost-dialog input{margin:0 12px;padding:9px;width:450px}.ost-card{background:#fcfefd;color:#18373c;border:1px solid #ccdddd;border-radius:14px;padding:28px;font:14px/1.5 system-ui;margin-top:16px}.ost-card header{display:flex;justify-content:space-between;align-items:center}.ost-card h1{font-size:32px;margin:4px 0 20px}.ost-card small{letter-spacing:1.4px;font-size:10px;color:#557b80}.ost-card header>b{background:#d9f5df;padding:6px 14px;border-radius:20px}.ost-stages{display:grid;grid-template-columns:repeat(6,1fr);gap:7px}.ost-stages div{background:#e8f3f0;padding:10px;border-radius:8px}.ost-stages span{display:block;font-size:11px;margin-top:8px}.ost-stages b{color:#13745b}.ost-metrics{display:flex;justify-content:space-between;align-items:center;background:#133e44;color:white;margin:22px 0;padding:22px;border-radius:10px}.ost-metrics small{display:block;color:#abd4d4}.ost-metrics strong{font-size:30px}.ost-card table{width:100%;border-collapse:collapse}.ost-card th{text-align:left;color:#577b80;font-size:11px;text-transform:uppercase}.ost-card td,.ost-card th{padding:9px;border-bottom:1px solid #dbe6e5}.ost-card code{font-size:11px;overflow-wrap:anywhere}.ost-audits{display:grid;grid-template-columns:repeat(4,1fr);gap:10px}.ost-audits div{border:1px solid #b9dbcb;background:#edf9f1;border-radius:8px;padding:12px;overflow-wrap:anywhere}.ost-audits span{display:block;font-size:11px}.ost-card details{margin:16px 0}.ost-card pre{white-space:pre-wrap;max-height:200px;overflow:auto}.ost-card footer{border-top:1px solid #dbe6e5;color:#557b80}.ost-card h3{font-size:14px}`;
  document.head.append(style);
  ctx.on("dispose", () => style.remove());
}

return module.exports;}});
