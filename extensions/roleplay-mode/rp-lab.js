(function () {
  'use strict';

  if (!window.LumaSetupExt) { console.error('[roleplay-lab] LumaSetupExt not present'); return; }

  const script = document.currentScript;
  const moduleUrl = new URL('./ui/lab/RoleplayLab.js', (script && script.src) || window.location.href).href;
  import(moduleUrl)
    .then((module) => module.default.register(window))
    .catch((error) => console.error('[roleplay-lab] failed to load the Lab', error));
})();
