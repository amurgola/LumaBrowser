# InstalledHubModels

`core/llm-server/ipc/InstalledHubModels.js`

Says which Hugging Face models are already in the models folder, for the model search
([HfRepoBrowser](HfRepoBrowser.md) marks every answer with it, fresh each time, after its own memory).

- **A repo** is installed when a model the app remembers downloading from it
  ([ModelHubRepos](../service/ModelHubRepos.md), file stem to repo id) is still among the installed models
  (`freshInstalledChatModels`, a scan at most a few seconds old). Repo ids are compared without letter case.
- **A quant** is installed when a model with its file's stem is installed (the first part of a sharded quant). A
  file of that name which the app remembers from another repo is not this repo's quant; a file added by hand, which
  the app remembers nothing about, counts.

Best effort: when the folder cannot be read, nothing is marked and nothing throws.

## Methods

- `new InstalledHubModels(llmServerService)`: the service gives `freshInstalledChatModels()`,
  `installedModelPath(stem)` and `getModelHubRepos()`.
- `markRows(rows)` resolves copies of the search rows, each with `installed` (true or false).
- `markVariants(info)` resolves a copy of an expanded repo whose variants each carry `installedPath`: the weights
  file on disk, or null. An expansion without variants passes through.

## Why

The search listing names repos, not files, so a row can only be matched through what the app remembered at download
time. A quant has a file name, so it is matched exactly, which also covers a model copied into the folder by hand.
