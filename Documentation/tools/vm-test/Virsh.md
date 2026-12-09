# Virsh

`tools/vm-test/Virsh.js`

The libvirt calls of a VM test run, always with `LIBVIRT_DEFAULT_URI=qemu:///system`. Part of
[VmTestRun](VmTestRun.md).

## Methods

- `new Virsh({ run })`: `run(args)` resolves stdout (default: `execFile('virsh', args)`).
- `state(domain)`, `isRunning(domain)`, `start(domain)`, `shutdown(domain, mode)`.
- `agentCommand(domain, command)`: `virsh qemu-agent-command`, parsed JSON.
