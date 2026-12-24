export default class SetupInvoke {
  static unwrapping(api) {
    return async (action, payload) => {
      const reply = await api.invoke(action, payload);
      if (!reply || !reply.success) throw new Error((reply && reply.error) || `${action} failed`);
      return reply.result;
    };
  }
}
