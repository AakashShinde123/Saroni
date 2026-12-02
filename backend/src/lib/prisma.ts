import { PrismaClient } from '@prisma/client';

if (!process.env.DATABASE_URL) {
  console.warn('WARNING: DATABASE_URL environment variable is not set. Database connections will fail.');
}

const prisma = new PrismaClient();

export default prisma;
