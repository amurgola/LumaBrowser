# AvailableMemory

`core/shared/runtime/AvailableMemory.js`

The RAM a new allocation can count on. Node's `os.freemem()` is that on Windows and Linux (Linux: MemAvailable), but
on macOS it is only the free and speculative pages: the file cache, which macOS grows into all spare RAM and hands
back on demand, is left out.

## Methods

- `AvailableMemory.bytes({ platform, readVmStat })` (both optional test seams): `os.freemem()` off macOS. On macOS
  the free, speculative and inactive pages of `/usr/bin/vm_stat` times its page size; when vm_stat cannot be run or
  read, `os.freemem()`, which only ever understates.
- `AvailableMemory.fromVmStat(text)`: the bytes from vm_stat's output; throws on output it cannot read.

## Why

Measured 2026-12-28 on the macOS 26 test VM (32 GB): reading a 12 GiB file took `os.freemem()` from 22.5 to
10.0 GiB, and [RamPinFitGate](rampin/RamPinFitGate.md) then refused a 1 GiB pin ("needs 1.0 GiB with 9.9 GiB
free, keeping 16 GiB headroom"). The file being pinned is itself in that cache once it has been read, so a model
would count against its own pin. Free + speculative + inactive stayed at about 25 GiB through the same read.

## Used by

[RamPinService](rampin/RamPinService.md), for the fit gate. Other readers of free RAM (the launcher, the sleep
note, `LlmPinPlanCheck`, the host probe) still use `os.freemem()` and understate on macOS in the same way.
