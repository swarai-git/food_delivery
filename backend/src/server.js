
import "dotenv/config";
import { createServer } from "http";
import app from "./app.js";
import prisma from "./config/database.js";
import { initSocket } from "./config/socket.js";
import { connectRabbitMQ, getRabbitMQChannel } from "./config/rabbitmq.js";

const PORT = process.env.PORT || 5000;
const NODE_ENV = process.env.NODE_ENV || "development";


const httpServer = createServer(app);

const io = initSocket(httpServer);


httpServer.listen(PORT, async () => {
  try {
    await prisma.$connect();
    console.log("Database connected successfully");

    await connectRabbitMQ();
  } catch (error) {
    console.error(" Database connection failed:", error.message);
    process.exit(1);
  }

  console.log(`
 Server running in ${NODE_ENV} mode
 Listening on port ${PORT}
 API URL:    http://localhost:${PORT}/api/v1
Health:    http://localhost:${PORT}/api/v1/health
 Socket.IO: ws://localhost:${PORT}
  `);
});


const shutdown = async (signal) => {
  console.log(`\n${signal} received. Shutting down gracefully...`);
  httpServer.close(async () => {
    console.log("HTTP server closed.");
    await prisma.$disconnect();
    console.log("Database connections closed.");
    
    try {
      const channel = getRabbitMQChannel();
      if (channel && channel.connection) {
        await channel.connection.close();
        console.log("RabbitMQ connection closed.");
      }
    } catch (err) {
     
    }

    process.exit(0);
  });
};

process.on("SIGTERM", () => shutdown("SIGTERM"));
process.on("SIGINT",  () => shutdown("SIGINT"));

process.on("unhandledRejection", (reason) => {
  console.error("Unhandled Promise Rejection:", reason);
});

process.on("uncaughtException", (error) => {
  console.error("Uncaught Exception:", error);
  shutdown("uncaughtException");
});
