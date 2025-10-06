const app = require('./app');
const { init } = require('./models');
const { port } = require('./config/env');

(async () => {
  try {
    await init();
    app.listen(port, () => {
      console.log(`Server listening on port ${port}`);
    });
  } catch (err) {
    console.error('Failed to start server', err);
    process.exit(1);
  }
})();
