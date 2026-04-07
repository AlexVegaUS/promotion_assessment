import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database...');

  // Create admin user
  const adminPassword = await bcrypt.hash('admin123', 12);
  const admin = await prisma.user.upsert({
    where: { email: 'admin@parking.com' },
    update: {},
    create: {
      name: 'Admin User',
      email: 'admin@parking.com',
      password: adminPassword,
      role: 'ADMIN',
    },
  });
  console.log(`Admin created: ${admin.email}`);

  // Create residents
  const residentPassword = await bcrypt.hash('resident123', 12);
  const residentsData = [
    { name: 'Alice Johnson', email: 'alice@parking.com' },
    { name: 'Bob Smith', email: 'bob@parking.com' },
    { name: 'Carol Williams', email: 'carol@parking.com' },
    { name: 'David Brown', email: 'david@parking.com' },
    { name: 'Eve Davis', email: 'eve@parking.com' },
    { name: 'Frank Miller', email: 'frank@parking.com' },
    { name: 'Grace Wilson', email: 'grace@parking.com' },
    { name: 'Henry Moore', email: 'henry@parking.com' },
    { name: 'Ivy Taylor', email: 'ivy@parking.com' },
    { name: 'Jack Anderson', email: 'jack@parking.com' },
  ];

  for (const resident of residentsData) {
    await prisma.user.upsert({
      where: { email: resident.email },
      update: {},
      create: {
        ...resident,
        password: residentPassword,
        role: 'RESIDENT',
      },
    });
  }
  console.log(`${residentsData.length} residents created`);

  // Create parking spots
  const spots = ['A1', 'A2', 'A3', 'B1', 'B2', 'B3', 'C1'];
  for (const label of spots) {
    await prisma.parkingSpot.upsert({
      where: { label },
      update: {},
      create: { label },
    });
  }
  console.log(`${spots.length} parking spots created`);

  // Initialize schedule config (next raffle in 3 months)
  const nextRun = new Date();
  nextRun.setMonth(nextRun.getMonth() + 3);
  await prisma.scheduleConfig.upsert({
    where: { id: 'raffle-schedule' },
    update: {},
    create: {
      nextScheduledRun: nextRun,
      intervalMonths: 3,
    },
  });
  console.log('Schedule config initialized');

  console.log('Seeding complete!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
