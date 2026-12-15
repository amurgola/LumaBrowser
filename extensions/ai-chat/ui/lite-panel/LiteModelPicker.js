export default class LiteModelPicker {
  static state(models, selectedRef) {
    if (!models.length) return { modelOptions: [{ value: '', label: 'No model configured' }], pickedModel: '', modelsListed: false };
    const listed = models.some((m) => m.ref === selectedRef);
    return {
      modelOptions: models.map((m) => ({ value: m.ref, label: m.label || m.ref })),
      pickedModel: listed ? selectedRef : models[0].ref,
      modelsListed: true,
    };
  }
}
