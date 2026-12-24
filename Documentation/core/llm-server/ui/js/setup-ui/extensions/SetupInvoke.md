# SetupInvoke

`core/llm-server/ui/js/setup-ui/extensions/SetupInvoke.js`

`SetupInvoke.unwrapping(api)` -> `async (action, payload)`: a Setup tab's call to its extension's main.js through the
tab host's `api.invoke`, answering the `result` of `{ success, result }` and throwing the `error` of a refusal
(`<action> failed` without one). It lives in core because the LLM page does not serve `extensions/ui-kit`.
