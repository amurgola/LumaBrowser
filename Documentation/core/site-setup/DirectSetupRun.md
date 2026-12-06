# DirectSetupRun

`core/site-setup/DirectSetupRun.js`

A site setup the offer carries out itself (`offer.run`), with no model
involved: persisting a tab and opening a settings page, say. Extends
[SiteSetupRun](SiteSetupRun.md).

## Methods

- `start()`: reports `running`, awaits
  `offer.run(tab, { progress, signal })`, and finishes with the reply's
  `message`. `progress(text)` lets the offer change the activity line while it
  works. A thrown error fails the run with the error's message.
- `stop()`: aborts `signal` (an `AbortSignal`) and fails the run with
  "Stopped.". The island goes at once; an offer with a step worth cancelling
  (a download) listens to the signal, a short one can ignore it. The run is
  also stopped when its tab closes.
