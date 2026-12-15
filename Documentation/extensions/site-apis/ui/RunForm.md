# RunForm

`extensions/site-apis/ui/RunForm.js`

The inline Run form under an endpoint row: a ResonantView of its own, mounted in the row's run slot, so the outer
page's refreshes leave it alone.

## Methods

- `new RunForm({ site, endpoint, invoke, onRan })`; `mount(host)` draws the form (`RunForm.MARKUP`) with the
  declared params as a [FieldForm](../../../core/llm-server/ui/js/forms/FieldForm.md) (a number input for numbers,
  a checkbox for booleans, the default as the value, the example or description as the placeholder, the
  description as the label's tooltip, `*` after a required name), a help line when there are none, and a Run button.
  The fields are in place when `mount` returns. `unmount()` forgets the view.
- `values()`: the form's values keyed by param name; blanks are left out so the endpoint's defaults apply, and a
  number field gives a number.
- `submit()`: the button reads `Running` and is disabled, then `invoke('run', site.id, endpoint.name, values)`
  with a plain copy of the values (`ResonantView.plain`: a param default that is a list or an object comes back
  from its field row live, and the main process refuses a live value), `showResult` and `onRan(result, values)`
  (the page remembers both, then reloads so the last-run line updates).
- `restore({ values, result })`: after `mount()`, puts back the inputs and the result of an earlier run.
- `showResult(result)`: success shows `RunForm.json(data)` (`JSON.stringify(data, null, 2)`, capped at 20000
  characters) in the `.luma-code` block; a fault shows `StatusText.fault(fault, advice)` in the `.luma-error` block.
