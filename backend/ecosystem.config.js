module.exports = {
  apps: [
    {
      name: 'gateway',
      script: './gateway/server.js',
      instances: 2,
      exec_mode: 'cluster',
      max_memory_restart: '400M',
      env: {
        NODE_ENV: 'development'
      }
    },
    {
      name: 'auth-service',
      script: './services/auth-service/server.js',
      instances: 1,
      max_memory_restart: '300M'
    },
    {
      name: 'product-service',
      script: './services/product-service/server.js',
      instances: 1,
      max_memory_restart: '300M'
    },
    {
      name: 'order-service',
      script: './services/order-service/server.js',
      instances: 1,
      max_memory_restart: '300M'
    },
    {
      name: 'payment-service',
      script: './services/payment-service/server.js',
      instances: 1,
      max_memory_restart: '300M'
    },
    {
      name: 'notification-service',
      script: './services/notification-service/server.js',
      instances: 1,
      max_memory_restart: '300M'
    }
  ]
};
