// Keep existing Node hosts configured for dist/server.cjs working.
// The compiled application and source maps remain outside the static root.
process.env.NODE_ENV = 'production';
require('../build/server.cjs');
