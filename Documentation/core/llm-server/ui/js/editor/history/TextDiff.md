# TextDiff

`core/llm-server/ui/js/editor/history/TextDiff.js`

The difference between two versions of a text as a few hunks, word by word, so a later change to one sentence can be traced and reverted without touching the rest (after the star rewrote everything, each sentence's old wording is still its own hunk).

## Methods

- `TextDiff.hunks(oldText, newText)` -> `[{ before, after, removed, inserted }]`, left to right, never overlapping: each hunk's start in the old text (`before`) and in the new one (`after`). Empty for equal texts.

## How

The common head and tail are cut off first (so one keystroke costs almost nothing). The middle is split into tokens (words, whitespace runs, single other characters) and compared by longest common subsequence; above 4,000,000 token pairs it is one hunk. Hunks with at most 3 characters, or only whitespace, between them are joined, so "a b" -> "x y" is one change while "went to teh" -> "headed to the" stays two.
