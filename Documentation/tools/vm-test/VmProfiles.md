# VmProfiles

`tools/vm-test/VmProfiles.js`

The two test VMs: `{ id, domain, guestKind, address, user, workDir, launcherLock }`, plus `sshHost` for macOS
(`MACOS_SSH_HOST`, default `macos-vm`). The launcher locks are the files the desktop launchers flock in
`$XDG_RUNTIME_DIR`: `win11-stream.lock` and `macos-vm.lock`. Part of [VmTestRun](VmTestRun.md).

## Methods

- `all(env)`: both profiles.
- `find(name, env)`: the profile for `windows`, `win`, `win11`, `macos` or `mac` (any case), else `null`.
- Constants: `HOST_ADDRESS` (`192.168.122.1`, the host on the libvirt network), `LIBVIRT_URI`
  (`qemu:///system`), `ALIASES`.
