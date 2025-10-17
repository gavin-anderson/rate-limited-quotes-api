import { prisma } from "../db/prisma";
import { redis } from "../db/redis";

// Temp
export const setRedisQuote = async(key: string, value: string, ) =>{
    await redis.set(key, value)
};

export const getQuoteOfDay = async () =>{

};

export const getQuoteBatch = async () => {

};

export const getQuoteCount = async()=>{
return prisma.quote.count();
};
export const getQuotById = async (idx: number) =>{
 const total = await getQuoteCount();
 if (total == 0) return null;

 const quote = await prisma.quote.findUnique({where:{
    id: idx
 }});
 return !quote ? quote: null;
};