# InstallProgress

`core/llm-server/ui/js/setup-ui/InstallProgress.js`

The state of one install progress strip (a runtime row's, a preflight row's), stepped by streamed installer updates.

## Methods

- `InstallProgress.IDLE`: `{ active: false, phase: 'Idle', bytes: '', percent: 0, indeterminate: false }`.
- `InstallProgress.next(current, update)`: the strip after `update` (`{ phase?, received?, total?, indeterminate?, hide? }`). `hide` returns the idle strip; a phase replaces the label; indeterminate clears the bytes; a known total gives the percent and "received / total" bytes; otherwise the bar is empty and the bytes show the received count when there is one.

## Globals

None.
