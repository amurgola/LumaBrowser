const EditorRoutes = require('./web/EditorRoutes');

module.exports = function createRoutes(context) {
  return EditorRoutes.create(context);
};
