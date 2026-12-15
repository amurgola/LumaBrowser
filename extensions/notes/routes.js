const NotesRoutes = require('./web/NotesRoutes');

module.exports = function createRoutes(context) {
  return NotesRoutes.create(context);
};
