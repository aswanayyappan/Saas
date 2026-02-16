/**
 * Code Profiling Runner
 * 
 * Uses clinic.js to profile individual microservices.
 * 
 * Usage:
 *   node profiling/profile.js doctor gateway
 *   node profiling/profile.js flame auth-service
 *   node profiling/profile.js bubbleprof product-service
 */

const { execSync } = require('child_process');
const path = require('path');

const serviceMap = {
    'gateway': path.join(__dirname, '..', 'gateway', 'server.js'),
    'auth-service': path.join(__dirname, '..', 'services', 'auth-service', 'server.js'),
    'product-service': path.join(__dirname, '..', 'services', 'product-service', 'server.js'),
    'order-service': path.join(__dirname, '..', 'services', 'order-service', 'server.js'),
    'payment-service': path.join(__dirname, '..', 'services', 'payment-service', 'server.js'),
    'notification-service': path.join(__dirname, '..', 'services', 'notification-service', 'server.js')
};

const [, , tool, service] = process.argv;
const validTools = ['doctor', 'flame', 'bubbleprof'];

if (!tool || !validTools.includes(tool)) {
    console.error(`Usage: node profile.js <${validTools.join('|')}> <service-name>`);
    console.error(`Services: ${Object.keys(serviceMap).join(', ')}`);
    process.exit(1);
}

if (!service || !serviceMap[service]) {
    console.error(`Unknown service: ${service}`);
    console.error(`Available: ${Object.keys(serviceMap).join(', ')}`);
    process.exit(1);
}

const servicePath = serviceMap[service];
const cmd = `npx clinic ${tool} -- node ${servicePath}`;

console.log(`\n🔬 Profiling ${service} with clinic ${tool}...`);
console.log(`   Command: ${cmd}`);
console.log(`   Press Ctrl+C to stop and generate report.\n`);

try {
    execSync(cmd, { stdio: 'inherit' });
} catch (error) {
    // clinic exits with error when user stops — this is expected
    console.log(`\n✅ Profiling complete. Check the generated HTML report.`);
}
