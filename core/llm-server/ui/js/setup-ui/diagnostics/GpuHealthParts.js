import UiParts from '../../templates/UiParts.js';

export default class GpuHealthParts {
  static BLOCK = '<div class="gpu-health" res-prop="parts" res-use="healthPart" res-use-by="kind"></div>';

  static TITLE = '<div class="gpu-health-title"><span res-prop="text"></span><span res-display="faulted"> · '
    + '<span style="color:var(--bad);" res-prop="faulted"></span></span></div>';

  static SUB = '<div class="gpu-health-sub" res-prop="text"></div>';

  static device(actions) {
    return '<div class="gpu-health-dev"><span class="gpu-health-name" res-prop="name"></span>'
      + '<span class="luma-badge" res-prop="statusWord" res-style="statusTone"></span>'
      + '<span class="luma-badge warn" style="margin-left:6px;" res-display="!present">not present</span>'
      + `<div class="gpu-health-actions">${actions}</div>`
      + '<div class="gpu-health-id" res-prop="instanceId"></div>'
      + '<div class="gpu-health-id" style="color:var(--warn);" res-display="invisible">Visible to Windows but not to this app: classic faulted state.</div>'
      + '</div>';
  }

  static RECOVER = '<span class="gpu-health-status" data-recover-status res-prop="statusText" res-style="statusLineTone"></span>'
    + UiParts.button({
      label: 'Recover (restart device)', on: 'recover', tone: 'primary', small: true,
      attrs: '\'data-recover-gpu\': instanceId, disabled: busy',
    });

  static HEALTHY = '<span class="gpu-health-status ok">healthy</span>';

  static prevent(aspm) {
    return '<div class="gpu-health-prevent"><div class="gph-title">Stop this happening again</div>'
      + '<div style="font-size:11.5px;color:var(--text-muted);">A card on an M.2/PCIe riser usually drops because of PCIe power management. '
      + 'Once it\'s fully gone, only a reboot or reseating the riser brings it back: so the real fix is preventing the drop:</div>'
      + '<ul><li><b>Windows (one click below):</b> set the active power plan\'s PCI Express → Link State Power Management to <b>Off</b>. Reversible.</li>'
      + '<li><b>BIOS:</b> disable PCIe ASPM (L0s/L1) globally or for that slot.</li>'
      + '<li><b>BIOS:</b> pin the slot to a fixed PCIe generation (Gen 3 or 4) instead of Auto: riser signal integrity often can\'t sustain the negotiated speed.</li>'
      + '<li><b>BIOS:</b> disable any per-slot / NVMe power management on the M.2 the riser uses.</li></ul>'
      + `<div class="gph-aspm">${aspm}</div></div>`;
  }

  static ASPM_DONE = '<span class="gpu-health-status ok">PCIe Link State Power Management is already Off</span>';

  static ASPM_FIX = '<span res-display="aspmRead">PCIe Link State Power Management: <b res-prop="acLabel"></b> on AC, <b res-prop="dcLabel"></b> on battery.</span>'
    + '<span res-display="!aspmRead">Couldn\'t read the current PCIe power setting<span res-prop="reasonText"></span>, but you can still apply the fix:</span>'
    + '<span class="gpu-health-status" data-aspm-status res-prop="statusText" res-style="statusLineTone"></span>'
    + UiParts.button({
      labelProp: 'buttonLabel', on: 'aspmOff', tone: 'primary', small: true, data: { 'aspm-off': '' },
      attrs: 'disabled: busy',
    });

  static TEMPLATES = {
    healthPart: GpuHealthParts.SUB,
    'healthPart:title': GpuHealthParts.TITLE,
    'healthPart:device': GpuHealthParts.device(GpuHealthParts.HEALTHY),
    'healthPart:faulted': GpuHealthParts.device(GpuHealthParts.RECOVER),
    'healthPart:prevent': GpuHealthParts.prevent(GpuHealthParts.ASPM_FIX),
    'healthPart:preventDone': GpuHealthParts.prevent(GpuHealthParts.ASPM_DONE),
  };

  static row(health) {
    if (!health) return null;
    if (health.available === false) {
      return GpuHealthParts._block([
        { key: 'title', kind: 'title', text: 'Display adapter health', faulted: '' },
        { key: 'sub', kind: 'sub', text: `Unavailable: ${health.reason || 'could not enumerate Plug-and-Play devices'}.` },
      ]);
    }
    const devices = health.devices || [];
    if (devices.length === 0) return null;
    const faulted = health.faultedCount || 0;
    const parts = [
      { key: 'title', kind: 'title', text: 'Display adapter health', faulted: faulted > 0 ? `${faulted} faulted` : '' },
      { key: 'sub', kind: 'sub', text: GpuHealthParts.summary(faulted, devices.length) },
      ...devices.map((device, index) => GpuHealthParts._device(device, index)),
    ];
    if (faulted > 0) parts.push(GpuHealthParts._prevent(health.pcieAspm));
    return GpuHealthParts._block(parts);
  }

  static summary(faulted, count) {
    const plural = count === 1 ? '' : 's';
    return faulted > 0
      ? `${faulted} of ${count} adapter${plural} faulted. A faulted card is still listed by Windows but reports no DirectX / 0 VRAM until it's restarted. "Recover" runs an elevated device restart (a Windows admin prompt will appear): equivalent to disabling and re-enabling it in Device Manager.`
      : `All ${count} Plug-and-Play display adapter${plural} healthy.`;
  }

  static _block(parts) {
    return { key: 'health', kind: 'health', parts };
  }

  static _device(d, index) {
    return {
      key: `${d.recoverable ? 'faulted' : 'device'}:${index}:${d.instanceId || ''}`,
      kind: d.recoverable ? 'faulted' : 'device',
      name: d.name || '',
      statusWord: (d.status || 'UNKNOWN').toLowerCase(),
      statusTone: d.isHealthy ? 'ok' : 'bad',
      present: !!d.present,
      invisible: !!d.invisibleToApp,
      instanceId: d.instanceId || '',
      statusText: '',
      statusLineTone: '',
      busy: false,
    };
  }

  static _prevent(aspm) {
    const read = !!(aspm && aspm.available);
    const kind = read && aspm.alreadyOff ? 'preventDone' : 'prevent';
    return {
      key: kind,
      kind,
      aspmRead: read,
      acLabel: read ? aspm.acLabel || '' : '',
      dcLabel: read ? aspm.dcLabel || '' : '',
      reasonText: !read && aspm && aspm.reason ? ` (${aspm.reason})` : '',
      buttonLabel: read ? 'Set to Off (recommended)' : 'Disable PCIe link power saving',
      statusText: '',
      statusLineTone: '',
      busy: false,
    };
  }
}
