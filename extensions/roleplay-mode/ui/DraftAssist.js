import StoryModels from './StoryModels.js';

export default class DraftAssist {
  static INGREDIENTS = {
    settings: [
      'a medieval kingdom', 'feudal Japan', 'the golden age of piracy',
      'Victorian London', 'the wild west frontier', 'a 1920s jazz-age city',
      'a sleepy modern-day seaside town', 'a present-day big-city university',
      'a near-future megacity', 'a cyberpunk undercity', 'a deep-space station',
      'a post-apocalyptic wasteland', 'a floating sky archipelago',
      'an enchanted forest realm', 'a desert caravan route', 'ancient Rome',
    ],
    flavors: [
      'high fantasy with open magic', 'subtle hidden magic in an ordinary world',
      'strictly real life, no magic', 'supernatural mystery', 'lighthearted comedy',
      'slow-burn romance', 'political intrigue', 'a daring heist',
      'survival against the odds', 'cozy slice of life', 'noir detective story',
      'swashbuckling adventure', 'gothic horror', 'a fierce rivalry turned partnership',
    ],
    sparks: [
      'a festival is about to begin', 'a stranger arrives with an urgent request',
      'something valuable has just gone missing', 'an old letter resurfaces',
      'a storm strands everyone together', 'a rivalry comes to a head',
      'a secret is about to get out', 'an unexpected inheritance changes everything',
      'a once-in-a-lifetime opportunity opens', 'someone is not who they claim to be',
      'a debt comes due tonight', 'a door appears that was never there before',
    ],
  };

  static TIMEOUT_MS = 300000;

  static cleanText(text) {
    let clean = String(text || '');
    clean = clean.replace(/<think>[\s\S]*?<\/think>/gi, '');
    clean = clean.replace(/^```[a-z]*\n?/i, '').replace(/\n?```\s*$/, '');
    clean = clean.trim();
    if ((clean.startsWith('"') && clean.endsWith('"')) || (clean.startsWith('“') && clean.endsWith('”'))) {
      clean = clean.slice(1, -1).trim();
    }
    return clean;
  }

  static cleanStyle(text) {
    return DraftAssist.cleanText(text).replace(/\s*\n+\s*/g, ', ').replace(/\s*,\s*(?:,\s*)+/g, ', ');
  }

  static cleanName(text) {
    return DraftAssist.cleanText(text).split('\n')[0]
      .replace(/^name\s*:\s*/i, '').replace(/["'.,;:]+$/g, '').trim().slice(0, 60);
  }

  static async scenario({ api, rootModel, value, setStatus }) {
    const seed = String(value || '').trim();
    const system = 'You write premises for interactive roleplay stories the player steps into as "you". '
      + 'Reply with ONLY the scenario text: 2 to 4 sentences that set the premise, the tone, and where things begin, '
      + 'ending on a moment that invites the player to act. No title, no preamble, no quotation marks, no lists.';
    const user = seed
      ? 'Write a fun roleplay scenario tailored to this idea from the player: "' + seed + '". '
        + 'Keep their intent; sharpen the premise, tone, and opening moment.'
      : 'Write a fun roleplay scenario for the player. Weave these ingredients together naturally:\n'
        + '- Setting: ' + DraftAssist._pick(DraftAssist.INGREDIENTS.settings) + '\n'
        + '- Flavor: ' + DraftAssist._pick(DraftAssist.INGREDIENTS.flavors) + '\n'
        + '- Opening spark: ' + DraftAssist._pick(DraftAssist.INGREDIENTS.sparks);
    setStatus('Dreaming up a scenario…');
    return DraftAssist._streamSpec(api, rootModel, system, user, 0.9);
  }

  static async style({ api, rootModel, value, setStatus }) {
    const scenario = String((rootModel && rootModel.scenario) || '').trim();
    const seed = String(value || '').trim();
    const system = 'You pick art direction for AI image generation. Reply with ONLY a short comma-separated art style line '
      + '(under 18 words), like "watercolor anime, soft pastel palette, dreamy lighting, detailed backgrounds". '
      + 'No sentences, no preamble, no quotation marks.';
    const lines = ['Choose one cohesive art style to apply to every image in a roleplay story.'];
    if (scenario) lines.push('The scenario: "' + scenario.slice(0, 600) + '". Match its mood, period, and tone.');
    if (seed) lines.push('The player asked for something like: "' + seed + '". Refine and build on that.');
    if (!scenario && !seed) lines.push('Pick one striking style with a clear medium, palette, and lighting.');
    setStatus('Choosing an art style…');
    return DraftAssist._streamSpec(api, rootModel, system, lines.join('\n'), 0.8);
  }

  static async tone({ api, rootModel, value, setStatus }) {
    const scenario = String((rootModel && rootModel.scenario) || '').trim();
    const seed = String(value || '').trim();
    const system = 'You set the prose tone for an interactive roleplay narrator. Reply with ONLY one short line '
      + '(under 16 words) naming the tone and register, like "dry noir, clipped sentences, wry humour under the menace". '
      + 'No sentences about the story, no preamble, no quotation marks.';
    const lines = ['Choose the writing tone for this roleplay.'];
    if (scenario) lines.push('The premise: "' + scenario.slice(0, 600) + '". Match its mood and period.');
    if (seed) lines.push('The player asked for something like: "' + seed + '". Refine that.');
    setStatus('Finding the tone…');
    return DraftAssist._streamSpec(api, rootModel, system, lines.join('\n'), 0.8);
  }

  static async characterName({ api, rootModel, siblingModel, value, setStatus }) {
    const scenario = String((rootModel && rootModel.scenario) || '').trim();
    const description = String((siblingModel && siblingModel.description) || '').trim();
    const seed = String(value || '').trim();
    const others = ((rootModel && rootModel.characters) || [])
      .map((character) => character && character.name).filter((name) => name && name !== seed);
    const system = 'You invent character names for roleplay stories. Reply with ONLY the name itself '
      + '(one to three words), nothing else: no quotes, no title, no explanation.';
    const lines = ['Invent a fitting name for one character.'];
    if (scenario) lines.push('The story: "' + scenario.slice(0, 400) + '". Match its setting and period.');
    if (description) lines.push('Who they are: "' + description.slice(0, 300) + '"');
    if (others.length) lines.push('Names already taken, pick something distinct: ' + others.join(', '));
    if (seed) lines.push('The player started typing "' + seed + '"; refine or complete it in the same spirit.');
    setStatus('Naming them…');
    return DraftAssist._streamSpec(api, rootModel, system, lines.join('\n'), 0.9);
  }

  static async characterPersona({ api, rootModel, siblingModel, value, setStatus }) {
    const scenario = String((rootModel && rootModel.scenario) || '').trim();
    const style = String((rootModel && rootModel.style) || '').trim();
    const name = String((siblingModel && siblingModel.name) || '').trim();
    const seed = String(value || '').trim();
    const others = ((rootModel && rootModel.characters) || [])
      .filter((character) => character && character !== siblingModel && character.name).map((character) => character.name);
    const system = 'You write character sheets for interactive roleplay. Reply with ONLY the character '
      + 'description: 3 to 6 sentences covering appearance (hair, eyes, build, usual outfit), '
      + 'personality, background, speaking style, and their relationship to the player. '
      + 'No headings, no lists, no quotes.';
    const lines = [name
      ? 'Write the persona and history for a character named "' + name + '".'
      : 'Write the persona and history for one new character.'];
    if (scenario) lines.push('The story: "' + scenario.slice(0, 600) + '"');
    if (style) lines.push('Art style, let it color their look: "' + style.slice(0, 200) + '"');
    if (others.length) lines.push('Also in the cast, give them a distinct role and voice: ' + others.join(', '));
    if (seed) lines.push('The player sketched: "' + seed.slice(0, 400) + '". Keep that intent and build it out.');
    lines.push('Make them fun to interact with.');
    setStatus('Writing their story…');
    return DraftAssist._streamSpec(api, rootModel, system, lines.join('\n'), 0.9);
  }

  static async newCharacter({ api, items, rootModel, setStatus }) {
    const scenario = String((rootModel && rootModel.scenario) || '').trim();
    const style = String((rootModel && rootModel.style) || '').trim();
    const existing = (items || []).map((character) => character && character.name).filter(Boolean);
    const system = 'You invent characters for interactive roleplay. Reply with ONLY a JSON object, no code fence, shaped '
      + 'exactly like {"name":"their name","description":"3 to 6 sentences covering appearance (hair, eyes, build, '
      + 'usual outfit), personality, background, speaking style, and their relationship to the player."}';
    const lines = ['Invent one new character the player will meet.'];
    if (scenario) lines.push('Scenario: "' + scenario.slice(0, 600) + '"');
    if (style) lines.push('Art style, let it color their look: "' + style.slice(0, 200) + '"');
    if (existing.length) lines.push('Already in the cast, so pick a different name and role: ' + existing.join(', '));
    lines.push('Make them fun to interact with and give them a clear voice.');
    setStatus('Casting a character…');
    const reply = await DraftAssist._complete(api, system, lines.join('\n'), { temperature: 0.95, modelRef: await StoryModels.assistModel(api, rootModel) });
    if (reply.error) { setStatus(reply.error); return null; }
    const parsed = DraftAssist.parseCharacter(reply.text);
    if (!parsed) { setStatus('Could not read the model reply. Try again.'); return null; }
    return parsed;
  }

  static parseCharacter(text) {
    const match = String(text || '').match(/\{[\s\S]*\}/);
    if (match) {
      try {
        const object = JSON.parse(match[0]);
        const name = String(object.name || '').trim();
        const description = String(object.description || object.persona || '').trim();
        if (name) return { name: name.slice(0, 60), description };
      } catch (_) {}
    }
    const lines = String(text || '').split('\n').map((line) => line.trim()).filter(Boolean);
    const named = lines[0] && lines[0].match(/^(?:name\s*:\s*)?([A-Z][\w'’-]*(?:\s+[A-Z][\w'’-]*)?)$/i);
    if (named) return { name: named[1].slice(0, 60), description: lines.slice(1).join('\n') };
    return null;
  }

  static noThinkMessages(system, user) {
    return [
      { role: 'system', content: '/no_think\n' + system },
      { role: 'user', content: user + '\n/no_think' },
    ];
  }

  static async _streamSpec(api, rootModel, system, user, temperature) {
    return {
      messages: DraftAssist.noThinkMessages(system, user),
      temperature,
      timeoutMs: DraftAssist.TIMEOUT_MS,
      noThink: true,
      modelRef: await StoryModels.assistModel(api, rootModel),
    };
  }

  static async _complete(api, system, user, options) {
    if (!(api && api.chat && api.chat.complete)) return { error: 'AI drafting is only available in the desktop app.' };
    const messages = DraftAssist.noThinkMessages(system, user);
    try {
      const reply = await api.chat.complete(Object.assign({ messages, temperature: 0.9, timeoutMs: DraftAssist.TIMEOUT_MS, noThink: true }, options || {}));
      if (reply && reply.success && reply.text) {
        const text = DraftAssist.cleanText(reply.text);
        return text ? { text } : { error: 'The model returned nothing usable. Try again.' };
      }
      return { error: (reply && reply.error) || 'Generation failed.' };
    } catch (error) { return { error: (error && error.message) || 'Generation failed.' }; }
  }

  static _pick(list) {
    return list[Math.floor(Math.random() * list.length)];
  }
}
