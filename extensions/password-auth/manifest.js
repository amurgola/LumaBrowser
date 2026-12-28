module.exports = {
  id: 'password-auth',
  name: 'Password Sign-in (test)',
  version: '0.1.0',
  description: 'Test extension: lets people sign in to Network Sharing and the local API with a username and password',
  debugOnly: true,

  dependencies: {
    required: {
      'core:database': {
      },
    },
  },

  main: './main.js',

  routes: {
    file: './routes.js',
  },
};
