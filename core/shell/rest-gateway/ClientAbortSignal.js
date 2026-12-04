class ClientAbortSignal {
  static for(res) {
    const controller = new AbortController();
    res.on('close', () => {
      if (!res.writableFinished) controller.abort();
    });
    return controller.signal;
  }
}

module.exports = ClientAbortSignal;
