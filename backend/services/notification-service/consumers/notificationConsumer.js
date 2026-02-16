const { consumeFromQueue, ackMessage, nackMessage } = require('../../../shared/rabbitmq');

const startNotificationConsumer = () => {
    // Listen for order notifications
    consumeFromQueue('order.notify', async (data, msg) => {
        try {
            switch (data.event) {
                case 'ORDER_CREATED':
                    console.log(`📧 [NOTIFICATION] Order Confirmation`);
                    console.log(`   Order: ${data.orderId}`);
                    console.log(`   Customer: ${data.userName} (${data.userEmail})`);
                    console.log(`   Items: ${data.itemCount}`);
                    console.log(`   Total: ₹${data.totalPrice}`);
                    console.log(`   → Email would be sent to: ${data.userEmail}`);
                    break;

                case 'ORDER_STATUS_UPDATED':
                    console.log(`📧 [NOTIFICATION] Order Status Update`);
                    console.log(`   Order: ${data.orderId}`);
                    console.log(`   New Status: ${data.orderStatus}`);
                    console.log(`   → Email would be sent to: ${data.userEmail}`);
                    break;

                default:
                    console.log(`📧 [NOTIFICATION] Unknown event: ${data.event}`);
            }

            ackMessage(msg);
        } catch (error) {
            console.error('Notification consumer error (order.notify):', error);
            nackMessage(msg, true);
        }
    });

    // Listen for payment notifications
    consumeFromQueue('payment.notify', async (data, msg) => {
        try {
            switch (data.event) {
                case 'PAYMENT_SUCCESS':
                    console.log(`📧 [NOTIFICATION] Payment Receipt`);
                    console.log(`   Order: ${data.orderId}`);
                    console.log(`   Amount: ₹${data.amountTotal}`);
                    console.log(`   → Receipt email would be sent to: ${data.customerEmail}`);
                    break;

                default:
                    console.log(`📧 [NOTIFICATION] Unknown payment event: ${data.event}`);
            }

            ackMessage(msg);
        } catch (error) {
            console.error('Notification consumer error (payment.notify):', error);
            nackMessage(msg, true);
        }
    });

    // Listen for payment complete events (to sync order status)
    consumeFromQueue('payment.complete', async (data, msg) => {
        try {
            console.log(`🔄 [SYNC] Payment event for order: ${data.orderId}`);
            console.log(`   Event: ${data.event}`);
            console.log(`   → Would update order status in Order Service`);

            ackMessage(msg);
        } catch (error) {
            console.error('Notification consumer error (payment.complete):', error);
            nackMessage(msg, true);
        }
    });

    console.log('🔔 Notification consumers started — listening on order.notify, payment.notify, payment.complete');
};

module.exports = { startNotificationConsumer };
