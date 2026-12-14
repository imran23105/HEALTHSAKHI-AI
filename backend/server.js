import dotenv from "dotenv";
dotenv.config();

import cookieParser from "cookie-parser";
import cors from "cors";
import express from "express";
import rateLimit from "express-rate-limit";
import helmet from "helmet";
import path from "path";
import { fileURLToPath } from "url";
import { isOriginAllowed } from "./config/cors.js";
import { connectDB, getDatabaseStatus } from "./config/db.js";
import { validateEnvironment } from "./config/validateEnv.js";
import {
  getPublishedConditionBySlugOrId,
  getPublishedConditions,
} from "./controllers/healthController.js";
import { csrfProtect } from "./middleware/csrfMiddleware.js";
import { errorHandler, notFoundHandler } from "./middleware/errorMiddleware.js";
import { sanitizeNoSqlInput } from "./utils/sanitize.js";
import adminRoutes from "./routes/adminRoutes.js";
import authRoutes from "./routes/authRoutes.js";
import challengeRoutes from "./routes/challengeRoutes.js";
import contactRoutes from "./routes/contactRoutes.js";
import factCheckRoutes from "./routes/factCheckRoutes.js";
import healthRoutes from "./routes/healthRoutes.js";
import productRoutes from "./routes/productRoutes.js";
import reminderRoutes from "./routes/reminderRoutes.js";
import userRoutes from "./routes/userRoutes.js";
import { startReminderScheduler } from "./services/reminderScheduler.js";
import logger from "./utils/logger.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT) || 5000;
const UPLOAD_DIR = process.env.UPLOAD_DIR || "uploads";

// Trust reverse proxy headers (Render / Vercel / Nginx) for rate limiting and Secure cookies
app.set("trust proxy", 1);

// Core security & request parsing middleware
app.use(helmet());
app.use(
  cors({
    origin: (origin, callback) => {
      if (isOriginAllowed(origin)) {
        return callback(null, true);
      }
      return callback(new Error(`Origin '${origin}' is not permitted by CORS policy.`));
    },
    credentials: true,
    allowedHeaders: ["Content-Type", "Authorization", "X-CSRF-Token", "X-XSRF-TOKEN"],
  })
);
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true }));
app.use(sanitizeNoSqlInput);
app.use(cookieParser(process.env.COOKIE_SECRET || undefined));
app.use("/api", csrfProtect);

const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 250,
  standardHeaders: true,
  legacyHeaders: false,
});
app.use("/api", apiLimiter);

// Safe request logging (no sensitive bodies or credentials)
app.use((req, res, next) => {
  res.on("finish", () => {
    logger.info(`${req.method} ${req.originalUrl}`, { statusCode: res.statusCode });
  });
  next();
});

// Static uploads directory
app.use("/uploads", express.static(path.resolve(__dirname, UPLOAD_DIR)));

// Root probe endpoint (prevents Render/platform root health checks from logging 404)
app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    service: "Arogya Guard Backend",
    healthCheck: "/api/health-check",
  });
});

// Health-check endpoint
app.get("/api/health-check", (req, res) => {
  const dbStatus = getDatabaseStatus();
  const { features } = validateEnvironment({ exitOnError: false });

  res.status(200).json({
    success: true,
    status: "ok",
    service: "Arogya Guard Backend",
    environment: process.env.NODE_ENV || "development",
    timestamp: new Date().toISOString(),
    uptimeSeconds: Math.round(process.uptime()),
    database: dbStatus,
    features: {
      aiEnabled: process.env.ENABLE_AI_FEATURES === "true",
      demoMode: process.env.ENABLE_DEMO_MODE === "true",
      ...features,
    },
  });
});

// Primary Phase 4 API routes
app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/fact-check", factCheckRoutes);
app.use("/api/products", productRoutes);
app.use("/api/health", healthRoutes);
app.use("/api/reminders", reminderRoutes);
app.use("/api/challenges", challengeRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/contact", contactRoutes);

// Compatibility route aliases matching Phase 3 frontend service paths
app.use("/api/fact-checker", factCheckRoutes);
app.use("/api/product-checker", productRoutes);
app.get("/api/conditions", getPublishedConditions);
app.get("/api/conditions/:slug", getPublishedConditionBySlugOrId);

// Error handling
app.use(notFoundHandler);
app.use(errorHandler);

const startServer = async () => {
  validateEnvironment({ exitOnError: process.env.NODE_ENV === "production" });
  await connectDB();
  startReminderScheduler();
  app.listen(PORT, () => {
    logger.info(
      `Arogya Guard backend running on http://localhost:${PORT} (${process.env.NODE_ENV || "development"})`
    );
  });
};

if (process.env.NODE_ENV !== "test") {
  startServer();
}

export default app;
