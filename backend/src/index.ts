import 'dotenv/config';
import { app } from './app.js';
import { prisma } from './prisma.js';

const port = Number(process.env.PORT) || 4000;
const server = app.listen(port, () => console.log(`🚀 Express backend running on port ${port}`));

const shutdown = async () => {
  server.close(async () => {
    await prisma.$disconnect();
    process.exit(0);
  });
};

process.once('SIGINT', shutdown);
process.once('SIGTERM', shutdown);
