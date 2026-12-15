# AutomatedSourceSignals

`extensions/personal-hub/assistant/signals/AutomatedSourceSignals.js`

The rules behind "this source looks automated" (no model): an automated address, a channel post no person sent, text that reads like an alert or an error log, and the same template repeating with other values. Each rule gives a plain reason the tag offer quotes.

## Reasons

| Constant | Reason (as the offer says it) | When |
|---|---|---|
| `AUTOMATED_ADDRESS` | sent from an automated address | the sender's address or name is a no-reply or system name (bot, alerts, monitor, uptime, status, noreply, cron, webhook, ci, ...), or one the Hub's ContactService already treats as not a person |
| `INTEGRATION_POST` | posted into the channel by an integration, not a person | a channel-scoped item with no sender name |
| `MACHINE_TEXT` | reads like an alert or an error log | an alert prefix (`[FIRING]`, `ALERT:`, `ERROR:`), an exception class (`TimeoutException:`), or a stack trace |
| `TEMPLATED` | repeats the same templated text as an earlier message | the same [TextTemplate](TextTemplate.md) as an earlier item of the same source, with other values |

A sender-scoped item from a known contact counts only by its address: a person who pastes an error is not a machine.

## Methods

- `static reasonsFor(item, earlier = [])`: the reasons, in the order above; empty when it does not look automated. earlier: the source's earlier items.
