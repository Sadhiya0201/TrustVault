# TrustVault

TrustVault is a full-stack document management and sharing application. Users can upload documents, manage their files, share them with registered users, and control access to shared documents. The application also includes an administrator dashboard, support tickets, and audit logging.

## Project Links

- **Live application:** https://trust-vault-sigma-rosy.vercel.app/
- **Backend API:** https://trustvault-api-lvdl.onrender.com
- **GitHub repository:** https://github.com/Sadhiya0201/TrustVault

The application is deployed online. Reviewers can access the live application through a web browser without installing the project or running it from a terminal.

## Features

### User accounts and authentication

- User registration and login.
- Password hashing with bcrypt.
- Session-based authentication.
- Role-based access for users and administrators.
- Login rate limiting.

### Document management

- Upload support for multiple document formats.
- Maximum upload size: 10 MB per file.
- Validate file types and file content.
- View and download documents when access is permitted.
- Manage uploaded documents.
- Delete documents through an owner-authorized process.

**Supported file formats:**

| Category      | Formats                        |
| ------------- | ------------------------------ |
| Documents     | PDF, TXT, RTF, DOCX, ODT       |
| Spreadsheets  | CSV, XLSX, ODS                 |
| Presentations | PPTX, ODP                      |
| Images        | JPEG, JPG, PNG, GIF, WEBP, BMP |
| Archives      | ZIP, 7Z, RAR                   |
| Data files    | JSON, XML                      |

### Document viewing

- Integrated multi-format document viewer.
- View supported documents within the application.
- Support for PDF, text, office documents, spreadsheets, presentations, images, and archive files.
- Archive viewing using browser-side archive processing.

### Document sharing

- Share documents with registered users by email.
- Grant view or download permissions.
- Revoke sharing permissions.
- Track sharing activity.
- Revoke active shares when a document is deleted.

### Administration and support

- Separate administrator dashboard.
- Administrator authentication and access control.
- Support ticket management.
- Audit records for important application actions.

### Audit and security

- Record important application activities.
- Verify audit records and audit-chain integrity.
- Use server-side authorization checks for protected operations.
- Store uploaded documents in private cloud storage.

## Technology Stack

| Area                        | Technologies                                                     |
| --------------------------- | ---------------------------------------------------------------- |
| Frontend                    | React, JavaScript, CSS                                           |
| Frontend tooling            | Vite                                                             |
| Backend                     | Node.js, Express.js                                              |
| Database                    | PostgreSQL                                                       |
| Database connectivity       | pg                                                               |
| File storage                | Supabase Storage                                                 |
| Authentication              | bcrypt, express-session                                          |
| Session storage             | PostgreSQL, connect-pg-simple                                    |
| Security                    | Helmet, express-rate-limit, file-type                            |
| File handling               | Multer                                                           |
| Other backend packages      | cors, dotenv, @supabase/supabase-js                              |
| Frontend document libraries | PDF.js, JSZip, Papa Parse, SheetJS, and other document libraries |
| Version control             | Git and GitHub                                                   |
| Deployment                  | Vercel and Render                                                |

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
│   ├── public/
│   │   └── libarchive/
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
```

## Deployment

- **Frontend:** Deployed on Vercel.
- **Backend:** Deployed on Render.
- **Database:** PostgreSQL production database.
- **Document storage:** Private Supabase Storage bucket.

The frontend communicates with the deployed backend through the `/api` routes.

## Accessing the Application

To review the deployed application:

1. Open the [TrustVault live application](https://trust-vault-sigma-rosy.vercel.app/).
2. Register or log in with an authorized account.
3. Explore the available document management and sharing features.
4. Use an authorized administrator account to access the administrator dashboard.

An internet connection and a modern web browser are required. The live application does not require reviewers to install Node.js, configure a database, or run terminal commands.

**Note:** The backend runs on a free hosting instance and may take some time to respond after a period of inactivity.

## Security and Development Documentation

- `THREATS.md` documents identified security threats, mitigations, and verification details.
- `PROMPTS.md` records the actual AI prompts and responses used during project development.
