import { PrismaClient, Role } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // ── Seed: System Admin ────────────────────────────────────────────────────
  const adminPassword = await bcrypt.hash('Admin@1234', 12);
  const admin = await prisma.user.upsert({
    where: { email: 'admin@hbms.ph' },
    update: {},
    create: {
      name: 'System Administrator',
      email: 'admin@hbms.ph',
      passwordHash: adminPassword,
      role: Role.ADMIN,
    },
  });
  console.log(`✅ Admin seeded: ${admin.email}`);

  // ── Seed: Sample Owner ────────────────────────────────────────────────────
  const ownerPassword = await bcrypt.hash('Owner@1234', 12);
  const owner = await prisma.user.upsert({
    where: { email: 'owner@hbms.ph' },
    update: {},
    create: {
      name: 'Maria Santos',
      email: 'owner@hbms.ph',
      passwordHash: ownerPassword,
      role: Role.OWNER,
    },
  });
  console.log(`✅ Owner seeded: ${owner.email}`);

  // ── Seed: Sample Property ─────────────────────────────────────────────────
  const property = await prisma.property.upsert({
    where: { id: 'seed-property-001' },
    update: {},
    create: {
      id: 'seed-property-001',
      ownerId: owner.id,
      name: 'Santos Boarding House',
      address: '123 Mabini St, Quezon City, Metro Manila',
      description: 'Clean, affordable, and conveniently located near major universities.',
      photos: [],
    },
  });
  console.log(`✅ Property seeded: ${property.name}`);

  // ── Seed: Sample Rooms ────────────────────────────────────────────────────
  const roomData = [
    { roomNumber: '101', type: 'Single', price: 4500, amenities: ['WiFi', 'Aircon', 'Own Bathroom'] },
    { roomNumber: '102', type: 'Single', price: 4500, amenities: ['WiFi', 'Aircon', 'Own Bathroom'] },
    { roomNumber: '201', type: 'Double', price: 6500, amenities: ['WiFi', 'Aircon', 'Own Bathroom', 'Ref'] },
    { roomNumber: '202', type: 'Double', price: 6500, amenities: ['WiFi', 'Fan', 'Shared Bathroom'] },
    { roomNumber: '301', type: 'Studio', price: 8000, amenities: ['WiFi', 'Aircon', 'Own Bathroom', 'Ref', 'Stove'] },
  ];

  for (const r of roomData) {
    await prisma.room.upsert({
      where: { propertyId_roomNumber: { propertyId: property.id, roomNumber: r.roomNumber } },
      update: {},
      create: {
        propertyId: property.id,
        roomNumber: r.roomNumber,
        type: r.type,
        price: r.price,
        amenities: r.amenities,
        photos: [],
      },
    });
  }
  console.log(`✅ ${roomData.length} rooms seeded`);

  // ── Seed: Sample Tenant User ──────────────────────────────────────────────
  const tenantPassword = await bcrypt.hash('Tenant@1234', 12);
  await prisma.user.upsert({
    where: { email: 'tenant@hbms.ph' },
    update: {},
    create: {
      name: 'Juan dela Cruz',
      email: 'tenant@hbms.ph',
      passwordHash: tenantPassword,
      role: Role.TENANT,
    },
  });
  console.log(`✅ Sample tenant seeded: tenant@hbms.ph`);

  console.log('\n🎉 Database seeded successfully!');
  console.log('\n📋 Seed Credentials:');
  console.log('  Admin  → admin@hbms.ph  / Admin@1234');
  console.log('  Owner  → owner@hbms.ph  / Owner@1234');
  console.log('  Tenant → tenant@hbms.ph / Tenant@1234');
}

main()
  .catch((e) => {
    console.error('❌ Seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
