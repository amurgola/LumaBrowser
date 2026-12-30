const ViewerRoutes = require('./web/ViewerRoutes');

module.exports = function createRoutes(context) {
  return ViewerRoutes.create(context);
};
