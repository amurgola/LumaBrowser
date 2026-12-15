import DraftAssist from './DraftAssist.js';
import PipelineTest from './PipelineTest.js';
import RoleplayPageAssets from './RoleplayPageAssets.js';
import StoryModels from './StoryModels.js';

export default class SetupSchema {
  static THINKING_OPTIONS = [
    { value: 'brief', label: 'Brief (recommended)' },
    { value: 'off', label: 'Off (fastest)' },
    { value: 'full', label: 'Full (slowest)' },
  ];

  static LENGTH_OPTIONS = [
    { value: 'snappy', label: 'Snappy (up to 90 words)' },
    { value: 'balanced', label: 'Balanced (up to 180 words)' },
    { value: 'lush', label: 'Lush (up to 320 words)' },
  ];

  static SETUP_ART_FALLBACK = {
    basePrefix: 'character portrait, head and shoulders, detailed face,',
    baseSuffix: 'No clothing, nude shoulders, solid white background.',
    fullBody: 'Image 1 is the face identity reference only. Create a full-body character reference of the same person with realistic adult human body proportions, a normal-sized head about one-eighth of the full standing height, shoulders and torso in proportion to the head, long legs, a tall slender grown-up figure, standing upright. Photograph the whole figure straight-on at eye level, the camera directly in front at chest height, a flat even full-length front view. Show from head to shoes, with the body filling most of the frame. Same face, same eye color, same hairstyle, same hair color, same identity, one single person. Centered, full outfit, solo, solid white background.',
    emotions: {
      happy: 'Image 1 is the base portrait and defines the hairstyle, hair color, face shape, and identity. Preserve identity, but allow the facial expression to change naturally: eyes, eyelids, eyebrows, cheeks, and mouth may move. Make a happy warm smile. If eyes are visible, keep the same eye color. Head and shoulders, solo, plain background.',
      sad: 'Image 1 is the base portrait and defines the hairstyle, hair color, face shape, and identity. Preserve identity, but allow the facial expression to change naturally: eyes, eyelids, eyebrows, cheeks, and mouth may move. Make the expression sad and downcast, with soft frown and lowered eyes. If eyes are visible, keep the same eye color. Head and shoulders, solo, plain background.',
      angry: 'Image 1 is the base portrait and defines the hairstyle, hair color, face shape, and identity. Preserve identity, but allow the facial expression to change strongly: eyes, eyelids, eyebrows, cheeks, and mouth may move. Make the expression clearly angry: furrowed brows, narrowed eyes, hard glare, tense mouth, slight scowl. Not sad, not worried, not smiling. If eyes are visible, keep the same eye color. Head and shoulders, solo, plain background.',
    },
  };

  static setup(imageModels, languageModels) {
    return {
      title: 'New roleplay',
      subtitle: 'A premise, who you are, and a tone are all it takes. Characters, places and everything else grow as the story unfolds; open More to set them up yourself.',
      submitLabel: 'Start roleplay',
      fields: [
        {
          key: 'scenario', type: 'textarea', label: 'Premise', required: true,
          placeholder: 'Set the premise, where things begin, and what is at stake…',
          assist: DraftAssist.scenario,
          assistClean: DraftAssist.cleanText,
          assistTitle: 'Blank: invent a surprise premise. Typed: build it out from your idea.',
        },
        {
          key: 'protagonist', type: 'group', label: 'You',
          fields: [
            { key: 'name', type: 'text', label: 'Name', half: true, placeholder: 'How the characters address you' },
            { key: 'pronouns', type: 'text', label: 'Pronouns', half: true, placeholder: 'e.g. she/her' },
            { key: 'persona', type: 'text', label: 'Who you are', placeholder: 'One line: your role, your look, what the cast knows about you' },
          ],
        },
        {
          key: 'tone', type: 'text', label: 'Tone', half: true,
          hint: 'how the narrator writes',
          placeholder: 'e.g. dry noir, clipped sentences',
          assist: DraftAssist.tone,
          assistClean: DraftAssist.cleanStyle,
          assistTitle: 'Pick a writing tone that fits the premise, or refine what you typed.',
        },
        {
          key: 'lengthMode', type: 'select', label: 'Reply length', half: true,
          hint: 'shorter in quick exchanges either way',
          options: SetupSchema.LENGTH_OPTIONS,
        },
        {
          key: 'more', type: 'section', label: 'More', collapsed: true,
          hint: 'Models, art, pre-made characters and scenes, image options.',
          fields: SetupSchema._moreFields(imageModels, languageModels),
        },
      ],
    };
  }

  static edit(imageModels, languageModels) {
    return Object.assign(SetupSchema.setup(imageModels, languageModels), {
      title: 'Edit roleplay',
      subtitle: 'Update the scenario, style, models, characters, scenes, and options.',
      submitLabel: 'Save',
    });
  }

  static character(name) {
    return {
      title: (name || 'Character'),
      subtitle: 'Who they are, how they talk and what they want keep them consistent; the art studio generates a face, then emotion and full-body shots.',
      submitLabel: 'Save',
      fields: [
        {
          key: 'description', type: 'textarea', label: 'Who they are', placeholder: 'Personality, background, relationship to you…',
          assist: DraftAssist.characterPersona, assistClean: DraftAssist.cleanText,
          assistTitle: 'Write who they are from the story and name.',
        },
        { key: 'appearance', type: 'text', label: 'Looks', placeholder: 'Hair, build, features, usual outfit' },
        SetupSchema._profileField(),
        SetupSchema._artField(),
      ],
    };
  }

  static _moreFields(imageModels, languageModels) {
    const all = imageModels || [];
    const unset = { value: '', label: 'Use image-server default' };
    const generateOptions = [unset].concat(all.filter((model) => model.kind !== 'edit' && model.kind !== 'video'));
    const editOptions = [unset].concat(all.filter((model) => model.kind === 'edit' || (model.kind !== 'video' && model.supportsEdit)));
    const languageOptions = (languageModels && languageModels.options) || [{ value: '', label: 'Use current chat model' }];
    return [
      {
        key: 'style', type: 'text', label: 'Art style',
        hint: 'applied to every generated image',
        placeholder: 'e.g. anime, My Hero Academia style, vibrant, detailed',
        assist: DraftAssist.style,
        assistClean: DraftAssist.cleanStyle,
        assistTitle: 'Pick an art style that fits the premise, or build on what you typed.',
      },
      {
        key: 'llmModel', type: 'select', label: 'Language model', half: true,
        hint: 'writes the story; unset keeps the current chat model',
        options: languageOptions,
      },
      {
        key: 'llmCtx', type: 'select', label: 'Context length', half: true,
        hint: 'how much story the model keeps in memory (local models only)',
        options: StoryModels.CONTEXT_OPTIONS,
      },
      {
        key: 'sideModel', type: 'select', label: 'Bookkeeping model', half: true,
        hint: 'answers the stage, casting and summary calls; the helper model needs Setup to have one loaded, else the story model answers',
        options: StoryModels.sideModelOptions(languageModels),
      },
      {
        key: 'baseModel', type: 'select', label: 'Base image model', half: true,
        hint: 'draws character and scene art (a generation model, e.g. Anima)', options: generateOptions,
      },
      {
        key: 'editModel', type: 'select', label: 'Scene image model', half: true,
        hint: 'places talking characters into scenes (an edit model, e.g. Qwen-Image-Edit)',
        options: editOptions,
      },
      SetupSchema._charactersField(),
      {
        key: 'scenes', type: 'repeater', label: 'Scenes (optional)', itemLabel: 'Scene',
        hint: 'empty environments the story moves through; characters are placed into them later',
        fields: [
          { key: 'name', type: 'text', label: 'Name', required: true, placeholder: 'e.g. The Café' },
          { key: 'description', type: 'textarea', label: 'Description', placeholder: 'What this place looks and feels like…' },
          { key: 'bg', type: 'image', label: 'Scene art', genFromKey: 'description', styleFromKey: 'style', modelFromKey: 'baseModel', promptPrefix: 'wide establishing shot of an empty environment, no people, scenery,', width: 768, height: 512 },
        ],
      },
      SetupSchema._optionsField(),
      {
        key: 'diagnostics', type: 'group', label: 'Diagnostics',
        fields: [
          {
            key: 'runTest', type: 'button', label: 'Run image pipeline test',
            hint: 'Generates scene → face → angry → full body → in-scene composite with the selected models and reports per-step timing. Uses a throwaway test character; your roleplay is untouched.',
            onClick: ({ api, rootModel, setStatus }) => PipelineTest.run(api, rootModel, setStatus),
          },
        ],
      },
    ];
  }

  static _charactersField() {
    return {
      key: 'characters', type: 'repeater', label: 'Characters (optional)', itemLabel: 'Character',
      hint: 'anyone you add starts on stage; new characters also join automatically as the story unfolds',
      assistAdd: DraftAssist.newCharacter,
      assistAddLabel: 'Add character with AI',
      assistTitle: 'Invent a character who fits the premise and tone.',
      fields: [
        {
          key: 'name', type: 'text', label: 'Name', required: true,
          assist: DraftAssist.characterName, assistClean: DraftAssist.cleanName,
          assistTitle: 'Invent a name that fits the story (or refine what you typed).',
        },
        {
          key: 'description', type: 'textarea', label: 'Who they are', placeholder: 'Personality, background, relationship to you…',
          assist: DraftAssist.characterPersona, assistClean: DraftAssist.cleanText,
          assistTitle: 'Write who they are from the premise, tone, and name.',
        },
        { key: 'appearance', type: 'text', label: 'Looks', placeholder: 'Hair, build, features, usual outfit' },
        SetupSchema._profileField(),
        SetupSchema._artField(),
      ],
    };
  }

  static _optionsField() {
    return {
      key: 'options', type: 'group', label: 'Options',
      fields: [
        { key: 'autoImage', type: 'toggle', label: 'Create an image when the visible scene changes' },
        { key: 'sceneBackground', type: 'toggle', label: 'Update the chat background to match the environment' },
        { key: 'autoAvatarArt', type: 'toggle', label: 'Auto-generate character art as new characters appear' },
        { key: 'prosePolish', type: 'toggle', label: 'Polish each reply (an extra pass that rewrites stock phrases; best on larger models)' },
        { key: 'noSamplers', type: 'toggle', label: 'Turn off the anti-repetition sampler (DRY) on local models' },
        {
          key: 'narratorThinking', type: 'select', label: 'Narrator thinking',
          hint: 'For models that reason before answering. Brief caps the thinking (about ten seconds); Off answers at once; Full leaves the model alone.',
          options: SetupSchema.THINKING_OPTIONS,
        },
        { key: 'pauseWorld', type: 'toggle', label: 'Pause world updates (no story memory, cast or scene updates after replies, no scene images)' },
        { key: 'verboseLog', type: 'toggle', label: 'Verbose turn log (every prompt, reply, bookkeeping call and state change, written to a file per story)' },
        {
          key: 'imageProfile', type: 'select', label: 'Image generation profile',
          hint: 'Balanced is recommended. Fast reduces edit resolution and passes; Quality keeps native edits and relighting.',
          options: [
            { value: 'balanced', label: 'Balanced (recommended)' },
            { value: 'fast', label: 'Fast (shortest wait)' },
            { value: 'quality', label: 'Quality (slower, maximum detail)' },
          ],
        },
        {
          key: 'harmonizeMode', type: 'select', label: 'Extra AI relighting pass',
          hint: 'Auto enables relighting only for Quality.',
          options: [
            { value: 'auto', label: 'Auto (follow the profile)' },
            { value: 'on', label: 'Always on' },
            { value: 'off', label: 'Always off' },
          ],
        },
        {
          key: 'harmonizeStrength', type: 'number', label: 'Blend strength',
          hint: '0 to 1. Lower keeps the composite crisper, higher relights more (default 0.07)',
          min: 0, max: 1, step: 0.05,
        },
      ],
    };
  }

  static _profileField() {
    return {
      key: 'profile', type: 'group', label: 'Profile (optional)',
      fields: [
        { key: 'history', type: 'textarea', label: 'Past', placeholder: 'Two or three sentences of their life before the story: where they come from, what shaped them' },
        { key: 'voice', type: 'text', label: 'Voice', placeholder: 'How they talk: register, rhythm, a habit, one example line' },
        { key: 'wants', type: 'text', label: 'Wants', half: true, placeholder: 'What they want in this story' },
        { key: 'hides', type: 'text', label: 'Hides', half: true, placeholder: 'What they conceal' },
        { key: 'tells', type: 'text', label: 'Tells', half: true, placeholder: 'Two physical habits that show feeling; separate with ;' },
        { key: 'bondUser', type: 'text', label: 'Toward you', half: true, placeholder: 'wary, curious, warm, hostile…' },
      ],
    };
  }

  static _artField() {
    const shared = RoleplayPageAssets.shared();
    const art = (shared && shared.SETUP_ART) || SetupSchema.SETUP_ART_FALLBACK;
    return {
      key: 'art', type: 'charart', label: 'Character art',
      genFromKey: 'description', styleFromKey: 'style', contextFromKey: 'scenario',
      modelFromKey: 'baseModel', refModelFromKey: 'editModel',
      basePrefix: art.basePrefix,
      baseSuffix: art.baseSuffix,
      baseWidth: 512, baseHeight: 512,
      derivatives: [
        { key: 'happy', label: 'Happy', subject: false, prompt: art.emotions.happy, width: 512, height: 512 },
        { key: 'sad', label: 'Sad', subject: false, prompt: art.emotions.sad, width: 512, height: 512 },
        { key: 'angry', label: 'Angry', subject: false, prompt: art.emotions.angry, width: 512, height: 512 },
        { key: 'fullBody', label: 'Full body', prompt: art.fullBody, width: 768, height: 1152, steps: 4, sampler: 'euler_a', scheduler: 'sgm_uniform', cfgScale: 1, snapNative: false },
      ],
    };
  }
}
