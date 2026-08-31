import 'dotenv/config';
import { app } from './app.js';
import { prisma } from './prisma.js';
import { connectRedis, redisClient } from './utils/redis.js';
import BackupService from './services/BackupService.js';
const port = Number(process.env.PORT) || 4000;

await connectRedis();

const server = app.listen(port, () => console.log(`🚀 Express backend running on port ${port}`));

const shutdown = async () => {
  server.close(async () => {
    await BackupService.createDatabaseBackup();
    await prisma.$disconnect();
    if (redisClient.isOpen) {
      await redisClient.disconnect();
    }
    process.exit(0);
  });
};

process.once('SIGINT', shutdown);
process.once('SIGTERM', shutdown);

