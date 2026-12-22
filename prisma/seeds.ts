import 'dotenv/config';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../src/generated/prisma/client.js';

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  throw new Error('DATABASE_URL is missing. Create a .env file first.');
}

const adapter = new PrismaPg({ connectionString });
const prisma = new PrismaClient({ adapter });

async function main() {
  for (const code of ['JEUNE', 'ADMIN', 'VALIDATEUR']) {
    await prisma.role.upsert({
      where: { code },
      update: {},
      create: { code },
    });
  }

  console.info(
    'Seed completed: roles JEUNE, ADMIN and VALIDATEUR are available.',
  );
}

main()
  .catch((error: unknown) => {
    console.error('Seed failed:', error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
