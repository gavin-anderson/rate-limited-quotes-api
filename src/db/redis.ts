import Redis from "ioredis";

const redisUrl = process.env.REDIS_URL || "redis://localhost:6379";

// Create one shared client (ioredis auto-reconnects by default)
export const redis = new Redis(redisUrl, {
  maxRetriesPerRequest: 3,
  enableReadyCheck: true,
  lazyConnect: false, // connect on import; set true if you want manual .connect()
});

redis.on("connect", () => console.log("[redis] connected"));
redis.on("ready",   () => console.log("[redis] ready"));
redis.on("error",   (err) => console.error("[redis] error", err));
redis.on("reconnecting", () => console.warn("[redis] reconnecting..."));

// Helpful health check
export async function pingRedis() {
  const pong = await redis.ping();
  return pong === "PONG";
}

// Graceful shutdown (call in your server shutdown path)
export async function closeRedis() {
  await redis.quit(); // faster than disconnect, closes cleanly
}
