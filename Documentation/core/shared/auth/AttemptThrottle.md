# AttemptThrottle

`core/shared/auth/AttemptThrottle.js`

Wrong-guess bookkeeping for secrets short enough to guess: a per-IP lockout that
doubles per further miss, and a global backoff that refuses every caller once
misses from everyone pass a budget. Two places use it, each with an instance of
its own: [PinPairing](../../network-sharing/host/PinPairing.md) for the sharing
PIN, and [AuthVerifierRegistry](AuthVerifierRegistry.md) for credentials that
carry a username. A lockout in one does not lock the other. All state is in
memory.

## Methods

- `new AttemptThrottle({ now })`: `now` is injectable for tests.
- `lockedFor(ip)`: milliseconds to wait, the larger of the IP's lock and the
  global lock; 0 when the caller may try now.
- `recordFailure(ip)`:
  1. Per IP: the first 4 misses are free; the 5th locks for 30 s and each
     further miss doubles it (60 s, 2 min, 4 min, ...), capped at 1 hour.
     Misses are remembered after a lock expires.
  2. Evicts guards: any whose lock has expired and whose last miss is a day
     old, then the oldest (by last miss) while more than 1000 remain.
  3. Global: misses from all callers in a sliding 10 minute window. The 20th
     trips a lock for every caller of 1 minute, doubling per further trip up
     to 1 hour, and empties the window. A day with no misses at all forgets
     the trip count.
- `recordSuccess(ip)`: forgets that IP's record only; the global window and
  trip count stay, so a caller that gets one right cannot reset them.
- `reset()`: forgets everything (PinPairing calls it on a PIN change).
- Constants: `IP_FREE_FAILS` (5), `IP_LOCK_BASE_MS` (30 s), `IP_LOCK_CAP_MS`
  (1 h), `IP_IDLE_MS` (24 h), `MAX_IP_GUARDS` (1000), `GLOBAL_WINDOW_MS`
  (10 min), `GLOBAL_MISS_BUDGET` (20), `GLOBAL_LOCK_BASE_MS` (1 min),
  `GLOBAL_LOCK_CAP_MS` (1 h), `GLOBAL_QUIET_MS` (24 h).

The throttle only keeps the record: its users ask `lockedFor` and do not look at
a guess while the answer is not 0. PinPairing then refuses the PIN outright; the
registry keeps the caller from the verifiers whose secret can be guessed, while a
key or a token still verifies.

## Why

The pair route is reachable from the internet when the web backend is
published behind a proxy or tunnel, and then every caller arrives from one
peer address, while an attacker on the open internet can rotate addresses. A
per-IP lockout alone gives either case unlimited guesses, so the global budget
caps the whole host at about 20 guesses per hour (480 a day) once it is under
attack: even odds take about 3 years against a 6 digit PIN, but only about 10
days against an old 4 digit one, which is why new PINs need 6. A password is
guessable in the same way, so username credentials get the same limits.
A legitimate user who mistypes a few times never reaches the budget. The guard
map is bounded so anonymous callers cannot grow memory without limit.
