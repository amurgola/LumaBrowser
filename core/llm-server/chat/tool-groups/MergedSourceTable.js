class MergedSourceTable {
  static SOURCES = Object.freeze({
    'core.desktop': Object.freeze({
      key: 'desktop',
      label: 'Desktop control',
      stub: 'See and operate OTHER apps on the Windows desktop of the user (not the browser): '
        + 'desktop_launch opens an app (e.g. msedge with a URL); desktop_list_windows -> desktop_observe '
        + '(UI Automation refs) or desktop_screenshot -> desktop_click / desktop_type / desktop_press_key / '
        + 'desktop_scroll. What has no ref (video players, canvas, taskbar) is clicked or scrolled by description '
        + '(a vision model finds it); hwnd 0 is the whole desktop. Work like a person: open a site\'s home page and '
        + 'use its own search and menus, never a guessed URL; once in a desktop app, stay on desktop_* for it.',
    }),
    'core.games': Object.freeze({
      key: 'games',
      label: 'Game play',
      stub: 'Play a game running in a window on the user\'s Windows desktop, best for turn-based or pausable games '
        + '(each look takes about a second): game_start_session -> game_allow (user approves) -> '
        + 'game_press / game_hold / game_click / game_mouse_move -> game_wait (screenshot) -> plan; '
        + 'keep goals and notes with game_set_goals / game_note; game_status reports when you are stuck.',
    }),
    'core.terminal': Object.freeze({
      key: 'terminal',
      label: 'Terminal',
      stub: 'Work in a real interactive terminal on the computer of the user, shown to them in a browser tab: '
        + 'terminal_run types a command into a shell that stays open between calls (it keeps its folder, variables '
        + 'and running programs) and replies with the output and exit code; terminal_send answers prompts and drives '
        + 'REPLs, ssh and full-screen programs; terminal_read reads the screen or waits for output; terminal_list / '
        + 'terminal_open / terminal_close manage terminals. The user must have switched AI terminal access on.',
    }),
    'core.delegation': Object.freeze({
      key: 'delegation',
      label: 'Delegation',
      stub: 'Hand a task to a specialised chat mode or one of the user\'s custom agents, which works on it in a '
        + 'sub-conversation nested under this chat: BUILD AND INSTALL A LUMABROWSER EXTENSION, work on a code '
        + 'project folder, build a game, or talk to a custom agent. list_delegates -> delegate_task({ target, task }); '
        + 'answer its questions with delegate_task({ conversationId, message }).',
    }),
    'ext.tool-forge': Object.freeze({
      key: 'tool_forge',
      label: 'Tool forge',
      stub: 'Build a NEW custom chat tool for the user (sandboxed JS that calls an API): '
        + 'create_tool → test_tool → publish_tool. Publishing enables the tool immediately.',
    }),
    'ext.android': Object.freeze({
      key: 'android',
      label: 'Android devices',
      stub: 'See and operate an Android device (an emulator on the computer of the user) and its apps: '
        + 'android_list_devices -> android_start_device -> android_observe (lines of [x,y] role "label") or '
        + 'android_screenshot -> android_tap / android_type / android_swipe / android_press_key; android_list_apps '
        + 'and android_open_app open an app, android_notifications reads what the device has raised, and '
        + 'android_show_device puts the device in a tab for the user to watch.',
    }),
    'ext.moonlight': Object.freeze({
      key: 'moonlight',
      label: 'Remote computers',
      stub: 'See and operate another computer of the user over Moonlight (a PC that runs Sunshine or Apollo): '
        + 'moonlight_list_hosts -> moonlight_open (connects, in a tab) -> moonlight_screenshot -> moonlight_click / '
        + 'moonlight_type / moonlight_press_key / moonlight_scroll, looking again after each step since only the '
        + 'picture shows what happened; moonlight_wake switches on a host that is offline and moonlight_close '
        + 'disconnects.',
    }),
    'ext.ssh': Object.freeze({
      key: 'ssh',
      label: 'SSH',
      stub: 'Run commands on the servers of the user over the SSH connections they saved: ssh_list_connections '
        + 'names them, ssh_run runs one command line on one (it connects by itself and replies with the exit code '
        + 'and the output), ssh_connect checks or retries a sign-in, ssh_disconnect closes a connection.',
    }),
    'ext.lora-trainer': Object.freeze({
      key: 'lora_training',
      label: 'LoRA training',
      stub: 'Teach an installed image model a character, object or style from the user\'s own pictures by training '
        + 'a LoRA: train_lora (starts a background job that takes from minutes to hours) -> lora_training_status -> '
        + 'apply_lora attaches the finished LoRA to an image model of the matching family.',
    }),
  });

  static forSource(source) {
    if (!source || !Object.prototype.hasOwnProperty.call(MergedSourceTable.SOURCES, source)) return null;
    return MergedSourceTable.SOURCES[source];
  }
}

module.exports = MergedSourceTable;
