import SchemaField from './SchemaField.js';
import CharArtStudio from './CharArtStudio.js';

export default class CharArtField extends SchemaField {
  static get types() {
    return ['charart'];
  }

  field(spec) {
    const { field, model, api, siblingModel, rootModel } = spec;
    const current = model[field.key];
    const art = current && typeof current === 'object' ? current : (model[field.key] = {});
    spec.studio = new CharArtStudio({ field, art, api, siblingModel, rootModel, ref: spec.ref, row: spec.row });
    return spec.studio.rowProps();
  }

  fieldArtFace(row, spec) {
    return spec.studio.generateBase(row);
  }

  fieldArtUpload(row, spec, event) {
    return spec.studio.uploadBase(row, event.target.files && event.target.files[0]);
  }

  fieldArtVariations(row, spec) {
    return spec.studio.generateVariations(row);
  }

  fieldArtRegen(cell, spec) {
    return spec.studio.generateDerivative(cell.key);
  }

  fieldArtRemove(cell, spec) {
    spec.studio.remove(cell.key);
  }

  fieldArtAdd(section, spec) {
    return spec.studio.add(section.key);
  }
}
