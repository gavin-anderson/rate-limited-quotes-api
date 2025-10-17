import { Request, Response } from 'express';
import { setRedisQuote } from '../services/redisServices';
import { getQuoteOfDay } from '../services/quoteServices';
import { secondsUntilTorontoMidnight } from '../lib/helpers';

export const setRedisController = async (req: Request, res: Response): Promise<void> => {
    try {
        const { key, value } = req.body ?? {};

        if (typeof key !== "string" || key.length === 0) {
            res.status(400).json({ error: "key (string) is required" });
            return;
        }

        // Always serialize non-strings
        const str = typeof value === "string" ? value : JSON.stringify(value ?? null);

        const ttlUsed = secondsUntilTorontoMidnight();
        console.log(`ttl: ${ttlUsed}`);

        await setRedisQuote(key, str, ttlUsed);
        res.status(200).json({ ok: true, key, ttlSeconds: ttlUsed });

    } catch (e: any) {
        res.status(500).json({ error: "redis_set_failed", details: e?.message });
    }
};

export const getQuoteOfDayController = async (req: Request, res: Response): Promise<any> => {
    try {
        const quote = await getQuoteOfDay();
        return res.status(200).json({ ok: true, quote });

    } catch (e: any) {
        return res.status(500).json({ error: "QOD_get_failed", details: e?.message });
    }
}
