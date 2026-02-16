const amqp = require('amqplib');

let connection = null;
let channel = null;

const connectRabbitMQ = async () => {
    try {
        connection = await amqp.connect(process.env.RABBITMQ_URL || 'amqp://guest:guest@localhost:5672');
        channel = await connection.createChannel();
        await channel.prefetch(5);

        console.log('✅ RabbitMQ connected');

        connection.on('error', (err) => {
            console.error('RabbitMQ connection error:', err.message);
        });

        connection.on('close', () => {
            console.log('RabbitMQ connection closed. Reconnecting...');
            setTimeout(connectRabbitMQ, 5000);
        });

        return channel;
    } catch (error) {
        console.error('RabbitMQ connection failed:', error.message);
        setTimeout(connectRabbitMQ, 5000);
    }
};

const getChannel = () => channel;

const publishToQueue = async (queue, message) => {
    try {
        if (!channel) await connectRabbitMQ();
        await channel.assertQueue(queue, { durable: true });
        channel.sendToQueue(queue, Buffer.from(JSON.stringify(message)), {
            persistent: true
        });
        console.log(`📤 Message published to queue: ${queue}`);
    } catch (error) {
        console.error(`Failed to publish to queue ${queue}:`, error.message);
    }
};

const consumeFromQueue = async (queue, callback) => {
    try {
        if (!channel) await connectRabbitMQ();
        await channel.assertQueue(queue, { durable: true });
        channel.consume(queue, (msg) => {
            if (msg) {
                const content = JSON.parse(msg.content.toString());
                callback(content, msg);
            }
        }, { noAck: false });
        console.log(`📥 Consuming from queue: ${queue}`);
    } catch (error) {
        console.error(`Failed to consume from queue ${queue}:`, error.message);
    }
};

const ackMessage = (msg) => {
    if (channel && msg) {
        channel.ack(msg);
    }
};

const nackMessage = (msg, requeue = true) => {
    if (channel && msg) {
        channel.nack(msg, false, requeue);
    }
};

module.exports = {
    connectRabbitMQ,
    getChannel,
    publishToQueue,
    consumeFromQueue,
    ackMessage,
    nackMessage
};
