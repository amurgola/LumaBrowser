# VmLease

`tools/vm-test/VmLease.js`

Claims the VMs for one test run. It holds every desktop launcher's lock with
`flock --nonblock --no-fork <lock> sh -c 'echo locked; exec sleep infinity'` (the launchers then refuse to open a
stream), and refuses while either VM is running, because only one VM can hold the passed-through 3090. A held
lock refuses the run with "The <vm> VM launcher is open". `--no-fork` matters: with a forked child the lock
outlives the kill. Part of [VmTestRun](VmTestRun.md).

## Methods

- `new VmLease({ profiles, virsh, spawnLock })`.
- `acquire()`: resolves when held; throws with the reason, holding nothing.
- `release()`: kills the lock holders.
