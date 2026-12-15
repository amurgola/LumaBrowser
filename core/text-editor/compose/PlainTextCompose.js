const ContextPrompt = require('../ContextPrompt');
const EchoCut = require('../EchoCut');
const ReplyJson = require('../ReplyJson');

const BEFORE_CHARACTERS = 6000;
const AFTER_CHARACTERS = 2000;
const MAX_TEXT_CHARACTERS = 12000;
const CURSOR = '<write here>';

const LOOKUP_HELP = [
  '"entity": everything known about a character, place, employer or other entity, by name or nickname;',
  '"passages": the passages where an entity appears, from its first appearance to its last;',
  '"search": passages holding some words;',
  '"chapter": what happened in a chapter, by its title (an empty query lists the chapters).',
].join(' ');

class PlainTextCompose {
  static TEMPERATURE = 0.7;
  static CURSOR = CURSOR;

  static messages(context, instruction, before, after, lookupsLeft) {
    const system = [
      'You are the writing tool of a text editor. The writer typed an instruction where their cursor is; write the',
      'text it asks for, to go in at that place. It must read naturally with the text before and after it: continue',
      'from where the text before stops, lead into the text after, and keep the document\'s language, voice, person,',
      'tense and formatting. Keep names and facts consistent with the document and its memory below. Write only the',
      'new text: never repeat the text before or after it, never echo the instruction, no notes. Keep every @mention',
      '(an "@" right before a name) exactly as written.',
      lookupsLeft > 0
        ? `Before writing you may look things up in the document's memory, one lookup per turn (at most ${lookupsLeft}): ${LOOKUP_HELP}`
        : '',
      'Answer as JSON: {"action": "lookup", "lookup": "<kind>", "query": "<what>", "text": ""} to look something up, or',
      '{"action": "write", "lookup": "", "query": "", "text": "<the new text>"} to give the text.',
    ].filter(Boolean).join(' ');
    return [
      { role: 'system', content: ContextPrompt.system(system, context) },
      { role: 'user', content: PlainTextCompose._document(instruction, before, after) },
    ];
  }

  static responseFormat(lookupsLeft) {
    return ReplyJson.responseFormat('compose_turn', {
      type: 'object',
      properties: {
        action: { type: 'string', enum: lookupsLeft > 0 ? ['lookup', 'write'] : ['write'] },
        lookup: { type: 'string' },
        query: { type: 'string' },
        text: { type: 'string' },
      },
      required: ['action', 'lookup', 'query', 'text'],
      additionalProperties: false,
    });
  }

  static turn(reply) {
    const parsed = ReplyJson.parse(reply);
    if (!parsed || typeof parsed !== 'object') return null;
    if (parsed.action === 'lookup' && typeof parsed.lookup === 'string') return { action: 'lookup', lookup: parsed.lookup, query: String(parsed.query || '') };
    if (typeof parsed.text === 'string') return { action: 'write', text: parsed.text };
    return null;
  }

  static lookupResult(lookup, query, result) {
    return `Lookup ${lookup} "${query}":\n${result}`;
  }

  static text(written, before, after) {
    let body = EchoCut.both(String(written || '').replace(CURSOR, '').trim(), before, after).slice(0, MAX_TEXT_CHARACTERS);
    if (!body) return '';
    if (/\S$/.test(before) && !/^[\s.,;:!?)]/.test(body)) body = ` ${body}`;
    if (/^\S/.test(after) && !/[\s(]$/.test(body)) body = `${body} `;
    return body;
  }

  static _document(instruction, before, after) {
    const head = before.length > BEFORE_CHARACTERS ? `...${before.slice(-BEFORE_CHARACTERS)}` : before;
    const tail = after.length > AFTER_CHARACTERS ? `${after.slice(0, AFTER_CHARACTERS)}...` : after;
    return `Instruction: ${instruction}\n\nThe text, with the place to write marked ${CURSOR}:\n\n${head}${CURSOR}${tail}`;
  }
}

module.exports = PlainTextCompose;
