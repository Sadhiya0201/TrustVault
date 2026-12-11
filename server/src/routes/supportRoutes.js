
import express from "express";
import pool from "../db.js";
import requireAuth from "../middleware/requireAuth.js";
import requireAdmin from "../middleware/requireAdmin.js";
import { appendAudit } from "../services/auditService.js";

const router = express.Router();

const VALID_CATEGORIES = [
  "account",
  "login",
  "upload",
  "document",
  "sharing",
  "security",
  "recovery",
  "other",
];

const VALID_STATUSES = [
  "open",
  "in_progress",
  "waiting_for_user",
  "resolved",
  "closed",
];

function validId(value) {
  return /^[1-9]\d*$/.test(String(value));
}

function isAdmin(req) {
  return req.user?.role === "admin";
}

function canAccessTicket(req, ticket) {
  return (
    isAdmin(req) ||
    String(ticket.user_id) === String(req.user.id)
  );
}

// All support routes require an authenticated account.
router.use(requireAuth);

// GET /api/support/tickets
// Users see their own tickets. Admins see all tickets.
router.get("/tickets", async (req, res) => {
  try {
    const result = isAdmin(req)
      ? await pool.query(
          `SELECT
             t.id,
             t.user_id,
             u.full_name AS user_name,
             u.email AS user_email,
             t.assigned_admin_id,
             t.subject,
             t.category,
             t.description,
             t.status,
             t.created_at,
             t.updated_at
           FROM support_tickets t
           JOIN users u ON u.id = t.user_id
           ORDER BY t.updated_at DESC`
        )
      : await pool.query(
          `SELECT
             id,
             user_id,
             assigned_admin_id,
             subject,
             category,
             description,
             status,
             created_at,
             updated_at
           FROM support_tickets
           WHERE user_id = $1
           ORDER BY updated_at DESC`,
          [req.user.id]
        );

    return res.status(200).json({
      status: "success",
      tickets: result.rows,
    });
  } catch (error) {
    console.error("Support ticket list error:", error.message);

    return res.status(500).json({
      status: "error",
      message: "Unable to retrieve support tickets.",
    });
  }
});

// POST /api/support/tickets
// An authenticated user creates a support ticket.
router.post("/tickets", async (req, res) => {
  const subject =
    typeof req.body?.subject === "string"
      ? req.body.subject.trim()
      : "";

  const category =
    typeof req.body?.category === "string"
      ? req.body.category.trim()
      : "";

  const description =
    typeof req.body?.description === "string"
      ? req.body.description.trim()
      : "";

  if (subject.length < 3 || subject.length > 150) {
    return res.status(400).json({
      status: "error",
      message: "Subject must contain 3 to 150 characters.",
    });
  }

  if (!VALID_CATEGORIES.includes(category)) {
    return res.status(400).json({
      status: "error",
      message: "Select a valid support category.",
    });
  }

  if (description.length < 10 || description.length > 5000) {
    return res.status(400).json({
      status: "error",
      message: "Description must contain 10 to 5000 characters.",
    });
  }

  const client = await pool.connect();
  let transactionStarted = false;

  try {
    await client.query("BEGIN");
    transactionStarted = true;

    const result = await client.query(
      `INSERT INTO support_tickets (
         user_id,
         subject,
         category,
         description
       )
       VALUES ($1, $2, $3, $4)
       RETURNING *`,
      [req.user.id, subject, category, description]
    );

    const ticket = result.rows[0];

    await appendAudit(client, {
      actorId: req.user.id,
      action: "support_ticket_create",
      details: {
        ticketId: String(ticket.id),
        category,
      },
    });

    await client.query("COMMIT");
    transactionStarted = false;

    return res.status(201).json({
      status: "success",
      message: "Support ticket created successfully.",
      ticket,
    });
  } catch (error) {
    if (transactionStarted) {
      try {
        await client.query("ROLLBACK");
      } catch (rollbackError) {
        console.error("Ticket rollback error:", rollbackError.message);
      }
    }

    console.error("Support ticket creation error:", error.message);

    return res.status(500).json({
      status: "error",
      message: "Unable to create support ticket.",
    });
  } finally {
    client.release();
  }
});

// GET /api/support/tickets/:ticketId
// Users can view their own tickets. Admins can view all tickets.
router.get("/tickets/:ticketId", async (req, res) => {
  const { ticketId } = req.params;

  if (!validId(ticketId)) {
    return res.status(400).json({
      status: "error",
      message: "Invalid ticket ID.",
    });
  }

  try {
    const result = await pool.query(
      `SELECT
         t.*,
         u.full_name AS user_name,
         u.email AS user_email
       FROM support_tickets t
       JOIN users u ON u.id = t.user_id
       WHERE t.id = $1
       LIMIT 1`,
      [ticketId]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({
        status: "error",
        message: "Support ticket not found.",
      });
    }

    const ticket = result.rows[0];

    if (!canAccessTicket(req, ticket)) {
      return res.status(403).json({
        status: "error",
        message: "You cannot access this support ticket.",
      });
    }

    const messages = await pool.query(
      `SELECT
         m.id,
         m.ticket_id,
         m.sender_id,
         u.full_name AS sender_name,
         u.role AS sender_role,
         m.message,
         m.created_at
       FROM support_ticket_messages m
       JOIN users u ON u.id = m.sender_id
       WHERE m.ticket_id = $1
       ORDER BY m.created_at ASC, m.id ASC`,
      [ticketId]
    );

    return res.status(200).json({
      status: "success",
      ticket,
      messages: messages.rows,
    });
  } catch (error) {
    console.error("Support ticket detail error:", error.message);

    return res.status(500).json({
      status: "error",
      message: "Unable to retrieve support ticket.",
    });
  }
});

// PATCH /api/support/tickets/:ticketId/status
// Only administrators can change ticket status.
router.patch(
  "/tickets/:ticketId/status",
  requireAdmin,
  async (req, res) => {
    const { ticketId } = req.params;

    const newStatus =
      typeof req.body?.status === "string"
        ? req.body.status.trim()
        : "";

    if (!validId(ticketId)) {
      return res.status(400).json({
        status: "error",
        message: "Invalid ticket ID.",
      });
    }

    if (!VALID_STATUSES.includes(newStatus)) {
      return res.status(400).json({
        status: "error",
        message: "Select a valid support ticket status.",
      });
    }

    const client = await pool.connect();
    let transactionStarted = false;

    try {
      await client.query("BEGIN");
      transactionStarted = true;

      const ticketResult = await client.query(
        `SELECT id, status
         FROM support_tickets
         WHERE id = $1
         FOR UPDATE`,
        [ticketId]
      );

      if (ticketResult.rowCount === 0) {
        await client.query("ROLLBACK");
        transactionStarted = false;

        return res.status(404).json({
          status: "error",
          message: "Support ticket not found.",
        });
      }

      const previousStatus = ticketResult.rows[0].status;

      if (previousStatus === newStatus) {
        await client.query("COMMIT");
        transactionStarted = false;

        return res.status(200).json({
          status: "success",
          message: "Ticket already has this status.",
          ticket: {
            id: ticketId,
            status: newStatus,
          },
        });
      }

      const updateResult = await client.query(
        `UPDATE support_tickets
         SET status = $1,
             updated_at = CURRENT_TIMESTAMP
         WHERE id = $2
         RETURNING id, status, updated_at`,
        [newStatus, ticketId]
      );

      await appendAudit(client, {
        actorId: req.user.id,
        action: "support_ticket_status_update",
        details: {
          ticketId: String(ticketId),
          previousStatus,
          newStatus,
        },
      });

      await client.query("COMMIT");
      transactionStarted = false;

      return res.status(200).json({
        status: "success",
        message: "Support ticket status updated successfully.",
        ticket: updateResult.rows[0],
      });
    } catch (error) {
      if (transactionStarted) {
        try {
          await client.query("ROLLBACK");
        } catch (rollbackError) {
          console.error("Ticket status rollback error:", rollbackError.message);
        }
      }

      console.error("Support ticket status update error:", error.message);

      return res.status(500).json({
        status: "error",
        message: "Unable to update support ticket status.",
      });
    } finally {
      client.release();
    }
  }
);

// POST /api/support/tickets/:ticketId/messages
// Ticket owner and administrators can reply.
router.post("/tickets/:ticketId/messages", async (req, res) => {
  const { ticketId } = req.params;

  const message =
    typeof req.body?.message === "string"
      ? req.body.message.trim()
      : "";

  if (!validId(ticketId)) {
    return res.status(400).json({
      status: "error",
      message: "Invalid ticket ID.",
    });
  }

  if (message.length < 1 || message.length > 5000) {
    return res.status(400).json({
      status: "error",
      message: "Message must contain 1 to 5000 characters.",
    });
  }

  const client = await pool.connect();
  let transactionStarted = false;

  try {
    await client.query("BEGIN");
    transactionStarted = true;

    const ticketResult = await client.query(
      `SELECT id, user_id, status
       FROM support_tickets
       WHERE id = $1
       FOR UPDATE`,
      [ticketId]
    );

    if (ticketResult.rowCount === 0) {
      await client.query("ROLLBACK");
      transactionStarted = false;

      return res.status(404).json({
        status: "error",
        message: "Support ticket not found.",
      });
    }

    const ticket = ticketResult.rows[0];

    if (!canAccessTicket(req, ticket)) {
      await client.query("ROLLBACK");
      transactionStarted = false;

      return res.status(403).json({
        status: "error",
        message: "You cannot reply to this support ticket.",
      });
    }

    if (ticket.status === "closed") {
      await client.query("ROLLBACK");
      transactionStarted = false;

      return res.status(409).json({
        status: "error",
        message: "This ticket is closed.",
      });
    }

    const result = await client.query(
      `INSERT INTO support_ticket_messages (
         ticket_id,
         sender_id,
         message
       )
       VALUES ($1, $2, $3)
       RETURNING id, ticket_id, sender_id, message, created_at`,
      [ticketId, req.user.id, message]
    );

    await client.query(
      `UPDATE support_tickets
       SET updated_at = CURRENT_TIMESTAMP
       WHERE id = $1`,
      [ticketId]
    );

    await appendAudit(client, {
      actorId: req.user.id,
      action: "support_message",
      details: {
        ticketId: String(ticketId),
        messageId: String(result.rows[0].id),
      },
    });

    await client.query("COMMIT");
    transactionStarted = false;

    return res.status(201).json({
      status: "success",
      message: "Reply added successfully.",
      reply: result.rows[0],
    });
  } catch (error) {
    if (transactionStarted) {
      try {
        await client.query("ROLLBACK");
      } catch (rollbackError) {
        console.error("Message rollback error:", rollbackError.message);
      }
    }

    console.error("Support message error:", error.message);

    return res.status(500).json({
      status: "error",
      message: "Unable to add support reply.",
    });
  } finally {
    client.release();
  }
});

export default router;
