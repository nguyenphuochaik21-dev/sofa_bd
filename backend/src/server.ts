import { app } from './app.js';
import { env } from './config/env.js';

const server = app.listen(env.PORT, () => {
  console.log(
    `[SOFA-API] Bọc Lại Ghế Sofa Bình Dương API running at http://localhost:${env.PORT}/api/v1/health`
  );
});

const shutdown = (signal: string) => {
  console.log(`[SOFA-API] Received ${signal}. Closing HTTP server gracefully...`);
  server.close(() => {
    process.exit(0);
  });
};

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
