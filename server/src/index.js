import "dotenv/config";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import rateLimit from "express-rate-limit";
import path from "path";
import api from "./routes/api.js";
import { errorHandler } from "./middleware/errorHandler.js";
import { connectToMongoDB, disconnectFromMongoDB } from "./lib/database.js";

const app = express();
const clientUrl = (process.env.CLIENT_URL || "http://localhost:5173")
  .split(",")[0]
  .trim();
app.use(helmet({ crossOriginResourcePolicy: { policy: "cross-origin" } }));
app.use(
  cors({
    origin: process.env.CLIENT_URL?.split(",") || "http://localhost:5173",
  }),
);
app.use(express.json({ limit: "1mb" }));
app.use(morgan("dev"));
app.get("/", (_req, res) => res.redirect(clientUrl));
app.use(
  "/api/enquiries",
  rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 30,
    standardHeaders: true,
    legacyHeaders: false,
  }),
);
app.use("/uploads", express.static(path.resolve("uploads")));
app.use("/api", api);

app.use(errorHandler);

const port = process.env.PORT || 5000;
let server;
async function start() {
  server = app.listen(port);
  await new Promise((resolve, reject) => {
    server.once("listening", resolve);
    server.once("error", reject);
  });
  console.log(`SV Design API listening on port ${port}; connecting to MongoDB...`);
  await connectToMongoDB();
  console.log('SV Design API is ready.');
}

start().catch((error) => {
  if (error.code === "EADDRINUSE") {
    console.error(
      `Port ${port} is already in use. Stop the other server using this port, or set PORT to a free port in server/.env.`,
    );
    process.exitCode = 1;
    return;
  }
  console.error('MongoDB connection failed; the API is listening but database-backed routes will fail:', error.message);
});

async function shutdown(signal) {
  console.log(`${signal} received. Closing server and MongoDB connection.`);
  if (server) {
    await new Promise((resolve) => server.close(resolve));
  }
  await disconnectFromMongoDB();
  process.exit(0);
}

process.once("SIGINT", () => shutdown("SIGINT"));
process.once("SIGTERM", () => shutdown("SIGTERM"));
