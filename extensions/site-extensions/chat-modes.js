const main = require('./main.js');

module.exports = () => {
  const descriptor = main.builderDescriptor();
  return descriptor ? [descriptor] : [];
};
