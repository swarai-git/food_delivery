
import "dotenv/config";
import bcrypt from "bcryptjs";
import prisma from "../config/database.js";

const seed = async () => {
  console.log("Seeding delivery agent...");

  // Create user with DELIVERY_PARTNER role
  const passwordHash = await bcrypt.hash("Test@1234", 10);

  const user = await prisma.user.upsert({
    where: { email: "agent1@quickbite.com" },
    update: {},
    create: {
      name:         "Rahul Kumar",
      email:        "agent1@quickbite.com",
      passwordHash,
      phone:        "9876543211",
      role:         "DELIVERY_PARTNER",
    },
  });

  // Create delivery agent profile
  const agent = await prisma.deliveryAgent.upsert({
    where: { userId: user.id },
    update: {},
    create: {
      userId:            user.id,
      vehicleType:       "MOTORCYCLE",
      vehicleNumber:     "MH-12-AB-1234",
      availabilityStatus: "AVAILABLE",
    },
  });

  console.log(" Delivery agent created:");
  console.log(`   Email:    agent1@quickbite.com`);
  console.log(`   Password: Test@1234`);
  console.log(`   Role:     DELIVERY_PARTNER`);
  console.log(`   AgentId:  ${agent.id}`);

  await prisma.$disconnect();
};

seed().catch((e) => {
  console.error(e);
  prisma.$disconnect();
  process.exit(1);
});