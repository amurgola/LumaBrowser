# DelegationWords

`extensions/personal-hub/ui/widgets/DelegationWords.js`

Plain words for a hand-off in the Hub's views: when it is due back or since when it is overdue, when the answer came, and how the person was asked. Times read in the local zone. Shared by [WaitingOnView](WaitingOnView.md) and [TaskDelegation](TaskDelegation.md).

## Methods

- `static clock(iso, now?)`: "3:40 pm" today, "Tue 3:40 pm" within the week, else "Jan 20, 3:40 pm".
- `static status(row, now?)`: "Back by 3:40 pm", "Overdue since 2:10 pm", or "Answered at 2:32 pm" (with ", after the 2:10 pm check-back" when late).
- `static howAsked(row)`: "Asked for you by email", "You asked them yourself", or "Not sent, watching for their reply".
- `static duration(minutes)`: "30 min", "1 hour", "1.5 hours", "1 day".
