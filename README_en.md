# dsh-open-scientist

[简体中文](README.md) | English

**A full-stack six-stage autonomous research plugin for [DeepSeek Harness (`dsh`)](https://github.com/deepseek-ai/deepseek-harness).**

Packages [`Open-ScientistTwo`](https://github.com/lmxxf/open-scientisttwo) (**Read & Novelty $\rightarrow$ Code & Subset/Full Validation $\rightarrow$ Trajectory Evolution $\rightarrow$ Subtractive Ablation $\rightarrow$ 6-Section LaTeX/PDF Compilation $\rightarrow$ `I1–I4` Integrity Audits**) as a self-contained, zero-external-path `dsh` bundle with Host tools, an inline `tool.call.toolview` card, and a floating research dashboard.

- **Non-intrusive standard `dsh` plugin**: Prebuilt `lib/` and vendored `Open-ScientistTwo` engine included out of the box. Attaches cleanly to your existing `web` profile and uninstalls with a single `dsh plugin remove` command without touching your sessions or settings.
- **100% Pure DeepSeek Closed Loop**: Uses `dsh` headless workers governed by a 72-line [`AGENTS.deepseek.md`](templates/AGENTS.deepseek.md) discipline prompt tailored for `DeepSeek-V4.1-Flash`. Verified end-to-end across 34 agent calls on `toy_ridge_ood` (12% outlier contamination): reduced validation MSE from `1.990691` to **`0.040615` (`-97.96%`)**, passed all `I1–I4` audits, and compiled a 7-page math paper [`docs/manuscript.pdf`](docs/manuscript.pdf) for **`¥1.66 CNY` (~`$0.23 USD`)** total API cost (see [`DEV_REPORT.md`](DEV_REPORT.md)).

![DeepSeek Harness Web Session & Research Dashboard](docs/web-ui-session.png)

---

## 1. Install into Your Existing `dsh`

### Prerequisites
- DeepSeek Harness (`dsh` `0.2.3-alpha.3`) installed with `DEEPSEEK_API_KEY` configured;
- `python3` (`numpy` will be auto-installed into a private `.runtime/pyvenv` if absent on the host) and `pdflatex` + `poppler-utils` for PDF compilation.

### One-line Install

```bash
git clone https://github.com/lmxxf/dsh-open-scientist.git
dsh plugin --profile web add file:./dsh-open-scientist
```

### Boot and Use

```bash
dsh --profile web
```

- **In Chat**: Ask DeepSeek to *"list built-in research tasks with `ost_list_tasks`"*, *"run `examples/toy_ridge_ood` with `fastDemo: true`"*, or *"inspect the latest experiment run"*.
- **Floating Dashboard**: Click **`Open Scientist · Research dashboard`** in the bottom-right corner at any time to browse recorded runs, subtractive ablations, `I1–I4` audit gates, and `manuscript.pdf` metadata without spending chat tokens.

### Clean Uninstall

```bash
dsh plugin --profile web remove dsh-open-scientist
rm -rf ./dsh-open-scientist
```

---

## 2. Plugin Development & Tests

```bash
cd dsh-open-scientist
npm install
npm run build && npm run typecheck && npm test
```

## License

[MIT](LICENSE)
