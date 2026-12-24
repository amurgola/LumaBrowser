# LaunchApiKey

`core/shared/net/LaunchApiKey.js`

`LaunchApiKey.from(apiSecurity)` -> `{ required, key, keyCount }`: whether a model server must ask for an API key, and
the first configured one, which the app itself sends. Null apiSecurity needs none. Used by the LLM and image
services' `getApiKeyForLaunch`.
