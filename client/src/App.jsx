
import { lazy, Suspense, useCallback, useEffect, useMemo, useState } from "react";
import {
  ShieldCheck, FileText, Files, Users, Upload, Download,
  Share2, Trash2, UserMinus, LogOut, Menu, X, Search, Plus,
  LockKeyhole, Mail, Eye, EyeOff, FileImage, RefreshCw,
  CheckCircle2, AlertCircle, ChevronRight, FolderOpen,
  LifeBuoy, MessageCircle, Send, ArrowLeft,
} from "lucide-react";
import AdminDashboard from "./AdminDashboard";
const DocumentViewer = lazy(() => import("./DocumentViewer"));

const API = "/api";
const ADMIN_EMAIL = "trustvault.admin@gmail.com";

async function apiRequest(endpoint, options = {}) {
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

function formatSize(bytes) {
  const size = Number(bytes) || 0;

  if (size < 1024) return `${size} B`;
  if (size < 1024 * 1024) return `${(size / 1024).toFixed(1)} KB`;

  return `${(size / (1024 * 1024)).toFixed(2)} MB`;
}

function formatDate(value) {
  if (!value) return "—";

  return new Date(value).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function formatDateTime(value) {
  if (!value) return "—";

  return new Date(value).toLocaleString("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

function getFileIcon(mimeType) {
  return mimeType?.startsWith("image/") ? FileImage : FileText;
}

function AlertMessage({ message, type = "success", onClose }) {
  if (!message) return null;

  const Icon = type === "error" ? AlertCircle : CheckCircle2;

  return (
    <div className={`alert alert-${type}`} role="status">
      <Icon size={18} />
      <span>{message}</span>
      {onClose && (
        <button className="icon-button alert-close" onClick={onClose}>
          <X size={16} />
        </button>
      )}
    </div>
  );
}

function SecurityBackground() {
  return (
    <div className="security-bg" aria-hidden="true">
      <ShieldCheck className="sec-icon sec-blue sec-1" />
      <FileText className="sec-icon sec-yellow sec-2" />
      <LockKeyhole className="sec-icon sec-red sec-3" />
      <CheckCircle2 className="sec-icon sec-green sec-4" />
      <FileImage className="sec-icon sec-yellow sec-5" />
      <ShieldCheck className="sec-icon sec-blue sec-6" />
      <LockKeyhole className="sec-icon sec-red sec-7" />
      <CheckCircle2 className="sec-icon sec-green sec-8" />
      <FileText className="sec-icon sec-yellow sec-9" />
      <ShieldCheck className="sec-icon sec-blue sec-10" />
    </div>
  );
}

function AuthScreen({ onAuthenticated }) {
  const [mode, setMode] = useState("login");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setLoading(true);

    try {
      const endpoint =
        mode === "login" ? "/auth/login" : "/auth/register";

      const body =
        mode === "login"
          ? { email, password }
          : { fullName, email, password };

      const data = await apiRequest(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      onAuthenticated(data.user);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="auth-page">
      <SecurityBackground />
      <header className="auth-header">
        <Brand />
      </header>

      <section className="auth-card">
        <div className="auth-icon">
          <ShieldCheck size={30} />
        </div>

        <h1>{mode === "login" ? "Welcome back" : "Create your account"}</h1>
        <p className="auth-subtitle">
          {mode === "login"
            ? "Sign in to access your secure documents."
            : "Create an account to start using TrustVault."}
        </p>

        <AlertMessage message={error} type="error" />

        <form onSubmit={handleSubmit} className="auth-form">
          {mode === "register" && (
            <label className="field">
              <span>Full name</span>
              <input
                value={fullName}
                onChange={(event) => setFullName(event.target.value)}
                placeholder="Enter your full name"
                minLength={2}
                maxLength={100}
                required
                autoComplete="name"
              />
            </label>
          )}

          <label className="field">
            <span>Email address</span>
            <input
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="you@example.com"
              maxLength={255}
              required
              autoComplete="email"
            />
          </label>

          <label className="field">
            <span>Password</span>
            <div className="password-wrap">
              <input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="Enter your password"
                minLength={mode === "register" ? 12 : undefined}
                required
                autoComplete={
                  mode === "login" ? "current-password" : "new-password"
                }
              />
              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
            {mode === "register" && (
              <small className="field-hint">
                Use at least 12 characters.
              </small>
            )}
          </label>

          <button className="primary-button auth-submit" disabled={loading}>
            {loading
              ? "Please wait..."
              : mode === "login"
                ? "Sign in"
                : "Create account"}
          </button>
        </form>

        <div className="auth-switch">
          {mode === "login" ? "Don't have an account?" : "Already registered?"}
          <button
            type="button"
            onClick={() => {
              setMode(mode === "login" ? "register" : "login");
              setError("");
            }}
          >
            {mode === "login" ? "Create account" : "Sign in"}
          </button>
        </div>

        <div className="auth-security">
          <LockKeyhole size={15} />
          Your documents are stored privately and access-controlled.
        </div>
      </section>

      <footer className="auth-footer">
        TrustVault · Secure document management
      </footer>
    </main>
  );
}

function Brand() {
  return (
    <div className="brand">
      <div className="brand-mark">
        <ShieldCheck size={23} strokeWidth={2.2} />
      </div>
      <span>TrustVault</span>
    </div>
  );
}

function App() {
  const [user, setUser] = useState(null);
  const [checkingSession, setCheckingSession] = useState(true);
  const [activePage, setActivePage] = useState("documents");
  const [activeDocument, setActiveDocument] = useState(null);
  const [documents, setDocuments] = useState([]);
  const [sharedDocuments, setSharedDocuments] = useState([]);
  const [loadingDocuments, setLoadingDocuments] = useState(false);
  const [search, setSearch] = useState("");
  const [mobileMenu, setMobileMenu] = useState(false);
  const [notice, setNotice] = useState({ message: "", type: "success" });

  const [uploadFile, setUploadFile] = useState(null);
  const [uploading, setUploading] = useState(false);

  const [shareDocument, setShareDocument] = useState(null);
  const [shareEmail, setShareEmail] = useState("");
  const [shareEmailError, setShareEmailError] = useState("");
  const [sharePermission, setSharePermission] = useState("view");
  const [sharing, setSharing] = useState(false);

  const [sharingHistory, setSharingHistory] = useState([]);
  const [loadingSharingHistory, setLoadingSharingHistory] = useState(false);

  // Support state.
  const [supportTickets, setSupportTickets] = useState([]);
  const [loadingTickets, setLoadingTickets] = useState(false);
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [ticketMessages, setTicketMessages] = useState([]);
  const [loadingTicketMessages, setLoadingTicketMessages] = useState(false);
  const [supportSubject, setSupportSubject] = useState("");
  const [supportCategory, setSupportCategory] = useState("other");
  const [supportDescription, setSupportDescription] = useState("");
  const [creatingTicket, setCreatingTicket] = useState(false);
  const [replyMessage, setReplyMessage] = useState("");
  const [sendingReply, setSendingReply] = useState(false);

  const showNotice = useCallback((message, type = "success") => {
    setNotice({ message, type });
  }, []);

  const loadDocuments = useCallback(async () => {
    if (!user) return;

    setLoadingDocuments(true);

    try {
      const [owned, shared] = await Promise.all([
        apiRequest("/documents"),
        apiRequest("/documents/shared-with-me"),
      ]);

      setDocuments(owned.documents || []);
      setSharedDocuments(shared.documents || []);
    } catch (err) {
      showNotice(err.message, "error");
    } finally {
      setLoadingDocuments(false);
    }
  }, [user, showNotice]);

  const loadSharingHistory = useCallback(async () => {
    if (!user) return;

    setLoadingSharingHistory(true);

    try {
      const data = await apiRequest("/sharing-activity");
      setSharingHistory(data.history || []);
    } catch (err) {
      showNotice(err.message, "error");
    } finally {
      setLoadingSharingHistory(false);
    }
  }, [user, showNotice]);

  const loadSupportTickets = useCallback(async () => {
    if (!user) return;

    setLoadingTickets(true);

    try {
      const data = await apiRequest("/support/tickets");
      setSupportTickets(data.tickets || []);
    } catch (err) {
      showNotice(err.message, "error");
    } finally {
      setLoadingTickets(false);
    }
  }, [user, showNotice]);

  const openSupportTicket = useCallback(async (ticket) => {
    setSelectedTicket(ticket);
    setTicketMessages([]);
    setLoadingTicketMessages(true);

    try {
      const data = await apiRequest(`/support/tickets/${ticket.id}`);
      setTicketMessages(data.messages || data.ticket?.messages || []);
      if (data.ticket) setSelectedTicket(data.ticket);
    } catch (err) {
      showNotice(err.message, "error");
    } finally {
      setLoadingTicketMessages(false);
    }
  }, [showNotice]);

  useEffect(() => {
    let active = true;

    apiRequest("/auth/me")
      .then((data) => {
        if (active) {
          setUser(data.user);
          setNotice({ message: "", type: "success" });
        }
      })
      .catch(() => {
        if (active) {
          setUser(null);
          setNotice({ message: "", type: "success" });
        }
      })
      .finally(() => {
        if (active) setCheckingSession(false);
      });

    return () => {
      active = false;
    };
  }, []);

  // Normal document loading is only for regular users.
  // Administrators use the separate AdminDashboard.
  useEffect(() => {
    if (user && user.role !== "admin") {
      loadDocuments();
    }
  }, [user, loadDocuments]);

  useEffect(() => {
    if (user && user.role !== "admin" && activePage === "sharing") {
      loadSharingHistory();
    }
  }, [user, activePage, loadSharingHistory]);

  useEffect(() => {
    if (user && user.role !== "admin" && activePage === "support") {
      loadSupportTickets();
    }
  }, [user, activePage, loadSupportTickets]);

  const filteredDocuments = useMemo(() => {
    const term = search.trim().toLowerCase();

    if (!term) return documents;

    return documents.filter((document) =>
      document.original_filename.toLowerCase().includes(term)
    );
  }, [documents, search]);

  const filteredShared = useMemo(() => {
    const term = search.trim().toLowerCase();

    if (!term) return sharedDocuments;

    return sharedDocuments.filter((document) =>
      `${document.original_filename} ${document.owner_name || ""}`
        .toLowerCase()
        .includes(term)
    );
  }, [sharedDocuments, search]);

  async function handleLogout() {
    setNotice({ message: "", type: "success" });
    try {
      await apiRequest("/auth/logout", { method: "POST" });
    } catch (err) {
      showNotice(err.message, "error");
    } finally {
      setUser(null);
      setDocuments([]);
      setSharedDocuments([]);
      setSharingHistory([]);
      setSupportTickets([]);
      setSelectedTicket(null);
      setTicketMessages([]);
      setActivePage("documents");
    }
  }

  async function handleUpload(event) {
    event.preventDefault();

    if (!uploadFile) {
      showNotice("Please select a file first.", "error");
      return;
    }

    const formData = new FormData();
    formData.append("document", uploadFile);

    setUploading(true);

    try {
      await apiRequest("/documents", {
        method: "POST",
        body: formData,
      });

      setUploadFile(null);
      event.target.reset();
      showNotice("Document uploaded successfully.");
      await loadDocuments();
    } catch (err) {
      showNotice(err.message, "error");
    } finally {
      setUploading(false);
    }
  }

  function handleView(document) {
    setActiveDocument(document);
  }

  async function handleDownload(document) {
    try {
      const response = await apiRequest(
        `/documents/${document.id}/download`
      );

      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const link = window.document.createElement("a");

      link.href = url;
      link.download = document.original_filename;
      window.document.body.appendChild(link);
      link.click();
      link.remove();

      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      showNotice("Document downloaded.");
    } catch (err) {
      showNotice(err.message, "error");
    }
  }

  async function handleShare(event) {
    event.preventDefault();

    if (!shareDocument) return;

    setShareEmailError("");
    setSharing(true);

    try {
      await apiRequest(
        `/documents/${shareDocument.id}/share`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            email: shareEmail,
            permission: sharePermission,
          }),
        }
      );

      setShareDocument(null);
      setShareEmail("");
      setShareEmailError("");
      setSharePermission("view");

      showNotice("Document shared successfully.");
      await loadSharingHistory();
    } catch (err) {
      if (err.message === "Recipient account not found.") {
        setShareEmailError("This email address is not registered with TrustVault. Please check the email address.");
      } else {
        showNotice(err.message, "error");
      }
    } finally {
      setSharing(false);
    }
  }

  async function handleRevoke(share) {
    if (share.status === "revoked") return;

    const confirmed = window.confirm(
      `Revoke access for ${share.recipientEmail}?`
    );

    if (!confirmed) return;

    try {
      await apiRequest(
        `/documents/${share.documentId}/share/${share.recipientId}`,
        { method: "DELETE" }
      );

      showNotice("Document access revoked.");

      await Promise.all([
        loadSharingHistory(),
        loadDocuments(),
      ]);
    } catch (err) {
      showNotice(err.message, "error");
    }
  }

  async function handleDelete(document) {
    const confirmed = window.confirm(
      `Are you sure you want to permanently delete "${document.original_filename}"? This will also revoke shared access.`
    );

    if (!confirmed) return;

    try {
      await apiRequest(`/documents/${document.id}`, {
        method: "DELETE",
      });

      showNotice("Document deleted successfully.");

      await Promise.all([
        loadDocuments(),
        loadSharingHistory(),
      ]);
    } catch (err) {
      showNotice(err.message, "error");
    }
  }

  async function handleCreateTicket(event) {
    event.preventDefault();

    setCreatingTicket(true);

    try {
      const data = await apiRequest("/support/tickets", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          subject: supportSubject,
          category: supportCategory,
          description: supportDescription,
        }),
      });

      setSupportSubject("");
      setSupportCategory("other");
      setSupportDescription("");

      showNotice("Your support request was submitted successfully.");

      await loadSupportTickets();

      if (data.ticket) {
        await openSupportTicket(data.ticket);
      }
    } catch (err) {
      showNotice(err.message, "error");
    } finally {
      setCreatingTicket(false);
    }
  }

  async function handleSendReply(event) {
    event.preventDefault();

    if (!selectedTicket || !replyMessage.trim()) return;

    setSendingReply(true);

    try {
      await apiRequest(
        `/support/tickets/${selectedTicket.id}/messages`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ message: replyMessage.trim() }),
        }
      );

      setReplyMessage("");

      const data = await apiRequest(
        `/support/tickets/${selectedTicket.id}`
      );

      setTicketMessages(data.messages || data.ticket?.messages || []);
      if (data.ticket) setSelectedTicket(data.ticket);

      await loadSupportTickets();
      showNotice("Your message was sent.");
    } catch (err) {
      showNotice(err.message, "error");
    } finally {
      setSendingReply(false);
    }
  }

  const pageTitle =
    activePage === "documents"
      ? "My documents"
      : activePage === "shared"
        ? "Shared with me"
        : activePage === "sharing"
          ? "Sharing activity"
          : activePage === "support"
            ? "Support & Contact Administrator"
            : "Upload document";

  const totalSize = documents.reduce(
    (sum, document) => sum + Number(document.size_bytes || 0),
    0
  );

  if (checkingSession) {
    return (
      <div className="loading-screen">
        <Brand />
        <div className="loading-indicator" />
        <span>Checking your secure session...</span>
      </div>
    );
  }

  if (!user) {
    return <AuthScreen onAuthenticated={setUser} />;
  }

  // Dedicated administrator interface.
  // Admins never see the regular user workspace.
  if (user.role === "admin") {
    return (
      <AdminDashboard
        user={user}
        onLogout={handleLogout}
      />
    );
  }

  return (
    <div className="app-shell">
      {mobileMenu && (
        <button
          className="mobile-backdrop"
          onClick={() => setMobileMenu(false)}
          aria-label="Close navigation"
        />
      )}

      <aside className={`sidebar ${mobileMenu ? "sidebar-open" : ""}`}>
        <div className="sidebar-header">
          <Brand />
          <button
            className="icon-button mobile-close"
            onClick={() => setMobileMenu(false)}
          >
            <X size={20} />
          </button>
        </div>

        <button
          className="new-upload-button"
          onClick={() => {
            setActivePage("upload");
            setMobileMenu(false);
          }}
        >
          <Plus size={19} />
          New upload
        </button>

        <div className="nav-label">WORKSPACE</div>

        <nav className="main-nav">
          <NavItem
            icon={<Files size={19} />}
            label="My documents"
            active={activePage === "documents"}
            onClick={() => {
              setActivePage("documents");
              setSearch("");
              setMobileMenu(false);
            }}
          />
          <NavItem
            icon={<Users size={19} />}
            label="Shared with me"
            active={activePage === "shared"}
            count={sharedDocuments.length}
            onClick={() => {
              setActivePage("shared");
              setSearch("");
              setMobileMenu(false);
            }}
          />
          <NavItem
            icon={<Share2 size={19} />}
            label="Sharing activity"
            active={activePage === "sharing"}
            onClick={() => {
              setActivePage("sharing");
              setSearch("");
              setMobileMenu(false);
            }}
          />
          <NavItem
            icon={<Upload size={19} />}
            label="Upload document"
            active={activePage === "upload"}
            onClick={() => {
              setActivePage("upload");
              setMobileMenu(false);
            }}
          />
          <NavItem
            icon={<LifeBuoy size={19} />}
            label="Support & Contact Admin"
            active={activePage === "support"}
            count={supportTickets.filter(
              (ticket) =>
                ticket.status !== "resolved" &&
                ticket.status !== "closed"
            ).length}
            onClick={() => {
              setActivePage("support");
              setSelectedTicket(null);
              setMobileMenu(false);
            }}
          />
        </nav>

        <div className="sidebar-bottom">
          <div className="security-note">
            <div className="security-note-icon">
              <LockKeyhole size={18} />
            </div>
            <strong>Your files stay private</strong>
            <span>Only authorized people can access shared documents.</span>
          </div>

          <div className="profile-row">
            <div className="avatar">
              {(user.full_name || "U").charAt(0).toUpperCase()}
            </div>
            <div className="profile-details">
              <strong>{user.full_name}</strong>
              <span>{user.email}</span>
            </div>
            <button
              className="icon-button logout-button"
              title="Sign out"
              onClick={handleLogout}
            >
              <LogOut size={18} />
            </button>
          </div>
        </div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <button
            className="icon-button menu-toggle"
            onClick={() => setMobileMenu(true)}
          >
            <Menu size={22} />
          </button>

          <div className="breadcrumb">
            <span>Workspace</span>
            <ChevronRight size={15} />
            <strong>{pageTitle}</strong>
          </div>

          <div className="topbar-right">
            <div className="topbar-user">
              <div className="avatar small-avatar">
                {(user.full_name || "U").charAt(0).toUpperCase()}
              </div>
              <span>{user.full_name}</span>
            </div>
          </div>
        </header>

        <div className="content-area">
          <div className="page-heading">
            <div>
              <h1>{pageTitle}</h1>
              <p>
                {activePage === "documents"
                  ? "Manage and organize your securely stored documents."
                  : activePage === "shared"
                    ? "Documents other people have shared with you."
                    : activePage === "sharing"
                      ? "Review your document-sharing history, including revoked access."
                      : activePage === "support"
                        ? "Get help with your account, documents and sharing."
                        : "Upload a document to your private workspace."}
              </p>
            </div>

            {activePage === "documents" && (
              <button
                className="primary-button"
                onClick={() => setActivePage("upload")}
              >
                <Upload size={17} />
                Upload document
              </button>
            )}
          </div>

          <AlertMessage
            message={notice.message}
            type={notice.type}
            onClose={() => setNotice({ message: "", type: "success" })}
          />

          {activePage === "documents" && (
            <>
              <section className="stats-grid">
                <StatCard
                  icon={<Files size={20} />}
                  label="My documents"
                  value={documents.length}
                  color="blue"
                />
                <StatCard
                  icon={<Users size={20} />}
                  label="Shared with me"
                  value={sharedDocuments.length}
                  color="green"
                />
                <StatCard
                  icon={<FolderOpen size={20} />}
                  label="Storage used"
                  value={formatSize(totalSize)}
                  color="yellow"
                />
              </section>

              <DocumentPanel
                title="Your documents"
                description="Files uploaded to your private workspace."
                documents={filteredDocuments}
                loading={loadingDocuments}
                search={search}
                setSearch={setSearch}
                onRefresh={loadDocuments}
                onView={handleView}
                onDownload={handleDownload}
                onShare={(document) => setShareDocument(document)}
                onDelete={handleDelete}
                showShare
              />
            </>
          )}

          {activePage === "shared" && (
            <DocumentPanel
              title="Shared documents"
              description="Files shared with your account by other users."
              documents={filteredShared}
              loading={loadingDocuments}
              search={search}
              setSearch={setSearch}
              onRefresh={loadDocuments}
              onView={handleView}
              onDownload={handleDownload}
              shared
            />
          )}

          {activePage === "upload" && (
            <section className="content-card upload-card">
              <div className="card-heading">
                <div>
                  <h2>Upload a document</h2>
                  <p>Supported formats: PDF, TXT, RTF, DOCX, ODT, CSV, XLSX, ODS, PPTX, ODP, JPEG, PNG, GIF, WEBP, BMP, ZIP, 7Z, RAR, JSON and XML. Maximum size: 10 MB.</p>
                </div>
              </div>

              <form onSubmit={handleUpload}>
                <label className="upload-dropzone">
                  <input
                    type="file"
                    accept=".pdf,.txt,.rtf,.docx,.odt,.csv,.xlsx,.ods,.pptx,.odp,.jpg,.jpeg,.png,.gif,.webp,.bmp,.zip,.7z,.rar,.json,.xml"
                    onChange={(event) =>
                      setUploadFile(event.target.files?.[0] || null)
                    }
                  />
                  <div className="upload-icon">
                    <Upload size={26} />
                  </div>
                  <strong>
                    {uploadFile ? uploadFile.name : "Choose a file to upload"}
                  </strong>
                  <span>
                    {uploadFile
                      ? formatSize(uploadFile.size)
                      : "Click to browse files from your device"}
                  </span>
                </label>

                {uploadFile && (
                  <div className="selected-file">
                    <FileText size={19} />
                    <span>{uploadFile.name}</span>
                    <button
                      type="button"
                      className="icon-button"
                      onClick={() => setUploadFile(null)}
                    >
                      <X size={17} />
                    </button>
                  </div>
                )}

                <div className="upload-actions">
                  <button
                    type="button"
                    className="secondary-button"
                    onClick={() => setUploadFile(null)}
                  >
                    Clear
                  </button>
                  <button
                    className="primary-button"
                    disabled={!uploadFile || uploading}
                  >
                    <Upload size={17} />
                    {uploading ? "Uploading..." : "Upload document"}
                  </button>
                </div>
              </form>

              <div className="upload-security">
                <LockKeyhole size={17} />
                Files are stored in private storage and checked before upload.
              </div>
            </section>
          )}

          {activePage === "sharing" && (
            <section className="content-card">
              <div className="card-heading">
                <div>
                  <h2>Sharing history</h2>
                  <p>
                    Your previous shares and access revocations are saved here.
                  </p>
                </div>

                <button
                  className="icon-button refresh-button"
                  title="Refresh sharing history"
                  onClick={loadSharingHistory}
                  disabled={loadingSharingHistory}
                >
                  <RefreshCw
                    size={18}
                    className={loadingSharingHistory ? "spin" : ""}
                  />
                </button>
              </div>

              {loadingSharingHistory ? (
                <div className="table-loading">
                  <div className="loading-indicator" />
                  Loading sharing history...
                </div>
              ) : sharingHistory.length === 0 ? (
                <EmptyState
                  icon={<Share2 size={25} />}
                  title="No sharing history"
                  description="When you share a document, its history will appear here."
                  action={
                    <button
                      className="primary-button"
                      onClick={() => setActivePage("documents")}
                    >
                      View my documents
                    </button>
                  }
                />
              ) : (
                <div className="table-wrap">
                  <table className="document-table">
                    <thead>
                      <tr>
                        <th>Document</th>
                        <th>Recipient</th>
                        <th>Permission</th>
                        <th>Shared on</th>
                        <th>Status</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {sharingHistory.map((share) => (
                        <tr key={share.id}>
                          <td>{share.documentName}</td>
                          <td>
                            <div>{share.recipientName}</div>
                            <small>{share.recipientEmail}</small>
                          </td>
                          <td>
                            <PermissionBadge permission={share.permission} />
                          </td>
                          <td>{formatDate(share.sharedAt)}</td>
                          <td>
                            {share.status === "revoked" ? (
                              <span className="permission-badge">Revoked</span>
                            ) : (
                              <span className="permission-badge permission-download">
                                Active
                              </span>
                            )}
                            {share.revokedAt && (
                              <small>
                                Revoked: {formatDate(share.revokedAt)}
                              </small>
                            )}
                          </td>
                          <td>
                            <div className="table-actions">
                              <button
                                className="table-action"
                                title="View document"
                                aria-label={`View ${share.documentName}`}
                                onClick={() =>
                                  handleView({
                                    id: share.documentId,
                                    original_filename: share.documentName,
                                  })
                                }
                              >
                                <Eye size={16} />
                              </button>

                              {share.status === "active" && (
                                <button
                                  className="table-action danger-action"
                                  title="Revoke access"
                                  aria-label={`Revoke access for ${share.recipientEmail}`}
                                  onClick={() => handleRevoke(share)}
                                >
                                  <UserMinus size={15} />
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          )}

          {activePage === "support" && (
            <section className="support-layout">
              <div className="content-card support-contact-card">
                <div className="support-contact-icon">
                  <LifeBuoy size={25} />
                </div>
                <div>
                  <h2>Contact the TrustVault Administrator</h2>
                  <p>
                    Need help with your account, document uploads, sharing
                    permissions or a security concern? Send a support request
                    or contact the administrator directly.
                  </p>
                  <a
                    className="primary-button support-email-button"
                    href={`mailto:${ADMIN_EMAIL}?subject=${encodeURIComponent("TrustVault Support Request")}`}
                  >
                    <Mail size={17} />
                    Email Administrator
                  </a>
                  <p className="support-admin-email">{ADMIN_EMAIL}</p>
                </div>
              </div>

              {selectedTicket ? (
                <section className="content-card">
                  <div className="card-heading">
                    <div>
                      <button
                        className="secondary-button support-back-button"
                        onClick={() => {
                          setSelectedTicket(null);
                          setTicketMessages([]);
                        }}
                      >
                        <ArrowLeft size={16} />
                        All support requests
                      </button>
                      <h2>{selectedTicket.subject}</h2>
                      <p>
                        Request #{selectedTicket.id} · {selectedTicket.category}
                      </p>
                    </div>
                    <span className="permission-badge">
                      {(selectedTicket.status || "open").replaceAll("_", " ")}
                    </span>
                  </div>

                  {loadingTicketMessages ? (
                    <div className="table-loading">
                      <div className="loading-indicator" />
                      Loading conversation...
                    </div>
                  ) : ticketMessages.length === 0 ? (
                    <EmptyState
                      icon={<MessageCircle size={25} />}
                      title="No messages yet"
                      description="Your conversation with the administrator will appear here."
                    />
                  ) : (
                    <div className="support-messages">
                      {ticketMessages.map((message) => {
                        const isOwnMessage =
                          Number(message.sender_id) === Number(user.id);

                        return (
                          <article
                            className={`support-message ${isOwnMessage ? "support-message-own" : ""}`}
                            key={message.id}
                          >
                            <div className="support-message-header">
                              <strong>
                                {isOwnMessage
                                  ? "You"
                                  : message.sender_name || "TrustVault Administrator"}
                              </strong>
                              <span>{formatDateTime(message.created_at)}</span>
                            </div>
                            <p>{message.message}</p>
                          </article>
                        );
                      })}
                    </div>
                  )}

                  {["closed", "resolved"].includes(selectedTicket.status) ? (
                    <p className="support-closed-note">
                      This support request is {selectedTicket.status}. Please
                      create a new request if you need further assistance.
                    </p>
                  ) : (
                    <form
                      className="support-reply-form"
                      onSubmit={handleSendReply}
                    >
                      <label className="field">
                        <span>Write a message</span>
                        <textarea
                          value={replyMessage}
                          onChange={(event) => setReplyMessage(event.target.value)}
                          placeholder="Type your message to the administrator..."
                          rows={4}
                          maxLength={5000}
                          required
                        />
                      </label>
                      <button
                        className="primary-button"
                        disabled={sendingReply || !replyMessage.trim()}
                      >
                        <Send size={17} />
                        {sendingReply ? "Sending..." : "Send message"}
                      </button>
                    </form>
                  )}
                </section>
              ) : (
                <>
                  <section className="content-card">
                    <div className="card-heading">
                      <div>
                        <h2>Create a support request</h2>
                        <p>
                          Describe your issue. The administrator can reply
                          through your TrustVault support conversation.
                        </p>
                      </div>
                    </div>

                    <form
                      className="support-create-form"
                      onSubmit={handleCreateTicket}
                    >
                      <label className="field">
                        <span>Subject</span>
                        <input
                          value={supportSubject}
                          onChange={(event) => setSupportSubject(event.target.value)}
                          placeholder="Briefly describe your issue"
                          minLength={3}
                          maxLength={150}
                          required
                        />
                      </label>

                      <label className="field">
                        <span>Category</span>
                        <select
                          value={supportCategory}
                          onChange={(event) => setSupportCategory(event.target.value)}
                        >
                          <option value="account">Account</option>
                          <option value="login">Login</option>
                          <option value="upload">Document upload</option>
                          <option value="document">Documents</option>
                          <option value="sharing">Sharing permissions</option>
                          <option value="security">Security concern</option>
                          <option value="recovery">Account recovery</option>
                          <option value="other">Other</option>
                        </select>
                      </label>

                      <label className="field">
                        <span>Describe your issue</span>
                        <textarea
                          value={supportDescription}
                          onChange={(event) =>
                            setSupportDescription(event.target.value)
                          }
                          placeholder="Explain what happened and what help you need..."
                          rows={5}
                          minLength={10}
                          maxLength={5000}
                          required
                        />
                      </label>

                      <button
                        className="primary-button"
                        disabled={creatingTicket}
                      >
                        <Send size={17} />
                        {creatingTicket
                          ? "Submitting..."
                          : "Submit support request"}
                      </button>
                    </form>
                  </section>

                  <section className="content-card">
                    <div className="card-heading">
                      <div>
                        <h2>Your support requests</h2>
                        <p>
                          View previous requests and administrator replies.
                        </p>
                      </div>
                      <button
                        className="icon-button refresh-button"
                        title="Refresh support requests"
                        onClick={loadSupportTickets}
                        disabled={loadingTickets}
                      >
                        <RefreshCw
                          size={18}
                          className={loadingTickets ? "spin" : ""}
                        />
                      </button>
                    </div>

                    {loadingTickets ? (
                      <div className="table-loading">
                        <div className="loading-indicator" />
                        Loading support requests...
                      </div>
                    ) : supportTickets.length === 0 ? (
                      <EmptyState
                        icon={<MessageCircle size={25} />}
                        title="No support requests yet"
                        description="Your submitted support requests and replies will appear here."
                      />
                    ) : (
                      <div className="support-ticket-list">
                        {supportTickets.map((ticket) => (
                          <button
                            className="support-ticket-item"
                            key={ticket.id}
                            onClick={() => openSupportTicket(ticket)}
                          >
                            <div className="support-ticket-icon">
                              <MessageCircle size={20} />
                            </div>
                            <div className="support-ticket-info">
                              <strong>{ticket.subject}</strong>
                              <span>
                                {ticket.category} · Created{" "}
                                {formatDate(ticket.created_at)}
                              </span>
                            </div>
                            <span className="permission-badge">
                              {(ticket.status || "open").replaceAll("_", " ")}
                            </span>
                            <ChevronRight size={18} />
                          </button>
                        ))}
                      </div>
                    )}
                  </section>
                </>
              )}
            </section>
          )}

          <footer className="page-footer">
            <span>TrustVault</span>
            <span>Secure document management</span>
          </footer>
        </div>
      </main>

      {shareDocument && (
        <div
          className="modal-backdrop"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setShareDocument(null);
            }
          }}
        >
          <section className="share-modal" role="dialog" aria-modal="true">
            <div className="modal-heading">
              <div>
                <h2>Share document</h2>
                <p>Give another registered user access to this file.</p>
              </div>
              <button
                className="icon-button"
                onClick={() => setShareDocument(null)}
              >
                <X size={20} />
              </button>
            </div>

            <div className="sharing-file">
              <FileText size={21} />
              <div>
                <strong>{shareDocument.original_filename}</strong>
                <span>{formatSize(shareDocument.size_bytes)}</span>
              </div>
            </div>

            <form onSubmit={handleShare} className="share-form">
              <label className="field">
                <span>Recipient email</span>
                <div className="input-with-icon">
                  <Mail size={17} />
                  <input
                    type="email"
                    value={shareEmail}
                    onChange={(event) => {
                      setShareEmail(event.target.value);
                      setShareEmailError("");
                    }}
                    placeholder="recipient@example.com"
                    required
                  />
                </div>
                {shareEmailError && (
                  <p className="field-error" role="alert">
                    {shareEmailError}
                  </p>
                )}
              </label>

              <label className="field">
                <span>Access permission</span>
                <select
                  value={sharePermission}
                  onChange={(event) => setSharePermission(event.target.value)}
                >
                  <option value="view">View only</option>
                  <option value="download">View and download</option>
                </select>
              </label>

              <div className="permission-explanation">
                <LockKeyhole size={16} />
                {sharePermission === "view"
                  ? "The recipient can see this document in their shared list, but cannot download it."
                  : "The recipient can see and download this document."}
              </div>

              <div className="modal-actions">
                <button
                  type="button"
                  className="secondary-button"
                  onClick={() => setShareDocument(null)}
                >
                  Cancel
                </button>
                <button className="primary-button" disabled={sharing}>
                  <Share2 size={17} />
                  {sharing ? "Sharing..." : "Share document"}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}

      {activeDocument && (
        <Suspense fallback={<div>Loading document viewer...</div>}>
          <DocumentViewer
            document={activeDocument}
            onClose={() => setActiveDocument(null)}
          />
        </Suspense>
      )}
    </div>
  );
}

function NavItem({ icon, label, active, count, onClick }) {
  return (
    <button
      className={`nav-item ${active ? "nav-item-active" : ""}`}
      onClick={onClick}
    >
      {icon}
      <span>{label}</span>
      {count > 0 && <small>{count}</small>}
    </button>
  );
}

function StatCard({ icon, label, value, color }) {
  return (
    <div className="stat-card">
      <div className={`stat-icon stat-${color}`}>{icon}</div>
      <div>
        <span>{label}</span>
        <strong>{value}</strong>
      </div>
    </div>
  );
}

function PermissionBadge({ permission }) {
  return (
    <span
      className={`permission-badge ${
        permission === "download" ? "permission-download" : "permission-view"
      }`}
    >
      {permission === "download" ? "View & download" : "View only"}
    </span>
  );
}

function EmptyState({ icon, title, description, action }) {
  return (
    <div className="empty-state">
      <div className="empty-icon">{icon}</div>
      <h3>{title}</h3>
      <p>{description}</p>
      {action}
    </div>
  );
}

function DocumentPanel({
  title,
  description,
  documents,
  loading,
  search,
  setSearch,
  onRefresh,
  onView,
  onDownload,
  onShare,
  onDelete,
  showShare,
  shared,
}) {
  return (
    <section className="content-card">
      <div className="card-heading">
        <div>
          <h2>{title}</h2>
          <p>{description}</p>
        </div>
        <button
          className="icon-button refresh-button"
          title="Refresh documents"
          onClick={onRefresh}
          disabled={loading}
        >
          <RefreshCw size={18} className={loading ? "spin" : ""} />
        </button>
      </div>

      <div className="table-toolbar">
        <div className="search-box">
          <Search size={17} />
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search documents"
          />
        </div>
        <span className="document-count">
          {documents.length} {documents.length === 1 ? "file" : "files"}
        </span>
      </div>

      {loading ? (
        <div className="table-loading">
          <div className="loading-indicator" />
          Loading documents...
        </div>
      ) : documents.length === 0 ? (
        <EmptyState
          icon={<FolderOpen size={26} />}
          title="No documents found"
          description={
            search
              ? "Try another search term."
              : shared
                ? "Documents shared with you will appear here."
                : "Upload your first document to get started."
          }
        />
      ) : (
        <div className="table-wrap">
          <table className="document-table">
            <thead>
              <tr>
                <th>Document</th>
                {shared && <th>Shared by</th>}
                <th>Size</th>
                {shared && <th>Permission</th>}
                <th>Date added</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {documents.map((document) => {
                const Icon = getFileIcon(document.mime_type);

                return (
                  <tr key={document.id}>
                    <td>
                      <div className="file-cell">
                        <div
                          className={`file-icon ${
                            document.mime_type === "application/pdf"
                              ? "pdf-icon"
                              : "image-icon"
                          }`}
                        >
                          <Icon size={20} />
                        </div>
                        <div className="file-name">
                          <strong
                            title="Double-click to open this document"
                            onDoubleClick={() => onView(document)}
                            style={{ cursor: "pointer" }}
                          >
                            {document.original_filename}
                          </strong>
                          <span>{document.mime_type}</span>
                        </div>
                      </div>
                    </td>

                    {shared && <td>{document.owner_name || "User"}</td>}
                    <td>{formatSize(document.size_bytes)}</td>

                    {shared && (
                      <td>
                        <PermissionBadge permission={document.permission} />
                      </td>
                    )}

                    <td>{formatDate(document.created_at)}</td>

                    <td>
                      <div className="table-actions">
                        <button
                          className="table-action"
                          title="View"
                          aria-label={`View ${document.original_filename}`}
                          onClick={() => onView(document)}
                        >
                          <Eye size={16} />
                        </button>

                        {(!shared || document.permission === "download") && (
                          <button
                            className="table-action"
                            title="Download"
                            aria-label={`Download ${document.original_filename}`}
                            onClick={() => onDownload(document)}
                          >
                            <Download size={16} />
                          </button>
                        )}

                        {showShare && (
                          <button
                            className="table-action"
                            title="Share"
                            aria-label={`Share ${document.original_filename}`}
                            onClick={() => onShare(document)}
                          >
                            <Share2 size={16} />
                          </button>
                        )}

                        {!shared && onDelete && (
                          <button
                            className="table-action danger-action"
                            title="Delete"
                            aria-label={`Delete ${document.original_filename}`}
                            onClick={() => onDelete(document)}
                          >
                            <Trash2 size={16} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

export default App;

