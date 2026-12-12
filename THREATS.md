# TrustVault – Security Threat Model

## 1. Introduction

TrustVault is a secure document management and sharing application. It allows registered users to upload, view, download and share documents. It also includes an administrator dashboard, support ticket system and audit logging.

This document identifies security threats that could affect the application, describes the protections implemented and records the security tests performed.

The main security goals are:

- Prevent unauthorized access to private documents.
- Ensure document owners control sharing and deletion.
- Allow owners to revoke document access.
- Enforce view-only and download permissions.
- Protect uploaded files and verify file integrity.
- Maintain an audit trail of important activities.
- Prevent unauthorized administrative actions.

## 2. Application Security Objectives

| ID | Security objective | Expected behavior |
|---|---|---|
| G1 | Unauthorized access prevention | Users must not access documents without permission. |
| G2 | Immediate access revocation | Revoked users must lose access, including through previously known document URLs or IDs. |
| G3 | Permission enforcement | View-only users must not be able to download documents. |
| G4 | Owner and admin authorization | Only authorized owners or administrators can perform restricted actions. |
| G5 | Audit integrity | Important activities must be recorded in an audit trail that can be checked for modification. |

## 3. Identified Security Threats and Mitigations

### 3.1 Unauthorized Account Access

**Threat:**

An attacker may attempt to access another user's account using an incorrect password, an unregistered email address or stolen credentials.

**Implemented protections:**

- Passwords are hashed using bcrypt before being stored.
- The application uses a bcrypt work factor of 12.
- Login requires valid credentials.
- Generic login errors avoid revealing whether an email address is registered.
- Login sessions are regenerated after authentication.
- A login rate limiter is configured.

**Verification performed:**

- Tested login using a registered email address with an incorrect password.
- Tested login using an unregistered email address.
- Both attempts were rejected.
- Both cases displayed the same generic message: `Invalid email or password`.
- Tested repeated login requests to verify rate limiting.

**Rate-limit test result:**

- The configured limit is 20 requests per 15 minutes.
- Additional login requests are restricted after the limit is reached.
- Login attempts can be made again after the 15-minute restriction window resets.

**Status:** Implemented and manually tested.

### 3.2 Unauthorized Document Access

**Threat:**

A user may try to access another user's document by changing a document ID or directly requesting a document URL.

**Implemented protections:**

- Document routes require authentication.
- The server checks document ownership and sharing permissions.
- Access decisions are made on the backend, not only through frontend visibility.
- Private documents are stored in a private Supabase Storage bucket.
- Document retrieval uses protected backend routes.

**Verification performed:**

- Tested document access using different user accounts.
- Tested unauthorized document access through API requests.
- Tested access without the required authorization.
- Checked that users could access documents only when they had the required permission.
- Checked that shared documents appeared in the recipient's workspace.

**Status:** Implemented and manually tested. The tested unauthorized-access attempts were rejected.

### 3.3 Unauthorized Sharing and Permission Changes

**Threat:**

A user may try to share documents they do not own or change permissions without authorization.

**Implemented protections:**

- Sharing routes require authentication.
- The backend checks document ownership before allowing sharing actions.
- Sharing is limited to registered recipients.
- The application supports view and download permission types.
- Users cannot share a document with themselves.
- Sharing operations use a database transaction.

**Verification performed:**

- Tested document sharing through the application.
- Tested sharing attempts by users who were not document owners.
- Tested unauthorized permission changes.
- Tested sharing with invalid recipient accounts.
- Tested view-only and download permissions through API requests.
- Checked that recipients do not receive the normal delete option for shared documents.

**Status:** Implemented and manually tested. The tested authorization and permission checks passed.

### 3.4 Failure to Revoke Document Access

**Threat:**

A recipient may continue accessing a document after the owner revokes permission, especially if the recipient has already copied the document URL or ID.

**Implemented protections:**

- The application removes the active permission record when access is revoked.
- Document access checks use current permission records.
- The backend does not rely only on the frontend document list to decide whether access is allowed.

**Verification performed:**

- Tested revoking access through the application.
- Confirmed that the revoked document no longer appeared in the recipient's document list.
- Tested access using a previously known document URL.
- Tested direct access using the document ID.
- Tested whether the revoked recipient could view or download the document.
- Checked access after the recipient logged out and logged in again.

**Status:** Implemented and manually tested. The tested revocation scenarios passed.

### 3.5 Unauthorized Document Deletion

**Threat:**

A user may try to delete another user's document or delete a document shared with them.

**Implemented protections:**

- Deletion is protected by backend authorization checks.
- The application checks document ownership before allowing deletion.
- Document deletion updates the document's database status.
- Associated stored files are removed.
- Existing sharing permissions are revoked when the owner deletes the document.
- Deletion activity is recorded in the audit trail.

**Verification performed:**

**Doc15:**

- The owner deleted the document.
- The document was no longer available in the active document list.
- The document status was updated to deleted in the database.
- The associated storage object was absent.
- A deletion audit event was recorded.
- An unauthorized deletion attempt returned a 404 response, and the original document remained intact.

**Doc16:**

- The owner deleted a shared document.
- The recipient could no longer view the document.
- The sharing activity reflected permission revocation.
- The administrator audit record included the deletion and `revokedShareCount: 1`.

**Status:** Implemented and manually tested. Both documented deletion scenarios passed.

### 3.6 Malicious or Invalid File Uploads

**Threat:**

An attacker may upload a file with a misleading extension, incorrect MIME type, invalid content or unexpected file structure.

**Implemented protections:**

- File uploads require authentication.
- Upload middleware checks allowed MIME types.
- The backend checks file extensions and file content.
- File signatures are checked using file-type detection where applicable.
- Text files are checked for valid UTF-8 content.
- JSON files are checked by parsing their content.
- XML files receive basic content validation.
- RTF files are checked for an RTF header.
- Office and OpenDocument archives are checked for required internal files.
- Uploaded filenames are sanitized.
- Files larger than 10 MB are rejected.
- SHA-256 hashes are generated for uploaded files.

**Configured supported extensions:**

| Category | Extensions |
|---|---|
| Documents | PDF, TXT, RTF, DOCX, ODT |
| Spreadsheets | CSV, XLSX, ODS |
| Presentations | PPTX, ODP |
| Images | JPG, JPEG, PNG, GIF, WEBP, BMP |
| Archives | ZIP, 7Z, RAR |
| Data | JSON, XML |

**Manual upload testing — 12 December 2026:**

The following 15 formats were accepted during testing:

PDF, TXT, DOCX, ODT, CSV, XLSX, PPTX, JPEG, PNG, GIF, WEBP, BMP, ZIP, JSON and XML.

The following three formats were rejected:

- RTF
- ODS
- ODP

The following formats require further verification:

- JPG: The accepted image test specifically confirmed JPEG. The separate JPG extension still needs confirmation.
- 7Z: The supplied sample was only a signature-test fixture, not a complete archive.
- RAR: The supplied sample was not a complete archive.

**ZIP viewing observation:**

- The ZIP upload was accepted.
- When opened, the application displayed the archive contents.
- Navigating and opening individual files inside the archive was not straightforward.

ZIP browsing and individual-file viewing need further improvement.

**Limitations:**

- Upload acceptance does not prove that every file can be viewed or downloaded correctly.
- Basic XML validation is not full XML security validation.
- Office archive checks do not establish complete compliance with every document format specification.
- Malware scanning has not been verified.
- ZIP-bomb resistance has not been fully tested.

### 3.7 Private Storage Exposure

**Threat:**

An attacker may try to access uploaded documents directly from the storage provider without going through the application's authorization checks.

**Implemented protections:**

- Uploaded documents are stored in a private Supabase Storage bucket.
- The application uses backend storage operations to retrieve documents.
- Document metadata is maintained in the database.
- Storage keys are generated using UUIDs rather than relying on original filenames.

**Verification performed:**

- Tested private storage access protections.
- Tested unauthorized access to stored documents.
- Checked that document retrieval uses the protected application backend.

**Status:** Implemented and manually tested. The tested private-storage access protections passed.

### 3.8 File Integrity Manipulation

**Threat:**

An uploaded document may be modified or replaced after upload, resulting in a different file being served to the user.

**Implemented protections:**

- The application calculates a SHA-256 hash during upload.
- The stored file size is checked during retrieval.
- The application recalculates the file hash and compares it with the stored hash.
- A timing-safe comparison is used for hash verification.
- Storage key and file metadata are validated before retrieval.

**Verification performed:**

- Tested file integrity verification.
- Tested the application's handling of file-integrity failures.
- Checked that file retrieval uses stored integrity information.

**Status:** Implemented and manually tested. The tested file-integrity checks passed.

### 3.9 SQL Injection and Database Manipulation

**Threat:**

An attacker may submit specially crafted input to manipulate database queries or access unauthorized records.

**Implemented protections:**

- Database operations use parameterized queries.
- User input is validated before processing.
- Authentication and authorization checks are performed before protected database actions.
- Database access uses PostgreSQL.
- Database credentials are stored in environment variables rather than committed to the repository.

**Verification performed:**

- Tested SQL injection attempts against application inputs and database-related operations.
- Checked that the tested malicious inputs did not bypass the application's expected behavior.

**Status:** Implemented and manually tested. The tested SQL injection scenarios passed.

### 3.10 Unauthorized Administrator and Support Access

**Threat:**

A normal user may attempt to access administrator features or perform support-related actions without the required permissions.

**Implemented protections:**

- Administrative routes are protected by authentication and role authorization.
- Administrator functionality is separated from normal user functionality.
- Support and administrative operations are handled through backend routes.

**Verification performed:**

- Tested administrator access restrictions using a normal user account.
- Tested unauthorized access to administrator and support-related operations.
- Checked role-based authorization for restricted actions.

**Status:** Implemented and manually tested. The tested administrator and support authorization checks passed.

### 3.11 Session Hijacking and Session Misuse

**Threat:**

An attacker may attempt to reuse a stolen session or access a user's account through an improperly managed session.

A session is how the server remembers that a user has successfully logged in. The browser sends the session cookie with protected requests so the server can identify the authenticated user.

**Implemented protections:**

- The application uses server-side sessions.
- PostgreSQL is used for session storage.
- Sessions are regenerated during registration and login.
- The session cookie uses the HttpOnly setting.
- The session has a configured one-hour maximum age.
- Logout destroys the session and clears the cookie.

**Verification performed:**

- Tested logout and confirmed that the session is destroyed.
- Tested reuse of an old session after logout.
- Confirmed that the old session could not be used to access protected resources.
- Tested document access using an expired session.
- Confirmed that an expired session could not access documents.

**Status:** Implemented and manually tested. The tested logout, old-session reuse and expired-session document-access scenarios passed.

### 3.12 Brute-Force Login Attempts

**Threat:**

An attacker may repeatedly attempt to guess a user's password.

**Implemented protections:**

- A login rate limiter is configured.
- The configured limit is 20 requests per 15 minutes.
- Generic login errors avoid revealing whether an account exists.

**Verification performed:**

- Tested repeated login requests.
- Confirmed that additional requests were restricted after the configured limit was reached.
- Confirmed that login attempts could be made again after the 15-minute restriction window reset.

**Status:** Implemented and manually tested. The configured login rate-limiting behavior passed.

### 3.13 Audit Log Manipulation

**Threat:**

An attacker or privileged database user may try to modify or delete audit records to hide important activity.

**Implemented protections:**

- Important application actions are recorded in an audit trail.
- Audit records include information used to identify and verify their sequence.
- A hash-chain verification process checks the integrity of existing audit records.
- Audit verification has been run against the existing records.

**Verification performed:**

The audit-chain verifier successfully processed 382 existing records:

| Record category | Count |
|---|---:|
| Legacy records | 1 |
| Numeric canonical records | 1 |
| String canonical records | 380 |
| Total | 382 |

The verifier accepted the existing records.

**Limitations:**

Successful verification confirms that the checked records passed the verifier. It does not prove that the audit trail is resistant to every privileged database modification, deletion or complete chain replacement.

### 3.14 Cross-Site Request Forgery and Other Web Attacks

**Threat:**

An attacker may try to make an authenticated user's browser send unwanted requests or exploit weaknesses in browser-based interactions.

**Current protections and considerations:**

- Authentication is required for protected backend routes.
- Session cookies use HttpOnly.
- The application uses CORS configuration.
- Backend authorization checks are used for protected actions.

Further CSRF and production browser-security review remains necessary.

## 4. Additional Security and Deployment Considerations

### 4.1 CORS and Frontend-to-Backend Communication

The local backend configuration allows the frontend origin `http://localhost:5173` and enables credentials.

Deployed frontend:

https://trust-vault-sigma-rosy.vercel.app/

Deployed backend:

https://trustvault-api-lvdl.onrender.com

Production CORS behavior and rejection of unauthorized origins still require final review.

### 4.2 HTTPS and Secure Cookies

The deployed application uses HTTPS URLs for its frontend and backend.

Production session-cookie settings, including Secure and SameSite attributes, should be reviewed and recorded.

### 4.3 Environment Variable Protection

**Implemented protections:**

- Environment-specific configuration is stored in environment variables.
- The `.env` file is excluded from normal Git tracking.
- A tracked `.env.example` file documents required configuration without storing actual secrets.

**Further review:**

- Check production environment variables.
- Confirm that database, storage and session secrets are not exposed in frontend code.
- Review repository history for accidentally committed credentials.

### 4.4 Database and Storage Consistency

The application uses PostgreSQL for document metadata and Supabase Storage for uploaded file contents.

The upload process attempts to clean up the stored object if the database operation fails.

The database and external storage service do not share one atomic transaction. Cleanup is a compensating operation, so failure scenarios require further testing.

### 4.5 File Size and Resource Consumption

**Implemented protections:**

- The upload middleware enforces a maximum file size of 10 MB.
- The middleware limits the number of uploaded files and form fields per request.

Large-file retrieval, concurrent uploads, memory usage and archive extraction resource limits require further testing.

### 4.6 Backup and Recovery

Backup and recovery behavior has not yet been verified.

Database and storage backup configuration, recovery procedures and restoration consistency require review.

### 4.7 Automated Security Testing

A complete automated security and integration test suite has not yet been configured.

The current `npm test` script is a placeholder and does not execute a real automated test suite.

Automated authentication, authorization, sharing, revocation, upload, integrity and audit tests remain future work.

## 5. Verification Summary

| Area | Current status | Evidence |
|---|---|---|
| Password hashing | Implemented | bcrypt with work factor 12 |
| Invalid login handling | Manually tested — passed | Wrong password and unregistered email both rejected with the same generic error |
| Login rate limiting | Manually tested — passed | 20 requests per 15 minutes; additional requests restricted until the window resets |
| Session management | Manually tested — passed | Logout, old-session reuse and expired-session document access tested |
| Document authorization | Manually tested — passed | Unauthorized document access and API authorization tested |
| Document sharing | Manually tested — passed | Unauthorized sharing and permission changes tested |
| Access revocation | Manually tested — passed | Previous document URL and ID access tested after revocation |
| Document deletion | Manually tested — passed | Doc15 and Doc16 scenarios verified |
| Private storage | Manually tested — passed | Unauthorized storage access protections tested |
| File upload validation | Partially tested | 15 formats accepted; RTF, ODS and ODP rejected; JPG, valid 7Z and valid RAR need confirmation |
| ZIP viewing | Partially tested | ZIP accepted, but individual-file navigation is not straightforward |
| File integrity | Manually tested — passed | Integrity verification scenarios tested |
| SQL injection protection | Manually tested — passed | Tested malicious input scenarios did not bypass expected behavior |
| Administrator and support authorization | Manually tested — passed | Unauthorized access checks tested |
| Audit trail | Implemented and verifier run | 382 existing records passed verification |
| CORS | Configured | Production behavior needs review |
| CSRF protection | Not fully verified | Review pending |
| Backup and recovery | Not verified | Configuration and restoration test pending |
| Automated security tests | Not configured | A complete automated test suite remains pending |

## 6. Pending Security Testing

The following areas require further testing or investigation.

### 6.1 File Upload and Archive Handling

- Investigate why RTF files are rejected during upload.
- Investigate why ODS files are rejected during upload.
- Investigate why ODP files are rejected during upload.
- Test the separate JPG extension.
- Test valid 7Z and RAR archives.
- Improve ZIP archive browsing so users can navigate and open individual files inside an archive.
- Test corrupted files and files with misleading extensions or MIME types.
- Verify rejection of files exceeding the 10 MB upload limit.
- Test archive extraction limits and protection against ZIP-bomb attacks.

### 6.2 Audit Trail Integrity

- Test whether modifying an existing audit record is detected by the audit-chain verifier.
- Test whether deleting an audit record is detected.
- Evaluate protection against unauthorized changes made directly to the database.

### 6.3 Production Configuration and Web Security

- Verify production CORS configuration and rejection of unauthorized origins.
- Verify HTTPS and production session-cookie settings, including Secure and SameSite attributes.
- Review CSRF protection for state-changing requests.
- Review frontend input handling, output rendering and security headers.
- Review production environment variables and secret protection.

### 6.4 Database and Storage Recovery

- Test upload cleanup when a database operation fails.
- Test storage cleanup failure handling during document deletion.
- Confirm database and storage backup configurations.
- Test restoring database records and uploaded documents.
- Verify consistency between restored database metadata and stored files.

### 6.5 Performance and Automated Testing

- Test simultaneous file uploads and large document retrieval.
- Evaluate memory usage during file handling.
- Configure and run automated authentication, authorization, sharing, revocation, upload, integrity and audit tests.

These tests and investigations remain outstanding. Their results will be added after verification.

## 7. Conclusion

TrustVault includes security controls intended to protect user accounts, documents, file uploads, sharing permissions, storage and audit records.

The implementation includes password hashing, authenticated backend routes, ownership and permission checks, private file storage, file validation, SHA-256 integrity verification, session management, login rate limiting and audit-chain verification.

Manual testing has confirmed important security behaviors, including rejection of invalid login attempts, rate limiting, unauthorized document access, sharing authorization, access revocation, document deletion, private storage protection, file integrity checks, SQL injection protection, administrator authorization and session expiration behavior.

The audit-chain verifier successfully processed 382 existing records.

File upload testing accepted 15 formats. RTF, ODS and ODP were rejected. The separate JPG extension and valid 7Z and RAR archives still require verification. ZIP viewing also needs improvement because navigating and opening individual files inside the archive is not straightforward.

Other outstanding work includes audit tampering scenarios, production configuration review, CSRF, backup and recovery, performance and automated testing.

TrustVault therefore has several implemented and manually tested security controls, while other areas remain under investigation. Security claims are limited to the scenarios that have actually been tested and recorded.