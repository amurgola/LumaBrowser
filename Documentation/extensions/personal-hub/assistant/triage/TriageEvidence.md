# TriageEvidence

`extensions/personal-hub/assistant/triage/TriageEvidence.js`

Gathers the evidence behind one triage result, in this order: what earlier results of the item had (evidence accumulates across re-triage), a machine source's own evidence (the item's `evidence`, else its title and text as one Report), the sender's newer message on the thread (Message), a Note when the item belongs to an incident already confirmed, and what the investigators found. The same piece (kind, source, text, time) is kept once.

## Methods

- `gather({ item, followUp?, incident?, findings, previous?, at })`: the Evidence list.
