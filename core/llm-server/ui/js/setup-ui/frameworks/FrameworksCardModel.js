import FoldMemory from '../../setup/FoldMemory.js';
import HostRuntimeAdvice from '../runtimes/HostRuntimeAdvice.js';
import FormatLabels from './FormatLabels.js';
import FrameworkOptionChips from './FrameworkOptionChips.js';
import FrameworkOptionRows from './FrameworkOptionRows.js';

export default class FrameworksCardModel {
  static INFERENCE_KIND = 'inference';

  static CATALOGUE_KEY = 'llm.runtimeCatalogue';

  static state(view, frameworks, context) {
    const groups = FrameworksCardModel.groups(view.runtimes);
    const installed = groups.filter(FrameworksCardModel.isInstalled);
    const rest = groups.filter((group) => !FrameworksCardModel.isInstalled(group));
    const current = frameworks.current();
    const servingId = current && current.runtimeId ? current.frameworkId : null;
    const links = FrameworksCardModel.repoLinks(view.runtimes || []);
    return {
      formatRows: FrameworksCardModel.formatRows(frameworks, context.rows),
      frames: installed.map((group) => FrameworksCardModel._frame(group, frameworks.get(group.id), { ...context, servesDefault: servingId === group.id })),
      catalogue: rest.map((group) => FrameworksCardModel._catalogueGroup(group, frameworks.get(group.id), context)),
      catalogueCount: `${rest.length} ${rest.length === 1 ? 'framework' : 'frameworks'}`,
      catalogueOpen: FoldMemory.isOpen(FrameworksCardModel.CATALOGUE_KEY, installed.length === 0),
      platformKey: view.platformKey || '',
      runtimesRoot: view.runtimesRoot || '',
      repoLinks: links,
      bareRepoLinks: links.map((link) => ({ ...link })),
    };
  }

  static groups(runtimes) {
    const byId = new Map();
    for (const row of (runtimes || []).filter((r) => (r.kind || FrameworksCardModel.INFERENCE_KIND) === FrameworksCardModel.INFERENCE_KIND)) {
      const id = row.framework || row.id;
      if (!byId.has(id)) byId.set(id, { id, name: row.frameworkName || row.name || id, rows: [] });
      byId.get(id).rows.push(row);
    }
    return [...byId.values()];
  }

  static isInstalled(group) {
    return group.rows.some((row) => row.installed);
  }

  static pillText(view) {
    const groups = FrameworksCardModel.groups(view.runtimes);
    return `${groups.filter(FrameworksCardModel.isInstalled).length} of ${groups.length} installed`;
  }

  static buildsMeta(installed, total, updateAvailable) {
    return `${installed} of ${total} installed${updateAvailable ? ', update available' : ''}`;
  }

  static formatRows(frameworks, rows) {
    const formats = ((frameworks.view && frameworks.view.formats) || []).filter((format) => format.needsChoice);
    return formats.map((format) => rows.select({
      id: `fwFormat-${format.id}`,
      label: `${FormatLabels.noun(format.id)} run on`,
      options: format.frameworkIds.map((id) => ({ value: id, label: frameworks.nameOf(id) })),
      value: format.defaultFrameworkId,
      formatId: format.id,
    }));
  }

  static repoLinks(runtimes) {
    const seen = new Set();
    const links = [];
    for (const r of runtimes) {
      if (!r.repo || !r.repo.owner || !r.repo.repo) continue;
      const slug = `${r.repo.owner}/${r.repo.repo}`;
      if (seen.has(slug)) continue;
      seen.add(slug);
      links.push({ key: slug, first: links.length === 0, text: `github.com/${slug} ↗`, url: `https://github.com/${slug}/releases` });
    }
    return links;
  }

  static _frame(group, framework, context) {
    const fw = framework || { id: group.id, name: group.name, formats: [], options: [], activeBuildId: null };
    const installed = group.rows.filter((row) => row.installed);
    const rest = HostRuntimeAdvice.sortRows(group.rows.filter((row) => !row.installed), context.advice || {});
    const shownOptions = FrameworkOptionRows.shown(fw, context);
    const optionsKey = `llm.fw.${group.id}.options`;
    const buildsKey = `llm.fw.${group.id}.builds`;
    return {
      key: group.id,
      id: group.id,
      name: fw.name || group.name,
      loads: FormatLabels.loadsText(fw.formats),
      inUse: context.servesDefault === true,
      buildName: installed.length === 1 ? installed[0].name : '',
      builds: installed.length < 2 ? [] : installed.map((row) => ({ value: row.id, label: row.name })),
      activeBuildId: installed.length < 2 ? '' : (fw.activeBuildId || installed[0].id),
      optionsKey,
      optionsOpen: FoldMemory.isOpen(optionsKey),
      optionChips: FrameworkOptionChips.labels(shownOptions),
      optionRows: FrameworkOptionRows.rows(fw, context),
      buildsKey,
      buildsOpen: FoldMemory.isOpen(buildsKey),
      buildsMeta: FrameworksCardModel.buildsMeta(installed.length, group.rows.length, FrameworksCardModel._updateIn(installed, context)),
      runtimeRows: installed.concat(rest).map((row) => context.runtimeRow(row)),
    };
  }

  static _updateIn(installed, context) {
    return installed.some((row) => { const info = context.updateOf(row.id); return !!(info && info.updateAvailable); });
  }

  static _catalogueGroup(group, framework, context) {
    return {
      key: group.id,
      id: group.id,
      name: (framework && framework.name) || group.name,
      loads: FormatLabels.loadsText(framework ? framework.formats : []),
      runtimeRows: HostRuntimeAdvice.sortRows(group.rows, context.advice || {}).map((row) => context.runtimeRow(row)),
    };
  }
}
