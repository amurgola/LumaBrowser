import ChatIcons from '../../../core/llm-server/ui/js/chat/ChatIcons.js';

export default class GameStripTemplates {
  static STATUS_LABEL = { editing: 'Building', ready: 'Ready', error: 'Needs fixing', stopped: 'Stopped' };

  static ART_LABEL = { pending: 'Waiting for its render', placeholder: 'Placeholder', error: 'Render failed' };

  static AI_TITLE = 'AI-driven game: calls the model while it plays';

  static NEW_GAME_TITLE = "Wipe the game's saved data stores";

  static MARKUP = '<div class="gm-strip-head">'
    + '<button class="cm-plan-toggle" type="button" data-gm="collapse" res-onclick="res.collapse" '
    + 'res-attr="{ \'aria-expanded\': gmFolded ? \'false\' : \'true\', title: gmFolded ? \'Show the files\' : \'Hide the files\' }">'
    + ChatIcons.chevron + '</button>'
    + '<span class="gm-name" res="gmName"></span>'
    + `<span class="gm-kind" title="${GameStripTemplates.AI_TITLE}" res-display="gmAi">AI</span>`
    + '<span class="gm-status" res="gmStatusLabel" res-style="\'gm-\' + gmStatus"></span>'
    + '<span class="gm-count" res="gmCount"></span>'
    + '<span class="gm-now"><span res="gmNowLead"></span><span class="gm-now-path" res="gmNowPath"></span></span>'
    + '<span class="gm-actions">'
    + '<button type="button" class="gm-btn gm-btn-play" data-gm="play" res-attr="{ disabled: !gmPlayable }" res-onclick="res.play">Play</button>'
    + '<button type="button" class="gm-btn" data-gm="popout" res-attr="{ disabled: !gmPlayable }" res-onclick="res.popout">Pop out</button>'
    + '<button type="button" class="gm-btn" data-gm="export" res-attr="{ disabled: !gmPlayable }" res-onclick="res.export">Export zip</button>'
    + '<button type="button" class="gm-btn" res="gmLastLabel" res-onclick="res.last" '
    + 'res-attr="{ \'data-gm\': gmAi ? \'newgame\' : \'share\', disabled: !gmPlayable, title: gmAi ? newGameTitle : null }"></button>'
    + '</span>'
    + '</div>'
    + '<div class="gm-list" res-display="gmRows.length > 0" res="gmRows" res-use="gmRow" res-use-by="kind" res-container></div>'
    + '<div class="gm-note" res="gmNoteText" res-display="gmNoteText" res-style="gmNoteErr ? \'gm-note-err\' : \'\'" '
    + 'res-attr="{ role: gmNoteErr ? \'alert\' : \'status\' }"></div>';

  static ROW = '<div class="gm-row"><span class="gm-dot" res-style="dot"></span><span class="gm-fname" res-prop="path"></span></div>';

  static WORDED_ROW = '<div class="gm-row"><span class="gm-dot" res-style="dot"></span><span class="gm-fname" res-prop="path"></span>'
    + '<span class="gm-row-state" res-prop="word" res-style="dot === \'bad\' ? \'gm-row-bad\' : \'\'"></span></div>';

  static TEMPLATES = { gmRow: GameStripTemplates.ROW, 'gmRow:worded': GameStripTemplates.WORDED_ROW };

  static INITIAL_STATE = {
    gmFolded: true, gmName: '', gmAi: false, gmStatus: 'editing', gmStatusLabel: '', gmCount: '', gmNowLead: '',
    gmNowPath: '', gmPlayable: false, gmLastLabel: '', newGameTitle: GameStripTemplates.NEW_GAME_TITLE, gmRows: [],
    gmNoteText: '', gmNoteErr: false,
  };

  static hasContent(game) {
    return !!(game && ((game.files && game.files.length) || (game.assets && game.assets.length) || game.playable));
  }

  static isAiGame(game) {
    return !!(game && game.gameKind === 'ai');
  }

  static unfinishedArt(game) {
    return ((game && game.assets) || []).filter((asset) => asset.status !== 'done');
  }

  static counts(game) {
    const files = (game.files || []).length;
    const assets = (game.assets || []).length;
    const missing = GameStripTemplates.unfinishedArt(game).length;
    const parts = [];
    if (files) parts.push(`${files} file${files === 1 ? '' : 's'}`);
    if (missing) parts.push(`art ${assets - missing} of ${assets}`);
    return parts.join(' · ');
  }

  static writingPath(game) {
    const writing = ((game && game.files) || []).find((file) => file.phase === 'writing');
    return writing ? String(writing.path) : '';
  }

  static state(game, { collapsed = true, note = null } = {}) {
    const status = String(game.status || 'editing');
    const ai = GameStripTemplates.isAiGame(game);
    const nowPath = collapsed ? GameStripTemplates.writingPath(game) : '';
    return {
      gmFolded: collapsed,
      gmName: String(game.name || 'Game'),
      gmAi: ai,
      gmStatus: status.replace(/[^\w-]/g, ''),
      gmStatusLabel: GameStripTemplates.STATUS_LABEL[status] || status,
      gmCount: GameStripTemplates.counts(game),
      gmNowLead: nowPath ? 'Writing ' : '',
      gmNowPath: nowPath,
      gmPlayable: !!game.playable,
      gmLastLabel: ai ? 'New game' : 'Share link',
      gmRows: collapsed ? [] : GameStripTemplates._rows(game),
      gmNoteText: note && note.text ? note.text : '',
      gmNoteErr: !!(note && note.isErr),
    };
  }

  static _rows(game) {
    return (game.files || []).map((file) => GameStripTemplates._fileRow(file))
      .concat(GameStripTemplates.unfinishedArt(game).map((asset) => GameStripTemplates._artRow(asset)));
  }

  static _fileRow(file) {
    if (file.phase === 'writing') return GameStripTemplates._row('file', 'writing', file.path, 'Writing');
    return file.ok ? GameStripTemplates._row('file', 'ok', file.path, '') : GameStripTemplates._row('file', 'bad', file.path, 'Has problems');
  }

  static _artRow(asset) {
    const dot = asset.status === 'error' ? 'bad' : 'queued';
    return GameStripTemplates._row('art', dot, asset.path, GameStripTemplates.ART_LABEL[asset.status] || String(asset.status || ''));
  }

  static _row(source, dot, path, word) {
    const kind = word ? 'worded' : 'plain';
    return { key: `${source}:${kind}:${path}`, kind, dot, path: String(path), word };
  }
}
