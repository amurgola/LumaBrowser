# AssistantSchema

`extensions/personal-hub/assistant/AssistantSchema.js`

Creates the Hub assistant's tables and the columns it adds to two Hub tables (contacts get the one priority checkbox with who set it and why; tasks get their context, origin, assistant state and resurface time, and `completed_at`, when TaskCompleted was emitted for the task, so it is emitted once per completion). HubSchema calls ensure() after its own tables. Every table is declared in the manifest; the comment on each says which workstream owns it (the letters of the build spec). Column names never end in a word the DatabaseService table scan reads (from, into, join, update).

Workstream J added `hub_assistant_incident_corrections` (id, kind, incident_id, other_incident_id, item_id, signature, created_at): the user's split and merge corrections ([IncidentCorrectionRepository](correlation/IncidentCorrectionRepository.md)).

Workstream I added columns, no tables: on `hub_assistant_items` `conversation`, `host`, `partition`, `severity_claim`, `evidence` (JSON, default `[]`) and `signal_nature`; on `hub_assistant_reports` `last_received_at` and `repeats` (default 0); on `hub_assistant_checks` `failing_since`; on `hub_assistant_source_tags` `signal_nature` (empty on older rows, read as the default of the row's kind).

R1 (reading what arrives) added two columns, no tables: on `hub_assistant_items` `source_read_at` (when the message was read at its source, null when never; [SourceReader](signals/SourceReader.md)); on `hub_assistant_debrief` `covered_by` (the held entry of the same conversation that stands for this one; [DebriefService](debrief/DebriefService.md)).

Workstream K added `hub_assistant_handoff_people` (contact_id primary key, marked_at): the people the user marked as able to take hand-offs ([HandOffPeopleRepository](delegation/HandOffPeopleRepository.md)).

Workstream C added two columns on its own `hub_assistant_focus_sessions`, with ALTER lines for older tables: `title` (default `''`; what an off-board session is on) and `interval_ended_at` (when the running interval's time ran out and its cue played).

## Methods

- `static ensure(db)`: db is the extension's DatabaseService.
