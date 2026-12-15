import ManifestCopy from './ManifestCopy.js';

export default class ExtensionConfigHeader {
  static MARKUP = '<div class="ext-config-header"><div class="ext-config-header-top">'
    + `<button class="ext-config-back-btn" res-onclick="res.configBack">${ManifestCopy.BACK_ICON} Back to Extensions</button>`
    + '<div class="ext-config-header-info">'
    + '<span class="ext-config-title"><span res="title"></span> <span class="luma-badge muted" res-display="subtitle" res="subtitle"></span></span>'
    + '<span class="ext-config-desc" res-display="description" res="description"></span></div>'
    + '<div class="ext-config-actions">'
    + '<button class="btn btn-secondary btn-sm ext-export-zip-btn" res-onclick="res.configExport">Export .zip</button>'
    + '<button class="btn btn-secondary btn-sm ext-edit-code-btn" res-onclick="res.configEdit">Edit code</button>'
    + '</div></div>'
    + '<div class="ext-config-deps" res-display="dependencies.length > 0"><div class="ext-config-deps-label">Depends on</div>'
    + '<div res="dependencies" res-use="extConfigDep" res-container></div></div></div>';

  static DEPENDENCY = '<div class="ext-dep" res-style="item.installed ? \'ext-dep--installed\' : \'ext-dep--missing\'">'
    + '<span class="ext-dep-name" res-prop="name"></span><span class="ext-dep-type" res-prop="typeText"></span>'
    + '<span class="ext-dep-status" res-prop="statusText"></span><span class="ext-dep-optional" res-display="item.optional">Optional</span></div>';

  static TEMPLATES = { extConfigDep: ExtensionConfigHeader.DEPENDENCY };

  static state(header) {
    return {
      title: header.title || '',
      subtitle: header.subtitle || '',
      description: header.description ? ManifestCopy.clean(header.description) : '',
      dependencies: (header.dependencies || []).map((d, index) => ({
        key: `${d.name}:${index}`,
        name: d.name || '',
        typeText: d.isCore ? 'Core' : 'Extension',
        statusText: d.installed ? 'Installed' : 'Missing',
        installed: !!d.installed,
        optional: !d.isRequired,
      })),
    };
  }
}
