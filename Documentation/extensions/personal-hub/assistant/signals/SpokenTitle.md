# SpokenTitle

`extensions/personal-hub/assistant/signals/SpokenTitle.js`

The title an inbound item gets from a notification. The notification's own title is kept unless it says nothing
about the message:

- it only repeats the sender or the conversation (a direct message titled with the person's name, a mail titled
  with its sender, as Gmail does);
- it only says that something arrived: made only of arrival words (you, have, a, new, direct, email, mail, message,
  reply, mention, received, arrived, a number) with at least one that tells of news, or followed by where it arrived
  ("New email received", "You have a new message", "3 new messages", "New message in #general", "New mail").
  "Messages" alone is a name and is kept.

Then the title is the first sentence of what was said, clipped to 120 characters (ending in "..."). When what was
said only repeats the conversation (a mail notification that carries only its subject: Gmail's body, Proton's
`From: Dana Cole - glitch?`), the conversation, the mail's subject, is the title, unless it is only the sender's name
again (a Proton mail with no subject); with nothing at all, the given title stays. So the two shapes of one mail,
`{ title: 'New email received', content: 'From: Dana Cole - glitch?', conversation: 'glitch?' }` and
`{ title: 'Dana Cole', content: 'glitch?', conversation: 'glitch?' }`, are both titled `glitch?`. A title is never only
the sender's name when a subject exists.

The sender and the conversation keep their own fields on the item, so nothing is lost; every reader of the title
(held cards, digest lines, interrupt cards and pushes, incident and task names, the task named in a hand-off
message) says what the message is about.

How the first sentence is found: the first non-empty line of the text, with a mail notification's opening
`From: <sender> - ` taken off, that is not the title or the conversation again, without the sender's name a channel
post opens with ("Uptime bot: ..."), cut after its first `.`, `!` or `?` that is followed by a space or the end (so
"3.5" does not end it).

## Methods

- `SpokenTitle.of({ title, sender, conversation, content })` -> the title.
- `SpokenTitle.newLines(content, repeats)` -> the content without the lines that only repeat one of `repeats` (after
  the mail opening is taken off). [ItemReading](../correlation/ItemReading.md)`.line` reads an item through it, so a
  read mail reads "glitch?: The export page is blank." and not "glitch?: From: Dana Cole - glitch? ...".
- `SpokenTitle.withoutMailHeading(content, title)` -> the content without a mail notification heading
  (`From: sender - subject`) whose subject is only the title again; every other line stays, a plain repeat of the
  title included. [ClassificationRules](../triage/ClassificationRules.md) builds its summary through it.
- `SpokenTitle.withoutMailOpening(line)` -> `"From: Dana Cole - glitch?"` gives `"glitch?"`; any other line as it is.
- `SpokenTitle.nameOf(sender)` -> the sender without an address (`"Sam Rowe <sam@example.test>"` gives `"Sam Rowe"`).
- `SpokenTitle.sameName(left, right)` -> whether two senders are the same name, whatever their addresses and case.

## Used by

[ItemIntake](ItemIntake.md) for every notification (not for reports, whose title the reporter wrote) and for its
check of the same message seen through two channels; [HeldSourceCatchUp](HeldSourceCatchUp.md) to title stored items
again; [HeldItemCard](../debrief/HeldItemCard.md) so a card heading never reads "Dana Cole: Dana Cole";
[ItemReading](../correlation/ItemReading.md) and [ClassificationRules](../triage/ClassificationRules.md).
