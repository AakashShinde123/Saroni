/**
 * Admin User Seeder — SELF-HEALING (fixes the "401 on every admin login" trap)
 *
 * Older versions SKIPPED when the admin email already existed and
 * prisma/seed.js used `update: {}`, so a stale password hash was never
 * corrected and logins failed with 401 "Invalid email or password" forever.
 * This version upserts and resyncs the hash every run:
 *
 *   node src/seeders/admin-user.seed.js
 *
 * Credentials: ADMIN_SEED_EMAIL / ADMIN_SEED_PASSWORD env overrides,
 * defaults admin@welnaceuticals.in / Admin@123. Change it after first
 * production login (see docs/release/PRODUCTION_GO_LIVE_CHECKLIST.md).
 */

// Standalone runs (`node prisma/seed.js`, `node src/seeders/…`) don't go through
// bootstrap-env/server.js, so load .env explicitly before PrismaClient.
try { require('dotenv').config(); } catch { /* dotenv optional */ }
const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

const ADMIN_EMAIL = (process.env.ADMIN_SEED_EMAIL || 'admin@welnaceuticals.in').toLowerCase();
const ADMIN_PASSWORD = process.env.ADMIN_SEED_PASSWORD || 'Admin@123';

async function seedAdminUser() {
  try {
    console.log('Seeding admin user (upsert, password resync)...');
    const passwordHash = await bcrypt.hash(ADMIN_PASSWORD, 12);
    const admin = await prisma.user.upsert({
      where: { email: ADMIN_EMAIL },
      update: { passwordHash, role: 'SUPER_ADMIN', isActive: true, emailVerified: true },
      create: {
        email: ADMIN_EMAIL,
        passwordHash,
        firstName: 'Admin',
        lastName: 'User',
        role: 'SUPER_ADMIN',
        emailVerified: true,
        isActive: true,
      },
    });
    console.log('✅ Admin user ready (created or refreshed).');
    console.log(`   Email: ${ADMIN_EMAIL}`);
    console.log(`   Password: ${ADMIN_PASSWORD}`);
    console.log(`   Role: ${admin.role}`);
    console.log('\n⚠️  Change this password after first login in production!');
  } catch (error) {
    console.error('Error seeding admin user:', error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

seedAdminUser().catch((error) => {
  console.error('Seed failed:', error);
  process.exit(1);
});
