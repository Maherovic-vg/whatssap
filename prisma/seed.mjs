import bcrypt from 'bcrypt';
import 'dotenv/config';
import { prisma } from '../src/helpers/db.js';

async function main() {
  console.log('🌱 Starting database seeding...');

  // Hash the default password
  const salt = await bcrypt.genSalt(10);
  const hashedPassword = await bcrypt.hash('password123', salt);

  // 1. Check and Create Roles
  let adminRole = await prisma.role.findUnique({ where: { name: 'admin' } });
  if (adminRole) {
    console.log(`✅ Role already exists: admin`);
  } else {
    adminRole = await prisma.role.create({ data: { name: 'admin', description: 'Administrator with full access' } });
    console.log(`✅ Role created: admin`);
  }

  let tenantRole = await prisma.role.findUnique({ where: { name: 'tenant' } });
  if (tenantRole) {
    console.log(`✅ Role already exists: tenant`);
  } else {
    tenantRole = await prisma.role.create({ data: { name: 'tenant', description: 'Store Owner' } });
    console.log(`✅ Role created: tenant`);
  }

  // 2. Check and Create Admin User
  let defaultAdmin = await prisma.user.findUnique({ where: { email: 'admin@whatssapbot.com' } });
  if (defaultAdmin) {
    console.log(`✅ Admin User already exists: admin@whatssapbot.com`);
  } else {
    defaultAdmin = await prisma.user.create({
      data: {
        roleId: adminRole.id,
        firstName: 'System',
        lastName: 'Admin',
        email: 'admin@whatssapbot.com',
        password: hashedPassword,
        country: 'Global',
        city: 'Cloud'
      }
    });
    console.log(`✅ Admin User created: admin@whatssapbot.com`);
  }

  // 3. Check and Create Tenant User
  let defaultTenant = await prisma.user.findUnique({ where: { email: 'owner@whatssapbot.com' } });
  if (defaultTenant) {
    console.log(`✅ Tenant User already exists: owner@whatssapbot.com`);
  } else {
    defaultTenant = await prisma.user.create({
      data: {
        roleId: tenantRole.id,
        firstName: 'Store',
        lastName: 'Owner',
        email: 'owner@whatssapbot.com',
        password: hashedPassword,
        country: 'USA',
        city: 'San Francisco'
      }
    });
    console.log(`✅ Tenant User created: owner@whatssapbot.com`);
  }

  console.log('🌱 Seeding completed successfully.');
}

main()
  .catch((e) => {
    console.error('❌ Seeding failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
