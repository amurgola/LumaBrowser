import ModelTreeOptions from '../../../../core/llm-server/ui/js/models/ModelTreeOptions.js';

export default class ImageDefaultRows {
  static ROLES = [
    { roleKey: 'image-generate', label: 'Default image generation', selectId: 'defaultImageGenSelect' },
    { roleKey: 'image-edit', label: 'Default image editor', selectId: 'defaultImageEditSelect' },
    { roleKey: 'image-video', label: 'Default video generation', selectId: 'defaultImageVideoSelect' },
  ];

  static CHOOSE = 'Choose a model';

  static TEMPLATE = '<div class="gs-item-slot">'
    + '<div class="provider-default-row gs-row">'
    + '<div class="gs-row-text">'
    + '<label class="gs-row-label" res-prop="label" res-attr="{ for: selectId }"></label>'
    + '<span class="gs-row-help">Runs on this server, local or shared by a paired LumaBrowser.</span>'
    + '</div>'
    + '<select class="form-select gs-input-select" res-prop="active" res-options="serverOptions" res-onchange="res.pickServer" '
    + 'res-attr="{ id: selectId, \'data-image-role\': roleKey }"></select>'
    + '</div>'
    + '<div class="provider-default-row gs-row gs-row--nested" res-display="hasModelRow">'
    + '<div class="gs-row-text"><span class="gs-row-label" res-prop="modelLabel"></span></div>'
    + '<select class="form-select gs-input-select" res-prop="model" res-options="modelOptions" res-onchange="res.pickImageModel" '
    + 'res-attr="{ \'aria-label\': modelLabel, \'data-image-model-server\': remote ? serverId : null, \'data-image-local-model\': remote ? null : modelField }"></select>'
    + '</div>'
    + '</div>';

  static rows(imageCfg) {
    return ImageDefaultRows.ROLES.map((role) => ImageDefaultRows.row(imageCfg, role)).filter(Boolean);
  }

  static row(imageCfg, { roleKey, label, selectId }) {
    if (!imageCfg || !Array.isArray(imageCfg.servers)) return null;
    const kind = ImageDefaultRows.kindOf(roleKey);
    const servers = imageCfg.servers.filter((s) => s && s.kind === kind);
    if (!servers.length) return null;
    const active = imageCfg.active ? imageCfg.active[kind] : null;
    const server = imageCfg.servers.find((s) => s && s.id === active) || null;
    return {
      key: roleKey,
      roleKey,
      label,
      selectId,
      active: active || '',
      serverOptions: servers.map((s) => ({ value: s.id, label: `${s.name}${s.location === 'remote' ? ' (shared)' : ''}` })),
      ...ImageDefaultRows._modelPart(server, label),
    };
  }

  static kindOf(roleKey) {
    if (roleKey === 'image-edit') return 'edit';
    return roleKey === 'image-video' ? 'video' : 'generate';
  }

  static modelOptions(server) {
    return ModelTreeOptions.groups(server.models, ModelTreeOptions.FULL_NAMES).map((group) => {
      const options = group.items.map(({ item, name }) => ({ value: item.id, label: name }));
      return group.heading === null ? options : [{ label: group.heading, options }];
    }).flat();
  }

  static _modelPart(server, label) {
    const none = { hasModelRow: false, modelLabel: `${label} model`, remote: false, serverId: '', modelField: '', model: '', modelOptions: [] };
    if (!server || !Array.isArray(server.models) || !server.models.length) return none;
    const remote = server.location === 'remote';
    if (!remote && !server.modelField) return none;
    const installed = server.models.some((m) => m.id === server.selectedModel);
    return {
      ...none,
      hasModelRow: true,
      remote,
      serverId: server.id,
      modelField: server.modelField || '',
      model: installed ? server.selectedModel : '',
      modelOptions: [...ImageDefaultRows._firstOption(server, remote, installed), ...ImageDefaultRows.modelOptions(server)],
    };
  }

  static _firstOption(server, remote, installed) {
    if (remote) return [{ value: '', label: ImageDefaultRows._hostDefault(server) }];
    return installed ? [] : [{ value: '', label: ImageDefaultRows.CHOOSE, disabled: true }];
  }

  static _hostDefault(server) {
    return server.modelLabel ? `Host default (${server.modelLabel})` : 'Host default';
  }
}
