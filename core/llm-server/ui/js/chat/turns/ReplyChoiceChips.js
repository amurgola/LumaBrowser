export default class ReplyChoiceChips {
  static MARKUP = '<div class="cm-choices" res="choices" res-use="replyChoice" res-container res-display="choices.length && !editing"></div>';

  static CHIP = '<button type="button" class="cm-chip cm-choice" title="Send this reply" res-prop="text" res-onclick="res.chooseReply"></button>';

  static TEMPLATES = { replyChoice: ReplyChoiceChips.CHIP };

  constructor(ctx) {
    this._ctx = ctx;
  }

  static rows(items) {
    return (items || []).map((text, index) => ({ key: index + ':' + text, text }));
  }

  handlers() {
    return {
      chooseReply: (choice) => {
        if (this._ctx.state.busy()) return;
        this._ctx.sender.submit(choice.text);
      },
    };
  }
}
