# UsageMeter

`core/llm-server/ui/js/chat/composer/UsageMeter.js`

The composer's context meter: how full the window is (a bar coloured warm at 75%
and hot at 90%, the percent, used/window) or raw prompt/completion counts when
the window is unknown, with the breakdown in the tooltip.

## Methods

- `render()`: the window falls back to the active model's chosen context; the
  result goes to [ComposerView](ComposerView.md)`.draw`.
- `UsageMeter.view(usage, window)`: the composer's meter variables:
  `usageShown`, `usageTitle`, `usageHasWindow`, `usagePercent`, `usageHeat`
  (`''`, `warm`, `hot`), `usagePercentText`, `usageCount`, else `usagePlain`
  (`↑in ↓out`).
- `UsageMeter.num(n)`: locale-grouped number.
