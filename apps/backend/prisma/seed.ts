import { PrismaClient } from '@prisma/client';
import * as argon2 from 'argon2';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database...');

  // Clean the database
  await prisma.review.deleteMany();
  await prisma.order.deleteMany();
  await prisma.product.deleteMany();
  await prisma.vendor.deleteMany();
  await prisma.user.deleteMany();

  const passwordHash = await argon2.hash('Password123!');

  // 1. Create Users
  const admin = await prisma.user.create({
    data: {
      firstName: 'Admin',
      lastName: 'Super',
      email: 'admin@sen-solar.com',
      passwordHash,
      role: 'admin',
      country: 'Senegal',
      phone: '770000000',
    },
  });

  const vendorUser1 = await prisma.user.create({
    data: {
      firstName: 'Moussa',
      lastName: 'Diop',
      email: 'moussa.vendor@gmail.com',
      passwordHash,
      role: 'vendor',
      country: 'Senegal',
      phone: '771111111',
    },
  });

  const vendorUser2 = await prisma.user.create({
    data: {
      firstName: 'Ousmane',
      lastName: 'Fall',
      email: 'ousmane.solar@test.com',
      passwordHash,
      role: 'vendor',
      country: 'Senegal',
      phone: '772222222',
    },
  });

  const clientUser = await prisma.user.create({
    data: {
      firstName: 'Awa',
      lastName: 'Ndiaye',
      email: 'awa.client@gmail.com',
      passwordHash,
      role: 'client',
      country: 'Senegal',
      phone: '773333333',
    },
  });

  // 2. Create Vendors
  const vendor1 = await prisma.vendor.create({
    data: {
      storeName: 'SolarTech Diop',
      description: 'Fournisseur de panneaux solaires premium depuis 5 ans.',
      city: 'Dakar',
      isVerified: true,
      ownerId: vendorUser1.id,
    },
  });

  const vendor2 = await prisma.vendor.create({
    data: {
      storeName: 'Energie Verte',
      description: 'Batteries et onduleurs de qualité.',
      city: 'Thiès',
      isVerified: true,
      ownerId: vendorUser2.id,
    },
  });

  // 3. Create Products
  const product1 = await prisma.product.create({
    data: {
      name: 'Panneau Solaire Monocristallin 400W',
      description: 'Idéal pour l\'autoconsommation résidentielle. Rendement de 21%.',
      category: 'panel',
      price: 150000,
      wattage: 400,
      stock: 50,
      imageUrl: 'https://res.cloudinary.com/demo/image/upload/v1612345/solar-panel.jpg',
      isApproved: true,
      vendorId: vendor1.id,
      specs: [
        { name: 'Poids', value: '20kg' },
        { name: 'Dimensions', value: '1700x1000x35mm' }
      ] as any,
    },
  });

  const product2 = await prisma.product.create({
    data: {
      name: 'Batterie Gel 200Ah 12V',
      description: 'Batterie solaire sans entretien, cycle profond.',
      category: 'battery',
      price: 250000,
      wattage: 2400, // 200Ah * 12V
      stock: 30,
      imageUrl: 'https://res.cloudinary.com/demo/image/upload/v1612345/solar-battery.jpg',
      isApproved: true,
      vendorId: vendor2.id,
      specs: [
        { name: 'Type', value: 'Gel Plomb-Carbone' },
        { name: 'Durée de vie', value: '5 ans' }
      ] as any,
    },
  });

  const product3 = await prisma.product.create({
    data: {
      name: 'Onduleur Hybride 5kVA',
      description: 'Onduleur pur sinus, compatible réseau et générateur.',
      category: 'inverter',
      price: 450000,
      wattage: 5000,
      stock: 15,
      imageUrl: 'https://res.cloudinary.com/demo/image/upload/v1612345/solar-inverter.jpg',
      isApproved: true,
      vendorId: vendor1.id,
      specs: [
        { name: 'Tension', value: '48V DC' }
      ] as any,
    },
  });

  const kit1 = await prisma.product.create({
    data: {
      name: 'Kit Complet Maison 2kW',
      description: 'Comprend 4 panneaux, 2 batteries, 1 onduleur et câblage.',
      category: 'kit',
      price: 1200000,
      wattage: 2000,
      stock: 10,
      isApproved: true,
      vendorId: vendor2.id,
      specs: [
        { name: 'Autonomie', value: '12 heures' }
      ] as any,
    },
  });

  // 4. Create Reviews
  await prisma.review.create({
    data: {
      productId: product1.id,
      authorId: clientUser.id,
      rating: 5,
      comment: 'Excellent panneau, production optimale même par ciel voilé. Installation facile.',
    },
  });

  await prisma.review.create({
    data: {
      productId: product2.id,
      authorId: admin.id,
      rating: 4,
      comment: 'Bonne batterie. Livraison rapide par Energie Verte.',
    },
  });

  // 5. Create Orders
  await prisma.order.create({
    data: {
      customerId: clientUser.id,
      items: [
        {
          productId: product1.id,
          name: product1.name,
          quantity: 2,
          unitPrice: 150000,
        },
        {
          productId: product2.id,
          name: product2.name,
          quantity: 1,
          unitPrice: 250000,
        }
      ] as any,
      totalAmount: 550000, // (2 * 150000) + 250000
      status: 'paid',
      paymentMethod: 'Orange Money',
      paymentStatus: 'paid',
      shippingAddress: 'Dakar, Parcelles Assainies, Unité 12',
    },
  });

  await prisma.order.create({
    data: {
      customerId: clientUser.id,
      items: [
        {
          productId: kit1.id,
          name: kit1.name,
          quantity: 1,
          unitPrice: 1200000,
        }
      ] as any,
      totalAmount: 1200000,
      status: 'pending',
      paymentMethod: 'Wave',
      paymentStatus: 'pending',
      shippingAddress: 'Dakar, Almadies, Zone 4',
    },
  });

  console.log('Seeding completed successfully!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
