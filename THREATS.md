# TrustVault — Security Threat Model

## 1. Project Overview

TrustVault is a secure document-sharing application that allows users to upload private documents and share them with other registered users using specific access permissions.

The application is intended to provide authentication, controlled document access, permission management, immediate revocation, and audit logging.

Security must be enforced by the backend. Hiding buttons or restricting pages in the frontend is not sufficient to protect documents.

This document records the threats, expected controls, and verification evidence. A mitigation listed here is not automatically considered implemented or effective.

## 2. Security Objectives

The main security objectives are:

- Prevent unauthorized users from accessing private documents.
- Ensure that only authorized users can view or download shared documents.
- Allow document owners to control and revoke access.
- Prevent users from changing permissions they do not own.
- Maintain reliable records of security-related actions.
- Protect account credentials, sessions, and uploaded files.
- Prevent unauthorized modification or deletion of audit records.
- Ensure that a failed security-critical operation does not silently succeed.

## 3. Assets to Protect

| Asset                               | Why it must be protected                                     |
| ----------------------------------- | ------------------------------------------------------------ |
| User accounts                       | Prevent unauthorized account access.                         |
| Password credentials                | Prevent exposure of user passwords.                          |
| Session information                 | Prevent session theft and impersonation.                     |
| Uploaded documents                  | Protect private and confidential files.                      |
| Sharing permissions                 | Ensure access is granted only as intended.                   |
| Document metadata                   | Prevent unauthorized information disclosure or modification. |
| Audit records                       | Preserve accountability and traceability.                    |
| Database credentials                | Prevent unauthorized database access.                        |
| Environment secrets                 | Protect sensitive application configuration.                 |
| File storage paths and storage keys | Prevent path traversal and direct access to private files.   |

## 4. Identified Security Threats

### Threat 1: Unauthorized Document Access

**Threat:**

An attacker may attempt to access another user's document by guessing or changing a document ID, URL, storage key, or API request.

**Impact:**

Private documents or their metadata could be exposed to unauthorized users.

**Mitigation:**

- Authenticate requests on the backend.
- Check document ownership or an active sharing permission for every protected access request.
- Enforce authorization on every route that returns document metadata or content.
- Do not rely on frontend restrictions or unpredictable identifiers as authorization controls.
- Keep private files outside publicly served directories.
- Resolve storage keys on the server; never accept an arbitrary filesystem path from a client.
- Return a safe authorization response without exposing whether unrelated private documents exist, where practical.

**Verification:**

- Create two separate user accounts.
- Create or upload a document as the first account.
- Attempt to access it as the second account without permission.
- Repeat using a direct API request and a changed document ID or storage key.
- Confirm that access is denied and no document content or sensitive metadata is returned.

**Implementation status:** Authenticated document listing and owner-filtered downloads are implemented. The owner's listing and download were manually tested, and unauthenticated requests were rejected. A separate-account attempt to access another user's document has not yet been tested, so cross-user authorization remains unverified.

### Threat 2: Access Remaining After Revocation

**Threat:**

A user whose document access has been revoked may attempt to use an old URL, document ID, session, or previously available API request.

**Impact:**

A revoked user could continue accessing a document.

**Mitigation:**

- Check the current permission status on every protected document request.
- Ensure revocation updates the authoritative permission record.
- Do not treat an old share URL or document ID as proof of authorization.
- Avoid long-lived public file URLs that bypass the application authorization check.
- Ensure caches, temporary links, and alternate download routes cannot bypass revocation.
- Make the permission change and its required audit event part of one database transaction where practical.

**Verification:**

- Share a document with a recipient account.
- Confirm that the recipient can access it while permission exists.
- Revoke the permission as the owner.
- Retry using the same session, document ID, URL, and API request.
- Confirm that access is denied after the revocation transaction commits.

**Implementation status:** Immediate revocation has not yet been demonstrated as implemented and verified.

### Threat 3: View-Only Permission Bypass

**Threat:**

A user with view-only permission may attempt to download a document by directly calling a download endpoint, modifying a frontend request, or using an alternate file-serving route.

**Impact:**

Documents may be downloaded without the owner's authorization.

**Mitigation:**

- Enforce permission type on the backend for every content-delivery route.
- Check the requested operation against the user's current permission.
- Separate view and download authorization decisions.
- Ensure alternate endpoints, range requests, and file-serving paths do not bypass permission checks.
- Never assume that hiding a download button prevents downloading.
- Define precisely what “view” means for the application. A browser-rendered document may still be captured by a user; do not promise that viewing prevents screenshots or copying.

**Verification:**

- Give a recipient view permission.
- Test the permitted viewing workflow.
- Attempt download through the normal endpoint and direct API requests.
- Test alternate routes and relevant HTTP methods.
- Confirm that download is denied.
- Repeat with download permission and verify the intended download behavior.

**Implementation status:** View/download enforcement has not yet been demonstrated as implemented and verified.

### Threat 4: Unauthorized Sharing or Permission Changes

**Threat:**

A user may attempt to share, modify permissions for, or revoke access to a document owned by someone else.

**Impact:**

Document owners may lose control over their documents, and unauthorized users may gain access.

**Mitigation:**

- Require authentication for sharing and revocation operations.
- Verify document ownership on the backend before changing permissions.
- Restrict permission-management operations to the document owner or an explicitly authorized administrator.
- Validate recipient identities and allowed permission values.
- Prevent mass assignment of ownership or permission fields from client-supplied objects.
- Use parameterized SQL queries and database constraints.

**Verification:**

- Use separate owner and non-owner accounts.
- Attempt to share, change permissions, and revoke access using the non-owner account.
- Change document IDs and recipient IDs in the requests.
- Confirm each unauthorized operation is rejected and the permission table remains unchanged.

**Implementation status:** Sharing and revocation routes and their authorization tests have not yet been demonstrated as complete.

### Threat 5: Weak Password Storage or Credential Exposure

**Threat:**

Passwords may be stored in plaintext, hashed using an unsuitable method, exposed in API responses, or leaked through logs and error messages.

**Impact:**

A database exposure could reveal credentials and enable account takeover, including on other services where users reuse passwords.

**Mitigation:**

- Hash passwords with bcrypt before storing them.
- Use an appropriate work factor and review it as deployment requirements change.
- Never store or log plaintext passwords.
- Never return password hashes through APIs.
- Validate password input and account for bcrypt's maximum input length.
- Use generic login failure messages to reduce account enumeration.
- Keep database credentials and session secrets outside source control.

**Verification:**

- Inspect stored user records and confirm that passwords are represented by bcrypt hashes.
- Test login with correct and incorrect passwords.
- Confirm registration and login responses do not contain password hashes.
- Review application logs and tracked files for accidental secrets.
- Confirm local environment files are ignored by Git and only safe example configuration is tracked.

**Current evidence:** bcrypt hashing and password comparison were tested. Registration validation rejected an empty request, a short password, and a password exceeding the configured UTF-8 byte limit. A valid test registration and login were completed. Incorrect credentials returned a generic error. The API response did not expose the password hash. The local `.env` file is ignored by Git. These are local manual tests, not a complete automated security test suite.

### Threat 6: Session Theft, Fixation, or Misconfiguration

**Threat:**

An attacker may attempt to obtain or reuse another user's session identifier, or exploit insecure session-cookie settings.

**Impact:**

An attacker could impersonate an authenticated user.

**Mitigation:**

- Use server-side session storage.
- Regenerate the session identifier after successful authentication.
- Destroy the server-side session on logout.
- Configure cookies with `HttpOnly`, `Secure` in HTTPS production, and an appropriate `SameSite` policy.
- Use a strong session secret stored outside source control.
- Set an appropriate session lifetime.
- Review proxy and HTTPS configuration before deployment.
- Do not log session identifiers or secrets.

**Verification:**

- Confirm a successful login changes the session identifier.
- Confirm protected endpoints reject requests without a valid session.
- Log out and retry with the old session cookie.
- Confirm the old session no longer authenticates.
- Inspect cookie attributes in browser developer tools or HTTP response headers.
- Test production cookie behavior over HTTPS.

**Current evidence:** PostgreSQL-backed sessions are configured. The login flow regenerates the session, and logout destroys it. `HttpOnly`, `SameSite=Lax`, and production-dependent `Secure` cookie settings are configured. Local manual tests confirmed login, `/me`, logout, and rejection of the old session after logout. Production HTTPS behavior remains unverified.

### Threat 7: Malicious or Unsafe File Uploads

**Threat:**

An attacker may upload unexpected file types, oversized files, misleading filenames, or files designed to exploit unsafe file handling.

**Impact:**

The application could expose users to malicious files, resource exhaustion, path traversal, or unintended server-side execution.

**Mitigation:**

- Restrict permitted file types according to the application's requirements.
- Validate file content where appropriate; do not trust the client-provided MIME type or extension alone.
- Enforce upload size limits.
- Generate server-controlled storage names.
- Never use an untrusted filename as a filesystem path.
- Store uploaded files outside publicly accessible directories.
- Prevent uploaded files from being executed as application code.
- Set safe content-disposition and content-type headers when serving files.
- Consider malware scanning based on the application's risk and deployment environment.

**Verification:**

- Test permitted and disallowed file types.
- Test oversized files and misleading MIME types/extensions.
- Test filenames containing path traversal sequences.
- Confirm uploaded content cannot be accessed through an unprotected public path.
- Confirm rejected uploads do not leave unintended files or database records.

**Current evidence:** A PDF upload was successfully tested with an authenticated account and returned HTTP 201. The backend accepts PDF, JPEG, and PNG MIME types, enforces a 10 MB limit and one-file limit, checks file signatures against declared MIME types, checks filename extensions, sanitizes filenames, and generates server-controlled storage keys. Uploaded files are stored in `server/private-storage`, outside the public frontend directory.

Manual negative tests produced the expected responses:
- Unauthenticated upload: HTTP 401.
- Fake text content disguised as a PDF: HTTP 415.
- PDF content declared as PNG: HTTP 415.
- PDF content with a misleading PNG extension: HTTP 415.
- Upload exceeding 10 MB: HTTP 413.

The successful upload was verified in PostgreSQL. Its document metadata, SHA-256 hash, and corresponding audit event were recorded. The stored file was also confirmed in the private storage directory. The storage directory is excluded from Git.

**Limitations:** These are local manual tests, not an automated upload security suite. Path traversal attempts, image uploads, malware scanning, and production filesystem permissions have not been independently verified. No document download or sharing endpoint has been completed. Database and filesystem operations cannot form one fully atomic transaction; cleanup after a failed database operation is best-effort.

### Threat 8: SQL Injection

**Threat:**

An attacker may submit crafted input intended to alter database queries.

**Impact:**

An attacker could access, modify, or delete database information without authorization.

**Mitigation:**

- Use parameterized SQL queries for user-controlled values.
- Avoid constructing SQL statements by concatenating untrusted input.
- Validate input types and allowed values.
- Use a restricted database account with only the privileges required by the application.
- Keep detailed database errors out of client-facing responses.

**Verification:**

- Review queries for string concatenation involving user input.
- Test suspicious input in email addresses, identifiers, filenames, and other API fields.
- Confirm that input is treated as data rather than executable SQL.
- Inspect database role privileges and verify that the application role is not a superuser and lacks unnecessary permissions.

**Current evidence:** Authentication queries use parameterized values. The backend connects using a restricted PostgreSQL role rather than a superuser. The role's privileges were inspected. Every new database query must still be reviewed as features are added.

### Threat 9: Audit Log Tampering

**Threat:**

A user or compromised application component may attempt to modify, delete, truncate, or reorder existing audit records.

**Impact:**

Security events could be hidden, and accountability or incident investigation could be undermined.

**Mitigation:**

- Do not expose application endpoints for editing or deleting audit records.
- Restrict the application database role to the minimum required audit-table privileges, normally `SELECT` and `INSERT`.
- Add database triggers that reject `UPDATE`, `DELETE`, and `TRUNCATE`.
- Link audit entries with cryptographic hashes that include the previous entry hash.
- Serialize concurrent audit writes to avoid conflicting chain updates.
- Provide a verifier that recalculates hashes and checks chain links.
- Consider independently protected checkpoints or external anchoring for stronger tamper evidence.

**Verification:**

- Attempt `UPDATE`, `DELETE`, and `TRUNCATE` against the audit table.
- Confirm database triggers reject these operations.
- Verify the application role lacks update and delete privileges.
- Run the audit-chain verifier and confirm existing records pass.
- In a controlled test environment, verify that a modified record or broken chain is detected.

**Current evidence:** The application database role has `SELECT` and `INSERT` privileges on `audit_logs`, without `UPDATE` or `DELETE`. Database triggers rejecting `UPDATE`, `DELETE`, and `TRUNCATE` were tested in pgAdmin. The audit verifier successfully checked the existing test records. Those records are test entries, not proof that every real business action is audited.

**Limitation:** A database owner or sufficiently privileged administrator may be able to disable triggers or rewrite the database. A hash chain alone does not prevent a privileged attacker from rewriting the entire chain. TrustVault should therefore be described as having database-level append-only protections and hash-chain verification, not absolute immutability.

### Threat 10: Missing, Duplicate, or Inconsistent Audit Records

**Threat:**

A security-related action may occur without an audit entry, create duplicate entries, or produce an audit entry that does not match the actual operation.

**Impact:**

The audit history may be incomplete or misleading.

**Mitigation:**

- Identify which security actions require audit records.
- Integrate audit creation into the relevant backend workflows.
- Use a shared database transaction for a business operation and its audit insertion wherever both are database operations.
- Roll back the business operation if its required audit insertion fails.
- Define how failed operations and repeated requests should be recorded.
- Record the actor, action, relevant document, timestamp, and safe contextual details.
- Never store passwords, session secrets, or document contents in audit details.
- Design retry behavior to avoid duplicate events where exactly-once recording is required.

**Verification:**

- Execute each implemented auditable action.
- Check that the expected audit record is created exactly once.
- Force an audit insertion failure in a controlled test and confirm the associated database operation rolls back where atomicity is required.
- Check that failed or unauthorized operations are recorded according to the documented audit policy.
- Confirm audit details do not contain secrets.

**Current evidence:** Hash-chained audit insertion and verification infrastructure exists and has been tested using standalone test records. The test records are not evidence that all real business operations are audited. Atomic audit coverage for each business operation remains to be implemented and tested. The login audit currently uses a separate audit transaction from the session workflow, so end-to-end atomicity should not be claimed.

### Threat 11: Cross-Site Request Forgery (CSRF)

**Threat:**

An attacker may attempt to make a logged-in user's browser submit an unwanted request using the user's active session.

**Impact:**

Unauthorized actions could be performed using the victim's account.

**Mitigation:**

- Review CSRF risk for all cookie-authenticated state-changing endpoints.
- Implement CSRF tokens or another well-defined protection strategy where required by the authentication and deployment design.
- Validate request origins where appropriate as defense in depth.
- Configure `SameSite` cookies deliberately.
- Do not treat CORS alone as a complete CSRF defense.
- Ensure state-changing operations use appropriate HTTP methods and do not occur through `GET` requests.

**Verification:**

- Test state-changing endpoints with missing or invalid CSRF tokens when token protection is implemented.
- Test cross-origin requests from an untrusted origin.
- Confirm legitimate frontend requests still work.
- Review cookie and CORS configuration together.

**Implementation status:** CSRF protection has not yet been demonstrated by the current implementation. Review and test it before treating cookie-authenticated state-changing routes as production-ready.

### Threat 12: Brute Force and Resource Abuse

**Threat:**

An attacker may repeatedly attempt logins, send excessive requests, or submit resource-intensive input and uploads.

**Impact:**

Accounts may be targeted, and application availability or performance may be affected.

**Mitigation:**

- Apply rate limits to authentication endpoints and other sensitive operations where appropriate.
- Set request-body and upload-size limits.
- Validate input before expensive processing.
- Monitor repeated failures and unusual traffic.
- Use a shared rate-limit store in multi-instance production deployments rather than relying on per-process memory.
- Configure proxy trust carefully when deployed behind a reverse proxy.

**Verification:**

- Send repeated login attempts and confirm the configured limit is enforced.
- Test oversized JSON bodies and file uploads.
- Confirm normal requests work after the rate-limit window resets.
- Review production behavior across multiple server instances.

**Current evidence:** A login rate limiter is configured. A local manual test confirmed that the sixth attempt was rate-limited after five attempts. The current in-memory rate-limit store is not a complete multi-instance production solution.

## 5. Trust Boundaries

The application contains several important trust boundaries:

1. **Browser to Backend:** All incoming requests, parameters, headers, and client-side state must be treated as untrusted.
2. **Backend to Database:** Database operations must use controlled queries and appropriate privileges.
3. **Backend to File Storage:** Uploaded files must be handled through protected server-side operations.
4. **User to Shared Document:** Access must depend on current ownership or sharing permissions.
5. **Application to Audit Storage:** Audit records must be protected against unauthorized modification and deletion.
6. **Deployment Environment to Application:** Secrets, HTTPS termination, proxy configuration, storage permissions, and runtime settings must be configured securely.

## 6. Critical Security Acceptance Requirements

The following requirements are essential to TrustVault's security.

| Requirement                         | Expected security behavior                                                                                                                                          |
| ----------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| G1 — Unauthorized Access Prevention | Users cannot access documents without valid ownership or sharing permission.                                                                                        |
| G2 — Immediate Revocation           | Revoked users cannot continue accessing documents through old links or requests.                                                                                    |
| G3 — Permission Enforcement         | View-only users cannot download documents, and sharing permissions are enforced server-side.                                                                        |
| G4 — Ownership Enforcement          | Only authorized owners or administrators can manage sharing and revocation.                                                                                         |
| G5 — Audit Integrity                | Required security actions produce the expected audit records, which cannot be edited or deleted through normal application operations, and tampering is detectable. |

A failure in any critical requirement must be treated as a security issue requiring investigation and correction. A requirement must not be marked as passed based only on code inspection; relevant tests must pass.

## 7. Security Testing Principles

- Test with separate user accounts and different permission levels.
- Test both frontend actions and direct backend API requests.
- Attempt unauthorized access using modified document IDs and storage identifiers.
- Test access after permission revocation using the same session and previously used request.
- Verify view-only and download permissions independently.
- Check that successful and failed security-related actions are recorded according to the audit policy.
- Test file-upload restrictions, size limits, and filename handling.
- Verify that sensitive information is not exposed in API responses, logs, or repository files.
- Test session regeneration and invalidation.
- Test CSRF defenses for cookie-authenticated state-changing requests.
- Record actual commands, expected results, observed results, and test dates.
- Distinguish manual tests from automated tests.
- Do not mark a mitigation as verified until the relevant test has actually been run.

## 8. Current Verification Record

The following table reflects the implementation and manual test evidence available at this stage. It is not a claim that the entire application is complete.

| Area                           | Evidence currently available                                                       | Remaining work                                                 |
| ------------------------------ | ---------------------------------------------------------------------------------- | -------------------------------------------------------------- |
| Password hashing               | bcrypt hash and comparison tested; password hash stored rather than plaintext      | Add repeatable automated tests                                 |
| Registration validation        | Empty, short, and over-limit passwords rejected; valid test registration completed | Add automated validation tests                                 |
| Login                          | Valid and invalid credentials tested; generic failure response observed            | Add automated authentication tests                             |
| Session lifecycle              | Login, `/me`, logout, and old-session rejection tested                             | Verify HTTPS production cookie behavior                        |
| Login rate limiting            | Local manual test confirmed rate limiting after five attempts                      | Configure shared store and production proxy settings           |
| Database least privilege       | Restricted application role and table grants inspected                             | Recheck grants after schema changes                            |
| Audit append-only controls     | `UPDATE`, `DELETE`, and `TRUNCATE` rejection tested                                | Add trigger definitions to version-controlled migration files  |
| Audit hash chain               | Existing test records passed the verifier                                          | Add automated tampering and concurrency tests                  |
| Document authorization         | Owner-filtered listing and download queries implemented; own-document access tested; cross-user denial not tested | Test access to another user's document using a separate account; implement sharing authorization if required |
| View/download permissions      | Unauthenticated listing and download returned 401; authenticated listing/download succeeded; nonexistent ID returned 404; view/download audit entries verified | Test cross-user direct API access and add automated tests |
| Immediate revocation           | Not yet verified                                                                   | Implement and test access after revocation                     |
| File-upload security           | Authenticated PDF upload and rejection cases manually tested; private storage and database audit record verified | Add automated tests, path traversal tests, malware scanning review, and production storage checks |
| CSRF protection                | Not yet verified                                                                   | Select, implement, and test a CSRF defense                     |
| Business-action audit coverage | Standalone audit insertion tested                                                  | Integrate audit writes transactionally into business workflows |

## 9. Ongoing Review and Maintenance

This threat model must be updated when:

- A new feature introduces an additional trust boundary or attack surface.
- An implementation or configuration changes.
- A test identifies a vulnerability or unexpected behavior.
- A mitigation is implemented, tested, or found insufficient.
- The application is deployed to a new environment.

For each newly implemented security control, record:

1. The threat it addresses.
2. The code or database change that implements the mitigation.
3. The test procedure used.
4. The actual result and any failure.
5. What remains unverified.

## 10. Limitations

This threat model is not a security certification. It documents risks and the controls that should be implemented and tested.

A successful local test does not automatically prove production security. Deployment configuration, HTTPS, secrets management, storage permissions, logging, backups, dependency updates, and multi-instance behavior require separate review.

**Final principle:** TrustVault's security claims must be based on implementation evidence and repeatable verification, not assumptions or AI-generated explanations.
