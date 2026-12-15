import WizardPanes from './WizardPanes.js';

export default class AutoQuestionViews {
  static IMAGE_CHOICES = [
    [true, 'Yes, add image generation', 'Chat and create images, all on this machine.'],
    [false, 'No, just chat', 'Smaller download. You can add images later.'],
  ];

  static MUSIC_CHOICES = [
    [true, 'Yes, add music generation', 'Write lyrics in chat and get a finished song back.'],
    [false, 'No, skip music', 'You can add it later from the Music section.'],
  ];

  static IMAGE_LEAD = 'Your chat model is picked automatically. Image generation creates pictures locally, at the cost '
    + 'of one extra download.';

  static MUSIC_LEAD = 'Compose full songs with vocals from lyrics, right on this machine. Needs serious GPU memory and '
    + 'about a 54 GB download, and songs take a few minutes each to render.';

  static imagePane(current, pick, { title = 'Do you also want image generation?', note = '' } = {}) {
    return WizardPanes.questions('autoImage', {
      title, lead: AutoQuestionViews.IMAGE_LEAD, leadDim: true, note,
      groups: [AutoQuestionViews._group(current, AutoQuestionViews.IMAGE_CHOICES, pick)],
    });
  }

  static musicPane(current, pick, { title = 'Do you also want music generation?' } = {}) {
    return WizardPanes.questions('autoMusic', {
      title, lead: AutoQuestionViews.MUSIC_LEAD, leadDim: true,
      groups: [AutoQuestionViews._group(current, AutoQuestionViews.MUSIC_CHOICES, pick)],
    });
  }

  static image(w) {
    const A = w.state.auto;
    w.showPane(AutoQuestionViews.imagePane(A.wantImage, (want) => {
      Object.assign(A, { wantImage: want, plan: null, view: w.musicOffered() ? 'question-music' : 'plan' });
      w.render();
    }));
  }

  static music(w) {
    const A = w.state.auto;
    w.showPane(AutoQuestionViews.musicPane(A.wantMusic, (want) => {
      Object.assign(A, { wantMusic: want, plan: null, view: 'plan' });
      w.render();
    }));
  }

  static _group(current, choices, pick) {
    return WizardPanes.cardGroup('want', choices.map(([want, title, desc]) =>
      WizardPanes.choice(want ? 'yes' : 'no', title, desc, () => pick(want), { selected: current === want })));
  }
}
