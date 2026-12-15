# ReporterRegistry

`extensions/personal-hub/assistant/signals/ReporterRegistry.js`

The registered callers of the reporting entry point (workstream I): each one named, with the source kind, context and system it reports for, and a token of its own. Only the token's hash is kept; the token is shown once.

See [Contracts](../Contracts.md).

## Contract

```text
Contract (frozen):
  register({ name, sourceKind?, contextId?, system? }) -> { reporter: SignalReporter, token }: a new random
    token, returned only here.
  verify(token) -> SignalReporter | null: the live reporter of a token (noting when it was last seen); null for an
    unknown or revoked one. Compares hashes, never the token itself.
  revoke(reporterId) -> SignalReporter | null
  list() -> SignalReporter[]
Never: stores or logs a token.
```

## Construction

`constructor({ reporters, now = () => new Date(), random })`: reporters: SignalReporterRepository; now(); random() gives the token's secret part (default 24 random bytes as hex; tests pass a fixed one).

## Behaviour

- A token reads `hubsig_<48 hex characters>`; its SHA-256 is what is stored and compared.
- The name is required (at most 80 characters); the kind must be a machine kind (Monitor, Platform, ScheduledTask; default ScheduledTask).
- Every reporter it returns has `tokenHash` blanked, so nothing that reaches the screen carries even the hash.
- `verify` notes `lastSeenAt`; revoking twice is harmless.

## Methods

- `register({ name, sourceKind, contextId, system })`
- `verify(token)`
- `revoke(reporterId)`
- `list()`
- `static hash(token)`
