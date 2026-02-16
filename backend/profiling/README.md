# Code Profiling Guide

## Prerequisites

```bash
npm install -g clinic
```

## Usage

Profile any microservice using clinic.js tools:

```bash
# Detect event loop, I/O issues
node profiling/profile.js doctor gateway
node profiling/profile.js doctor auth-service

# CPU flame graphs
node profiling/profile.js flame product-service

# Async operation visualization
node profiling/profile.js bubbleprof order-service
```

## Available Services

| Service | Port |
|---|---|
| gateway | 3000 |
| auth-service | 3001 |
| product-service | 3002 |
| order-service | 3003 |
| payment-service | 3004 |
| notification-service | 3005 |

## Workflow

1. Start profiling: `node profiling/profile.js flame gateway`
2. Send requests to the service (use Postman, curl, or a load test)
3. Press `Ctrl+C` to stop
4. clinic generates an HTML report automatically
5. Review the report in your browser

## Tips

- Profile one service at a time
- Use `doctor` first to identify bottleneck type
- Use `flame` for CPU-heavy issues
- Use `bubbleprof` for async/callback patterns
