const { publishToQueue } = require('../../../shared/rabbitmq');

const QUEUES = {
    ORDER_PROCESS: 'order.process',
    ORDER_NOTIFY: 'order.notify'
};

const publishOrderCreated = async (order) => {
    // Send to Payment Service for processing
    await publishToQueue(QUEUES.ORDER_PROCESS, {
        event: 'ORDER_CREATED',
        orderId: order._id,
        userId: order.user,
        userEmail: order.userEmail,
        items: order.items.map(item => ({
            product: item.product,
            productName: item.productName,
            quantity: item.quantity,
            price: item.price
        })),
        totalPrice: order.totalPrice,
        shippingPrice: order.shippingPrice,
        taxPrice: order.taxPrice,
        timestamp: new Date().toISOString()
    });

    // Send to Notification Service
    await publishToQueue(QUEUES.ORDER_NOTIFY, {
        event: 'ORDER_CREATED',
        orderId: order._id,
        userId: order.user,
        userName: order.userName,
        userEmail: order.userEmail,
        totalPrice: order.totalPrice,
        itemCount: order.items.length,
        timestamp: new Date().toISOString()
    });
};

const publishOrderStatusUpdate = async (order) => {
    await publishToQueue(QUEUES.ORDER_NOTIFY, {
        event: 'ORDER_STATUS_UPDATED',
        orderId: order._id,
        userId: order.user,
        userName: order.userName,
        userEmail: order.userEmail,
        orderStatus: order.orderStatus,
        timestamp: new Date().toISOString()
    });
};

module.exports = {
    publishOrderCreated,
    publishOrderStatusUpdate,
    QUEUES
};
