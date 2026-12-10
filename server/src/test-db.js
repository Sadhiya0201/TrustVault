
import pool from "./db.js";

try {
  const result = await pool.query(`
    SELECT
      current_database() AS database_name,
      current_user AS database_user,
      version() AS database_version
  `);

  console.log("Database connection successful!");
  console.log("Database:", result.rows[0].database_name);
  console.log("User:", result.rows[0].database_user);
  console.log("Version:", result.rows[0].database_version);
} catch (error) {
  console.error("Database connection failed:", error.message);
  process.exitCode = 1;
} finally {
  await pool.end();
}
