
import express from "express";

import pool from "../db.js";
import requireAuth from "../middleware/requireAuth.js";

const router = express.Router();

// Return the authenticated owner's complete sharing history.
router.get("/", requireAuth, async (req, res) => {
  try {
    const result = await pool.query(
      `
      SELECT
        al.id AS audit_id,
        al.action,
        al.document_id,
        al.occurred_at,
        al.details,
        d.original_filename,
        recipient.full_name AS recipient_name,
        recipient.email AS account_email
      FROM audit_logs al
      LEFT JOIN documents d
        ON d.id = al.document_id
      LEFT JOIN users recipient
        ON recipient.id::text = al.details->>'recipientId'
      WHERE al.actor_id = $1
        AND al.action IN ('share', 'revoke', 'delete')
        AND al.document_id IS NOT NULL
      ORDER BY al.occurred_at ASC, al.id ASC
      `,
      [req.user.id]
    );

    const history = [];
    const activeShares = new Map();

    for (const row of result.rows) {
      const details =
        row.details && typeof row.details === "object"
          ? row.details
          : {};

      const documentId = String(row.document_id);

      // A document deletion revokes every active share
      // belonging to that document.
      if (row.action === "delete") {
        for (const [key, shares] of activeShares.entries()) {
          if (key.startsWith(`${documentId}:`)) {
            while (shares.length > 0) {
              const share = shares.pop();

              if (share.status === "active") {
                share.revokedAt = row.occurred_at;
                share.status = "revoked";
              }
            }
          }
        }

        continue;
      }

      const recipientId = String(details.recipientId || "");

      if (!recipientId) {
        continue;
      }

      const key = `${documentId}:${recipientId}`;

      if (row.action === "share") {
        const share = {
          id: String(row.audit_id),
          documentId,
          documentName:
            row.original_filename ||
            details.originalFilename ||
            "Document unavailable",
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
    console.error("Sharing activity retrieval failed:", error.message);

    return res.status(500).json({
      status: "error",
      message: "Unable to retrieve sharing activity.",
    });
  }
});

export default router;
