
import { useCallback, useEffect, useState } from "react";
import {
  ShieldCheck,
  LayoutDashboard,
  Users,
  Files,
  Share2,
  ClipboardList,
  LifeBuoy,
  LogOut,
  Menu,
  X,
  RefreshCw,
  Search,
  FileText,
  Image as ImageIcon,
  Activity,
  ShieldAlert,
  CheckCircle2,
  Clock,
  MessageCircle,
  Send,
  ChevronRight,
  ArrowLeft,
  UserRound,
  CalendarDays,
  HardDrive,
  LockKeyhole,
} from "lucide-react";
import "./AdminDashboard.css";

const API = "http://localhost:5000/api";

async function adminRequest(endpoint, options = {}) {
  const response = await fetch(`${API}${endpoint}`, {
    credentials: "include",
    ...options,
  });

  const contentType = response.headers.get("content-type") || "";

  if (!response.ok) {
    let message = "Something went wrong. Please try again.";

    if (contentType.includes("application/json")) {
      const data = await response.json();
      message = data.message || message;
    }

    throw new Error(message);
  }

  if (contentType.includes("application/json")) {
    return response.json();
  }

  return response;
}

function formatDate(value) {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "—";

  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function formatDateTime(value) {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "—";

  return date.toLocaleString("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

function formatSize(bytes) {
  const size = Number(bytes) || 0;

  if (size < 1024) return `${size} B`;
  if (size < 1024 * 1024) return `${(size / 1024).toFixed(1)} KB`;

  return `${(size / (1024 * 1024)).toFixed(2)} MB`;
}

function readable(value) {
  if (!value) return "—";

  return String(value)
    .replaceAll("_", " ")
    .replace(/\b\w/g, (character) => character.toUpperCase());
}

function StatusBadge({ status }) {
  const value = String(status || "unknown").toLowerCase();

  let className = "admin-status-neutral";

  if (["active", "resolved", "closed", "admin"].includes(value)) {
    className = "admin-status-success";
  } else if (
    ["open", "in_progress", "waiting_for_user", "user"].includes(value)
  ) {
    className = "admin-status-warning";
  } else if (["revoked"].includes(value)) {
    className = "admin-status-danger";
  }

  return (
    <span className={`admin-status ${className}`}>
      {readable(value)}
    </span>
  );
}

function StatCard({ icon: Icon, label, value, description, color }) {
  return (
    <article className="admin-stat-card">
      <div className={`admin-stat-icon admin-stat-${color}`}>
        <Icon size={21} />
      </div>

      <div className="admin-stat-content">
        <span>{label}</span>
        <strong>{value ?? 0}</strong>
        {description && <small>{description}</small>}
      </div>
    </article>
  );
}

function EmptyState({ icon: Icon = Files, title, description }) {
  return (
    <div className="admin-empty">
      <div className="admin-empty-icon">
        <Icon size={27} />
      </div>
      <h3>{title}</h3>
      <p>{description}</p>
    </div>
  );
}

function LoadingState({ text = "Loading information..." }) {
  return (
    <div className="admin-loading">
      <div className="admin-spinner" />
      <span>{text}</span>
    </div>
  );
}

function AdminDashboard({ user, onLogout }) {
  const [activePage, setActivePage] = useState("overview");
  const [mobileMenu, setMobileMenu] = useState(false);

  const [overview, setOverview] = useState(null);
  const [users, setUsers] = useState([]);
  const [documents, setDocuments] = useState([]);
  const [shares, setShares] = useState([]);
  const [auditLogs, setAuditLogs] = useState([]);
  const [tickets, setTickets] = useState([]);

  const [selectedTicket, setSelectedTicket] = useState(null);
  const [messages, setMessages] = useState([]);
  const [reply, setReply] = useState("");
  const [ticketStatus, setTicketStatus] = useState("open");

  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const navigation = [
    {
      id: "overview",
      label: "Overview",
      icon: LayoutDashboard,
    },
    {
      id: "users",
      label: "Users",
      icon: Users,
    },
    {
      id: "documents",
      label: "Documents",
      icon: Files,
    },
    {
      id: "sharing",
      label: "Sharing",
      icon: Share2,
    },
    {
      id: "audit",
      label: "Audit Logs",
      icon: ClipboardList,
    },
    {
      id: "support",
      label: "Support",
      icon: LifeBuoy,
    },
  ];

  const pageTitles = {
    overview: "Administrator Overview",
    users: "User Management",
    documents: "Document Management",
    sharing: "Sharing Monitor",
    audit: "Audit Logs",
    support: "Support Center",
  };

  const showNotice = useCallback((message) => {
    setNotice(message);
    setError("");
  }, []);

  const loadPage = useCallback(async (page = activePage) => {
    setLoading(true);
    setError("");

    try {
      if (page === "overview") {
        const data = await adminRequest("/admin/overview");
        setOverview(data.overview || data);
      }

      if (page === "users") {
        const data = await adminRequest("/admin/users");
        setUsers(data.users || []);
      }

      if (page === "documents") {
        const data = await adminRequest("/admin/documents");
        setDocuments(data.documents || []);
      }

      if (page === "sharing") {
        const data = await adminRequest("/admin/sharing");
        setShares(data.history || data.shares || []);
      }

      if (page === "audit") {
        const data = await adminRequest("/admin/audit-logs");
        setAuditLogs(data.logs || data.auditLogs || []);
      }

      if (page === "support") {
        const data = await adminRequest("/support/tickets");
        setTickets(data.tickets || []);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [activePage]);

  useEffect(() => {
    loadPage(activePage);
  }, [activePage, loadPage]);

  function changePage(page) {
    setActivePage(page);
    setSearch("");
    setSelectedTicket(null);
    setMessages([]);
    setMobileMenu(false);
    setNotice("");
    setError("");
  }

  async function openTicket(ticket) {
    setSelectedTicket(ticket);
    setTicketStatus(ticket.status || "open");
    setMessages([]);
    setLoading(true);
    setError("");

    try {
      const data = await adminRequest(`/support/tickets/${ticket.id}`);

      const ticketData = data.ticket || ticket;

      setSelectedTicket(ticketData);
      setTicketStatus(ticketData.status || "open");
      setMessages(data.messages || data.ticket?.messages || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function refreshTicket() {
    if (!selectedTicket) return;

    try {
      const data = await adminRequest(
        `/support/tickets/${selectedTicket.id}`
      );

      if (data.ticket) {
        setSelectedTicket(data.ticket);
        setTicketStatus(data.ticket.status || "open");
      }

      setMessages(data.messages || data.ticket?.messages || []);
    } catch (err) {
      setError(err.message);
    }
  }

  async function sendReply(event) {
    event.preventDefault();

    if (!selectedTicket || !reply.trim()) return;

    setBusy(true);
    setError("");
    setNotice("");

    try {
      await adminRequest(
        `/support/tickets/${selectedTicket.id}/messages`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            message: reply.trim(),
          }),
        }
      );

      setReply("");
      await refreshTicket();
      await loadPage("support");

      showNotice("Administrator reply sent successfully.");
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function updateTicketStatus(event) {
    event.preventDefault();

    if (!selectedTicket) return;

    setBusy(true);
    setError("");
    setNotice("");

    try {
      await adminRequest(
        `/support/tickets/${selectedTicket.id}/status`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            status: ticketStatus,
          }),
        }
      );

      await refreshTicket();
      await loadPage("support");

      showNotice("Support ticket status updated.");
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  const filteredUsers = users.filter((item) => {
    const term = search.toLowerCase();

    return (
      `${item.full_name || ""} ${item.email || ""} ${item.role || ""}`
        .toLowerCase()
        .includes(term)
    );
  });

  const filteredDocuments = documents.filter((item) => {
    const term = search.toLowerCase();

    return (
      `${item.original_filename || ""} ${item.owner_name || ""} ${item.owner_email || ""} ${item.mime_type || ""}`
        .toLowerCase()
        .includes(term)
    );
  });

  const filteredShares = shares.filter((item) => {
    const term = search.toLowerCase();

    return (
      `${item.documentName || ""} ${item.ownerName || ""} ${item.ownerEmail || ""} ${item.recipientName || ""} ${item.recipientEmail || ""} ${item.permission || ""} ${item.status || ""}`
        .toLowerCase()
        .includes(term)
    );
  });

  const filteredLogs = auditLogs.filter((item) => {
    const term = search.toLowerCase();

    return (
      `${item.actor_name || ""} ${item.actor_email || ""} ${item.action || ""} ${item.document_name || ""} ${JSON.stringify(item.details || {})}`
        .toLowerCase()
        .includes(term)
    );
  });

  const filteredTickets = tickets.filter((item) => {
    const term = search.toLowerCase();

    return (
      `${item.subject || ""} ${item.category || ""} ${item.status || ""} ${item.user_name || ""} ${item.user_email || ""}`
        .toLowerCase()
        .includes(term)
    );
  });

  const activeTicketCount = tickets.filter(
    (ticket) => !["resolved", "closed"].includes(ticket.status)
  ).length;

  function renderSearch(placeholder = "Search records...") {
    return (
      <div className="admin-search">
        <Search size={18} />
        <input
          type="search"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder={placeholder}
        />
      </div>
    );
  }

  function renderOverview() {
    if (!overview) {
      return (
        <EmptyState
          icon={Activity}
          title="Overview unavailable"
          description="The administrator statistics could not be loaded."
        />
      );
    }

    const stats = [
      {
        label: "Registered users",
        value: overview.total_users,
        description: "Accounts in TrustVault",
        icon: Users,
        color: "blue",
      },
      {
        label: "Total documents",
        value: overview.total_documents,
        description: "Stored document records",
        icon: Files,
        color: "purple",
      },
      {
        label: "Active shares",
        value: overview.active_shares,
        description: "Current sharing permissions",
        icon: Share2,
        color: "green",
      },
      {
        label: "Revocation events",
        value: overview.revoked_share_events,
        description: "Recorded access revocations",
        icon: ShieldAlert,
        color: "orange",
      },
      {
        label: "Support tickets",
        value: overview.total_tickets,
        description: "All submitted requests",
        icon: LifeBuoy,
        color: "blue",
      },
      {
        label: "Audit entries",
        value: overview.total_audit_entries,
        description: "Recorded security events",
        icon: ClipboardList,
        color: "purple",
      },
    ];

    return (
      <>
        <div className="admin-section-intro">
          <div>
            <h2>System Overview</h2>
            <p>
              Monitor TrustVault accounts, documents, sharing activity and
              support operations.
            </p>
          </div>
        </div>

        <div className="admin-stats-grid">
          {stats.map((stat) => (
            <StatCard key={stat.label} {...stat} />
          ))}
        </div>

        <div className="admin-overview-grid">
          <section className="admin-panel">
            <div className="admin-panel-heading">
              <div>
                <h3>Support Summary</h3>
                <p>Current support ticket distribution.</p>
              </div>
              <LifeBuoy size={21} />
            </div>

            <div className="admin-summary-list">
              <div>
                <span>Open tickets</span>
                <strong>{overview.open_tickets ?? 0}</strong>
              </div>
              <div>
                <span>In progress</span>
                <strong>{overview.in_progress_tickets ?? 0}</strong>
              </div>
              <div>
                <span>Waiting for user</span>
                <strong>{overview.waiting_for_user_tickets ?? 0}</strong>
              </div>
              <div>
                <span>Resolved</span>
                <strong>{overview.resolved_tickets ?? 0}</strong>
              </div>
              <div>
                <span>Closed</span>
                <strong>{overview.closed_tickets ?? 0}</strong>
              </div>
            </div>

            <button
              className="admin-text-button"
              onClick={() => changePage("support")}
            >
              Manage support tickets
              <ChevronRight size={16} />
            </button>
          </section>

          <section className="admin-panel admin-security-panel">
            <div className="admin-panel-heading">
              <div>
                <h3>Administrator Access</h3>
                <p>Current administrator session.</p>
              </div>
              <ShieldCheck size={22} />
            </div>

            <div className="admin-identity">
              <div className="admin-identity-icon">
                <UserRound size={25} />
              </div>
              <div>
                <strong>{user.full_name}</strong>
                <span>{user.email}</span>
              </div>
            </div>

            <div className="admin-security-details">
              <div>
                <LockKeyhole size={17} />
                <span>Role-based administrator access</span>
              </div>
              <div>
                <CheckCircle2 size={17} />
                <span>Authenticated session</span>
              </div>
              <div>
                <Activity size={17} />
                <span>Audit monitoring enabled</span>
              </div>
            </div>
          </section>
        </div>
      </>
    );
  }

  function renderUsers() {
    return (
      <section className="admin-panel">
        <div className="admin-panel-heading admin-table-heading">
          <div>
            <h2>Registered Users</h2>
            <p>Review registered accounts and their assigned roles.</p>
          </div>
          <span className="admin-record-count">{filteredUsers.length} users</span>
        </div>

        {renderSearch("Search name, email or role...")}

        {filteredUsers.length === 0 ? (
          <EmptyState
            icon={Users}
            title="No users found"
            description="There are no matching registered accounts."
          />
        ) : (
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>User</th>
                  <th>Email address</th>
                  <th>Role</th>
                  <th>Registered</th>
                </tr>
              </thead>
              <tbody>
                {filteredUsers.map((item) => (
                  <tr key={item.id}>
                    <td>
                      <div className="admin-user-cell">
                        <div className="admin-table-avatar">
                          {(item.full_name || "U").charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <strong>{item.full_name || "Unknown user"}</strong>
                          <small>Account #{item.id}</small>
                        </div>
                      </div>
                    </td>
                    <td>{item.email}</td>
                    <td>
                      <StatusBadge status={item.role} />
                    </td>
                    <td>{formatDate(item.created_at)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    );
  }

  function renderDocuments() {
    return (
      <section className="admin-panel">
        <div className="admin-panel-heading admin-table-heading">
          <div>
            <h2>Document Registry</h2>
            <p>
              Inspect document metadata and ownership. Private file contents
              are not accessible from this dashboard.
            </p>
          </div>
          <span className="admin-record-count">
            {filteredDocuments.length} documents
          </span>
        </div>

        {renderSearch("Search filename, owner or file type...")}

        {filteredDocuments.length === 0 ? (
          <EmptyState
            icon={Files}
            title="No documents found"
            description="No matching document records are available."
          />
        ) : (
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Document</th>
                  <th>Owner</th>
                  <th>File type</th>
                  <th>Size</th>
                  <th>Shares</th>
                  <th>Uploaded</th>
                </tr>
              </thead>
              <tbody>
                {filteredDocuments.map((item) => {
                  const isImage = item.mime_type?.startsWith("image/");
                  const Icon = isImage ? ImageIcon : FileText;

                  return (
                    <tr key={item.id}>
                      <td>
                        <div className="admin-document-cell">
                          <div className="admin-document-icon">
                            <Icon size={19} />
                          </div>
                          <div>
                            <strong>{item.original_filename}</strong>
                            <small>Document #{item.id}</small>
                          </div>
                        </div>
                      </td>
                      <td>
                        <div>{item.owner_name || "Unknown"}</div>
                        <small>{item.owner_email || "—"}</small>
                      </td>
                      <td>{item.mime_type || "—"}</td>
                      <td>{formatSize(item.size_bytes)}</td>
                      <td>
                        <span className="admin-count-pill">
                          {item.active_share_count ?? 0}
                        </span>
                      </td>
                      <td>{formatDate(item.created_at)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        <div className="admin-privacy-note">
          <LockKeyhole size={17} />
          Administrator document monitoring is metadata-only. File contents,
          storage keys and download actions are not exposed here.
        </div>
      </section>
    );
  }

  function renderSharing() {
    return (
      <section className="admin-panel">
        <div className="admin-panel-heading admin-table-heading">
          <div>
            <h2>Global Sharing Monitor</h2>
            <p>
              Review document owners, recipients, permissions and access
              revocation history.
            </p>
          </div>
          <span className="admin-record-count">
            {filteredShares.length} records
          </span>
        </div>

        {renderSearch("Search document, owner or recipient...")}

        {filteredShares.length === 0 ? (
          <EmptyState
            icon={Share2}
            title="No sharing records"
            description="Sharing activity will appear here when users share documents."
          />
        ) : (
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Document</th>
                  <th>Owner</th>
                  <th>Recipient</th>
                  <th>Permission</th>
                  <th>Shared on</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {filteredShares.map((item) => (
                  <tr key={item.id}>
                    <td>
                      <strong>{item.documentName || "Unknown document"}</strong>
                    </td>
                    <td>
                      <div>{item.ownerName || "Unknown"}</div>
                      <small>{item.ownerEmail || "—"}</small>
                    </td>
                    <td>
                      <div>{item.recipientName || "Unknown"}</div>
                      <small>{item.recipientEmail || "—"}</small>
                    </td>
                    <td>
                      {readable(item.permission)}
                    </td>
                    <td>{formatDateTime(item.sharedAt)}</td>
                    <td>
                      <StatusBadge status={item.status} />
                      {item.revokedAt && (
                        <small className="admin-revoked-date">
                          Revoked {formatDate(item.revokedAt)}
                        </small>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div className="admin-privacy-note">
          <ShieldCheck size={17} />
          This section is for monitoring. It does not provide administrator
          controls to create or revoke user shares.
        </div>
      </section>
    );
  }

  function renderAuditLogs() {
    return (
      <section className="admin-panel">
        <div className="admin-panel-heading admin-table-heading">
          <div>
            <h2>Security Audit Trail</h2>
            <p>
              Review recorded actions, actors, timestamps and related
              document metadata.
            </p>
          </div>
          <span className="admin-record-count">
            {filteredLogs.length} entries
          </span>
        </div>

        {renderSearch("Search actor, action or document...")}

        {filteredLogs.length === 0 ? (
          <EmptyState
            icon={ClipboardList}
            title="No audit entries found"
            description="Recorded system events will appear here."
          />
        ) : (
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Event</th>
                  <th>Actor</th>
                  <th>Document</th>
                  <th>Details</th>
                  <th>Timestamp</th>
                </tr>
              </thead>
              <tbody>
                {filteredLogs.map((item) => (
                  <tr key={item.id}>
                    <td>
                      <div className="admin-event-cell">
                        <span className="admin-event-dot" />
                        <strong>{readable(item.action)}</strong>
                      </div>
                    </td>
                    <td>
                      <div>{item.actor_name || "System"}</div>
                      <small>{item.actor_email || "—"}</small>
                    </td>
                    <td>{item.document_name || "—"}</td>
                    <td>
                      <span className="admin-audit-details">
                        {item.details
                          ? JSON.stringify(item.details)
                          : "—"}
                      </span>
                    </td>
                    <td>{formatDateTime(item.occurred_at)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div className="admin-privacy-note">
          <ShieldCheck size={17} />
          Audit records are displayed for review. This dashboard does not
          provide controls to edit or delete audit history.
        </div>
      </section>
    );
  }

  function renderSupport() {
    if (selectedTicket) {
      return (
        <section className="admin-panel admin-ticket-detail">
          <div className="admin-ticket-top">
            <div>
              <button
                className="admin-back-button"
                onClick={() => {
                  setSelectedTicket(null);
                  setMessages([]);
                  setReply("");
                  setError("");
                  setNotice("");
                }}
              >
                <ArrowLeft size={16} />
                All support tickets
              </button>

              <h2>{selectedTicket.subject}</h2>
              <p>
                Ticket #{selectedTicket.id} · {readable(selectedTicket.category)}
              </p>
            </div>

            <StatusBadge status={selectedTicket.status} />
          </div>

          <div className="admin-ticket-meta">
            <div>
              <UserRound size={17} />
              <span>
                {selectedTicket.user_name || "User"}{" "}
                {selectedTicket.user_email
                  ? `(${selectedTicket.user_email})`
                  : ""}
              </span>
            </div>
            <div>
              <CalendarDays size={17} />
              <span>Created {formatDateTime(selectedTicket.created_at)}</span>
            </div>
          </div>

          <div className="admin-ticket-description">
            <span>Original request</span>
            <p>{selectedTicket.description}</p>
          </div>

          <div className="admin-conversation-heading">
            <h3>Conversation</h3>
            <button
              className="admin-icon-button"
              onClick={refreshTicket}
              title="Refresh conversation"
            >
              <RefreshCw size={17} />
            </button>
          </div>

          {loading ? (
            <LoadingState text="Loading conversation..." />
          ) : messages.length === 0 ? (
            <EmptyState
              icon={MessageCircle}
              title="No replies yet"
              description="Send a response to start the support conversation."
            />
          ) : (
            <div className="admin-message-list">
              {messages.map((message) => {
                const isAdmin =
                  Number(message.sender_id) === Number(user.id);

                return (
                  <article
                    key={message.id}
                    className={`admin-message ${isAdmin ? "admin-message-own" : ""}`}
                  >
                    <div className="admin-message-header">
                      <strong>
                        {isAdmin
                          ? "You · Administrator"
                          : message.sender_name || "User"}
                      </strong>
                      <span>{formatDateTime(message.created_at)}</span>
                    </div>
                    <p>{message.message}</p>
                  </article>
                );
              })}
            </div>
          )}

          <form className="admin-reply-form" onSubmit={sendReply}>
            <label>
              Administrator reply
              <textarea
                value={reply}
                onChange={(event) => setReply(event.target.value)}
                placeholder="Write a response to the user..."
                rows={4}
                maxLength={5000}
                required
                disabled={["resolved", "closed"].includes(ticketStatus)}
              />
            </label>

            <button
              type="submit"
              className="admin-primary-button"
              disabled={
                busy ||
                !reply.trim() ||
                ["resolved", "closed"].includes(ticketStatus)
              }
            >
              <Send size={16} />
              {busy ? "Sending..." : "Send reply"}
            </button>
          </form>

          <form
            className="admin-status-form"
            onSubmit={updateTicketStatus}
          >
            <div>
              <strong>Ticket status</strong>
              <span>Update the current support request status.</span>
            </div>

            <select
              value={ticketStatus}
              onChange={(event) => setTicketStatus(event.target.value)}
            >
              <option value="open">Open</option>
              <option value="in_progress">In progress</option>
              <option value="waiting_for_user">Waiting for user</option>
              <option value="resolved">Resolved</option>
              <option value="closed">Closed</option>
            </select>

            <button
              type="submit"
              className="admin-secondary-button"
              disabled={busy || ticketStatus === selectedTicket.status}
            >
              Update status
            </button>
          </form>
        </section>
      );
    }

    return (
      <section className="admin-panel">
        <div className="admin-panel-heading admin-table-heading">
          <div>
            <h2>Support Requests</h2>
            <p>
              Review user requests, reply to conversations and manage ticket
              statuses.
            </p>
          </div>
          <span className="admin-record-count">
            {activeTicketCount} active
          </span>
        </div>

        {renderSearch("Search ticket, user or status...")}

        {filteredTickets.length === 0 ? (
          <EmptyState
            icon={LifeBuoy}
            title="No support tickets found"
            description="User support requests will appear here."
          />
        ) : (
          <div className="admin-ticket-list">
            {filteredTickets.map((ticket) => (
              <button
                key={ticket.id}
                className="admin-ticket-item"
                onClick={() => openTicket(ticket)}
              >
                <div className="admin-ticket-icon">
                  <MessageCircle size={20} />
                </div>

                <div className="admin-ticket-info">
                  <strong>{ticket.subject}</strong>
                  <span>
                    {ticket.user_name || "User"} ·{" "}
                    {ticket.user_email || "—"}
                  </span>
                  <small>
                    {readable(ticket.category)} ·{" "}
                    {formatDate(ticket.created_at)}
                  </small>
                </div>

                <StatusBadge status={ticket.status} />
                <ChevronRight size={19} />
              </button>
            ))}
          </div>
        )}
      </section>
    );
  }

  function renderPage() {
    if (loading && activePage !== "support") {
      return <LoadingState />;
    }

    switch (activePage) {
      case "overview":
        return renderOverview();
      case "users":
        return renderUsers();
      case "documents":
        return renderDocuments();
      case "sharing":
        return renderSharing();
      case "audit":
        return renderAuditLogs();
      case "support":
        return renderSupport();
      default:
        return renderOverview();
    }
  }

  return (
    <div className="admin-shell">
      {mobileMenu && (
        <button
          className="admin-mobile-backdrop"
          onClick={() => setMobileMenu(false)}
          aria-label="Close administrator navigation"
        />
      )}

      <aside className={`admin-sidebar ${mobileMenu ? "admin-sidebar-open" : ""}`}>
        <div className="admin-brand">
          <div className="admin-brand-icon">
            <ShieldCheck size={25} />
          </div>
          <div>
            <strong>TrustVault</strong>
            <span>ADMINISTRATION</span>
          </div>
          <button
            className="admin-icon-button admin-mobile-close"
            onClick={() => setMobileMenu(false)}
          >
            <X size={20} />
          </button>
        </div>

        <div className="admin-nav-caption">ADMIN CONSOLE</div>

        <nav className="admin-navigation">
          {navigation.map((item) => {
            const Icon = item.icon;

            return (
              <button
                key={item.id}
                className={`admin-nav-item ${
                  activePage === item.id ? "admin-nav-active" : ""
                }`}
                onClick={() => changePage(item.id)}
              >
                <Icon size={19} />
                <span>{item.label}</span>

                {item.id === "support" && activeTicketCount > 0 && (
                  <small>{activeTicketCount}</small>
                )}
              </button>
            );
          })}
        </nav>

        <div className="admin-sidebar-bottom">
          <div className="admin-sidebar-security">
            <div>
              <ShieldCheck size={19} />
              <strong>Secure administration</strong>
            </div>
            <p>
              Monitor system activity while respecting private document
              access controls.
            </p>
          </div>

          <div className="admin-profile">
            <div className="admin-profile-avatar">
              {(user.full_name || "A").charAt(0).toUpperCase()}
            </div>

            <div className="admin-profile-details">
              <strong>{user.full_name}</strong>
              <span>Administrator</span>
            </div>

            <button
              className="admin-icon-button"
              onClick={onLogout}
              title="Sign out"
              aria-label="Sign out"
            >
              <LogOut size={18} />
            </button>
          </div>
        </div>
      </aside>

      <main className="admin-main">
        <header className="admin-topbar">
          <div className="admin-topbar-left">
            <button
              className="admin-icon-button admin-menu-toggle"
              onClick={() => setMobileMenu(true)}
              aria-label="Open administrator navigation"
            >
              <Menu size={22} />
            </button>

            <div>
              <div className="admin-breadcrumb">
                TrustVault <ChevronRight size={14} /> Administration
              </div>
              <strong>{pageTitles[activePage]}</strong>
            </div>
          </div>

          <div className="admin-topbar-right">
            <span className="admin-role-label">
              <ShieldCheck size={16} />
              Administrator
            </span>

            <div className="admin-topbar-avatar">
              {(user.full_name || "A").charAt(0).toUpperCase()}
            </div>
          </div>
        </header>

        <div className="admin-content">
          <div className="admin-page-heading">
            <div>
              <span className="admin-eyebrow">TRUSTVAULT CONTROL CENTER</span>
              <h1>{pageTitles[activePage]}</h1>
              <p>
                {activePage === "overview"
                  ? "A centralized view of your document management platform."
                  : activePage === "users"
                    ? "Review user accounts and assigned access roles."
                    : activePage === "documents"
                      ? "Monitor document records without accessing private file contents."
                      : activePage === "sharing"
                        ? "Monitor sharing permissions and historical revocations."
                        : activePage === "audit"
                          ? "Review recorded security and application events."
                          : "Manage user support requests and administrator responses."}
              </p>
            </div>

            <button
              className="admin-refresh-button"
              onClick={() => loadPage(activePage)}
              disabled={loading}
            >
              <RefreshCw
                size={17}
                className={loading ? "admin-refresh-spin" : ""}
              />
              Refresh
            </button>
          </div>

          {error && (
            <div className="admin-alert admin-alert-error">
              <ShieldAlert size={18} />
              <span>{error}</span>
              <button onClick={() => setError("")} aria-label="Dismiss error">
                <X size={16} />
              </button>
            </div>
          )}

          {notice && (
            <div className="admin-alert admin-alert-success">
              <CheckCircle2 size={18} />
              <span>{notice}</span>
              <button onClick={() => setNotice("")} aria-label="Dismiss notice">
                <X size={16} />
              </button>
            </div>
          )}

          {renderPage()}

          <footer className="admin-footer">
            <span>TrustVault Administrator Console</span>
            <span>Secure document management</span>
          </footer>
        </div>
      </main>
    </div>
  );
}

export default AdminDashboard;
