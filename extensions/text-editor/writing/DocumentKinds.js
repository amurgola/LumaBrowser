const KINDS = {
  story: {
    id: 'story',
    label: 'Story',
    entityKinds: ['character', 'place', 'group', 'object'],
    entities: 'the characters, places, groups (families, factions, crews) and important objects of the story',
    summary: 'what happens, who is involved, where it happens, and anything revealed or promised that matters later',
    biography: 'who or what they are, how they look and behave, what they want, their relationships, and what has happened to them so far',
    check: {
      label: 'Check against the story',
      against: 'names, how characters and places look, relationships, what a character knows or owns, where things are, and the order of events',
      empty: 'Nothing here contradicts the story so far.',
    },
  },
  cv: {
    id: 'cv',
    label: 'CV',
    entityKinds: ['employer', 'role', 'project', 'skill', 'education'],
    entities: 'the employers, roles, projects, skills and education the writer describes',
    summary: 'the roles, dates, responsibilities, achievements with their numbers, and skills shown',
    biography: 'what it is, the dates, what the writer did there or with it, results with their numbers, and the skills it shows',
    check: {
      label: 'Check against the rest',
      against: 'dates, job titles, employer and project names, numbers, and the skills claimed',
      empty: 'Nothing here contradicts the rest of the CV.',
    },
  },
  general: {
    id: 'general',
    label: 'General',
    entityKinds: ['person', 'organisation', 'place', 'topic'],
    entities: 'the people, organisations, places and main topics the text is about',
    summary: 'the main points, decisions, facts and figures',
    biography: 'what it is, what the text says about it, and how it relates to the rest',
    check: {
      label: 'Check against the rest',
      against: 'names, dates, figures, and what the text has already stated or decided',
      empty: 'Nothing here contradicts the rest of the text.',
    },
  },
};

class DocumentKinds {
  static DEFAULT = 'general';
  static IDS = Object.keys(KINDS);

  static of(id) {
    return KINDS[id] || KINDS[DocumentKinds.DEFAULT];
  }

  static isKnown(id) {
    return Object.prototype.hasOwnProperty.call(KINDS, id);
  }

  static list() {
    return DocumentKinds.IDS.map((id) => ({ id, label: KINDS[id].label }));
  }

  static vote(guesses) {
    const counts = new Map();
    for (const guess of guesses) if (DocumentKinds.isKnown(guess)) counts.set(guess, (counts.get(guess) || 0) + 1);
    let best = null;
    for (const [id, count] of counts) if (!best || count > counts.get(best)) best = id;
    return best;
  }
}

module.exports = DocumentKinds;
