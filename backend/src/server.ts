import { buildApp } from './app.js';
import { env } from './config/env.js';

const app = buildApp();

try {
  await app.listen({ port: env.PORT, host: '0.0.0.0' });
  const shutdown=async()=>{try{await app.close();const {disconnectPrisma}=await import('./lib/prisma.js');await disconnectPrisma();}catch(error){app.log.error(error);process.exitCode=1;}};
  process.once('SIGTERM',shutdown);process.once('SIGINT',shutdown);
} catch (error) {
  app.log.error(error);
  process.exit(1);
}
