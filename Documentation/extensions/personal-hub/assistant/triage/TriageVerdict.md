# TriageVerdict

`extensions/personal-hub/assistant/triage/TriageVerdict.js`

Settles a reading against the evidence into the final severity and whether the sender must be asked for detail.

- **Proven** means: the item is a machine source that states a system's condition ([MachineSignal](MachineSignal.md).provesOutage: nature State or an outage-level claim; one event of a feed never is), an investigator confirmed, the incident it belongs to is Confirmed, or an earlier result of the same item was a ConfirmedOutage.
- A problem reading (Degraded or worse) attached to a Confirmed incident is part of that outage: the incident's severity, or ConfirmedOutage.
- An outage claim (ConfirmedOutage or SuspectedOutage) that is not proven is SuspectedOutage, or Degraded for one event of a machine feed. Proven, it is ConfirmedOutage, or Degraded when the confirming investigator hinted a partial problem. A Degraded reading rises to ConfirmedOutage only on a proven ConfirmedOutage hint. Every other severity stands as read.
- **needsDetail**: never for a machine item, a ConfirmedOutage, or once the sender was asked and answered (P4); always for an unproven SuspectedOutage; otherwise as the reading said. Questions come with it (the reading's, else the rules' two).
- `askedSender` carries over from the result it supersedes; confidence rises to at least 0.8 for a proven ConfirmedOutage.

## Methods

- `settle({ item, reading, findings, previous?, incident?, followUp? })`: `{ severity, confidence, needsDetail, questions, askedSender }`.
