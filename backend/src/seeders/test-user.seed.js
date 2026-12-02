/**
 * Test User Seeder - LOCAL DEV ONLY
 * Creates test@gmail.com / test123 for testing purposes
 */
const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcrypt');

const prisma = new PrismaClient();

async function main() {
  const hash = await bcrypt.hash('test123', 10);
  const user = await prisma.user.upsert({
    where: { email: 'test@gmail.com' },
    update: { passwordHash: hash, emailVerified: true, isActive: true },
    create: {
      email: 'test@gmail.com',
      passwordHash: hash,
      firstName: 'Test',
      lastName: 'User',
      emailVerified: true,
      isActive: true,
      role: 'CUSTOMER',
    },
  });
  console.log('✅ Test user ready:', user.id, user.email);
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(() => prisma.$disconnect());
