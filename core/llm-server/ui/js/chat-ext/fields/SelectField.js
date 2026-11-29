import Dom from '../../dom/Dom.js';
import ModelTreeOptions from '../../models/ModelTreeOptions.js';
import SchemaField from './SchemaField.js';

export default class SelectField extends SchemaField {
  static get types() {
    return ['select'];
  }

  render(wrap, { field, model }) {
    const select = Dom.el('select');
    const options = field.options || [];
    const current = model[field.key];
    for (const opt of options.filter((o) => !o.grouping)) select.appendChild(SelectField._option(opt, current));
    ModelTreeOptions.append(select, options.filter((o) => o.grouping), (opt, name) => SelectField._option({ ...opt, label: name }, current),
      ModelTreeOptions.FULL_NAMES);
    if (current === undefined && select.options[0]) model[field.key] = select.options[0].value;
    select.addEventListener('change', () => { model[field.key] = select.value; });
    wrap.appendChild(select);
  }

  static _option(opt, current) {
    const option = Dom.el('option');
    option.value = opt.value;
    option.textContent = opt.label || opt.value;
    if (current === opt.value) option.selected = true;
    return option;
  }
}
