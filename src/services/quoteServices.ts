import { prisma } from "../db/prisma";
import { setRedisQuote, getRedisQuote } from "./redisServices";
import { secondsUntilTorontoMidnight } from "../lib/helpers";


export const setRedisQuoteById = async (id: number) => {
    const quote = await getQuoteById(id);
    if (quote == null) return false;

    const key = `quote:id:${quote.id}`;
    const payload = JSON.stringify({
        id: quote.id,
        text: (quote as any).text ?? null,
        author: (quote as any).author ?? null,
    });

    const ttl = secondsUntilTorontoMidnight();
    await setRedisQuote(key, payload, ttl);   // expires at next Toronto midnight
    return true;
};

export const getQuoteOfDay = async () => {
    const total = await getQuoteCount();
    if (total === 0) return null;

    // Day-of-month in Toronto (1..31)
    const dayStr = new Intl.DateTimeFormat('en-CA', {
        timeZone: 'America/Toronto',
        day: 'numeric',
    }).format(new Date());
    const day = parseInt(dayStr, 10);

    // Map to 1..total (if ids aren’t contiguous, consider orderBy+skip/take)
    const quoteId = ((day - 1) % total) + 1;

    // Daily key so QOD is stable all day
    const dateKey = new Intl.DateTimeFormat('en-CA', {
        timeZone: 'America/Toronto',
        year: 'numeric', month: '2-digit', day: '2-digit'
    }).format(new Date()); // e.g., "2025-10-17"
    const key = `quote:day:${dateKey}`;

    // 1) Try cache
    const cached = await getRedisQuote(key);
    if (cached) {
        try { return JSON.parse(cached); } catch { /* fall through */ }
    }

    // 2) DB fallback
    const quote = await getQuoteById(quoteId);
    if (!quote) return null;

    const payload = JSON.stringify({
        id: quote.id,
        text: (quote as any).text ?? null,
        author: (quote as any).author ?? null,
    });

    // 3) Fill cache with TTL to next Toronto midnight
    const ttl = secondsUntilTorontoMidnight();
    await setRedisQuote(key, payload, ttl);

    return JSON.parse(payload);
};

export const getQuoteCount = async () => prisma.quote.count();

export const getQuoteById = async (id: number) => {
    if (!Number.isInteger(id) || id <= 0) return null;
    const quote = await prisma.quote.findUnique({ where: { id } });
    return quote ?? null;
};
