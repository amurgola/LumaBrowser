const Enumeration = require('./Enumeration');

class DigestState extends Enumeration {
  static PENDING = 'Pending';
  static DELIVERED = 'Delivered';
  static EMPTY = 'Empty';
  static ALL = ['Pending', 'Delivered', 'Empty'];
}

module.exports = DigestState;
