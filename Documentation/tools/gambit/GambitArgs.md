# GambitArgs

`tools/gambit/GambitArgs.js`

Parses the `run-gambit` command line into run options and holds the `--help` text.

## Methods

- `GambitArgs.parse(argv)` takes the arguments after the script path and returns
  `{ groups, tasks, suites, timeout, out?, model?, ctx?, toolRouter?, nativeHistory?, promptExperiments?,
  parallel?, agentEffort?, nativeTools?, json?, list?, keepOpen?, help? }` (`timeout` defaults to 90 minutes;
  `suites` collects each `--suite`). Throws `unknown argument: X`, and on bad `--prompt` (`no-exec-rules`),
  `--parallel` (1..8), `--agent-effort` (`default|low|medium|high|xhigh`), `--native-tools` (only `off`) or
  `--tool-router` (`on|off|both`) values.
- `GambitArgs.USAGE`: the help text. Constants `DEFAULT_TIMEOUT_MS`, `PROMPT_EXPERIMENTS`, `AGENT_EFFORTS`,
  `TOOL_ROUTER_CHOICES`.

## 2026-12-30

`--suite ID` (repeatable) runs the named suites instead of the gambit, and `--tool-router on|off|both` sets the
tool router for the run.

## 2026-11-18

`--model` now names the downloaded model the run tests, instead of pinning the default model before the run; the
usage text says the gambit lives in the Model Testing add-on.
