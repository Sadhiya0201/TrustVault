
import express from "express";
import bcrypt from "bcrypt";

import pool from "../db.js";
import { recordAudit } from "../services/auditService.js";

const router = express.Router();

// ------------------------------------
// User registration
// ------------------------------------

router.post("/register", async (req, res) => {
  try {
    const { fullName, email, password } = req.body ?? {};

    // 1. Validate required fields
    if (!fullName || !email || !password) {
      return res.status(400).json({
        status: "error",
        message: "Name, email and password are required",
      });
    }

    // 2. Validate input types
    if (
      typeof fullName !== "string" ||
      typeof email !== "string" ||
      typeof password !== "string"
    ) {
      return res.status(400).json({
        status: "error",
        message: "Invalid input format",
      });
    }

    const cleanName = fullName.trim();
    const cleanEmail = email.trim().toLowerCase();

    // 3. Validate name
    if (cleanName.length < 2 || cleanName.length > 100) {
      return res.status(400).json({
        status: "error",
        message: "Name must contain between 2 and 100 characters",
      });
    }

    // 4. Validate email
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailPattern.test(cleanEmail) || cleanEmail.length > 255) {
      return res.status(400).json({
        status: "error",
        message: "Please provide a valid email address",
      });
    }

    // 5. Validate password
    // Bcrypt supports a maximum input length of 72 bytes.
    const passwordBytes = Buffer.byteLength(password, "utf8");

    if (password.length < 12 || passwordBytes > 72) {
      return res.status(400).json({
        status: "error",
        message:
          "Password must contain at least 12 characters and no more than 72 UTF-8 bytes",
      });
    }

    // 6. Check whether the email already exists
    const existingUser = await pool.query(
      "SELECT id FROM users WHERE LOWER(email) = $1",
      [cleanEmail]
    );

    if (existingUser.rowCount > 0) {
      return res.status(409).json({
        status: "error",
        message: "An account with this email already exists",
      });
    }

    // 7. Hash the password
    const passwordHash = await bcrypt.hash(password, 12);

    // 8. Insert the new user
    const result = await pool.query(
      `INSERT INTO users (full_name, email, password_hash)
       VALUES ($1, $2, $3)
       RETURNING id, full_name, email, role, created_at`,
      [cleanName, cleanEmail, passwordHash]
    );

    const user = result.rows[0];

    // 9. Create a new server-side session
    req.session.regenerate((sessionError) => {
      if (sessionError) {
        console.error(
          "Session regeneration error:",
          sessionError.message
        );

        return res.status(500).json({
          status: "error",
          message:
            "Account created, but login could not be completed. Please log in.",
        });
      }

      req.session.userId = user.id;
      req.session.role = user.role;

      // 10. Save session before responding
      req.session.save((saveError) => {
        if (saveError) {
          console.error("Session save error:", saveError.message);

          return res.status(500).json({
            status: "error",
            message:
              "Account created, but login could not be completed. Please log in.",
          });
        }

        return res.status(201).json({
          status: "success",
          message: "Account created successfully",
          user,
        });
      });
    });
  } catch (error) {
    console.error("Registration error:", error.message);

    // Handle concurrent duplicate registration safely
    if (error.code === "23505") {
      return res.status(409).json({
        status: "error",
        message: "An account with this email already exists",
      });
    }

    return res.status(500).json({
      status: "error",
      message: "An unexpected error occurred during registration",
    });
  }
});

// ------------------------------------
// User login
// ------------------------------------

router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body ?? {};

    // 1. Validate input
    if (
      typeof email !== "string" ||
      typeof password !== "string" ||
      !email.trim() ||
      !password
    ) {
      return res.status(400).json({
        status: "error",
        message: "Email and password are required",
      });
    }

    const cleanEmail = email.trim().toLowerCase();

    // 2. Find the account
    const result = await pool.query(
      `SELECT id, full_name, email, password_hash, role, created_at
       FROM users
       WHERE LOWER(email) = $1`,
      [cleanEmail]
    );

    // Use the same message for unknown email and wrong password
    if (result.rowCount === 0) {
      return res.status(401).json({
        status: "error",
        message: "Invalid email or password",
      });
    }

    const user = result.rows[0];

    // 3. Verify the password
    const passwordMatches = await bcrypt.compare(
      password,
      user.password_hash
    );

    if (!passwordMatches) {
      return res.status(401).json({
        status: "error",
        message: "Invalid email or password",
      });
    }

    // 4. Regenerate session to prevent session fixation
    req.session.regenerate((sessionError) => {
      if (sessionError) {
        console.error("Login session error:", sessionError.message);

        return res.status(500).json({
          status: "error",
          message: "Unable to complete login",
        });
      }

      req.session.userId = user.id;
      req.session.role = user.role;

      // 5. Save session before recording the successful login
      req.session.save(async (saveError) => {
        if (saveError) {
          console.error(
            "Login session save error:",
            saveError.message
          );

          return res.status(500).json({
            status: "error",
            message: "Unable to complete login",
          });
        }

        try {
          // 6. Record the successful login
          await recordAudit({
            actorId: user.id,
            action: "login",
            details: {
              method: "password",
            },
          });
        } catch (auditError) {
          console.error("Login audit error:", auditError.message);

          // Do not leave the user logged in without an audit record
          return req.session.destroy((destroyError) => {
            if (destroyError) {
              console.error(
                "Session cleanup error:",
                destroyError.message
              );
            }

            res.clearCookie("trustvault.sid", {
              httpOnly: true,
              secure: process.env.NODE_ENV === "production",
              sameSite: "lax",
              path: "/",
            });

            return res.status(500).json({
              status: "error",
              message: "Unable to complete login securely",
            });
          });
        }

        // Never return the password hash
        const { password_hash, ...safeUser } = user;

        return res.status(200).json({
          status: "success",
          message: "Login successful",
          user: safeUser,
        });
      });
    });
  } catch (error) {
    console.error("Login error:", error.message);

    return res.status(500).json({
      status: "error",
      message: "An unexpected error occurred during login",
    });
  }
});

// ------------------------------------
// User logout
// ------------------------------------

router.post("/logout", (req, res) => {
  req.session.destroy((error) => {
    if (error) {
      console.error("Logout error:", error.message);

      return res.status(500).json({
        status: "error",
        message: "Unable to complete logout",
      });
    }

    res.clearCookie("trustvault.sid", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
    });

    return res.status(200).json({
      status: "success",
      message: "Logout successful",
    });
  });
});

// ------------------------------------
// Get currently authenticated user
// ------------------------------------

router.get("/me", async (req, res) => {
  try {
    // 1. Check whether a user ID exists in the session
    if (!req.session.userId) {
      return res.status(401).json({
        status: "error",
        message: "Authentication required",
      });
    }

    // 2. Retrieve the user from the database
    const result = await pool.query(
      `SELECT id, full_name, email, role, created_at
       FROM users
       WHERE id = $1`,
      [req.session.userId]
    );

    if (result.rowCount === 0) {
      return res.status(401).json({
        status: "error",
        message: "User account not found",
      });
    }

    return res.status(200).json({
      status: "success",
      user: result.rows[0],
    });
  } catch (error) {
    console.error("Get current user error:", error.message);

    return res.status(500).json({
      status: "error",
      message: "Unable to retrieve user information",
    });
  }
});

export default router;
