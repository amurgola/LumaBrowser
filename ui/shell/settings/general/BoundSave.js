export default class BoundSave {
  static FAILURE = 'Could not save this setting';

  static async save({ write, revert, control, feedback, saved = null, failure = BoundSave.FAILURE }) {
    let result;
    try { result = await write(); } catch (e) { result = { success: false, error: e.message }; }
    if (!result || result.success !== false) {
      feedback.markSaved(control, true);
      if (typeof saved === 'function') saved(result);
      return true;
    }
    revert();
    feedback.markSaved(control, false, result.error || failure);
    return false;
  }
}
