# TrustVault

TrustVault is a full-stack document management and sharing application. Users can upload documents, manage their files, share them with registered users, and control access to shared documents. The application also includes an administrator dashboard, support tickets, and audit logging.

## Project Links

- **Live application:** https://trust-vault-sigma-rosy.vercel.app/
- **Backend:** https://trustvault-api-lvdl.onrender.com
- **GitHub repository:** https://github.com/Sadhiya0201/TrustVault

## Features

### User accounts
- User registration and login.
- Password hashing with bcrypt.
- Session-based authentication.
- Role-based access for users and administrators.
- Login rate limiting.

### Document management
- Upload PDF, JPEG, and PNG files.
- Validate file types and file content.
- View and download documents when access is permitted.
- Manage uploaded documents.
- Delete documents through an owner-authorized process.

### Document sharing
- Share documents with registered users by email.
- Grant view or download permissions.
- Revoke sharing permissions.
- Track sharing activity.
- Revoke active shares when a document is deleted.

### Administration and support
- Separate administrator dashboard.
- Support ticket management.
- Audit records for important application actions.

## Technology Stack

| Area | Technologies |
|---|---|
| Frontend | React, JavaScript, CSS |
| Frontend tooling | Vite |
| Backend | Node.js, Express.js |
| Database | PostgreSQL |
| Database connectivity | pg |
| File storage | Supabase Storage |
| Authentication | bcrypt, express-session |
| Session storage | PostgreSQL, connect-pg-simple |
| Security | Helmet, express-rate-limit, file-type |
| File handling | Multer |
| Other backend packages | cors, dotenv, @supabase/supabase-js |
| Version control | Git and GitHub |
| Frontend document libraries | PDF.js, JSZip, Papa Parse, SheetJS, and other document libraries |

## Application Architecture

TrustVault has three main parts:

1. **React frontend:** Provides the interface for authentication, document management, sharing, support, and administration.
2. **Express backend:** Handles API requests, authentication, authorization, file operations, and audit events.
3. **PostgreSQL and Supabase Storage:** PostgreSQL stores application data and sessions. Supabase Storage stores uploaded document objects.

Uploaded files are stored in the private Supabase Storage bucket named `trustvault-documents`. The backend uses server-side Supabase credentials to perform storage operations.

## Project Structure

```text
TrustVault/
├── client/
│   ├── src/
│   │   ├── assets/
│   │   ├── AdminDashboard.jsx
│   │   ├── AdminDashboard.css
│   │   ├── App.jsx
│   │   ├── App.css
│   │   ├── DocumentViewer.jsx
│   │   ├── DocumentViewer.css
│   │   ├── index.css
│   │   └── main.jsx
│   ├── package.json
│   └── vite.config.js
│
├── server/
│   ├── src/
│   │   ├── middleware/
│   │   ├── routes/
│   │   ├── services/
│   │   ├── db.js
│   │   ├── server.js
│   │   ├── test-audit.js
│   │   ├── test-db.js
│   │   └── verify-audit.js
│   └── package.json
│
├── docs/
├── PROMPTS.md
├── THREATS.md
├── README.md
└── .gitignore
