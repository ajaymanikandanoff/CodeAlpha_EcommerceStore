import { config } from './config.js';
import { connectDB } from './db.js';
import { createApp } from './app.js';

const start = async () => {
  await connectDB();
  const app = createApp();
  app.listen(config.port, () => {
    console.log(`Server listening on http://localhost:${config.port}`);
  });
};

start().catch((err) => {
  console.error('Failed to start server', err);
  process.exit(1);
});
