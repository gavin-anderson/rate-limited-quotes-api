import express, { Request, Response, NextFunction } from "express";
import { quoteRouter } from "./routes/quotesV1";
import { pingRedis, closeRedis } from "./db/redis";

const app = express();
app.use(express.json());


function withTimeout<T>(p: Promise<T>, ms: number): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const t = setTimeout(() => reject(new Error("timeout")), ms);
    p.then(v => { clearTimeout(t); resolve(v); }, e => { clearTimeout(t); reject(e); });
  });
}

// Health endpoints
app.get("/v1/healthz", (_req, res) => res.send("ok"));

app.get("/v1/readyz", async (_req, res) => {
  res.set("Cache-Control", "no-store");
  let redisOk = false;
  try {
    redisOk = await withTimeout(pingRedis(), 300);
  } catch { redisOk = false; }
  const ok = redisOk;
  res.status(ok ? 200 : 503).json({ redis: redisOk ? "ok" : "down" });
});



// Mount feature routes
app.use("/v1", quoteRouter);

app.use((_req, res) => {
  res.status(404).json({ error: "not_found" });
});

app.use((err: any, _req: Request, res: Response, _next: NextFunction) => {
  console.error("[error]", err);
  res.status(500).json({ error: "internal_error" });
});


const port = process.env.PORT || 3002;
const server = app.listen(port, () => console.log(`api listening on :${port}`));

// graceful shutdown
process.on("SIGTERM", async () => {
  console.log("shutting down...");
  server.close(async () => {
    await closeRedis();
    process.exit(0);
  });
});
