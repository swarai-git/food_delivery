
// WHAT IT CREATES:
//   - 1 Admin user
//   - 2 Restaurant owners
//   - 3 Customers (with addresses)
//   - 4 Restaurants 
//   - Menu items per restaurant 
//   - Sample orders in various states
//   - Sample reviews

// USAGE:
//   npm run db:seed


// TEST CREDENTIALS (all passwords: Test@1234):
//   admin@foodapp.com        → ADMIN
//   owner1@foodapp.com       → RESTAURANT_OWNER
//   owner2@foodapp.com       → RESTAURANT_OWNER
//   customer1@foodapp.com    → CUSTOMER
//   customer2@foodapp.com    → CUSTOMER
//   customer3@foodapp.com    → CUSTOMER

import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

//Helpers 

const hashPassword = async (plain) => {
  return bcrypt.hash(plain, 10);
};

const DEFAULT_PASSWORD = "Test@1234";



async function cleanDatabase() {
  console.log("🧹 Cleaning existing data...");

  // Delete in dependency order
  await prisma.review.deleteMany();
  await prisma.payment.deleteMany();
  await prisma.orderItem.deleteMany();
  await prisma.order.deleteMany();
  await prisma.cartItem.deleteMany();
  await prisma.cart.deleteMany();
  await prisma.menuItem.deleteMany();
  await prisma.restaurant.deleteMany();
  await prisma.address.deleteMany();
  await prisma.user.deleteMany();

  console.log("✅ Database cleaned.");
}

// ─── Users ───────────────────────────────────────────────────

async function seedUsers() {
  console.log("👤 Seeding users...");

  const passwordHash = await hashPassword(DEFAULT_PASSWORD);

  const admin = await prisma.user.create({
    data: {
      name: "Super Admin",
      email: "admin@foodapp.com",
      passwordHash,
      phone: "9000000001",
      role: "ADMIN",
    },
  });

  const owner1 = await prisma.user.create({
    data: {
      name: "Rajesh Kumar",
      email: "owner1@foodapp.com",
      passwordHash,
      phone: "9000000002",
      role: "RESTAURANT_OWNER",
    },
  });

  const owner2 = await prisma.user.create({
    data: {
      name: "Priya Sharma",
      email: "owner2@foodapp.com",
      passwordHash,
      phone: "9000000003",
      role: "RESTAURANT_OWNER",
    },
  });

  const customer1 = await prisma.user.create({
    data: {
      name: "Amit Patel",
      email: "customer1@foodapp.com",
      passwordHash,
      phone: "9000000004",
      role: "CUSTOMER",
    },
  });

  const customer2 = await prisma.user.create({
    data: {
      name: "Sneha Verma",
      email: "customer2@foodapp.com",
      passwordHash,
      phone: "9000000005",
      role: "CUSTOMER",
    },
  });

  const customer3 = await prisma.user.create({
    data: {
      name: "Karan Singh",
      email: "customer3@foodapp.com",
      passwordHash,
      phone: "9000000006",
      role: "CUSTOMER",
    },
  });

  console.log(`   ✅ Created 6 users`);

  return { admin, owner1, owner2, customer1, customer2, customer3 };
}

// ─── Addresses ───────────────────────────────────────────────

async function seedAddresses(users) {
  console.log("📍 Seeding addresses...");

  const { customer1, customer2, customer3 } = users;

  const addr1 = await prisma.address.create({
    data: {
      userId: customer1.id,
      label: "Home",
      line1: "42 MG Road",
      line2: "Flat 3B, Sunrise Apartments",
      city: "Mumbai",
      state: "Maharashtra",
      pincode: "400001",
      latitude: 18.9388,
      longitude: 72.8354,
      isDefault: true,
    },
  });

  await prisma.address.create({
    data: {
      userId: customer1.id,
      label: "Work",
      line1: "Bandra Kurla Complex",
      line2: "Tower C, Floor 12",
      city: "Mumbai",
      state: "Maharashtra",
      pincode: "400051",
      latitude: 19.0596,
      longitude: 72.8656,
      isDefault: false,
    },
  });

  const addr2 = await prisma.address.create({
    data: {
      userId: customer2.id,
      label: "Home",
      line1: "15 Park Street",
      city: "Pune",
      state: "Maharashtra",
      pincode: "411001",
      latitude: 18.5204,
      longitude: 73.8567,
      isDefault: true,
    },
  });

  const addr3 = await prisma.address.create({
    data: {
      userId: customer3.id,
      label: "Home",
      line1: "78 Koregaon Park",
      city: "Pune",
      state: "Maharashtra",
      pincode: "411001",
      latitude: 18.5362,
      longitude: 73.8944,
      isDefault: true,
    },
  });

  console.log("   ✅ Created 4 addresses");

  return { addr1, addr2, addr3 };
}

// Restaurants ─────────────────────────────────────────────

async function seedRestaurants(users) {
  console.log("🍽️  Seeding restaurants...");

  const { owner1, owner2 } = users;

  const spiceGarden = await prisma.restaurant.create({
    data: {
      ownerId: owner1.id,
      name: "Spice Garden",
      description:
        "Authentic North Indian cuisine with rich gravies, tandoori specialties, and freshly baked breads. Family recipes passed down for generations.",
      cuisineType: "North Indian,Mughlai",
      address: "12 Linking Road, Bandra West",
      city: "Mumbai",
      pincode: "400050",
      latitude: 19.0596,
      longitude: 72.8295,
      avgDeliveryTime: 35,
      minOrderAmount: 200,
      deliveryFee: 30,
      isOpen: true,
      isApproved: true,
      rating: 4.3,
      totalRatings: 284,
    },
  });

  const pizzaPalace = await prisma.restaurant.create({
    data: {
      ownerId: owner1.id,
      name: "Pizza Palace",
      description:
        "Wood-fired pizzas with premium toppings. From classic Margherita to gourmet truffle — we have a pizza for every mood.",
      cuisineType: "Italian,Pizza,Fast Food",
      address: "8 Hill Road, Bandra",
      city: "Mumbai",
      pincode: "400050",
      latitude: 19.0544,
      longitude: 72.8344,
      avgDeliveryTime: 25,
      minOrderAmount: 299,
      deliveryFee: 0,
      isOpen: true,
      isApproved: true,
      rating: 4.5,
      totalRatings: 512,
    },
  });

  const dragonWok = await prisma.restaurant.create({
    data: {
      ownerId: owner2.id,
      name: "Dragon Wok",
      description:
        "Indo-Chinese fusion with fiery wok-tossed noodles, rice bowls, and Manchurian dishes that hit just right.",
      cuisineType: "Chinese,Indo-Chinese",
      address: "22 FC Road",
      city: "Pune",
      pincode: "411004",
      latitude: 18.5204,
      longitude: 73.8567,
      avgDeliveryTime: 30,
      minOrderAmount: 150,
      deliveryFee: 25,
      isOpen: true,
      isApproved: true,
      rating: 4.1,
      totalRatings: 178,
    },
  });

  const healthBowl = await prisma.restaurant.create({
    data: {
      ownerId: owner2.id,
      name: "The Health Bowl",
      description:
        "Clean, nutritious meals for the health-conscious. Salads, smoothie bowls, grain bowls, and wraps made with locally sourced ingredients.",
      cuisineType: "Healthy,Salads,Wraps",
      address: "5 Koregaon Park Lane",
      city: "Pune",
      pincode: "411001",
      latitude: 18.5362,
      longitude: 73.8944,
      avgDeliveryTime: 20,
      minOrderAmount: 249,
      deliveryFee: 20,
      isOpen: true,
      isApproved: true,
      rating: 4.6,
      totalRatings: 341,
    },
  });

  // One pending restaurant (not yet approved — for admin testing)
  await prisma.restaurant.create({
    data: {
      ownerId: owner2.id,
      name: "Burger Barn",
      description: "Gourmet burgers, loaded fries, and thick milkshakes.",
      cuisineType: "Burgers,Fast Food,American",
      address: "33 Camp Road",
      city: "Pune",
      pincode: "411001",
      latitude: 18.5185,
      longitude: 73.8567,
      avgDeliveryTime: 20,
      minOrderAmount: 199,
      deliveryFee: 15,
      isOpen: false,
      isApproved: false, // Pending — for admin approval testing
      rating: 0,
      totalRatings: 0,
    },
  });

  console.log("   ✅ Created 5 restaurants (4 approved, 1 pending)");

  return { spiceGarden, pizzaPalace, dragonWok, healthBowl };
}

// ─── Menu Items ───────────────────────────────────────────────

async function seedMenuItems(restaurants) {
  console.log("🍕 Seeding menu items...");

  const { spiceGarden, pizzaPalace, dragonWok, healthBowl } = restaurants;

  // ── Spice Garden ──────────────────────────────────────────
  await prisma.menuItem.createMany({
    data: [
      // Starters
      {
        restaurantId: spiceGarden.id,
        name: "Paneer Tikka",
        description: "Marinated cottage cheese grilled in tandoor with peppers and onions",
        price: 280,
        category: "Starters",
        isVeg: true,
        isAvailable: true,
        sortOrder: 1,
      },
      {
        restaurantId: spiceGarden.id,
        name: "Chicken Seekh Kebab",
        description: "Minced chicken with aromatic spices, grilled on skewers",
        price: 320,
        category: "Starters",
        isVeg: false,
        isAvailable: true,
        sortOrder: 2,
      },
      {
        restaurantId: spiceGarden.id,
        name: "Samosa (2 pcs)",
        description: "Crispy pastry filled with spiced potatoes and peas",
        price: 80,
        category: "Starters",
        isVeg: true,
        isAvailable: true,
        sortOrder: 3,
      },
      // Main Course
      {
        restaurantId: spiceGarden.id,
        name: "Butter Chicken",
        description: "Tender chicken in rich tomato-butter gravy",
        price: 380,
        category: "Main Course",
        isVeg: false,
        isAvailable: true,
        sortOrder: 1,
      },
      {
        restaurantId: spiceGarden.id,
        name: "Dal Makhani",
        description: "Slow-cooked black lentils in creamy tomato gravy",
        price: 260,
        category: "Main Course",
        isVeg: true,
        isAvailable: true,
        sortOrder: 2,
      },
      {
        restaurantId: spiceGarden.id,
        name: "Palak Paneer",
        description: "Cottage cheese cubes in smooth spinach gravy",
        price: 290,
        category: "Main Course",
        isVeg: true,
        isAvailable: true,
        sortOrder: 3,
      },
      {
        restaurantId: spiceGarden.id,
        name: "Chicken Biryani",
        description: "Fragrant basmati rice layered with spiced chicken",
        price: 360,
        category: "Main Course",
        isVeg: false,
        isAvailable: true,
        sortOrder: 4,
      },
      // Breads
      {
        restaurantId: spiceGarden.id,
        name: "Butter Naan",
        description: "Soft leavened bread with butter, baked in tandoor",
        price: 50,
        category: "Breads",
        isVeg: true,
        isAvailable: true,
        sortOrder: 1,
      },
      {
        restaurantId: spiceGarden.id,
        name: "Garlic Naan",
        description: "Naan topped with minced garlic and butter",
        price: 60,
        category: "Breads",
        isVeg: true,
        isAvailable: true,
        sortOrder: 2,
      },
      {
        restaurantId: spiceGarden.id,
        name: "Tandoori Roti",
        description: "Whole wheat bread baked in tandoor",
        price: 35,
        category: "Breads",
        isVeg: true,
        isAvailable: true,
        sortOrder: 3,
      },
      // Beverages
      {
        restaurantId: spiceGarden.id,
        name: "Mango Lassi",
        description: "Chilled yogurt drink blended with fresh mango",
        price: 120,
        category: "Beverages",
        isVeg: true,
        isAvailable: true,
        sortOrder: 1,
      },
      {
        restaurantId: spiceGarden.id,
        name: "Masala Chai",
        description: "Spiced Indian tea with ginger, cardamom, and cinnamon",
        price: 60,
        category: "Beverages",
        isVeg: true,
        isAvailable: true,
        sortOrder: 2,
      },
    ],
  });

  // ── Pizza Palace ──────────────────────────────────────────
  await prisma.menuItem.createMany({
    data: [
      // Pizzas
      {
        restaurantId: pizzaPalace.id,
        name: "Margherita",
        description: "Classic tomato base, fresh mozzarella, basil",
        price: 299,
        category: "Pizzas",
        isVeg: true,
        isAvailable: true,
        sortOrder: 1,
      },
      {
        restaurantId: pizzaPalace.id,
        name: "Pepperoni Feast",
        description: "Double pepperoni, mozzarella, tomato base",
        price: 449,
        category: "Pizzas",
        isVeg: false,
        isAvailable: true,
        sortOrder: 2,
      },
      {
        restaurantId: pizzaPalace.id,
        name: "BBQ Chicken",
        description: "Smoky BBQ sauce, grilled chicken, caramelized onions",
        price: 479,
        category: "Pizzas",
        isVeg: false,
        isAvailable: true,
        sortOrder: 3,
      },
      {
        restaurantId: pizzaPalace.id,
        name: "Veggie Supreme",
        description: "Bell peppers, mushrooms, olives, corn, jalapeños",
        price: 399,
        category: "Pizzas",
        isVeg: true,
        isAvailable: true,
        sortOrder: 4,
      },
      {
        restaurantId: pizzaPalace.id,
        name: "Truffle Mushroom",
        description: "Truffle oil, wild mushrooms, parmesan, arugula",
        price: 549,
        category: "Pizzas",
        isVeg: true,
        isAvailable: true,
        sortOrder: 5,
      },
      // Sides
      {
        restaurantId: pizzaPalace.id,
        name: "Garlic Bread (6 pcs)",
        description: "Toasted baguette slices with garlic butter and herbs",
        price: 149,
        category: "Sides",
        isVeg: true,
        isAvailable: true,
        sortOrder: 1,
      },
      {
        restaurantId: pizzaPalace.id,
        name: "Caesar Salad",
        description: "Romaine lettuce, croutons, parmesan, Caesar dressing",
        price: 199,
        category: "Sides",
        isVeg: true,
        isAvailable: true,
        sortOrder: 2,
      },
      {
        restaurantId: pizzaPalace.id,
        name: "Loaded Fries",
        description: "Crispy fries topped with cheese sauce and jalapeños",
        price: 179,
        category: "Sides",
        isVeg: true,
        isAvailable: true,
        sortOrder: 3,
      },
      // Desserts
      {
        restaurantId: pizzaPalace.id,
        name: "Choco Lava Cake",
        description: "Warm chocolate cake with molten center, served with ice cream",
        price: 199,
        category: "Desserts",
        isVeg: true,
        isAvailable: true,
        sortOrder: 1,
      },
      // Beverages
      {
        restaurantId: pizzaPalace.id,
        name: "Soft Drink (300ml)",
        description: "Choice of Coke, Pepsi, Sprite, or Fanta",
        price: 60,
        category: "Beverages",
        isVeg: true,
        isAvailable: true,
        sortOrder: 1,
      },
    ],
  });

  // ── Dragon Wok ────────────────────────────────────────────
  await prisma.menuItem.createMany({
    data: [
      // Starters
      {
        restaurantId: dragonWok.id,
        name: "Veg Spring Rolls (4 pcs)",
        description: "Crispy rolls stuffed with stir-fried vegetables",
        price: 160,
        category: "Starters",
        isVeg: true,
        isAvailable: true,
        sortOrder: 1,
      },
      {
        restaurantId: dragonWok.id,
        name: "Chicken Dimsums (6 pcs)",
        description: "Steamed dumplings with minced chicken filling",
        price: 220,
        category: "Starters",
        isVeg: false,
        isAvailable: true,
        sortOrder: 2,
      },
      {
        restaurantId: dragonWok.id,
        name: "Chilli Paneer (Dry)",
        description: "Crispy paneer tossed in Indo-Chinese chilli sauce",
        price: 240,
        category: "Starters",
        isVeg: true,
        isAvailable: true,
        sortOrder: 3,
      },
      // Noodles & Rice
      {
        restaurantId: dragonWok.id,
        name: "Veg Hakka Noodles",
        description: "Wok-tossed noodles with crisp vegetables",
        price: 200,
        category: "Noodles & Rice",
        isVeg: true,
        isAvailable: true,
        sortOrder: 1,
      },
      {
        restaurantId: dragonWok.id,
        name: "Chicken Fried Rice",
        description: "Classic fried rice with egg and chicken",
        price: 230,
        category: "Noodles & Rice",
        isVeg: false,
        isAvailable: true,
        sortOrder: 2,
      },
      {
        restaurantId: dragonWok.id,
        name: "Schezwan Noodles",
        description: "Spicy noodles in fiery Schezwan sauce",
        price: 220,
        category: "Noodles & Rice",
        isVeg: true,
        isAvailable: true,
        sortOrder: 3,
      },
      // Gravy
      {
        restaurantId: dragonWok.id,
        name: "Chicken Manchurian",
        description: "Tender chicken balls in tangy Manchurian gravy",
        price: 280,
        category: "Gravy",
        isVeg: false,
        isAvailable: true,
        sortOrder: 1,
      },
      {
        restaurantId: dragonWok.id,
        name: "Veg Manchurian",
        description: "Vegetable dumplings in signature Manchurian sauce",
        price: 230,
        category: "Gravy",
        isVeg: true,
        isAvailable: true,
        sortOrder: 2,
      },
    ],
  });

  // ── Health Bowl ───────────────────────────────────────────
  await prisma.menuItem.createMany({
    data: [
      // Bowls
      {
        restaurantId: healthBowl.id,
        name: "Quinoa Power Bowl",
        description: "Quinoa, roasted chickpeas, avocado, cherry tomatoes, tahini",
        price: 380,
        category: "Bowls",
        isVeg: true,
        isAvailable: true,
        sortOrder: 1,
      },
      {
        restaurantId: healthBowl.id,
        name: "Grilled Chicken Bowl",
        description: "Brown rice, grilled chicken, steamed broccoli, teriyaki sauce",
        price: 420,
        category: "Bowls",
        isVeg: false,
        isAvailable: true,
        sortOrder: 2,
      },
      {
        restaurantId: healthBowl.id,
        name: "Acai Berry Bowl",
        description: "Blended acai, banana, granola, fresh berries, honey drizzle",
        price: 350,
        category: "Bowls",
        isVeg: true,
        isAvailable: true,
        sortOrder: 3,
      },
      // Salads
      {
        restaurantId: healthBowl.id,
        name: "Greek Salad",
        description: "Cucumber, tomato, olives, feta cheese, oregano dressing",
        price: 280,
        category: "Salads",
        isVeg: true,
        isAvailable: true,
        sortOrder: 1,
      },
      {
        restaurantId: healthBowl.id,
        name: "Kale & Avocado Salad",
        description: "Massaged kale, sliced avocado, pumpkin seeds, lemon dressing",
        price: 320,
        category: "Salads",
        isVeg: true,
        isAvailable: true,
        sortOrder: 2,
      },
      // Wraps
      {
        restaurantId: healthBowl.id,
        name: "Hummus & Veggie Wrap",
        description: "Whole wheat wrap with hummus, roasted veggies, rocket leaves",
        price: 260,
        category: "Wraps",
        isVeg: true,
        isAvailable: true,
        sortOrder: 1,
      },
      {
        restaurantId: healthBowl.id,
        name: "Grilled Chicken Wrap",
        description: "Whole wheat wrap, grilled chicken, lettuce, yogurt sauce",
        price: 300,
        category: "Wraps",
        isVeg: false,
        isAvailable: true,
        sortOrder: 2,
      },
      // Smoothies
      {
        restaurantId: healthBowl.id,
        name: "Green Detox Smoothie",
        description: "Spinach, banana, ginger, cucumber, coconut water",
        price: 180,
        category: "Smoothies",
        isVeg: true,
        isAvailable: true,
        sortOrder: 1,
      },
      {
        restaurantId: healthBowl.id,
        name: "Mango Turmeric Smoothie",
        description: "Mango, turmeric, black pepper, almond milk",
        price: 200,
        category: "Smoothies",
        isVeg: true,
        isAvailable: true,
        sortOrder: 2,
      },
    ],
  });

  console.log("   ✅ Created 39 menu items across 4 restaurants");
}

// ─── Orders ──────────────────────────────────────────────────

async function seedOrders(users, restaurants, addresses) {
  console.log("📦 Seeding orders...");

  const { customer1, customer2, customer3 } = users;
  const { spiceGarden, pizzaPalace, dragonWok, healthBowl } = restaurants;
  const { addr1, addr2, addr3 } = addresses;

  // FIX: Fetch ALL items per restaurant — then pick by safe index
  const spiceItems = await prisma.menuItem.findMany({
    where: { restaurantId: spiceGarden.id },
    orderBy: { sortOrder: "asc" },
  });

  const pizzaItems = await prisma.menuItem.findMany({
    where: { restaurantId: pizzaPalace.id },
    orderBy: { sortOrder: "asc" },
  });

  const dragonItems = await prisma.menuItem.findMany({
    where: { restaurantId: dragonWok.id },
    orderBy: { sortOrder: "asc" },
  });

  const healthItems = await prisma.menuItem.findMany({
    where: { restaurantId: healthBowl.id },
    orderBy: { sortOrder: "asc" },
  });

  // Helper: compute order amounts
  const computeAmounts = (items, deliveryFee) => {
    const subtotal = items.reduce((sum, i) => sum + i.price * i.qty, 0);
    const taxAmount = parseFloat((subtotal * 0.05).toFixed(2));
    const totalAmount = parseFloat((subtotal + deliveryFee + taxAmount).toFixed(2));
    return { subtotal, taxAmount, totalAmount };
  };

  // Helper: build orderItems create array — safe, filters undefined
  const buildOrderItems = (items) =>
    items
      .filter((item) => item && item.id)
      .map((item) => ({
        menuItemId: item.id,
        itemName: item.name,
        itemPrice: item.price,
        quantity: item.qty,
      }));

  // ── Order 1: DELIVERED (customer1 @ Spice Garden) ─────────
  // spiceItems: [0]=Paneer Tikka, [1]=Chicken Seekh Kebab, [2]=Samosa
  //             [3]=Butter Chicken, [4]=Dal Makhani, [5]=Palak Paneer
  //             [6]=Chicken Biryani, [7]=Butter Naan ...
  const order1Items = [
    { ...spiceItems[3], qty: 1 }, // Butter Chicken
    { ...spiceItems[6], qty: 1 }, // Chicken Biryani
    { ...spiceItems[7], qty: 2 }, // Butter Naan x2
  ];
  const o1 = computeAmounts(order1Items, spiceGarden.deliveryFee);

  const order1 = await prisma.order.create({
    data: {
      user:       { connect: { id: customer1.id } },
      restaurant: { connect: { id: spiceGarden.id } },
      address:    { connect: { id: addr1.id } },
      deliveryAddress: "42 MG Road, Flat 3B, Sunrise Apartments, Mumbai - 400001",
      status: "DELIVERED",
      paymentMethod: "CASH_ON_DELIVERY",
      paymentStatus: "PAID",
      subtotal: o1.subtotal,
      deliveryFee: spiceGarden.deliveryFee,
      taxAmount: o1.taxAmount,
      totalAmount: o1.totalAmount,
      specialInstructions: "Please pack the naans separately.",
      confirmedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
      deliveredAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000 + 35 * 60 * 1000),
      createdAt:  new Date(Date.now() - 2 * 24 * 60 * 60 * 1000 - 5 * 60 * 1000),
      orderItems: { create: buildOrderItems(order1Items) },
      payment: {
        create: {
          amount: o1.totalAmount,
          status: "PAID",
          method: "CASH_ON_DELIVERY",
          idempotencyKey: `seed-order-1-${Date.now()}`,
          paidAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000 + 35 * 60 * 1000),
        },
      },
    },
  });

  // ── Order 2: DELIVERED (customer1 @ Pizza Palace) ─────────
  // pizzaItems: [0]=Margherita, [1]=Pepperoni Feast, [2]=BBQ Chicken
  //             [3]=Veggie Supreme, [4]=Truffle Mushroom, [5]=Garlic Bread...
  const order2Items = [
    { ...pizzaItems[0], qty: 1 }, // Margherita
    { ...pizzaItems[5], qty: 1 }, // Garlic Bread
  ];
  const o2 = computeAmounts(order2Items, pizzaPalace.deliveryFee);

  const order2 = await prisma.order.create({
    data: {
      user:       { connect: { id: customer1.id } },
      restaurant: { connect: { id: pizzaPalace.id } },
      address:    { connect: { id: addr1.id } },
      deliveryAddress: "42 MG Road, Flat 3B, Sunrise Apartments, Mumbai - 400001",
      status: "DELIVERED",
      paymentMethod: "ONLINE",
      paymentStatus: "PAID",
      subtotal: o2.subtotal,
      deliveryFee: pizzaPalace.deliveryFee,
      taxAmount: o2.taxAmount,
      totalAmount: o2.totalAmount,
      confirmedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
      deliveredAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000 + 28 * 60 * 1000),
      createdAt:  new Date(Date.now() - 5 * 24 * 60 * 60 * 1000 - 3 * 60 * 1000),
      orderItems: { create: buildOrderItems(order2Items) },
      payment: {
        create: {
          amount: o2.totalAmount,
          status: "PAID",
          method: "ONLINE",
          idempotencyKey: `seed-order-2-${Date.now()}`,
          paidAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
        },
      },
    },
  });

  // ── Order 3: PREPARING (customer2 @ Dragon Wok) ───────────
  // dragonItems: [0]=Veg Spring Rolls, [1]=Chicken Dimsums, [2]=Chilli Paneer
  //              [3]=Veg Hakka Noodles, [4]=Chicken Fried Rice ...
  const order3Items = [
    { ...dragonItems[2], qty: 1 }, // Chilli Paneer
    { ...dragonItems[3], qty: 1 }, // Veg Hakka Noodles
    { ...dragonItems[4], qty: 1 }, // Chicken Fried Rice
  ];
  const o3 = computeAmounts(order3Items, dragonWok.deliveryFee);

  await prisma.order.create({
    data: {
      user:       { connect: { id: customer2.id } },
      restaurant: { connect: { id: dragonWok.id } },
      address:    { connect: { id: addr2.id } },
      deliveryAddress: "15 Park Street, Pune - 411001",
      status: "PREPARING",
      paymentMethod: "CASH_ON_DELIVERY",
      paymentStatus: "PENDING",
      subtotal: o3.subtotal,
      deliveryFee: dragonWok.deliveryFee,
      taxAmount: o3.taxAmount,
      totalAmount: o3.totalAmount,
      confirmedAt: new Date(Date.now() - 20 * 60 * 1000),
      createdAt:  new Date(Date.now() - 25 * 60 * 1000),
      orderItems: { create: buildOrderItems(order3Items) },
      payment: {
        create: {
          amount: o3.totalAmount,
          status: "PENDING",
          method: "CASH_ON_DELIVERY",
          idempotencyKey: `seed-order-3-${Date.now()}`,
        },
      },
    },
  });

  // ── Order 4: PENDING (customer3 @ Health Bowl) ────────────
  // healthItems: [0]=Quinoa Power Bowl, [1]=Grilled Chicken Bowl
  const order4Items = [
    { ...healthItems[0], qty: 1 }, // Quinoa Power Bowl
    { ...healthItems[1], qty: 1 }, // Grilled Chicken Bowl
  ];
  const o4 = computeAmounts(order4Items, healthBowl.deliveryFee);

  await prisma.order.create({
    data: {
      user:       { connect: { id: customer3.id } },
      restaurant: { connect: { id: healthBowl.id } },
      address:    { connect: { id: addr3.id } },
      deliveryAddress: "78 Koregaon Park, Pune - 411001",
      status: "PENDING",
      paymentMethod: "ONLINE",
      paymentStatus: "PENDING",
      subtotal: o4.subtotal,
      deliveryFee: healthBowl.deliveryFee,
      taxAmount: o4.taxAmount,
      totalAmount: o4.totalAmount,
      createdAt: new Date(Date.now() - 5 * 60 * 1000),
      orderItems: { create: buildOrderItems(order4Items) },
      payment: {
        create: {
          amount: o4.totalAmount,
          status: "PENDING",
          method: "ONLINE",
          idempotencyKey: `seed-order-4-${Date.now()}`,
        },
      },
    },
  });

  // ── Order 5: CANCELLED (customer2 @ Spice Garden) ─────────
  const order5Items = [{ ...spiceItems[1], qty: 2 }]; // Chicken Seekh Kebab x2
  const o5 = computeAmounts(order5Items, spiceGarden.deliveryFee);

  await prisma.order.create({
    data: {
      user:       { connect: { id: customer2.id } },
      restaurant: { connect: { id: spiceGarden.id } },
      address:    { connect: { id: addr2.id } },
      deliveryAddress: "15 Park Street, Pune - 411001",
      status: "CANCELLED",
      paymentMethod: "CASH_ON_DELIVERY",
      paymentStatus: "PENDING",
      subtotal: o5.subtotal,
      deliveryFee: spiceGarden.deliveryFee,
      taxAmount: o5.taxAmount,
      totalAmount: o5.totalAmount,
      cancelledAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
      createdAt:  new Date(Date.now() - 1 * 24 * 60 * 60 * 1000 - 10 * 60 * 1000),
      orderItems: { create: buildOrderItems(order5Items) },
      payment: {
        create: {
          amount: o5.totalAmount,
          status: "PENDING",
          method: "CASH_ON_DELIVERY",
          idempotencyKey: `seed-order-5-${Date.now()}`,
        },
      },
    },
  });

  console.log("   ✅ Created 5 orders (2 delivered, 1 preparing, 1 pending, 1 cancelled)");

  return { order1, order2 };
}

// ─── Reviews ─────────────────────────────────────────────────

async function seedReviews(users, orders, restaurants) {
  console.log("⭐ Seeding reviews...");

  const { customer1 } = users;
  const { order1, order2 } = orders;
  const { spiceGarden, pizzaPalace } = restaurants;

  await prisma.review.create({
    data: {
      user:       { connect: { id: customer1.id } },
      restaurant: { connect: { id: spiceGarden.id } },
      order:      { connect: { id: order1.id } },
      rating: 5,
      comment:
        "Absolutely loved the Butter Chicken! Rich gravy, perfectly spiced. The garlic naan was fresh out of the tandoor. Will order again!",
    },
  });

  await prisma.review.create({
    data: {
      user:       { connect: { id: customer1.id } },
      restaurant: { connect: { id: pizzaPalace.id } },
      order:      { connect: { id: order2.id } },
      rating: 4,
      comment:
        "Great pizza, crispy crust and good toppings. Delivery was quick. Deducting one star because the garlic bread was slightly burnt.",
    },
  });

  // Update restaurant ratings to reflect seeded reviews
  await prisma.restaurant.update({
    where: { id: spiceGarden.id },
    data: { rating: 4.3, totalRatings: 285 },
  });

  await prisma.restaurant.update({
    where: { id: pizzaPalace.id },
    data: { rating: 4.5, totalRatings: 513 },
  });

  console.log("   ✅ Created 2 reviews");
}

// ─── Summary ─────────────────────────────────────────────────

function printSummary() {
  console.log(`
╔══════════════════════════════════════════════════════════╗
║              🌱 SEED COMPLETE — TEST DATA READY          ║
╠══════════════════════════════════════════════════════════╣
║                                                          ║
║  All passwords: Test@1234                                ║
║                                                          ║
║  👤 ADMIN                                                ║
║     admin@foodapp.com                                    ║
║                                                          ║
║  🍽️  RESTAURANT OWNERS                                   ║
║     owner1@foodapp.com  → Spice Garden, Pizza Palace     ║
║     owner2@foodapp.com  → Dragon Wok, Health Bowl        ║
║                          + Burger Barn (pending)         ║
║                                                          ║
║  👥 CUSTOMERS                                            ║
║     customer1@foodapp.com  (Mumbai, 2 addresses)         ║
║     customer2@foodapp.com  (Pune)                        ║
║     customer3@foodapp.com  (Pune)                        ║
║                                                          ║
║  🏪 RESTAURANTS: 5 (4 approved, 1 pending approval)      ║
║  🍕 MENU ITEMS:  39 across 4 restaurants                 ║
║  📦 ORDERS:      5 (delivered/preparing/pending/cancelled)║
║  ⭐ REVIEWS:     2                                       ║
║                                                          ║
║  💡 TIP: Visit http://localhost:5000/api/v1/health       ║
║          to confirm the server is running.               ║
╚══════════════════════════════════════════════════════════╝
  `);
}

// ─── Main ─────────────────────────────────────────────────────

async function main() {
  console.log("\n🌱 Starting database seed...\n");

  try {
    await cleanDatabase();

    const users = await seedUsers();
    const addresses = await seedAddresses(users);
    const restaurants = await seedRestaurants(users);
    await seedMenuItems(restaurants);
    const orders = await seedOrders(users, restaurants, addresses);
    await seedReviews(users, orders, restaurants);

    printSummary();
  } catch (error) {
    console.error("\n❌ Seed failed:", error);
    throw error;
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });