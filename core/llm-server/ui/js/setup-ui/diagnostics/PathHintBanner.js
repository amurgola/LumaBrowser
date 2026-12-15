export default class PathHintBanner {
  static TEMPLATE = '<div class="path-hint" data-path-hint>'
    + '<div class="path-hint-title">Found nvidia-smi at <code res-prop="foundAt"></code></div>'
    + '<div class="path-hint-body">'
    + '<details class="path-hint-info"><summary>More info</summary> nvidia-smi works for this app (we\'re using its absolute path) '
    + 'but bare <code>nvidia-smi</code> isn\'t reachable from the system PATH the way other tools expect. Fix the PATH if you want '
    + 'other apps + terminals to find it; we\'ll continue working either way. </details>'
    + '<div style="margin-top:8px;font-size:11px;color:var(--text-muted);" res-display="command">Paste this single line into PowerShell (no admin needed):</div>'
    + '<pre res-prop="command" res-display="command"></pre>'
    + '<div class="path-hint-actions">'
    + '<button type="button" class="luma-btn primary luma-btn--sm" data-fix-path res-display="canFix" res-onclick="res.fixPath" '
    + 'res-attr="{ disabled: busy, \'data-dir\': directory }">Fix it for me</button>'
    + '<button type="button" class="luma-btn luma-btn--sm" data-copy-cmd res-display="command" res-onclick="res.copyCommand" res-prop="copyLabel"></button>'
    + '<button type="button" class="luma-btn luma-btn--sm" data-dismiss-hint res-onclick="res.dismissHint">Don\'t show again</button>'
    + '<span class="path-hint-status" data-fix-status res-prop="statusText" res-style="statusLineTone"></span>'
    + '</div>'
    + '<div style="margin-top:8px;color:var(--text-muted);font-size:11px;"> After it runs, click <strong>Refresh</strong> to re-probe. </div>'
    + '</div></div>';

  static COPY_LABEL = 'Copy command';

  static row(cuda) {
    const hint = cuda && cuda.pathHint;
    if (!hint || (cuda && cuda.pathHintDismissed)) return null;
    return {
      key: 'pathHint',
      kind: 'pathHint',
      foundAt: hint.foundAt || '',
      command: hint.powershellCommand || '',
      canFix: !!hint.canApplyAutomatically,
      directory: hint.directory || '',
      copyLabel: PathHintBanner.COPY_LABEL,
      statusText: '',
      statusLineTone: '',
      busy: false,
    };
  }
}
