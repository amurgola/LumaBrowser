# BacklogScore

`extensions/personal-hub/assistant/pulse/BacklogScore.js`

The rules' weighing of one open task for the standing backlog ([BacklogRanker](BacklogRanker.md)). Pure and static.

## Score

The sum of: an open incident tied to it (50, plus 4 per severity step), a hand-off that came back answered (30) or is overdue (35), the due date (overdue 45, today 38, tomorrow 30, within 3 days 20, within a week 10), someone waiting (a priority contact 25, anyone else 12), the context order (up to 20, the first context most), and age (up to 10, reached at 30 days). A task known to be longer than the time before the next commitment gets -200, so it sinks below every task that fits.

## Reason

At most three parts, from the facts only: "tied to the open <system> problem", "<name> answered, confirm it is done" or "<name> has not answered", the due words ("Overdue", "Due today", "Due tomorrow", "Due Thursday", "Due Mar 4"), the context name, "<name> is waiting on it", "fits before 15:20" when the gap is 90 minutes or less, and the age when fewer than two parts were found. With no facts: "open on the board".

## Methods

- `of(facts)` -> `{ score, reason }`.
- `tooLong(facts)`: whether the task is known to be longer than the free time.
