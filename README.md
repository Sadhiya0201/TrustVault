# TrustVault – Secure Document Management and Sharing

TrustVault is a secure document management and sharing application. It allows users to upload, view, download, and share documents with controlled permissions. It also includes administrator features, support tickets, and audit logging.

## Live Application

- **Frontend:** https://trust-vault-sigma-rosy.vercel.app/
- **Backend:** https://trustvault-api-lvdl.onrender.com
- **GitHub Repository:** https://github.com/Sadhiya0201/TrustVault

## Features

### 1. User Authentication

- User registration and login.
- Password hashing using bcrypt.
- Session-based authentication.
- PostgreSQL-backed session storage.
- Login rate limiting.
- Generic login error messages to avoid revealing whether an email address is registered.
- Secure logout and session handling.

### 2. Document Management

- Upload documents to private storage.
- View and download authorized documents.
- View documents owned by the logged-in user.
- Access documents shared with the user.
- Validate uploaded file types and sizes.
- Calculate SHA-256 hashes to support file-integrity verification.
- Delete documents with authorization checks.

### 3. Document Sharing

- Share documents with other registered users.
- Set view-only or download permissions.
- Change sharing permissions.
- Revoke document access.
- Check permissions on the server before allowing document access.

### 4. Administrator Features

- Administrator dashboard.
- Administrative document and user management features.
- Access restrictions for administrative operations.
- Audit records for relevant administrative actions.

### 5. Support System

- Submit support tickets.
- View support-related information.
- Restrict support operations according to user roles.

### 6. Audit Logging

- Record important application activities.
- Maintain audit records for document and sharing operations.
- Verify audit-log hash-chain integrity.
- Include relevant security events in the audit trail.

## Supported File Formats

The application currently has validation support configured for the following file extensions:

| Category      | Configured formats             |
| ------------- | ------------------------------ |
| Documents     | PDF, TXT, RTF, DOCX, ODT       |
| Spreadsheets  | CSV, XLSX, ODS                 |
| Presentations | PPTX, ODP                      |
| Images        | JPG, JPEG, PNG, GIF, WEBP, BMP |
| Archives      | ZIP, 7Z, RAR                   |
| Data files    | JSON, XML                      |

**Maximum upload size:** 10 MB per file.

The application checks file extensions, MIME types, and file content where applicable. Some formats still require additional testing. Configured support does not mean every listed format has passed manual testing.

### Manual Upload Testing Status

The following results are based on the manual upload tests performed so far.

| Result                        | Formats                                                                         |
| ----------------------------- | ------------------------------------------------------------------------------- |
| Accepted                      | PDF, TXT, DOCX, ODT, CSV, XLSX, PPTX, JPEG, PNG, GIF, WEBP, BMP, ZIP, JSON, XML |
| Rejected during testing       | RTF, ODS, ODP                                                                   |
| Further verification required | JPG, valid 7Z and RAR archives                                                  |

ZIP upload was accepted. However, browsing the ZIP contents and opening individual files inside it is not yet straightforward.

These results are testing observations, not a claim that all supported formats have been fully verified.

## Technology Stack

### Frontend

- React.js
- JavaScript
- CSS
- Vite

### Backend

- Node.js
- Express.js
- PostgreSQL
- `pg`
- `bcrypt`
- `express-session`
- `connect-pg-simple`
- Multer

### Storage and Security

- Supabase Storage
- `file-type`
- `fflate`
- `express-rate-limit`
- Helmet
- dotenv
- CORS

### Database and Deployment

- Neon PostgreSQL
- Render
- Vercel

## Application Architecture

TrustVault uses a React frontend and an Express.js backend.

1. Users interact with the React frontend.
2. The frontend sends requests to the Express backend.
3. The backend authenticates users and checks their permissions.
4. PostgreSQL stores user, document, sharing, session, and audit information.
5. Uploaded files are stored in a private Supabase Storage bucket.
6. The backend checks authorization before providing access to documents.

The frontend is not trusted to enforce document permissions. Authorization checks are performed by the backend.

## Security Approach

TrustVault includes several security measures:

- Passwords are hashed using bcrypt.
- User sessions are stored in PostgreSQL.
- Protected routes require authentication.
- Role-based authorization restricts administrative operations.
- Document ownership and sharing permissions are checked on the server.
- Revoked permissions are checked before document access.
- Private storage is used for uploaded documents.
- File uploads have size and content-validation checks.
- SHA-256 hashes support document-integrity verification.
- Audit logging records important application activities.
- Login requests are rate-limited.

Security testing and additional verification are documented in [THREATS.md](THREATS.md).

## Local Setup

### Requirements

Install the following before running the project:

- Node.js
- npm
- PostgreSQL, or access to the configured database
- Access to the configured Supabase Storage project

### 1. Clone the repository

```bash
git clone https://github.com/Sadhiya0201/TrustVault.git
cd TrustVault
```

### 2. Set up the backend

Open a terminal and run:

```bash
cd server
npm install
```

Create your environment file:

```powershell
copy .env.example .env
```

Add the required database, session, storage, and application configuration values to `server/.env`.

Start the backend from the `server` directory:

```bash
npm run dev
```

The backend is configured to run on port `5000`.

### 3. Set up the frontend

Open a separate terminal from the project root and run:

```bash
cd client
npm install
```

Start the frontend from the `client` directory:

```bash
npm run dev
```

The frontend development server uses port `5173`.

### 4. Create a production build

From the `client` directory, run:

```bash
npm run build
```

This creates the production frontend build.

### 5. Open the application

Open the frontend development URL in your browser:

```text
http://localhost:5173
```

Make sure the backend is running before testing application features that require the API.

## Project Documentation

- [THREATS.md](THREATS.md) – Security threat model, implemented protections, verification results, and pending security testing.
- [PROMPTS.md](PROMPTS.md) – AI development prompt history, responses, user reviews, and related development outcomes.

## Testing Status

Manual testing has been performed for authentication, document access, sharing permissions, permission revocation, document deletion, administrator and support authorization, SQL injection handling, private storage access, session handling, and audit-log verification.

The audit verifier successfully checked 382 audit records during the recorded verification. This does not establish protection against every possible privileged database modification or deletion.

A complete automated test suite has not yet been configured. The current `npm test` script is a placeholder.

Further testing is documented in `THREATS.md`, including archive handling, production security configuration, backup and recovery, and performance testing.

## Project Status

TrustVault is deployed and its main application features have been implemented. Security testing and additional verification are ongoing.

The documentation distinguishes implemented features, completed tests, and work that still requires verification.

## Author

**Dudekula Sadhiya**

B.Tech – Computer Science and Engineering
