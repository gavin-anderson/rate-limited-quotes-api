import { Request, Response } from 'express';
import { setRedisQuote } from '../services/quoteServices';

export const setRedisController = async (req: Request, res: Response): Promise<any> => {
    try{
        const { key, value } = req.body ?? {};

    if (typeof key !== "string" || key.length === 0) {
        return res.status(400).json({ error: "key (string) is required" });
    }
    const str = typeof value === "string" ? value : JSON.stringify(value ?? null);
    await setRedisQuote(key, value);

    return res.status(200).json({ ok: true, key });

    }catch(e: any){
        return res.status(500).json({ error: "redis_set_failed", details: e?.message });
    }
    
}
