import ModelTreeOptions from '../../models/ModelTreeOptions.js';
import SchemaField from './SchemaField.js';

export default class SelectField extends SchemaField {
  static get types() {
    return ['select'];
  }

  field({ field, model }) {
    const options = SelectField.options(field.options || []);
    const first = SelectField._firstValue(options);
    if (model[field.key] === undefined && first !== undefined) model[field.key] = first;
    return { options, value: model[field.key] };
  }

  static options(options) {
    const plain = options.filter((option) => !option.grouping).map((option) => SelectField._option(option, option.label));
    const groups = ModelTreeOptions.groups(options.filter((option) => option.grouping), ModelTreeOptions.FULL_NAMES)
      .flatMap((group) => {
        const entries = group.items.map(({ item, name }) => SelectField._option(item, name));
        return group.heading === null ? entries : [{ label: group.heading, options: entries }];
      });
    return plain.concat(groups);
  }

  static _option(option, label) {
    return { value: option.value, label: label || option.label || option.value };
  }

  static _firstValue(options) {
    const first = options[0];
    if (!first) return undefined;
    return Array.isArray(first.options) ? SelectField._firstValue(first.options) : first.value;
  }
}
