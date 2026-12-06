class SetupActivityText {
  static READING = 'Reading the page';
  static WORKING = 'Working';

  static FIXED = Object.freeze({
    click: 'Clicking',
    click_at: 'Clicking',
    type: 'Typing',
    fill_form: 'Filling in the form',
    press_key: 'Pressing a key',
    select_option: 'Choosing an option',
    set_date: 'Setting a date',
    set_slider: 'Moving a slider',
    scroll: 'Scrolling',
    wait_for: 'Waiting for the page',
    observe_page: SetupActivityText.READING,
    locate: SetupActivityText.READING,
    get_source: SetupActivityText.READING,
    get_element: SetupActivityText.READING,
    extract_data: SetupActivityText.READING,
    collect_list: SetupActivityText.READING,
    screenshot: SetupActivityText.READING,
    get_tabs: SetupActivityText.READING,
  });

  static forCall(toolName, params, offerTools = []) {
    const own = offerTools.find((tool) => tool && tool.name === toolName);
    if (own) return own.activity || SetupActivityText.WORKING;
    if (toolName === 'navigate') return SetupActivityText._opening(params);
    return SetupActivityText.FIXED[toolName] || SetupActivityText.WORKING;
  }

  static _opening(params) {
    try {
      return `Opening ${new URL(String(params && params.url)).hostname}`;
    } catch (_) {
      return 'Opening a page';
    }
  }
}

module.exports = SetupActivityText;
