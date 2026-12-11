# TrustVault - Secure Document Management and Sharing Platform

TrustVault is a secure document management and sharing platform developed for the second round of a fresher hiring hackathon.

The application allows users to upload documents, manage their files, share documents with other registered users, and control access through permissions. It also includes a separate administrator dashboard, support ticket management, and audit logging.

## Application Links

- **GitHub Repository:** [TrustVault](https://github.com/Sadhiya0201/TrustVault)
- **Live Application:** To be added after Vercel deployment.

## Technology Stack

| Technology         | Purpose                       | Documentation                                                               |
| ------------------ | ----------------------------- | --------------------------------------------------------------------------- |
| React.js           | Frontend interface            | [React](https://react.dev/)                                                 |
| JavaScript         | Application logic             | [JavaScript Guide](https://developer.mozilla.org/en-US/docs/Web/JavaScript) |
| CSS                | User interface styling        | [CSS](https://developer.mozilla.org/en-US/docs/Web/CSS)                     |
| Node.js            | Backend runtime               | [Node.js](https://nodejs.org/docs/latest/api/)                              |
| Express.js         | Backend APIs                  | [Express](https://expressjs.com/)                                           |
| PostgreSQL         | Database                      | [PostgreSQL](https://www.postgresql.org/docs/)                              |
| bcrypt             | Password hashing              | [bcrypt](https://www.npmjs.com/package/bcrypt)                              |
| express-session    | Login session management      | [express-session](https://www.npmjs.com/package/express-session)            |
| connect-pg-simple  | PostgreSQL session storage    | [connect-pg-simple](https://www.npmjs.com/package/connect-pg-simple)        |
| Multer             | File upload handling          | [Multer](https://www.npmjs.com/package/multer)                              |
| Helmet             | Security-related HTTP headers | [Helmet](https://helmetjs.github.io/)                                       |
| express-rate-limit | Request rate limiting         | [express-rate-limit](https://www.npmjs.com/package/express-rate-limit)      |
| dotenv             | Environment configuration     | [dotenv](https://www.npmjs.com/package/dotenv)                              |
| Git and GitHub     | Version control               | [Git](https://git-scm.com/doc) · [GitHub](https://docs.github.com/)         |

## Main Features

### 1. User Authentication

- User registration and login.
- Password hashing using bcrypt.
- Email validation and duplicate-account checking.
- Server-side session management.
- Login and logout functionality.

### 2. Secure Document Upload

- Authenticated document uploads.
- PDF, JPEG, and PNG file support.
- File extension, MIME type, and content-signature validation.
- File size restrictions.
- Private server-side document storage.
- Generated storage keys.
- SHA-256 file hashing and integrity information.

### 3. Document Management

- View a list of uploaded documents.
- View documents based on ownership or sharing permissions.
- Download documents when authorized.
- Verify file size and SHA-256 integrity before serving document content.

### 4. Document Sharing

- Share documents with registered users through email addresses.
- Two permission types: `view` and `download`.
- Backend ownership and permission checks.
- Revoke previously granted document access.
- Record sharing and revocation activities.

### 5. Sharing Activity

- View document-sharing activity.
- View revocation history.
- Retrieve sharing information from audit records.

### 6. Administrator Dashboard

The administrator has a separate dashboard with:

- Overview statistics.
- User management information.
- Document information.
- Sharing activity.
- Audit logs.
- Support ticket management.

Administrator APIs require authentication and an administrator role.

### 7. Support Ticket System

- Create support tickets.
- Select a support category.
- View personal support tickets.
- Send support messages.
- Administrator access to support tickets.
- Update ticket statuses.
- Record important support activities.

### 8. Audit Logging

Important application activities are recorded in the audit system, including authentication, document operations, sharing, revocation, and support-related actions.

The audit system also includes hash-chain information and database-level protections against unauthorized changes.

## Application Architecture

The application has three main parts:

**Frontend - React.js**

Displays the user interface, document pages, and administrator dashboard. It communicates with the backend through API requests.

**Backend - Node.js and Express.js**

Handles authentication, sessions, file uploads, document operations, permissions, administrator operations, and support requests.

**Database - PostgreSQL**

Stores user information, document metadata, permissions, session information, support tickets, and audit records.

The backend is responsible for checking authentication and authorization. The frontend alone does not decide whether a user can access a document.

## Project Structure

```text
TrustVault/
│
├── client/
│   └── src/
│       ├── assets/
│       ├── AdminDashboard.jsx
│       ├── AdminDashboard.css
│       ├── App.jsx
│       ├── App.css
│       ├── index.css
│       └── main.jsx
│
├── server/
│   ├── src/
│   │   ├── middleware/
│   │   │   └── requireAdmin.js
│   │   ├── routes/
│   │   │   ├── authRoutes.js
│   │   │   ├── uploadRoutes.js
│   │   │   ├── documentRoutes.js
│   │   │   ├── sharingActivityRoutes.js
│   │   │   ├── supportRoutes.js
│   │   │   └── adminRoutes.js
│   │   ├── services/
│   │   │   └── auditService.js
│   │   ├── db.js
│   │   └── server.js
│   │
│   ├── private-storage/
│   └── package.json
│
├── docs/
├── PROMPTS.md
├── THREATS.md
└── .gitignore
```

## Running the Application Locally

### Requirements

- [Node.js](https://nodejs.org/)
- [PostgreSQL](https://www.postgresql.org/download/)
- [Git](https://git-scm.com/downloads)

### 1. Clone the repository

```bash
git clone https://github.com/Sadhiya0201/TrustVault.git
cd TrustVault
```

### 2. Install backend dependencies

```bash
cd server
npm install
```

### 3. Configure environment variables

Create a `.env` file inside the `server` folder.

```env
DB_HOST=localhost
DB_PORT=5432
DB_NAME=your_database_name
DB_USER=your_database_user
DB_PASSWORD=your_database_password

SESSION_SECRET=your_long_random_session_secret

PORT=5000
NODE_ENV=development
```

Use your own PostgreSQL database details and a strong random session secret. Do not commit the `.env` file to GitHub.

### 4. Prepare PostgreSQL

Create the database and prepare the required application tables using the database setup for this application.

The session store expects a PostgreSQL table named `session` to exist. Automatic table creation is disabled in the current configuration.

### 5. Start the backend

From the `server` directory:

```bash
npm run dev
```

The backend uses port `5000` by default.

### 6. Install frontend dependencies

Open another terminal and navigate to the `client` folder:

```bash
cd client
npm install
```

### 7. Start the frontend

```bash
npm run dev
```

The Vite development server normally uses:

```text
http://localhost:5173
```

The current backend CORS configuration allows this local frontend address.

## Main API Routes

| API Route                       | Purpose                                                  |
| ------------------------------- | -------------------------------------------------------- |
| `/api/health`                   | Backend health check                                     |
| `/api/auth`                     | Registration, login, logout, and current-user operations |
| `/api/documents`                | Document operations                                      |
| `/api/documents/shared-with-me` | Documents shared with the logged-in user                 |
| `/api/sharing-activity`         | Sharing and revocation history                           |
| `/api/support`                  | Support tickets and messages                             |
| `/api/admin`                    | Administrator operations                                 |

Important document endpoints:

```text
POST   /api/documents/
GET    /api/documents/
GET    /api/documents/shared-with-me
GET    /api/documents/:id/view
GET    /api/documents/:id/download
POST   /api/documents/:id/share
DELETE /api/documents/:id/share/:userId
```

Protected routes require authentication, and document operations also apply the relevant ownership or permission checks.

## Security Measures

The application includes the following security measures:

- bcrypt password hashing.
- Server-side session management.
- Session regeneration during registration and login.
- Authentication middleware.
- Administrator-role authorization.
- Parameterized SQL queries.
- Document ownership and permission checks.
- File extension, MIME type, and content-signature validation.
- Private file storage.
- Generated storage keys.
- SHA-256 file integrity verification.
- Login rate limiting.
- Helmet security headers.
- Audit logging.

Further details about security risks, implemented protections, and remaining verification work are available in [THREATS.md](./THREATS.md).

## Testing

The following areas have been manually checked during development:

- Registration and login.
- Session behavior and logout.
- Unauthorized document requests.
- Document upload validation.
- Document listing and downloading.
- Missing document handling.
- Document metadata and audit records.
- Database permissions and audit protections.

These are manual checks and should not be considered a complete automated test suite. The backend's current `npm test` command is a placeholder.

## Deployment

**Deployment platform:** [Vercel](https://vercel.com/)

**Live application URL:** To be added after deployment.

**Backend API URL:** To be added after backend deployment.

Deployment configuration, environment variables, database connectivity, and frontend-backend communication will be updated here after deployment is completed and tested.

## Project Documentation

- [AI Prompt and Development Log](./PROMPTS.md)
- [Security Threat Model](./THREATS.md)

## Repository

[Open TrustVault on GitHub](https://github.com/Sadhiya0201/TrustVault)
