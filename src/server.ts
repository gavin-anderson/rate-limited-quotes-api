import express from "express";
import { quoteRouter } from "./routes/quotes";
import { pingRedis, closeRedis } from "./db/redis";

const app = express();
app.use(express.json());

// Health endpoints
app.get("/v1/healthz", (_req, res) => res.send("ok"));
app.get("/v1/readyz", async (_req, res) => {
  const redisOk = await pingRedis().catch(() => false);
  res.status(redisOk ? 200 : 503).json({ redis: redisOk ? "ok" : "down" });
});

// Mount feature routes
app.use("/", quoteRouter);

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
