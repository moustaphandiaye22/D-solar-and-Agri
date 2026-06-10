import { PrismaClient } from '@prisma/client';
import * as argon2 from 'argon2';

const prisma = new PrismaClient();

const SUPERADMIN_EMAIL = process.env.SUPERADMIN_EMAIL ?? 'admin@velox-energies.com';
const SUPERADMIN_PASSWORD = process.env.SUPERADMIN_PASSWORD ?? 'Password123!';
const SUPERADMIN_FIRST_NAME = process.env.SUPERADMIN_FIRST_NAME ?? 'Super';
const SUPERADMIN_LAST_NAME = process.env.SUPERADMIN_LAST_NAME ?? 'Admin';
const SUPERADMIN_PHONE = process.env.SUPERADMIN_PHONE ?? '770000000';

async function main() {
  console.log('Seeding superadmin account...');

  const passwordHash = await argon2.hash(SUPERADMIN_PASSWORD);

  await prisma.user.upsert({
    where: { email: SUPERADMIN_EMAIL },
    create: {
      firstName: SUPERADMIN_FIRST_NAME,
      lastName: SUPERADMIN_LAST_NAME,
      email: SUPERADMIN_EMAIL,
      passwordHash,
      role: 'admin',
      country: 'Senegal',
      phone: SUPERADMIN_PHONE,
      isActive: true,
    },
    update: {
      firstName: SUPERADMIN_FIRST_NAME,
      lastName: SUPERADMIN_LAST_NAME,
      passwordHash,
      role: 'admin',
      phone: SUPERADMIN_PHONE,
      isActive: true,
    },
  });

  console.log(`Superadmin ready: ${SUPERADMIN_EMAIL}`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
