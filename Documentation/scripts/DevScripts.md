# Dev scripts

Thin entries under `scripts/` for development, diagnostics and the website. Each one only wires a `tools/` class.
Build entries are in [BuildScripts](BuildScripts.md).

| Script | Calls | Notes |
|---|---|---|
| `scripts/docs-for.js` | [DocsForCli](../tools/docs/DocsForCli.md) | `<path...> \| --changed \| --all [--explain] [--json]`; exit 1 on malformed front matter |
| `scripts/cleanup.js` | [ProcessCleanup](../tools/dev/ProcessCleanup.md) | `npm run cleanup [-- --dry-run]`; kills electron.exe and listeners on 3000/3001 |
| `scripts/readme-shots.js` | [ReadmeShotsCli](../tools/docs/readme-shots/ReadmeShotsCli.md) | `npm run shots:readme [-- --only chat,setup,fit --out <dir> --keep]`; e2e AppLauncher on a blank-slate seeded temp dir; writes the three README PNGs; exit 0 done, 2 bad options |
| `scripts/profile-performance.js` | [PerformanceProfiler](../tools/perf/PerformanceProfiler.md) | `npm run profile:performance -- <label> [--first-run] [--no-adblock]`; Playwright `_electron`; output test-data/performance/<label>; isolated data dir, handshake and port |
| `scripts/bench-llm-launch.js` | [LaunchBench](../tools/perf/llm/LaunchBench.md) | `npm run bench:llm-launch -- --model <gguf> [--pin 0] [--variant name --set FLAG=VALUE ...]`; plans with the app's LaunchPlanner on the live cards, runs each variant, writes test-data/llm-launch-bench/<label>; exit 2 on bad options |
| `scripts/bench-prompt.js` | [PromptBenchCli](../tools/prompt-bench/PromptBenchCli.md) | `npm run bench:prompt -- [--label name --compare <earlier run> --native --only <case> --repeat n --model <stem> --ctx n --out <dir> --list]`; sends 21 real chat turns (times `--repeat`) (Tools off and on) on one local model through the e2e AppLauncher, scores them and writes tmp/prompt-bench/<stamp>-<label> (responses, score, time, context, the system prompts as sent); keeps running through a crashed work tab renderer; exit 1 when a case regressed against `--compare`, 2 on bad options or a failed run |
| `scripts/probe-tts-noise.js` | [TtsNoiseProbeCli](../tools/tts-noise/TtsNoiseProbeCli.md) | `npm run probe:tts-noise -- [--model <id> --raw --only <text> --wav --stt <dir> \| --no-stt --app-dir <dir> --out <dir>]`; synthesizes the probe's suspect inputs and their controls with an installed sherpa voice on the CPU (the app's TTS worker session in plain node, the installed app's addon and models, read only), measures stray bursts and a speech-to-text round trip, writes tmp/tts-noise/probe-<model>-<raw\|filtered>/report.md; exit 1 when a case is flagged, 2 on error |
| `scripts/performance-entry.js` | [PerformanceEntry](../tools/perf/PerformanceEntry.md) | Electron entry launched only by profile-performance; refuses to run without LUMA_PERF_OUTPUT and LUMA_DATA_DIR |
| `scripts/summarize-performance.js` | [PerformanceSummary](../tools/perf/PerformanceSummary.md) | `[dir]` (default test-data/performance/run); writes summary.json |
| `scripts/summarize-runtime-trace.js` | [RuntimeTraceSummaryCommand](../tools/perf/RuntimeTraceSummaryCommand.md) | `npm run profile:summarize-runtime -- <capture-dir>`; exit 1 with usage when no folder is given |
| `scripts/crash-repro.js` | [CrashRepro](../tools/crash/CrashRepro.md) | `npm run crash:repro`; `--help`, `--dry-run`; exit 0 clean, 1 reproduced, 2 refused; set `LUMA_DATA_DIR` for an isolated profile |
| `scripts/crash-repro-interact.ps1` | Win32 input (user32) | `-ProcId <pid> -Seconds N`; started by InteractionDriver for `--interact`; see [CrashScripts](../tools/crash/CrashScripts.md) |
| `scripts/vm-test.js` | [VmTestRun](../tools/vm-test/VmTestRun.md) | `npm run test:vm -- <windows\|macos> [--unit [pattern ...]] [--e2e suite,...] [--keep] [--timeout MIN] [--out DIR]`; `--help`, `--dry-run`; boots the test VM headless, runs the tests there, results in test-data/vm-test/<vm>-<time>; exit 0 passed, 1 a step failed, 2 refused or broken |
| `scripts/decode-minidump.py` | `pip install minidump` | `python scripts/decode-minidump.py <file.dmp> [--slots 60]` |
| `scripts/symbolize-breakpad.py` | stdlib only | `python scripts/symbolize-breakpad.py <file.sym> 0x<offset> ...` |
| `scripts/build-site-dev-replays.js` | [SiteReplayBuilder](../tools/site-replays/SiteReplayBuilder.md) | `npm run build:site-replays [-- --out <dir>] [--site <LumaByte repo>/www/demo]`; default out `tmp/site-dev-replays/dev` |
| `scripts/cli-tui-demo.js` | [CliTuiDemo](../tools/site-replays/CliTuiDemo.md) | `--auto` plays one turn and quits; `--reasoning` |
| `scripts/jetbrains-webview-demo.js` | [JetBrainsWebviewDemo](../tools/site-replays/JetBrainsWebviewDemo.md) | `[--light] [--out dir]`; Playwright + Edge; exit 1 on failed checks |
| `scripts/vscode-webview-demo.js` | [VscodeWebviewDemo](../tools/site-replays/VscodeWebviewDemo.md) | `[--light] [--out dir]`; Playwright + Edge; exit 1 on failed checks |
| `scripts/run-gambit.js` | [GambitCli](../tools/gambit/GambitCli.md) | `--help`, `--list` without booting; otherwise boots the app via the e2e AppLauncher on a seeded temp dir. Exit 0 ok, 1 below usable, 2 error |
| `scripts/gambit-compare.js` | [GambitComparison](../tools/gambit/GambitComparison.md) | `<baseline.json> <candidate.json>` (run-gambit `--out` files) |
| `scripts/verify-model-catalogs.js` | [CatalogUrlVerifier](../tools/catalogs/CatalogUrlVerifier.md) | HEADs every curated catalog URL; `--list` dry run; exit 1 on any failure |
