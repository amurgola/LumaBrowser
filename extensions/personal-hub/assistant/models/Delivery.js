const Enumeration = require('./Enumeration');

class Delivery extends Enumeration {
  static NOW = 'Now';
  static BOUNDARY = 'Boundary';
  static ALL = ['Now', 'Boundary'];
}

module.exports = Delivery;
