import { app } from './app';
import { env } from './config/env';
import { prisma } from './utils/prisma';
import { redis } from './queues/redis';

const server = app.listen(env.PORT, () => console.log(`TaskFlow API listening on http://localhost:${env.PORT}`));

async function shutdown(signal: string) {
  console.log(`${signal} received, shutting down`);
  server.close(async () => {
    await prisma.$disconnect();
    await redis.quit();
    process.exit(0);
  });
}
process.on('SIGTERM', () => void shutdown('SIGTERM'));
process.on('SIGINT', () => void shutdown('SIGINT'));
