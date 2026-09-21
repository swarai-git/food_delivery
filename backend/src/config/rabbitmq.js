import amqp from 'amqplib';

const RABBITMQ_URL = process.env.RABBITMQ_URL || "amqp://localhost";

export const EXCHANGE_NAME = 'food_delivery.events';
export const QUEUE_NAME = 'notification.queue';

let connection = null;
let channel = null;

export const connectRabbitMQ = async () => {
  try {
    if (connection && channel) return { connection, channel };

    console.log(`Connecting to RabbitMQ at ${RABBITMQ_URL}...`);
    connection = await amqp.connect(RABBITMQ_URL);
    channel = await connection.createChannel();

    await channel.assertExchange(EXCHANGE_NAME, 'topic', {
      durable: true
    });

    await channel.assertQueue(QUEUE_NAME, {
      durable: true
    });

    const INVOICE_QUEUE = "invoice.queue";
    await channel.assertQueue(INVOICE_QUEUE, { durable: true });

    const ANALYTICS_QUEUE = "analytics.queue";
    await channel.assertQueue(ANALYTICS_QUEUE, { durable: true });

    const notificationBindings = ['order.status.#', 'delivery.status.#', 'payment.status.#'];
    for (const routingKey of notificationBindings) {
      await channel.bindQueue(QUEUE_NAME, EXCHANGE_NAME, routingKey);
    }

    // Bind Invoice Queue to Exchange (only for delivered orders)
    await channel.bindQueue(INVOICE_QUEUE, EXCHANGE_NAME, 'order.status.delivered');

    // Bind Analytics Queue to Exchange (business events only)
    const analyticsBindings = ['order.status.#', 'delivery.status.#', 'payment.status.#'];
    for (const routingKey of analyticsBindings) {
      await channel.bindQueue(ANALYTICS_QUEUE, EXCHANGE_NAME, routingKey);
    }

    console.log(`RabbitMQ connected. Exchange: ${EXCHANGE_NAME}, Queues: ${QUEUE_NAME}, ${INVOICE_QUEUE}, ${ANALYTICS_QUEUE}`);
    
 
    connection.on('error', (err) => {
      console.error('RabbitMQ connection error:', err);
      connection = null;
      channel = null;
    });

    connection.on('close', () => {
      console.error('RabbitMQ connection closed. Reconnecting may be required.');
      connection = null;
      channel = null;
    });

    return { connection, channel };
  } catch (error) {
    console.error(' Failed to connect to RabbitMQ:', error.message);
    throw error;
  }
};

export const getRabbitMQChannel = () => {
  if (!channel) throw new Error("RabbitMQ channel not initialized. Call connectRabbitMQ first.");
  return channel;
};

export const publishEvent = async (routingKey, eventData) => {
  try {
    const ch = getRabbitMQChannel();
    const payload = Buffer.from(JSON.stringify(eventData));
    
    const published = ch.publish(EXCHANGE_NAME, routingKey, payload, {
      persistent: true 
    });
    
    return published;
  } catch (error) {
    console.error('Error publishing event to RabbitMQ:', error);
    throw error;
  }
};
