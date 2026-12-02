/**
 * Admin User Seeder
 * Creates default admin user for Welnaceuticals
 * Run: node src/seeders/admin-user.seed.js
 */

const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function seedAdminUser() {
  try {
    console.log('Starting admin user seeding...');

    // Check if admin already exists
    const existingAdmin = await prisma.user.findFirst({
      where: {
        email: 'admin@welnaceuticals.in'
      }
    });

    if (existingAdmin) {
      console.log('Admin user already exists. Skipping...');
      return;
    }

    // Hash the password
    const hashedPassword = await bcrypt.hash('Admin@123', 12);

    // Create admin user
    const admin = await prisma.user.create({
      data: {
        email: 'admin@welnaceuticals.in',
        passwordHash: hashedPassword,
        firstName: 'Admin',
        lastName: 'User',
        role: 'ADMIN',
        emailVerified: true,
        isActive: true,
      }
    });

    console.log('✅ Admin user created successfully!');
    console.log('Email: admin@welnaceuticals.in');
    console.log('Password: Admin@123');
    console.log('Role: ADMIN');
    console.log('\n⚠️  Please change the password after first login!');

  } catch (error) {
    console.error('Error seeding admin user:', error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

seedAdminUser()
  .catch((error) => {
    console.error('Seed failed:', error);
    process.exit(1);
  });
