# ExtensionWebMounts

`core/shell/extensions/ExtensionWebMounts.js`

The routes add-ons serve on the Network Sharing web backend for their own
sign-in: the start and callback pages of single sign-on. Each add-on gets one
mount at `/auth/<extension id>`, so the callback address it gives an identity
provider never changes. [AuthSurface](AuthSurface.md) mounts through it
(`context.auth.mountWebRoutes`) and
[ExtensionTeardown](ExtensionTeardown.md) unmounts.

## Methods

- `ExtensionWebMounts.PREFIX`: `/auth`.
- `ExtensionWebMounts.pathFor(extensionId)`: `/auth/<extensionId>`.
- `mount(extensionId, router, host)`: registers the Express router on the host
  (`SharingHostService.registerWebMount`, see
  [WebMountRegistry](../../network-sharing/webapp/WebMountRegistry.md)) and
  returns the path. A second mount by the same extension replaces its first.
- `unregisterByExtension(extensionId)`: unmounts and returns how many mounts
  were removed (0 or 1), like the contribution registries.
- `ExtensionWebMounts.shared`: the instance the app uses.

## Why

A sign-in at Microsoft 365 or Google ends with the provider sending the browser
to an address registered with it in advance, compared character for character.
The address therefore has to be decided by the app and not by each add-on, and
it has to be on the surface a signed-out person can reach, which is the web
backend and never the local API. The mount is behind the web backend's origin
gate (the sharing bind mode) like everything else there; who may sign in is the
add-on's decision in its callback.
