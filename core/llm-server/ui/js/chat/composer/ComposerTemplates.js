import ChatIcons from '../ChatIcons.js';
import CaretMenu from '../../dom/CaretMenu.js';

export default class ComposerTemplates {
  static TUNE_BUTTON = '<button class="cm-tune-btn" type="button" res-display="canTune" '
    + `res-attr="{ title: tuneTitle, 'aria-label': tuneTitle }" res-onclick="res.tune">${ChatIcons.sliders}</button>`;

  static REMOVE = '<button class="cm-att-x" type="button" title="Remove" res-attr="{ \'data-att-rm\': index }" '
    + 'res-onclick="res.removeAttachment">×</button>';

  static CONTEXT = '<span class="cm-att" res-attr="{ title: title }">'
    + `<span class="cm-att-ic">${ChatIcons.doc}</span>`
    + '<span class="cm-att-name" res-prop="name"></span>'
    + '<button class="cm-att-x" type="button" title="Remove" res-attr="{ \'data-ctx-rm\': id }" res-onclick="res.removeContext">×</button>'
    + '</span>';

  static DOCS = '<span class="cm-att docs" res-attr="{ title: title }">'
    + `<span class="cm-att-ic">${ChatIcons.book}</span>`
    + '<span class="cm-att-name" res-prop="name"></span>'
    + '<button class="cm-att-x" data-docs-off type="button" title="Stop using the documentation in this chat" '
    + 'res-onclick="res.docsOff">×</button>'
    + '</span>';

  static MEMORY = '<span class="cm-att docs" res-attr="{ title: title }">'
    + `<span class="cm-att-ic">${ChatIcons.memory}</span>`
    + '<span class="cm-att-name" res-prop="name"></span>'
    + '<button class="cm-att-x" data-memory-off type="button" title="Stop using memory in this chat" '
    + 'res-onclick="res.memoryOff">×</button>'
    + '</span>';

  static FILE = '<span class="cm-att" res-style="classes" res-attr="{ title: title }">'
    + CaretMenu.iconSlot('cm-att-ic')
    + '<span class="cm-att-name" res-prop="name"></span>'
    + '<span class="cm-att-sz" res-prop="size" res-display="size"></span>'
    + ComposerTemplates.REMOVE
    + '</span>';

  static IMAGE = '<span class="cm-att has-preview" tabindex="0">'
    + '<img class="cm-att-thumb" alt="" res-attr="{ src: src }">'
    + '<span class="cm-att-preview" aria-hidden="true"><img alt="" res-attr="{ src: src }"></span>'
    + '<span class="cm-att-name" res-prop="name"></span>'
    + '<span class="cm-att-sz" res-prop="size" res-display="size"></span>'
    + '<button class="cm-att-x cm-att-region-btn" type="button" res-style="hasRegion ? \'has-region\' : \'\'" '
    + `res-attr="{ 'data-att-region': index, title: regionTitle }" res-onclick="res.markRegion">${ChatIcons.brush}</button>`
    + ComposerTemplates.REMOVE
    + '</span>';

  static REGION = '<span class="cm-att cm-att-region" tabindex="0" res-style="src ? \'has-preview\' : \'\'" res-attr="{ title: title }">'
    + '<img class="cm-att-thumb" alt="" res-display="src" res-attr="{ src: src || null }">'
    + '<span class="cm-att-preview" aria-hidden="true" res-display="src"><img alt="" res-attr="{ src: src || null }"></span>'
    + `<span class="cm-att-ic">${ChatIcons.brush}</span>`
    + '<span class="cm-att-name" res-prop="name"></span>'
    + '<span class="cm-att-sz" res-prop="size"></span>'
    + '<button class="cm-att-x cm-att-region-edit" type="button" title="Change the marked area" '
    + `res-attr="{ 'data-att-region': index }" res-onclick="res.markRegion">${ChatIcons.edit}</button>`
    + ComposerTemplates.REMOVE
    + '</span>';

  static SUGGEST = '<span class="cm-att cm-att-suggest" res-attr="{ title: title }">'
    + '<button type="button" class="cm-att-suggest-go" data-tab-suggest res-onclick="res.acceptSuggestion">'
    + CaretMenu.iconSlot('cm-att-ic')
    + '<span class="cm-att-name" res-prop="name"></span></button>'
    + '<button class="cm-att-x" data-tab-suggest-x type="button" title="Not this page" res-onclick="res.dismissSuggestion">×</button>'
    + '</span>';

  static EFFORT = '<button type="button" class="cm-effort-seg" res-prop="short" '
    + 'res-style="(on ? \'on\' : \'\') + (off ? \' unavailable\' : \'\')" '
    + 'res-attr="{ \'data-effort\': id, \'aria-disabled\': off ? \'true\' : null, title: title }" res-onclick="res.effort"></button>';

  static TEMPLATES = {
    chip: ComposerTemplates.FILE,
    'chip:context': ComposerTemplates.CONTEXT,
    'chip:docs': ComposerTemplates.DOCS,
    'chip:memory': ComposerTemplates.MEMORY,
    'chip:file': ComposerTemplates.FILE,
    'chip:image': ComposerTemplates.IMAGE,
    'chip:region': ComposerTemplates.REGION,
    'chip:suggest': ComposerTemplates.SUGGEST,
    effortSegment: ComposerTemplates.EFFORT,
  };
}
