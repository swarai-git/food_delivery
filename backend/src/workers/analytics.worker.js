import { connectRabbitMQ } from "../config/rabbitmq.js";
import prisma from "../config/database.js";

const ANALYTICS_QUEUE = "analytics.queue";

export const startAnalyticsWorker = async () => {
  try {
    const { channel } = await connectRabbitMQ();
    console.log(`[Analytics Worker] Listening for events on ${ANALYTICS_QUEUE}`);

    channel.consume(
      ANALYTICS_QUEUE,
      async (msg) => {
        if (!msg) return;

        let eventPayload;
        try {
          eventPayload = JSON.parse(msg.content.toString());
        } catch (parseError) {
          console.error("[Analytics Worker] Failed to parse message:", parseError);
          // NACK and drop bad message to prevent poison pill
          channel.nack(msg, false, false);
          return;
        }

        const routingKey = msg.fields.routingKey || "unknown";
        const { eventId, eventType, source, data, timestamp } = eventPayload;

        if (!eventId) {
          console.warn(`[Analytics Worker] Missing eventId for routingKey: ${routingKey}. Dropping message.`);
          channel.ack(msg);
          return;
        }

        try {
          // Attempt to store in DB
          await prisma.analyticsEvent.create({
            data: {
              eventId,
              routingKey,
              payload: eventPayload,
            },
          });

          console.log(`[Analytics Worker] Processed event: ${eventId} (${routingKey})`);
          channel.ack(msg);
        } catch (error) {
          // Handle unique constraint violation (P2002) as idempotency
          if (error.code === "P2002") {
            console.log(`[Analytics Worker] Duplicate event ignored: ${eventId}`);
            channel.ack(msg);
          } else {
            console.error(`[Analytics Worker] Error storing event ${eventId}:`, error);
            // Requeue for retry
            channel.nack(msg, false, true);
          }
        }
      },
      { noAck: false }
    );
  } catch (error) {
    console.error("[Analytics Worker] Failed to start:", error);
  }
};
