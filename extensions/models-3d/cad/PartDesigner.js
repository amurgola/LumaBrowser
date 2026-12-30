const StlMesh = require('../mesh/StlMesh');
const MeshMeasurements = require('../mesh/MeshMeasurements');
const MeasurementText = require('../mesh/MeasurementText');
const ScadMessages = require('./ScadMessages');

class PartDesigner {
  static NO_CODE = 'design_3d_part needs "code": the OpenSCAD program of the part.';
  static EMPTY = 'The code ran but drew nothing: the top level object is empty. Check that the shapes are not all subtracted away or inside a module that is never called.';
  static FIX = 'Fix the code and call design_3d_part again with the whole corrected program.';
  static CHECK = 'Compare these numbers with what was asked for before you tell the user it is done. If a size is off, correct the code and call design_3d_part again with "revises" set to this artifact.';

  constructor({ compiler, store, publisher, viewerUrl }) {
    this._compiler = compiler;
    this._store = store;
    this._publisher = publisher;
    this._viewerUrl = viewerUrl;
  }

  async design(args, opts = {}) {
    const code = typeof args.code === 'string' ? args.code.trim() : '';
    if (!code) return PartDesigner._failed(PartDesigner.NO_CODE);
    const built = await this._compiler.compile(code, { onStep: PartDesigner._stepReporter(opts) });
    const messages = ScadMessages.read(built.lines);
    if (!built.stl) return PartDesigner._failed(PartDesigner._buildFailure(messages));
    return this._keep({ title: args.title, code, revises: args.revises || null }, built.stl, messages, opts);
  }

  _keep(request, stl, messages, opts) {
    const measurements = MeshMeasurements.of(StlMesh.parse(stl).positions);
    if (!measurements.triangles) return PartDesigner._failed(`${PartDesigner.EMPTY} ${PartDesigner.FIX}`);
    const chat = opts.chat || null;
    const record = this._store.create({
      title: request.title, format: 'stl', bytes: stl, kind: 'part', source: request.code, measurements,
      conversationId: chat ? chat.conversationId : null,
    });
    const artifact = this._publisher.publish({ record, chat, revises: request.revises });
    return { success: true, text: this._report(record, artifact, measurements, messages) };
  }

  _report(record, artifact, measurements, messages) {
    return [
      artifact
        ? `Built "${record.title}" and showed it to the user as artifact ${artifact.id} (version ${artifact.version}).`
        : `Built "${record.title}". Model id ${record.id}; the STL file is at ${this._store.filePath(record.id)} and it opens at ${this._viewerUrl(record.id)}.`,
      MeasurementText.describe(measurements),
      ...MeasurementText.problems(measurements),
      ...PartDesigner._lines('Warnings from OpenSCAD', messages.warnings),
      ...PartDesigner._lines('Echo output', messages.echoes),
      PartDesigner.CHECK,
    ].join('\n');
  }

  static _buildFailure(messages) {
    if (messages.empty && !messages.errors.length) return `${PartDesigner.EMPTY} ${PartDesigner.FIX}`;
    const errors = messages.errors.length ? messages.errors : ['OpenSCAD gave no reason.'];
    return ['OpenSCAD could not build the part:', ...errors, ...PartDesigner._lines('Warnings', messages.warnings), PartDesigner.FIX].join('\n');
  }

  static _lines(heading, lines) {
    return lines.length ? [`${heading}:`, ...lines] : [];
  }

  static _stepReporter(opts) {
    const report = opts && typeof opts.onProgress === 'function' ? opts.onProgress : null;
    return (text) => { if (report) report({ message: text }); };
  }

  static _failed(text) {
    return { success: false, text };
  }
}

module.exports = PartDesigner;
