import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcrypt';
import * as dotenv from 'dotenv';

dotenv.config();

const prisma = new PrismaClient();

async function main() {
  const email = 'candidate@example.com';
  const plainPassword = 'password123';

  // Check if the user already exists to keep seeding idempotent
  const existingUser = await prisma.user.findUnique({
    where: { email },
  });

  if (existingUser) {
    console.log(`[Seed] Candidate user "${email}" already exists. Skipping.`);
    return;
  }

  // Hash the password using bcrypt with a salt factor of 10
  const passwordHash = await bcrypt.hash(plainPassword, 10);

  const user = await prisma.user.create({
    data: {
      email,
      passwordHash,
    },
  });

  console.log(`[Seed] Created candidate user: ${user.email} (ID: ${user.id})`);
}

main()
  .catch((e) => {
    console.error('[Seed Error] Failed to seed database:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
