import ByteFormatter from '../format/ByteFormatter.js';
import ModelRowParts from '../models/ModelRowParts.js';
import ProgressPercent from './ProgressPercent.js';

export default class Int8WeightsBlock {
  static CAPTION = 'INT8 copy of the weights, about 1.6 times faster on NVIDIA cards';

  static ACTS = Object.freeze({ build: 'int8-build', cancel: 'int8-cancel', remove: 'int8-remove' });

  static blocks(id, int8, building) {
    if (!int8) return [];
    const progress = building || int8.building;
    let parts = null;
    if (progress) parts = Int8WeightsBlock._building(id, progress);
    else if (int8.present) parts = Int8WeightsBlock._present(id, int8);
    else if (int8.buildable) parts = Int8WeightsBlock._absent(id, int8);
    return parts ? [{ key: 'int8', kind: 'fit', parts }] : [];
  }

  static caption(estimatedBytes) {
    return estimatedBytes ? `${Int8WeightsBlock.CAPTION}, ${ByteFormatter.gb(estimatedBytes)} more disk` : Int8WeightsBlock.CAPTION;
  }

  static _absent(id, int8) {
    return [
      ModelRowParts.action('build', Int8WeightsBlock.ACTS.build, 'Build faster weights', { target: id }),
      ModelRowParts.text('caption', Int8WeightsBlock.caption(int8.estimatedBytes), 'fit-note'),
    ];
  }

  static _building(id, progress) {
    const pct = ProgressPercent.of(progress.doneBytes, progress.totalBytes);
    const bytes = pct == null ? 'starting…' : `${pct}% · ${ByteFormatter.bytes(progress.doneBytes)} of ${ByteFormatter.bytes(progress.totalBytes)}`;
    return [
      ModelRowParts.text('lead', 'Building faster weights'),
      ModelRowParts.bar('bar', pct == null ? 30 : pct),
      ModelRowParts.text('bytes', bytes, 'fit-note'),
      ModelRowParts.action('stop', Int8WeightsBlock.ACTS.cancel, 'Stop', { target: id }),
    ];
  }

  static _present(id, int8) {
    const size = int8.bytes ? ` · ${ByteFormatter.bytes(int8.bytes)}` : '';
    return [
      ModelRowParts.text('inuse', `Faster weights (INT8) in use${size}`, 'fit-note', 'Used when the image runtime is a CUDA build'),
      ModelRowParts.action('remove', Int8WeightsBlock.ACTS.remove, 'Remove', { target: id, title: 'Delete the INT8 copy' }),
    ];
  }
}
