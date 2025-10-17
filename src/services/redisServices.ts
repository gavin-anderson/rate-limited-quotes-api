import { redis } from "../db/redis";


export const setRedisQuote = async (key: string, value: string, ttlSeconds: number) => {
    if (!Number.isFinite(ttlSeconds) || ttlSeconds <= 0) {
        throw new Error(`TTL required and must be > 0 for key="${key}" (got ${ttlSeconds})`);
    }
    await redis.set(key, value, "EX", Math.floor(ttlSeconds));
};

export const getRedisQuote = async (redisKey: string): Promise<string | null> => {
    return redis.get(redisKey);
}
