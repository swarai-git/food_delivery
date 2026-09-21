
import * as deliveryService from "../modules/delivery/delivery.service.js";
import { calculateETA }     from "../utils/eta.js";


const activeSessions = new Map();

export const initTrackingSocket = (io) => {

  io.on("connection", (socket) => {
    const { id: userId, role, name } = socket.user;

  
    socket.on("agent:join", async ({ orderId }) => {
      try {
        // Verify agent is assigned to this order
        const agent = await deliveryService.getAgentByUserId(userId);

        const order = await import("../config/database.js").then(({ default: prisma }) =>
          prisma.order.findFirst({
            where: {
              id:              orderId,
              deliveryAgentId: agent.id,
              status:          "OUT_FOR_DELIVERY",
            },
            include: {
              user:       { select: { name: true } },
              restaurant: { select: { name: true, latitude: true, longitude: true } },
              address:    true,
            },
          })
        );

        if (!order) {
          socket.emit("tracking:error", {
            message: "Order not found or not assigned to you.",
          });
          return;
        }

        // Join the order room
        const room = `order:${orderId}`;
        socket.join(room);

        // Track session
        if (!activeSessions.has(orderId)) {
          activeSessions.set(orderId, { agentSocketId: socket.id, customerSocketIds: [] });
        } else {
          activeSessions.get(orderId).agentSocketId = socket.id;
        }

        console.log(`Agent ${name} joined tracking room: ${room}`);

        // Notify customer that agent is online
        socket.to(room).emit("delivery:agent_online", {
          agentName:  name,
          orderId,
          timestamp:  new Date().toISOString(),
        });

        // Send order details back to agent
        socket.emit("agent:order_details", {
          orderId,
          customerName:    order.user.name,
          deliveryAddress: order.deliveryAddress,
          restaurantName:  order.restaurant.name,
          restaurantLat:   order.restaurant.latitude,
          restaurantLng:   order.restaurant.longitude,
          customerLat:     order.address?.latitude,
          customerLng:     order.address?.longitude,
        });

      } catch (err) {
        console.error("[Socket] agent:join error:", err.message);
        socket.emit("tracking:error", { message: "Failed to join tracking session." });
      }
    });


    // Fired every 3 seconds by the agent's location simulator
    socket.on("agent:location", async ({ orderId, latitude, longitude, speed, accuracy }) => {
      try {
        const agent = await deliveryService.getAgentByUserId(userId);

        // Save to database (location history)
        await deliveryService.saveLocationPing({
          orderId,
          deliveryAgentId: agent.id,
          latitude,
          longitude,
          speed:    speed    ?? 0,
          accuracy: accuracy ?? null,
        });

        //  Calculate ETA if customer coordinates available
        const order = await import("../config/database.js").then(({ default: prisma }) =>
          prisma.order.findUnique({
            where:   { id: orderId },
            include: { address: true },
          })
        );

        let eta = null;
        if (order?.address?.latitude && order?.address?.longitude) {
          eta = calculateETA(
            latitude, longitude,
            order.address.latitude, order.address.longitude,
            speed ?? 20
          );
        }

        // Broadcast to everyone in the order room including customer
        const room = `order:${orderId}`;
        io.to(room).emit("location:update", {
          orderId,
          latitude,
          longitude,
          speed:     speed ?? 0,
          eta,           // { minutes, distance }
          timestamp: new Date().toISOString(),
        });

      } catch (err) {
        console.error("[Socket] agent:location error:", err.message);
      }
    });

    //AGENT: Mark delivered 
    socket.on("agent:delivered", async ({ orderId }) => {
      try {
        await deliveryService.markDelivered(orderId, userId);

        const room = `order:${orderId}`;

        // Notify customer
        io.to(room).emit("delivery:completed", {
          orderId,
          deliveredAt: new Date().toISOString(),
          message:     "Your order has been delivered! Enjoy your meal 😋",
        });

        // Clean up tracking session
        activeSessions.delete(orderId);

        console.log(` Delivery completed for order: ${orderId}`);

      } catch (err) {
        console.error("[Socket] agent:delivered error:", err.message);
        socket.emit("tracking:error", { message: err.message });
      }
    }); 
    // CUSTOMER: Join tracking room
    socket.on("customer:join", async ({ orderId }) => {
      try {
        const room = `order:${orderId}`;
        socket.join(room);

        // Track customer in session
        if (!activeSessions.has(orderId)) {
          activeSessions.set(orderId, { agentSocketId: null, customerSocketIds: [socket.id] });
        } else {
          const session = activeSessions.get(orderId);
          if (!session.customerSocketIds.includes(socket.id)) {
            session.customerSocketIds.push(socket.id);
          }
        }

        console.log(`Customer ${name} joined tracking room: ${room}`);

        // Send current agent location immediately (if agent is active)
        try {
          const currentLocation = await deliveryService.getCurrentLocation(orderId, userId);
          if (currentLocation.currentLatitude) {
            socket.emit("location:update", {
              orderId,
              latitude:  currentLocation.currentLatitude,
              longitude: currentLocation.currentLongitude,
              timestamp: currentLocation.lastLocationAt,
              eta:       null,
            });
          }
        } catch {
          // Agent not started yet
        }

        socket.emit("tracking:joined", {
          orderId,
          message: "Connected to live tracking.",
        });

      } catch (err) {
        console.error("[Socket] customer:join error:", err.message);
        socket.emit("tracking:error", { message: "Failed to join tracking." });
      }
    });

    socket.on("disconnect", () => {
      for (const [orderId, session] of activeSessions.entries()) {
        session.customerSocketIds = session.customerSocketIds.filter(
          (id) => id !== socket.id
        );
       
        if (!session.agentSocketId && session.customerSocketIds.length === 0) {
          activeSessions.delete(orderId);
        }
      }
    });
  });
  console.log(" Delivery tracking socket initialized");
};
