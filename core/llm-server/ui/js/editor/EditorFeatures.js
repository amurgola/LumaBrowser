import EditorFeature from './EditorFeature.js';
import AssistStar from './assist/AssistStar.js';
import MentionsFeature from './mentions/MentionsFeature.js';
import PromptWriter from './compose/PromptWriter.js';
import SelectionActions from './selection/SelectionActions.js';
import HistoryFeature from './history/HistoryFeature.js';
import SuggestionFeature from './suggestion/SuggestionFeature.js';

const CORE = [AssistStar, MentionsFeature, PromptWriter, SelectionActions, HistoryFeature, SuggestionFeature];

export default class EditorFeatures {
  static ALL = CORE.map((Feature) => Feature.ID);

  static build(wanted = EditorFeatures.ALL) {
    const names = new Set(wanted.filter((entry) => typeof entry === 'string'));
    for (const name of names) {
      if (!EditorFeatures.ALL.includes(name)) throw new Error(`The editor has no feature named ${name}`);
    }
    const core = CORE.filter((Feature) => names.has(Feature.ID)).map((Feature) => new Feature());
    return [...core, ...wanted.filter((entry) => entry instanceof EditorFeature)];
  }
}
