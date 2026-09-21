import "dotenv/config";
import prisma from "../config/database.js";
import { connectRabbitMQ, QUEUE_NAME } from "../config/rabbitmq.js";
import { processNotification } from "./notification.worker.js";
import { startInvoiceWorker } from "./invoice.worker.js";
import { startAnalyticsWorker } from "./analytics.worker.js";

const start = async () => {
  console.log("Starting Standalone Notification & Invoice Workers...");

  try {
    // 1. Connect DB
    await prisma.$connect();
    console.log("[Worker]Database connected successfully");

    // 2. Connect RabbitMQ
    const { channel } = await connectRabbitMQ();
    
    // 3. Start consuming Notifications
    console.log(`[Worker]  Listening for messages on queue: ${QUEUE_NAME}...`);
    channel.consume(QUEUE_NAME, (msg) => {
      if (msg !== null) {
        processNotification(msg, channel);
      }
    }, {
      noAck: false // We will manually ack after successful processing
    });

    // 4. Start consuming Invoices
    await startInvoiceWorker();

    // 5. Start consuming Analytics
    await startAnalyticsWorker();

  } catch (error) {
    console.error("[Worker]  Failed to start worker:", error.message);
    process.exit(1);
  }
};

start();

const shutdown = async (signal) => {
  console.log(`\n[Worker] ${signal} received. Shutting down gracefully...`);
  await prisma.$disconnect();
  console.log("[Worker] Database connections closed.");
  process.exit(0);
};

process.on("SIGTERM", () => shutdown("SIGTERM"));
process.on("SIGINT",  () => shutdown("SIGINT"));
process.on("unhandledRejection", (reason) => {
  console.error("[Worker] Unhandled Promise Rejection:", reason);
});
process.on("uncaughtException", (error) => {
  console.error("[Worker] Uncaught Exception:", error);
  shutdown("uncaughtException");
});
