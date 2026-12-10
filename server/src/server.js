
import express from "express";
import dotenv from "dotenv";
import helmet from "helmet";
import { rateLimit } from "express-rate-limit";
import cors from "cors";
import session from "express-session";
import connectPgSimple from "connect-pg-simple";

import pool from "./db.js";
import authRoutes from "./routes/authRoutes.js";
import uploadRoutes from "./routes/uploadRoutes.js";
import documentRoutes from "./routes/documentRoutes.js";

dotenv.config();

// Validate required environment variables.
if (!process.env.SESSION_SECRET) {
  throw new Error(
    "SESSION_SECRET is missing from the environment variables."
  );
}

const app = express();
const PgSession = connectPgSimple(session);

// 1. Security headers.
app.use(helmet());

// 2. Frontend communication.
app.use(
  cors({
    origin: "http://localhost:5173",
    credentials: true,
  })
);

// 3. Parse JSON request bodies.
app.use(express.json({ limit: "10kb" }));

// 4. Login rate limiter.
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: {
    status: "error",
    message: "Too many login attempts. Please try again later.",
  },
});

// 5. PostgreSQL-backed session storage.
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

// 6. Health-check route.
app.get("/api/health", (req, res) => {
  res.status(200).json({
    status: "success",
    message: "TrustVault API is running",
  });
});

// 7. Apply rate limiting to login POST requests.
app.post("/api/auth/login", loginLimiter);

// 8. Authentication routes.
app.use("/api/auth", authRoutes);

// 9. Private document routes.
app.use("/api/documents", documentRoutes);
app.use("/api/documents", uploadRoutes);

// 10. Start the server.
const PORT = Number(process.env.PORT) || 5000;

app.listen(PORT, () => {
  console.log(`TrustVault server running on port ${PORT}`);
});
