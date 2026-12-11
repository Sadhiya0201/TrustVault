
import express from "express";
import pool from "../db.js";
import requireAuth from "../middleware/requireAuth.js";
import requireAdmin from "../middleware/requireAdmin.js";

const router = express.Router();

router.use(requireAuth, requireAdmin);

// GET /api/admin/overview
router.get("/overview", async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT
        (SELECT COUNT(*) FROM users) AS total_users,
        (SELECT COUNT(*) FROM documents) AS total_documents,
        (SELECT COUNT(*) FROM document_permissions) AS active_shares,
        (
          SELECT COUNT(*)
          FROM audit_logs
          WHERE action = 'revoke'
        ) AS revoked_share_events,
        (SELECT COUNT(*) FROM audit_logs) AS total_audit_entries,
        (SELECT COUNT(*) FROM support_tickets) AS total_tickets,
        (
          SELECT COUNT(*)
          FROM support_tickets
          WHERE status = 'open'
        ) AS open_tickets,
        (
          SELECT COUNT(*)
          FROM support_tickets
          WHERE status = 'in_progress'
        ) AS in_progress_tickets,
        (
          SELECT COUNT(*)
          FROM support_tickets
          WHERE status = 'waiting_for_user'
        ) AS waiting_for_user_tickets,
        (
          SELECT COUNT(*)
          FROM support_tickets
          WHERE status = 'resolved'
        ) AS resolved_tickets,
        (
          SELECT COUNT(*)
          FROM support_tickets
          WHERE status = 'closed'
        ) AS closed_tickets
    `);

    return res.status(200).json({
      status: "success",
      overview: result.rows[0],
    });
  } catch (error) {
    console.error("Admin overview error:", error.message);

    return res.status(500).json({
      status: "error",
      message: "Unable to load administrator overview.",
    });
  }
});

// GET /api/admin/users
router.get("/users", async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT
        id,
        full_name,
        email,
        role,
        created_at
      FROM users
      ORDER BY created_at DESC, id DESC
    `);

    return res.status(200).json({
      status: "success",
      users: result.rows,
    });
  } catch (error) {
    console.error("Admin users error:", error.message);

    return res.status(500).json({
      status: "error",
      message: "Unable to load users.",
    });
  }
});

// GET /api/admin/documents
// Returns document metadata only. Never returns stored file contents.
router.get("/documents", async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT
        d.id,
        d.original_filename,
        d.mime_type,
        d.size_bytes,
        d.created_at,
        d.owner_id,
        u.full_name AS owner_name,
        u.email AS owner_email,
        (
          SELECT COUNT(*)
          FROM document_permissions dp
          WHERE dp.document_id = d.id
        ) AS active_share_count
      FROM documents d
      JOIN users u ON u.id = d.owner_id
      ORDER BY d.created_at DESC, d.id DESC
    `);

    return res.status(200).json({
      status: "success",
      documents: result.rows,
    });
  } catch (error) {
    console.error("Admin documents error:", error.message);

    return res.status(500).json({
      status: "error",
      message: "Unable to load document metadata.",
    });
  }
});

// GET /api/admin/sharing
// Reconstructs sharing history across all users from audit events.
router.get("/sharing", async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT
        al.id AS audit_id,
        al.actor_id,
        actor.full_name AS actor_name,
        actor.email AS actor_email,
        al.action,
        al.document_id,
        al.occurred_at,
        al.details,
        d.original_filename,
        recipient.full_name AS recipient_name,
        recipient.email AS account_email
      FROM audit_logs al
      LEFT JOIN users actor
        ON actor.id = al.actor_id
      LEFT JOIN documents d
        ON d.id = al.document_id
      LEFT JOIN users recipient
        ON recipient.id::text = al.details->>'recipientId'
      WHERE al.action IN ('share', 'revoke')
        AND al.document_id IS NOT NULL
      ORDER BY al.occurred_at ASC, al.id ASC
    `);

    const history = [];
    const activeShares = new Map();

    for (const row of result.rows) {
      const details =
        row.details && typeof row.details === "object"
          ? row.details
          : {};

      const recipientId = String(details.recipientId || "");

      if (!recipientId) {
        continue;
      }

      const documentId = String(row.document_id);
      const key = `${documentId}:${recipientId}`;

      if (row.action === "share") {
        const share = {
          id: String(row.audit_id),
          documentId,
          documentName:
            row.original_filename ||
            details.originalFilename ||
            "Document unavailable",
          ownerId: String(row.actor_id || ""),
          ownerName: row.actor_name || "Unknown user",
          ownerEmail: row.actor_email || "Email unavailable",
          recipientId,
          recipientName: row.recipient_name || "Unknown recipient",
          recipientEmail:
            details.recipientEmail ||
            row.account_email ||
            "Email unavailable",
          permission: details.permission || "view",
          sharedAt: row.occurred_at,
          revokedAt: null,
          status: "active",
        };

        history.push(share);

        if (!activeShares.has(key)) {
          activeShares.set(key, []);
        }

        activeShares.get(key).push(share);
      }

      if (row.action === "revoke") {
        const matchingShares = activeShares.get(key);

        if (matchingShares?.length) {
          const latestShare = matchingShares.pop();

          latestShare.revokedAt = row.occurred_at;
          latestShare.status = "revoked";
        }
      }
    }

    history.sort(
      (a, b) =>
        new Date(b.sharedAt).getTime() -
        new Date(a.sharedAt).getTime()
    );

    return res.status(200).json({
      status: "success",
      count: history.length,
      history,
    });
  } catch (error) {
    console.error("Admin sharing history error:", error.message);

    return res.status(500).json({
      status: "error",
      message: "Unable to load sharing activity.",
    });
  }
});

// GET /api/admin/audit-logs
router.get("/audit-logs", async (req, res) => {
  try {
    const requestedLimit = Number.parseInt(req.query.limit, 10);
    const limit = Number.isInteger(requestedLimit)
      ? Math.min(Math.max(requestedLimit, 1), 200)
      : 100;

    const result = await pool.query(
      `
        SELECT
          al.id,
          al.actor_id,
          actor.full_name AS actor_name,
          actor.email AS actor_email,
          al.action,
          al.document_id,
          d.original_filename AS document_name,
          al.occurred_at,
          al.details,
          al.previous_hash,
          al.entry_hash
        FROM audit_logs al
        LEFT JOIN users actor
          ON actor.id = al.actor_id
        LEFT JOIN documents d
          ON d.id = al.document_id
        ORDER BY al.id DESC
        LIMIT $1
      `,
      [limit]
    );

    return res.status(200).json({
      status: "success",
      auditLogs: result.rows,
    });
  } catch (error) {
    console.error("Admin audit logs error:", error.message);

    return res.status(500).json({
      status: "error",
      message: "Unable to load audit logs.",
    });
  }
});

export default router;
