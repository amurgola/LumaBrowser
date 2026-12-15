import PipelineResultsView from './PipelineResultsView.js';

export default class PipelineTest {
  static STEP_COUNT = 5;

  static async run(api, rootModel, setStatus) {
    const generate = window.LumaChatExt && window.LumaChatExt.generateImage;
    if (!generate) { setStatus('image helper unavailable'); return; }
    const results = await PipelineTest._steps(api, rootModel || {}, generate, setStatus);
    const totalMs = results.reduce((sum, result) => sum + result.ms, 0);
    const passed = results.filter((result) => result.img).length;
    setStatus(passed + '/' + PipelineTest.STEP_COUNT + ' OK · ' + (totalMs / 1000).toFixed(1) + 's total');
    new PipelineResultsView(results, totalMs).open();
  }

  static async _steps(api, root, generate, setStatus) {
    const baseModel = root.baseModel || undefined;
    const editModel = root.editModel || undefined;
    const style = root.style || 'anime, vibrant, detailed';
    const scenario = root.scenario || 'A peaceful afternoon in an open grassy field.';
    const name = 'Aria';
    const description = 'a young woman with long auburn hair, green eyes, a simple traveler outfit';
    const results = [];
    const now = () => (window.performance ? performance.now() : Date.now());
    const step = async (label, options) => {
      setStatus('Running ' + label + ' (' + (results.length + 1) + '/' + PipelineTest.STEP_COUNT + ')…');
      const started = now();
      const reply = await generate(api, options);
      results.push({ label, ms: Math.round(now() - started), img: (reply && reply.b64) ? reply : null, error: reply && reply.error });
      return reply;
    };
    await step('scene', {
      modelRef: baseModel, width: 768, height: 512,
      prompt: style + ', a grassy open field under a clear sky, wide establishing shot, scenery, no people. ' + scenario,
    });
    const face = await step('face', {
      modelRef: baseModel, width: 512, height: 512,
      prompt: style + ', character portrait, head and shoulders, detailed face, ' + description,
    });
    const faceRefs = editModel && face && face.b64 ? [face.b64] : undefined;
    await step('angry', {
      modelRef: editModel || baseModel, refImages: faceRefs, width: 512, height: 512,
      prompt: style + ', ' + description + ', angry, fierce expression, head and shoulders, solo, plain background',
    });
    await step('full body', {
      modelRef: editModel || baseModel, refImages: faceRefs, width: 512, height: 768,
      prompt: style + ', ' + description + ', full body shot, standing, head to toe, full outfit, solo, plain background',
    });
    await step('composite', {
      modelRef: editModel || baseModel, refImages: faceRefs, width: 768, height: 1024,
      prompt: style + ', ' + name + ' (' + description + '), waist-up portrait, facing the viewer, in a grassy field. ' + scenario,
    });
    return results;
  }
}
