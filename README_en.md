# dsh-open-scientist

[简体中文](README.md) | English

**A full-stack six-stage autonomous research plugin for [DeepSeek Harness (`dsh`)](https://github.com/deepseek-ai/deepseek-harness).**

Packages [`Open-ScientistTwo`](https://github.com/lmxxf/open-scientisttwo) (**Read & Novelty $\rightarrow$ Code & Subset/Full Validation $\rightarrow$ Trajectory Evolution $\rightarrow$ Subtractive Ablation $\rightarrow$ 6-Section LaTeX/PDF Compilation $\rightarrow$ `I1–I4` Integrity Audits**) as a self-contained `dsh` bundle with Host tools, an inline `tool.call.toolview` card, and a floating research launcher/dashboard.

- **Non-intrusive standard `dsh` plugin**: Prebuilt `lib/` and vendored `Open-ScientistTwo` engine included. Attaches cleanly to your existing `web` profile and uninstalls with a single command.
- **100% Pure DeepSeek Closed Loop + `dsh-drone` Cognitive A/B Gain**: Uses `dsh` headless workers on `DeepSeek-V4.1-Flash (low)`. Reduced validation MSE on `toy_ridge_ood` (12% outlier contamination) from `1.990691` to **`0.0406` (`-97.96%`)** for **`¥1.66–¥2.30 CNY`** per full run; replacing generic checklist rules with our DeepSeek-tailored [`dsh-drone` cognitive protocol](templates/AGENTS.deepseek.md) lifted the calibrated Stanford blind-review score from **`2.9 / 10` to `4.0 / 10`** (10-pt fine score `4.44 -> 5.18 / 10`, cutting negative dimensions in half; sample paper in [`docs/manuscript.pdf`](docs/manuscript.pdf)).

![DeepSeek Harness Web Session & Research Dashboard](docs/web-ui-session.png)

---

## 1. Install & Uninstall (Into Your Existing `dsh`)

```bash
# Install into your existing web profile
git clone https://github.com/lmxxf/dsh-open-scientist.git
dsh plugin --profile web add file:./dsh-open-scientist

# Boot dsh web as usual
dsh --profile web

# Clean uninstall anytime
dsh plugin --profile web remove dsh-open-scientist
rm -rf ./dsh-open-scientist
```

*(Prerequisites: `dsh` `0.2.3-alpha.3` with `DEEPSEEK_API_KEY`, `python3`, and `pdflatex` + `poppler-utils` for PDF compilation.)*

---

## 2. How to Start a Research Run

### Option A: Run a Built-in Task (Quick 15–25 min End-to-End Demo)
1. **Via Web Chat**: Ask DeepSeek to *"call `ost_run_experiment` on `examples/toy_ridge_ood` with `fastDemo: true`"*.
2. **Via Floating Dashboard**: Click **`Open Scientist · Research dashboard`** (bottom-right) $\rightarrow$ expand **`+ Start New 6-Stage Research`** $\rightarrow$ pick a task ID (e.g., `examples/toy_ridge_ood` or `benchmarks/dmsqd_cma`), enter an optional research hypothesis prompt, and click **`Launch in background`**.

### Option B: Run Autonomous Research on Your Own Codebase
1. **Prepare a 4-file task directory** (e.g., `/path/to/my_task` containing `model.py`, `baseline_paper.md`, `eval.py`, and `task_spec.json`) — or convert an existing repo automatically with:
   ```bash
   python3 ./dsh-open-scientist/vendor/open-scientisttwo/repo_to_benchmark.py \
     --repo /path/to/your_repo --goal "Your optimization goal" --output /path/to/my_task
   ```
2. **Launch**: Pass `/path/to/my_task` as `task` to `ost_run_experiment` in chat or in the **`+ Start New 6-Stage Research`** drawer.
3. **Collect Artifacts**: When finished, find your compiled 6-section paper (`manuscript.pdf` / `manuscript.tex`), pruned best code (`model.py`), ablation ledger (`state.json`), and `I1–I4` audit report (`audit_report.json`) under `dsh-open-scientist/outputs/<run-id>/research/`.

---

## 3. Development & Tests

```bash
cd dsh-open-scientist
npm install
npm run build && npm run typecheck && npm test
```

## License

[MIT](LICENSE)
