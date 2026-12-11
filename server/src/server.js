
import express from "express";
import dotenv from "dotenv";
import helmet from "helmet";
import { rateLimit, ipKeyGenerator } from "express-rate-limit";
import cors from "cors";
import session from "express-session";
import connectPgSimple from "connect-pg-simple";

import pool from "./db.js";
import authRoutes from "./routes/authRoutes.js";
import uploadRoutes from "./routes/uploadRoutes.js";
import documentRoutes from "./routes/documentRoutes.js";
import sharingActivityRoutes from "./routes/sharingActivityRoutes.js";
import supportRoutes from "./routes/supportRoutes.js";
import adminRoutes from "./routes/adminRoutes.js";

dotenv.config();

if (!process.env.SESSION_SECRET) {
  throw new Error("SESSION_SECRET is missing from the environment variables.");
}

const app = express();
const PgSession = connectPgSimple(session);

// Trust Render's reverse proxy for secure production cookies.
app.set("trust proxy", 1);

app.use(helmet());

app.use(
  cors({
    origin: "http://localhost:5173",
    credentials: true,
  })
);

app.use(express.json({ limit: "10kb" }));

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  keyGenerator: (req) => {
    const email =
      typeof req.body?.email === "string"
        ? req.body.email.trim().toLowerCase()
        : "";

    if (email) {
      return `login-email:${email}`;
    }

    return `login-ip:${ipKeyGenerator(req.ip)}`;
  },
  message: {
    status: "error",
    message:
      "Too many login attempts for this email address. Please try again after 15 minutes.",
  },
});

app.use(
  session({
    store: new PgSession({
      pool,
      tableName: "session",
      createTableIfMissing: false,
    }),
    name: "trustvault.sid",
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 1000 * 60 * 60,
    },
  })
);

app.get("/api/health", (req, res) => {
  return res.status(200).json({
    status: "success",
    message: "TrustVault API is running",
  });
});

// Verify the database connection.
app.get("/api/health/database", async (req, res) => {
  try {
    await pool.query("SELECT 1");

    return res.status(200).json({
      status: "success",
      message: "TrustVault database connection is working",
    });
  } catch (error) {
    console.error("Database health check failed:", error.message);

    return res.status(503).json({
      status: "error",
      message: "Database connection failed",
    });
  }
});

app.post("/api/auth/login", loginLimiter);

app.use("/api/auth", authRoutes);
app.use("/api/documents", documentRoutes);
app.use("/api/documents", uploadRoutes);
app.use("/api/sharing-activity", sharingActivityRoutes);
app.use("/api/support", supportRoutes);
app.use("/api/admin", adminRoutes);

const PORT = Number(process.env.PORT) || 5000;

app.listen(PORT, () => {
  console.log(`TrustVault server running on port ${PORT}`);
});
