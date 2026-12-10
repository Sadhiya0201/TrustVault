import pool from "../db.js";

export default async function requireAuth(req, res, next) {
  const userId = req.session?.userId;

  // Reject requests without an authenticated session.
  if (
    userId === undefined ||
    userId === null ||
    !/^[1-9]\d*$/.test(String(userId))
  ) {
    return res.status(401).json({
      status: "error",
      message: "Authentication required. Please log in.",
    });
  }

  try {
    // Verify the account and retrieve its current role.
    const result = await pool.query(
      `
      SELECT id, full_name, email, role
      FROM users
      WHERE id = $1
      LIMIT 1
      `,
      [userId]
    );

    if (result.rowCount === 0) {
      return req.session.destroy((sessionError) => {
        res.clearCookie("trustvault.sid", {
          httpOnly: true,
          secure: process.env.NODE_ENV === "production",
          sameSite: "lax",
          path: "/",
        });

        if (sessionError) {
          console.error(
            "Invalid session cleanup error:",
            sessionError.message
          );
        }

        return res.status(401).json({
          status: "error",
          message: "Account not found. Please log in again.",
        });
      });
    }

    // Use database-verified information, not session role data.
    req.user = result.rows[0];

    return next();
  } catch (error) {
    console.error(
      "Authentication verification error:",
      error.message
    );

    return res.status(500).json({
      status: "error",
      message: "Unable to verify authentication.",
    });
  }
}
