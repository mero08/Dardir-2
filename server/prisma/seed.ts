import bcrypt from "bcrypt";
import { DeliveryType, OrderStatus, PrismaClient, Role } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("Cleaning up old database records...");
  // تنظيف قاعدة البيانات لضمان عدم حدوث تضارب وتأكيد نزول الحسابات الجديدة
  await prisma.auditLog.deleteMany({});
  await prisma.orderItem.deleteMany({});
  await prisma.order.deleteMany({});
  await prisma.product.deleteMany({});
  await prisma.user.deleteMany({});

  console.log("Seeding fresh user accounts...");
  const ownerPassword = await bcrypt.hash("Owner@1234", 10);
  const staffPassword = await bcrypt.hash("Staff@1234", 10);
  const vipPassword = await bcrypt.hash("Vip@1234", 10);
  const vip2Password = await bcrypt.hash("Vip2@1234", 10);

  const owner = await prisma.user.create({
    data: {
      fullName: "Dardir Owner",
      username: "owner",
      phone: "+201000000000",
      passwordHash: ownerPassword,
      role: Role.OWNER,
      address: "Khalifa City, Cairo, Egypt",
    },
  });

  const staff = await prisma.user.create({
    data: {
      fullName: "Mona Hassan",
      username: "staff1",
      phone: "+201000000001",
      passwordHash: staffPassword,
      role: Role.STAFF,
      address: "Nasr City, Cairo, Egypt",
    },
  });

  const vipClient = await prisma.user.create({
    data: {
      fullName: "Ahmed Ali",
      username: "vip1",
      phone: "+201000000002",
      passwordHash: vipPassword,
      role: Role.VIP_CLIENT,
      address: "Maadi, Cairo, Egypt",
    },
  });

  const vipClient2 = await prisma.user.create({
    data: {
      fullName: "Sara Mahmoud",
      username: "vip2",
      phone: "+201000000003",
      passwordHash: vip2Password,
      role: Role.VIP_CLIENT,
      address: "Heliopolis, Cairo, Egypt",
    },
  });

  console.log("Seeding products...");
  const products = await Promise.all([
    prisma.product.create({
      data: {
        name: "Dardir Pain Relief",
        activeIngredient: "Ibuprofen",
        category: "Analgesic",
        manufacturer: "Dardir Pharma",
        price: 45.0,
        stock: 80,
      },
    }),
    prisma.product.create({
      data: {
        name: "Dardir Cough Syrup",
        activeIngredient: "Dextromethorphan",
        category: "Cough & Cold",
        manufacturer: "MedLife Labs",
        price: 55.5,
        stock: 65,
      },
    }),
    prisma.product.create({
      data: {
        name: "Dardir Allergy Care",
        activeIngredient: "Cetirizine",
        category: "Allergy",
        manufacturer: "GreenMeds",
        price: 32.0,
        stock: 120,
      },
    }),
    prisma.product.create({
      data: {
        name: "Dardir Heart Support",
        activeIngredient: "Aspirin",
        category: "Cardiac",
        manufacturer: "Cairo Health",
        price: 70.0,
        stock: 45,
      },
    }),
    prisma.product.create({
      data: {
        name: "Dardir Vitamin Boost",
        activeIngredient: "Vitamin C",
        category: "Vitamins",
        manufacturer: "LifeCare",
        price: 28.5,
        stock: 150,
      },
    }),
  ]);

  console.log("Seeding sample orders...");
  const firstOrder = await prisma.order.create({
    data: {
      userId: vipClient.id,
      totalPrice: products[0].price * 2 + products[2].price * 1,
      deliveryPrice: 0,
      deliveryType: DeliveryType.SCHEDULED,
      deliveryTimeSlot: "9:00 - 12:00 AM",
      status: OrderStatus.CONFIRMED,
      items: {
        create: [
          {
            productId: products[0].id,
            quantity: 2,
            price: products[0].price,
          },
          {
            productId: products[2].id,
            quantity: 1,
            price: products[2].price,
          },
        ],
      },
    },
    include: { items: true },
  });

  const secondOrder = await prisma.order.create({
    data: {
      userId: vipClient2.id,
      totalPrice: products[1].price * 1 + products[4].price * 3,
      deliveryPrice: 0,
      deliveryType: DeliveryType.SCHEDULED,
      deliveryTimeSlot: "12:00 - 3:00 PM",
      status: OrderStatus.PREPARING,
      items: {
        create: [
          {
            productId: products[1].id,
            quantity: 1,
            price: products[1].price,
          },
          {
            productId: products[4].id,
            quantity: 3,
            price: products[4].price,
          },
        ],
      },
    },
    include: { items: true },
  });

  await Promise.all([
    prisma.product.update({
      where: { id: products[0].id },
      data: { stock: { decrement: 2 } },
    }),
    prisma.product.update({
      where: { id: products[2].id },
      data: { stock: { decrement: 1 } },
    }),
    prisma.product.update({
      where: { id: products[1].id },
      data: { stock: { decrement: 1 } },
    }),
    prisma.product.update({
      where: { id: products[4].id },
      data: { stock: { decrement: 3 } },
    }),
  ]);

  await prisma.auditLog.createMany({
    data: [
      {
        userId: owner.id,
        action: "CREATE_USER",
        metadata: { createdUser: staff.username, role: staff.role },
      },
      {
        userId: owner.id,
        action: "CREATE_USER",
        metadata: { createdUser: vipClient.username, role: vipClient.role },
      },
      {
        userId: owner.id,
        action: "CREATE_USER",
        metadata: { createdUser: vipClient2.username, role: vipClient2.role },
      },
      {
        userId: vipClient.id,
        action: "CREATE_ORDER",
        metadata: { orderId: firstOrder.id, totalPrice: firstOrder.totalPrice },
      },
      {
        userId: vipClient2.id,
        action: "CREATE_ORDER",
        metadata: {
          orderId: secondOrder.id,
          totalPrice: secondOrder.totalPrice,
        },
      },
    ],
  });

  console.log("Seed complete successfully:");
  console.log(`  owner -> username=owner password=Owner@1234`);
  console.log(`  staff -> username=staff1 password=Staff@1234`);
  console.log(`  vip1  -> username=vip1 password=Vip@1234`);
  console.log(`  vip2  -> username=vip2 password=Vip2@1234`);
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });