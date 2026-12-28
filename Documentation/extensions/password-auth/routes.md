# routes

`extensions/password-auth/routes.js`

REST routes of the extension, mounted by core at `/api/ext/password-auth` behind
the API security policy ([ApiSecurity](../../core/shell/ApiSecurity.md)): the
owner lists, adds and removes the users and sets their passwords. The work is
[PasswordUsers](PasswordUsers.md)'.

## Routes

- `GET /users`: `{ success: true, users }`, never with a hash.
- `POST /users` with `{ username, password, name?, realms? }`:
  `{ success: true, user }`.
- `POST /users/:id/password` with `{ password }`: `{ success: true, user }`.
- `DELETE /users/:id`: `{ success: true }`.

A refusal is a 400 with `{ success: false, error }`, an unknown user included.

Every route is for the owner: a caller whose `req.authPrincipal` is not an owner
(a password user given the API realm) gets a 403, `Only the owner manages
password users.`. A caller with no principal passes, because the API policy lets
a local program in without a credential when no key is required.

## Methods

- `createRoutes(context)`: the Express router. `context.extensionApi` is what
  [PasswordAuthExtension](PasswordAuthExtension.md)`.activate` resolved; it is
  read per request.
