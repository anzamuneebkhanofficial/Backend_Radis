import { createClient } from 'redis';

// Set up the Redis client.
const redisClient = createClient({
  url: process.env.REDIS_URL || 'redis://127.0.0.1:6379',
  socket: {
    reconnectStrategy: (retries) => {
      // If we fail more than 3 times, stop trying.
      if (retries > 3) {
        return new Error('Connection refused');
      }
      // Reconnect after 1 second, 2 seconds, or 3 seconds.
      return Math.min(retries * 1000, 3000);
    }
  }
});

let isReady = false;

// When connecting to Redis.
redisClient.on('connect', () => {
  console.log('🔌 [REDIS] Connecting...');
});

// When Redis is fully ready.
redisClient.on('ready', () => {
  isReady = true;
  console.log('✅ [REDIS] Connected and ready (cache layer ACTIVE)');
});

// When there is a Redis error.
redisClient.on('error', (err) => {
  isReady = false;
  console.error('🔴 [REDIS] Client error:', err.message);
});

// When the Redis connection closes.
redisClient.on('end', () => {
  isReady = false;
  console.log('🔌 [REDIS] Connection closed (cache layer INACTIVE)');
});

// Connect to Redis. If it fails, our app keeps working.
const connectRedis = async () => {
  // If we are already open, do not connect again.
  if (redisClient.isOpen) {
    return;
  }

  try {
    await redisClient.connect();
  } catch (err) {
    console.error(
      '🔴 [REDIS] Could not connect. App will continue WITHOUT caching:',
      err.message
    );
  }
};

// Check if Redis is connected.
const isRedisConnected = () => isReady;

export { redisClient, connectRedis, isRedisConnected };

