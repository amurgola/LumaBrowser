# HttpStatusCheck

`extensions/personal-hub/assistant/signals/checks/HttpStatusCheck.js`

A check that asks one web address and expects a good answer: failing when the answer's status is not one the entry expects (any 2xx or 3xx unless it lists its own) or when nothing answers at all. Everything about the target comes from the user's settings entry.

## Settings entry

`{ type: 'http-status', id, name, contextId, system, intervalMs, url, method? (default GET), expectStatus?: [200, 204] or "200, 204", severityClaim? }`

In the settings section: LABEL "A web address answers"; FIELDS `url` ("Web address", required) and `expectStatus` ("Expected statuses"). An address that does not start with `http://` or `https://`, or statuses that are not numbers from 100 to 599, refuse the entry when it is built.

## Results

- Healthy: an expected status. Redirects are not followed (`redirect: 'manual'`), so a 3xx counts as an answer.
- Failing "<name> does not answer": the request failed outright (the system is not answering, not the check failing); evidence names the address and the error.
- Failing "<name> answers with an error": an unexpected status; evidence names the status and the address.
- Error: no `url` set, or the Hub gave it no `fetch`.

## Methods

- `run({ now })`
