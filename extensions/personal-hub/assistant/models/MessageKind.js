const Enumeration = require('./Enumeration');

class MessageKind extends Enumeration {
  static PROBLEM = 'Problem';
  static REQUEST = 'Request';
  static QUESTION = 'Question';
  static IDEA = 'Idea';
  static SOCIAL = 'Social';
  static UPDATE = 'Update';
  static ALL = ['Problem', 'Request', 'Question', 'Idea', 'Social', 'Update'];
}

module.exports = MessageKind;
