# TrustVault – Security Threat Model

## 1. Introduction

TrustVault is a secure document management and sharing application. It allows registered users to upload, view, download, and share documents. It also includes an administrator dashboard, support ticket system, and audit logging.

This document identifies security threats that could affect the application, explains the protections implemented, and describes how those protections can be verified.

The main security objective is to ensure that users can access only the documents and information they are authorized to access.

## 2. Security Objectives

The application focuses on the following security objectives:

- **Confidentiality:** Prevent unauthorized users from accessing private documents and account information.
- **Integrity:** Detect changes to stored document content.
- **Authentication:** Verify the identity of users before allowing protected operations.
- **Authorization:** Ensure that users can perform only the actions permitted by their roles and document permissions.
- **Accountability:** Record important activities through audit logging.
- **Availability:** Reduce the risk of misuse and excessive requests affecting the application.

## 3. Threats, Protections, and Verification

### 3.1 Unauthorized Account Access

**Threat:**

An unauthorized person may try to access another user's account by guessing passwords, using incorrect credentials, or attempting to reuse an existing session.

**Implemented protections:**

- Passwords are hashed using bcrypt before being stored.
- Password hashing uses a work factor of 12.
- Login responses do not reveal whether an email address or password was incorrect.
- Sessions are regenerated during registration and login.
- Session cookies use the HttpOnly setting.
- Session cookies use a one-hour maximum age.
- Login requests are rate-limited.

**Verification steps:**

1. Register an account with a valid email and password.
2. Check the database to confirm that the password is stored as a hash rather than plain text.
3. Attempt to log in with an incorrect password.
4. Attempt to log in with an unregistered email.
5. Confirm that unsuccessful login attempts receive a generic authentication error.
6. Check that repeated login requests are subject to rate limiting.
7. Verify that a successful login creates a new session.

### 3.2 Unauthorized Access to Documents

**Threat:**

A user may try to access another person's document by changing a document ID or directly requesting a document URL.

**Implemented protections:**

- Document APIs require authentication.
- Document ownership is checked by the backend.
- Shared-document access is checked against the permission records.
- Viewing and downloading are handled through protected backend routes.
- The backend does not rely only on frontend visibility or hidden buttons.

**Verification steps:**

1. Create two separate user accounts.
2. Upload a document using the first account.
3. Log in using the second account.
4. Try to access the first account's document using its document ID.
5. Confirm that access is denied when no sharing permission exists.
6. Share the document and repeat the request using the permitted account.
7. Verify that access follows the assigned permission.

### 3.3 Unauthorized Document Sharing

**Threat:**

A user may attempt to share a document they do not own or create permissions for an unauthorized recipient.

**Implemented protections:**

- The sharing endpoint requires authentication.
- The backend checks document ownership.
- The recipient must be a registered user.
- Sharing permissions are restricted to `view` and `download`.
- A user cannot share their own document with themselves.
- Sharing operations and audit records are handled within a database transaction.

**Verification steps:**

1. Log in as a document owner.
2. Share a document with another registered account.
3. Try sharing a document owned by another account.
4. Try sharing with an unregistered email address.
5. Try submitting an unsupported permission value.
6. Confirm that unauthorized sharing attempts are rejected.

### 3.4 Access After Permission Revocation

**Threat:**

A recipient may try to access a document after the owner has revoked their permission. A previously known document ID or URL may still be used to make another request.

**Implemented protections:**

- The owner can revoke a sharing permission.
- Revocation removes the corresponding permission record.
- Document access requests check the current permission records.
- Access decisions are enforced by backend routes rather than depending on frontend state.

**Verification steps:**

1. Share a document with a second account.
2. Confirm that the recipient can access it while permission exists.
3. Revoke the permission as the owner.
4. Retry using the same session, document ID, and URL.
5. Confirm that new access requests are denied.

**Remaining work:**

Complete end-to-end testing with separate accounts, including requests made after revocation and any relevant concurrent access scenarios.

### 3.5 Malicious or Invalid File Uploads

**Threat:**

An attacker may upload unsupported files, misleading file extensions, or content that does not match the declared file type.

**Implemented protections:**

- Only PDF, JPEG, and PNG files are accepted.
- File MIME types are checked against file content signatures.
- File extensions are checked against the accepted file types.
- File size is restricted.
- Original filenames are sanitized.
- Generated storage keys are used instead of trusting uploaded filenames.
- Files are stored outside the public frontend directory.

**Verification steps:**

1. Upload a valid PDF.
2. Upload a valid JPEG.
3. Upload a valid PNG.
4. Try uploading an unsupported file type.
5. Try changing an unsupported file's extension to an accepted extension.
6. Try uploading a file larger than the configured limit.
7. Confirm that invalid uploads are rejected.

### 3.6 Direct Access to Private Storage

**Threat:**

An attacker may try to access a document directly through a predictable storage key or a publicly accessible URL, bypassing the application's authentication and permission checks.

**Implemented protections:**

- Documents are stored in the private Supabase Storage bucket named `trustvault-documents`.
- Generated UUID-based storage keys are used instead of relying on original filenames.
- The backend uses server-side Supabase credentials to perform storage operations.
- Document retrieval is handled through protected backend API endpoints.
- The backend checks authentication, ownership, and sharing permissions before returning document content.

**Verification steps:**

1. Upload a document using an authenticated account.
2. Confirm that the document is stored in the private Supabase bucket.
3. Attempt to access the stored object without going through the application's authorized backend route.
4. Request the document API without authentication.
5. Try accessing a document belonging to another user without a sharing permission.
6. Confirm that unauthorized access is denied.
### 3.7 Document Tampering

**Threat:**

A stored document may be modified or corrupted after upload. Returning modified content without detecting the change could compromise document integrity.

**Implemented protections:**

- A SHA-256 hash is calculated during upload.
- The hash is stored with the document metadata.
- File size is checked during document retrieval.
- The SHA-256 hash is recalculated before returning the file.
- The calculated hash is compared with the stored hash using a timing-safe comparison.

The integrity check can be represented as:

\[
H(F_{\text{current}})=H(F_{\text{stored}})
\]

Where \(H\) represents SHA-256 and \(F\) represents the document content.

If the hashes do not match, the file integrity verification fails.

**Verification steps:**

1. Upload a valid document.
2. Confirm that its hash is stored in the database.
3. Retrieve the document through the protected API.
4. Confirm that an unchanged document passes integrity verification.
5. In a controlled test environment, modify the stored file.
6. Request the document again.
7. Confirm that the integrity check rejects modified content.

### 3.8 SQL Injection

**Threat:**

An attacker may submit specially crafted input to manipulate database queries and access or modify information without authorization.

**Implemented protections:**

- PostgreSQL queries use parameterized values.
- User-supplied values are not directly concatenated into SQL query strings in the implemented routes.
- Backend validation is applied to important inputs.

**Verification steps:**

1. Test authentication and document endpoints with unexpected input.
2. Submit SQL-like strings in email and other text fields.
3. Check that the input is treated as data rather than executable SQL.
4. Inspect the relevant queries to confirm parameterized values are used.

### 3.9 Unauthorized Administrator Access

**Threat:**

A normal user may try to access administrator information or perform administrator-only actions by directly requesting administrator API endpoints.

**Implemented protections:**

- Administrator APIs require authentication.
- Administrator routes use role-checking middleware.
- The backend checks the user's administrator role.
- Administrator access is not based only on frontend dashboard visibility.

**Verification steps:**

1. Log in using a normal user account.
2. Request an administrator endpoint.
3. Confirm that access is denied.
4. Log in using an administrator account.
5. Request the same endpoint.
6. Confirm that access is available only to an authorized administrator.

### 3.10 Unauthorized Support Ticket Access

**Threat:**

A user may try to view, modify, or send messages to another user's support ticket.

**Implemented protections:**

- Support endpoints require authentication.
- Regular users can access only their own tickets.
- Administrator access is checked separately.
- Ticket status updates require administrator authorization.
- Ticket creation, messages, and status changes are recorded through audit logging.

**Verification steps:**

1. Create a support ticket using the first account.
2. Log in using a second account.
3. Try accessing the first account's ticket.
4. Confirm that the second account cannot access it.
5. Test administrator access separately.
6. Verify that unauthorized status updates are rejected.

### 3.11 Session Misuse

**Threat:**

An attacker may try to reuse a stolen session or access protected resources after logging out.

**Implemented protections:**

- Sessions are stored using PostgreSQL-backed session storage.
- Session cookies use HttpOnly.
- Session IDs are regenerated during registration and login.
- Logout destroys the session and clears the session cookie.
- Session cookies have a configured expiration time.

**Verification steps:**

1. Log in and access an authenticated endpoint.
2. Log out.
3. Retry the protected endpoint using the previous session.
4. Confirm that the request is no longer authenticated.
5. Verify that the session cookie is cleared during logout.

### 3.12 Excessive Login Requests

**Threat:**

An attacker may send repeated login attempts to overload the authentication endpoint or repeatedly guess passwords.

**Implemented protections:**

- A login rate limiter is applied to the login endpoint.
- The configured limit is 20 requests within a 15-minute window.
- Rate-limit response headers are enabled.

**Verification steps:**

1. Send repeated login requests within the configured period.
2. Check the response after the configured limit is reached.
3. Confirm that the application returns the rate-limit response.

### 3.13 Unauthorized Access to Audit Information

**Threat:**

A normal user may try to view administrative audit records or information about other users' activities.

**Implemented protections:**

- Administrator audit-log endpoints are protected by authentication and administrator-role checks.
- Audit records include information about important application activities.
- The administrator API returns audit information separately from ordinary user endpoints.

**Verification steps:**

1. Log in using a normal user account.
2. Attempt to access the administrator audit-log endpoint.
3. Confirm that access is denied.
4. Log in as an administrator.
5. Request the audit logs and verify the returned records.

### 3.14 Unauthorized or Unsafe Document Deletion

**Threat:**

An unauthorized user may attempt to delete another user's document. An incomplete deletion process could also leave a document accessible after deletion, preserve active sharing permissions, or remove the file without recording the action.

**Implemented protections:**

- Only the document owner can initiate document deletion.
- The backend checks document ownership while locking the relevant database row.
- The document is marked as `deletion_pending` before storage cleanup.
- Active sharing permissions are revoked during the deletion process.
- A deletion audit event records the action, original filename, deletion status, and number of revoked permissions.
- The database transaction is committed before the Supabase Storage object is removed.
- After successful storage cleanup, the document status is updated to `deleted`.
- Documents marked `deletion_pending` or `deleted` are excluded from active document listings.
- If storage cleanup fails, the document remains pending and inaccessible so cleanup can be retried.
- The implementation avoids creating duplicate deletion audit events during a cleanup retry.

**Verification performed:**

1. Deleted a temporary document (Doc15) using its owner account.
2. Confirmed that it no longer appeared in the active document listing or could be viewed.
3. Confirmed that its database status became `deleted`.
4. Confirmed that its Supabase Storage object was absent.
5. Confirmed that a deletion audit event was recorded.
6. Attempted deletion without the required ownership. The request returned `404`, and the original document remained intact.
7. Deleted a shared document (Doc16) using its owner account.
8. Confirmed that the recipient could no longer view the document.
9. Confirmed that the sharing activity showed the permission as revoked.
10. Confirmed that the administrator audit log recorded the deletion event with `revokedShareCount: 1`.

These tests verify the tested deletion and deletion-triggered permission-revocation scenarios. They do not establish that every possible failure, retry, or concurrent-deletion scenario has been tested.

## 4. Additional Security Considerations
The following areas require attention during deployment and further security testing.

### 4.1 Production CORS Configuration

The current backend CORS configuration allows the local Vite frontend origin:

`http://localhost:5173`

Credentials are enabled so that cookie-based session authentication can work across the configured frontend and backend origins.

The deployed frontend uses:

`https://trust-vault-sigma-rosy.vercel.app`

The production backend must explicitly allow the deployed frontend origin instead of relying only on the local development origin. The allowed origin and credential settings must be configured consistently and verified with actual production API requests.

The frontend uses `/api` as its API base path. Production routing must ensure that these requests reach the deployed backend at:

`https://trustvault-api-lvdl.onrender.com`

The local Vite development proxy does not automatically configure production routing.

### 4.2 Secure Production Cookies

The session cookie is configured to use the Secure flag in production.

The production environment must use HTTPS so that secure session cookies are transmitted only over encrypted connections.

### 4.3 Environment Variables

Sensitive configuration such as database credentials and the session secret must remain in environment variables.

The `.env` file must not be committed to GitHub.

### 4.4 Database and Storage Backups

Database backups and private document-storage backups should be configured for production. Backup restoration should also be tested.

### 4.5 File Download and Memory Usage

Document viewing and downloading currently read file contents into memory before returning them. Further testing is needed to understand memory usage with larger files and multiple simultaneous requests.

### 4.6 Cross-Site Request Forgery

Because the application uses cookie-based sessions, CSRF protection should be evaluated before production deployment. SameSite cookie settings and CORS restrictions alone should not be treated as a complete CSRF security strategy.

### 4.7 Audit Log Integrity

Audit records include previous-hash and entry-hash fields. The audit-chain verification script was run successfully and verified 382 records:

- Legacy-format records: 1
- Numeric canonical records: 1
- String canonical records: 380
- Total verified records: 382

The successful verification confirms that the current verifier accepted all 382 records. Further testing is still needed to confirm that unauthorized database-level modifications are detected and that audit records cannot be silently modified by unauthorized users.
## 5. Security Verification Summary

| Security area | Protection implemented | Verification status / remaining work |
| --- | --- | --- |
| Authentication | bcrypt password hashing and session-based login | Negative login and session tests remain |
| Authorization | Authentication and role checks | Additional cross-account access tests remain |
| Document sharing | Owner checks and permission records | Separate-account sharing tests remain |
| Permission revocation | Current permission checks and deletion-triggered revocation | Deletion-triggered revocation verified; manual revocation tests remain |
| Document deletion | Owner checks, pending state, permission revocation, and audit logging | Doc15 and Doc16 deletion scenarios verified |
| File uploads | File type, content, and size validation | Invalid and oversized file tests remain |
| Private storage | Private Supabase bucket, server-side storage access, and generated keys | Direct-access security tests remain |
| File integrity | SHA-256 and size verification | Controlled tampering test remains |
| Database security | Parameterized queries | Additional input security tests remain |
| Administrator access | Administrator middleware | Normal-user access-denial test remains |
| Support tickets | Ownership and role checks | Cross-user ticket tests remain |
| Session security | Session regeneration and HttpOnly cookie configuration | Session reuse and logout invalidation tests remain |
| Login protection | Rate limiting | Rate-limit test remains |
| Audit logging | Activity records, hash fields, and audit-chain verifier | 382 records verified; adversarial database modification tests remain |

## 6. Current Limitations and Remaining Work

The following tasks should be completed before treating the application as production-ready:

1. Complete end-to-end document-sharing tests using separate user accounts.
2. Test the normal manual permission-revocation flow and verify that recipients cannot access documents afterward.
3. Test file tampering in a controlled environment.
4. Complete administrator and support-ticket authorization tests.
5. Verify session invalidation after logout and test session reuse.
6. Configure and verify production CORS for the deployed frontend and confirm production API routing.
7. Verify production HTTPS and secure session-cookie behavior.
8. Evaluate and implement appropriate CSRF protection for cookie-based authentication.
9. Test file handling with larger documents and concurrent requests.
10. Configure database and private storage backups and test restoration.
11. Test whether unauthorized database-level changes to audit records are detected and prevented.
12. Configure a complete automated test suite; the current `npm test` script is still a placeholder.

The successful audit-chain verification and deletion tests do not replace these remaining security and deployment checks.
## 7. Conclusion

TrustVault includes security controls for authentication, authorization, document uploads, private storage, sharing permissions, administrator access, and audit logging.

Security cannot be established only by implementing protective code. Each control must also be tested against realistic unauthorized requests and unexpected inputs.

This document distinguishes the protections implemented in the application from tests and deployment tasks that still need to be completed.
