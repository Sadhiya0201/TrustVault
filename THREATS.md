# TrustVault — Security Threat Model

## 1. Project Overview

TrustVault is a secure document-sharing application that allows users to upload private documents and share them with other registered users using specific access permissions.

The application is intended to provide authentication, controlled document access, permission management, immediate revocation, and audit logging.

Security must be enforced by the backend. Hiding buttons or restricting pages in the frontend is not sufficient to protect documents.

## 2. Security Objectives

The main security objectives are:

- Prevent unauthorized users from accessing private documents.
- Ensure that only authorized users can view or download shared documents.
- Allow document owners to control and revoke access.
- Prevent users from changing permissions they do not own.
- Maintain reliable records of security-related actions.
- Protect account credentials, sessions, and uploaded files.
- Prevent unauthorized modification or deletion of audit records.

## 3. Assets to Protect

| Asset                | Why it must be protected                                     |
| -------------------- | ------------------------------------------------------------ |
| User accounts        | Prevent unauthorized account access.                         |
| Password credentials | Prevent exposure of user passwords.                          |
| Session information  | Prevent session theft and impersonation.                     |
| Uploaded documents   | Protect private and confidential files.                      |
| Sharing permissions  | Ensure access is granted only as intended.                   |
| Document metadata    | Prevent unauthorized information disclosure or modification. |
| Audit records        | Preserve accountability and traceability.                    |
| Database credentials | Prevent unauthorized database access.                        |
| Environment secrets  | Protect sensitive application configuration.                 |

## 4. Identified Security Threats

### Threat 1: Unauthorized Document Access

**Threat:**

An attacker may attempt to access another user's document by guessing or changing a document ID, URL, or API request.

**Impact:**

Private documents could be exposed to unauthorized users.

**Mitigation:**

- Authenticate requests on the backend.
- Check document ownership or an active sharing permission for every access request.
- Do not rely on frontend restrictions.
- Return appropriate authorization errors when access is denied.

**Verification:**

Test document access using different user accounts. Attempt to access documents without permission by changing document IDs and making direct API requests.

### Threat 2: Access Remaining After Revocation

**Threat:**

A user whose document access has been revoked may attempt to use an old URL, document ID, or previously available API request.

**Impact:**

A revoked user could continue accessing a document.

**Mitigation:**

- Check the current permission status on every protected document request.
- Ensure revocation updates the authoritative permission record.
- Avoid relying on previously generated links as proof of authorization.
- Ensure that cached or temporary access paths do not bypass revocation checks.

**Verification:**

Share a document, access it using the recipient account, revoke the permission, and then retry access through the same URL and API request.

### Threat 3: View-Only Permission Bypass

**Threat:**

A user with view-only permission may attempt to download a document by directly calling a download endpoint or modifying a frontend request.

**Impact:**

Documents may be downloaded without the owner's authorization.

**Mitigation:**

- Enforce permissions on the backend.
- Check the requested operation against the user's current permission.
- Separate view and download authorization.
- Never assume that hiding a download button prevents downloading.

**Verification:**

Give a user view-only permission. Test viewing and downloading through both the user interface and direct API requests.

### Threat 4: Unauthorized Sharing or Permission Changes

**Threat:**

A user may attempt to share, modify permissions for, or revoke access to a document owned by someone else.

**Impact:**

Document owners may lose control over their documents, and unauthorized users may gain access.

**Mitigation:**

- Require authentication for sharing and revocation operations.
- Verify document ownership on the backend.
- Restrict permission-management operations to the document owner or an explicitly authorized administrator.
- Validate recipient identities and permission values.

**Verification:**

Use separate owner and non-owner accounts. Attempt to share, change permissions, and revoke access using the non-owner account.

### Threat 5: Weak Password Storage

**Threat:**

Passwords may be stored in plaintext or using an unsuitable hashing method.

**Impact:**

A database exposure could reveal user passwords.

**Mitigation:**

- Hash passwords using bcrypt before storing them.
- Use an appropriate work factor.
- Never store plaintext passwords.
- Avoid logging passwords or returning password hashes through APIs.

**Verification:**

Inspect stored user records and confirm that passwords are represented by bcrypt hashes. Test login with both correct and incorrect passwords.

### Threat 6: Session Theft or Session Fixation

**Threat:**

An attacker may attempt to obtain or reuse another user's session identifier.

**Impact:**

An attacker could impersonate an authenticated user.

**Mitigation:**

- Use secure session configuration.
- Regenerate the session identifier after successful authentication.
- Configure appropriate HttpOnly, Secure, and SameSite cookie attributes.
- Use an appropriate session expiration policy.
- Store sessions in a controlled server-side session store.
- Invalidate sessions during logout.

**Verification:**

Inspect session behavior during login and logout. Confirm that session identifiers are regenerated after authentication and invalidated after logout.

### Threat 7: Malicious or Unsafe File Uploads

**Threat:**

An attacker may upload unexpected file types, oversized files, or files designed to exploit unsafe file handling.

**Impact:**

The application could expose users to malicious files, resource exhaustion, or unintended server-side execution.

**Mitigation:**

- Restrict permitted file types.
- Validate file size.
- Do not trust the original filename or client-provided MIME type alone.
- Generate safe server-side filenames.
- Store uploaded files outside publicly accessible directories.
- Prevent uploaded files from being executed as application code.

**Verification:**

Test permitted and disallowed file types, oversized files, and filenames containing unexpected characters. Confirm that uploaded files cannot be accessed through an unprotected public path.

### Threat 8: SQL Injection

**Threat:**

An attacker may submit crafted input intended to alter database queries.

**Impact:**

An attacker could access, modify, or delete database information without authorization.

**Mitigation:**

- Use parameterized SQL queries.
- Avoid constructing SQL statements by concatenating untrusted input.
- Validate inputs.
- Apply least-privilege database permissions where practical.

**Verification:**

Test API inputs containing SQL-special characters and injection-like strings. Confirm that they are treated as data rather than executable SQL.

### Threat 9: Audit Log Tampering

**Threat:**

A user or compromised application component may attempt to modify or delete existing audit records.

**Impact:**

Security events could be hidden or accountability could be lost.

**Mitigation:**

- Do not expose application endpoints for editing or deleting audit records.
- Restrict database permissions for audit operations.
- Consider append-only storage and cryptographic hash chaining.
- Protect signing or checkpoint information separately when stronger tamper evidence is required.

**Verification:**

Attempt to modify or delete audit records through application APIs. Test whether unauthorized changes are rejected and whether tampering can be detected.

**Important consideration:**

A hash chain alone does not prevent a sufficiently privileged attacker from rewriting the entire chain. Stronger tamper evidence requires independently protected checkpoints or another trusted storage mechanism.

### Threat 10: Missing or Duplicate Audit Records

**Threat:**

A security-related action may occur without an audit entry, or the same action may accidentally create multiple entries.

**Impact:**

The audit history may become incomplete or misleading.

**Mitigation:**

- Identify which security actions require audit records.
- Integrate audit creation into the relevant backend workflows.
- Use database transactions where appropriate.
- Define how failed operations and repeated requests should be recorded.
- Ensure audit entries contain the required actor, action, document, and timestamp information.

**Verification:**

Test each relevant action and inspect the resulting audit records. Check that the expected number of entries is created for each test scenario.

### Threat 11: Cross-Site Request Forgery (CSRF)

**Threat:**

An attacker may attempt to make a logged-in user's browser submit an unwanted request using the user's active session.

**Impact:**

Unauthorized actions could be performed using the victim's account.

**Mitigation:**

- Use appropriate cookie SameSite settings.
- Implement CSRF protection for state-changing requests where required by the application's authentication and deployment design.
- Validate request origins where appropriate.
- Avoid treating CORS alone as CSRF protection.

**Verification:**

Test state-changing requests from an untrusted origin and confirm that unauthorized cross-site requests are rejected.

### Threat 12: Brute Force and Resource Abuse

**Threat:**

An attacker may repeatedly attempt logins or submit excessive requests and uploads.

**Impact:**

Accounts may be targeted, and application availability or performance may be affected.

**Mitigation:**

- Apply rate limits to sensitive endpoints.
- Validate upload size and request input.
- Use suitable request and resource limits.
- Return safe error responses.
- Monitor repeated failed authentication attempts.

**Verification:**

Perform controlled repeated requests against the local application and confirm that configured limits are enforced.

---

## 5. Trust Boundaries

The application contains several important trust boundaries:

1. **Browser to Backend:** All incoming requests must be treated as untrusted.
2. **Backend to Database:** Database operations must use controlled queries and appropriate permissions.
3. **Backend to File Storage:** Uploaded files must be handled through protected server-side operations.
4. **User to Shared Document:** Access must depend on current ownership or sharing permissions.
5. **Application to Audit Storage:** Audit records must be protected against unauthorized modification and deletion.

## 6. Critical Security Acceptance Requirements

The following requirements are essential to TrustVault's security.

| Requirement                         | Expected security behavior                                                                                                             |
| ----------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| G1 — Unauthorized Access Prevention | Users cannot access documents without valid ownership or sharing permission.                                                           |
| G2 — Immediate Revocation           | Revoked users cannot continue accessing documents through old links or requests.                                                       |
| G3 — Permission Enforcement         | View-only users cannot download documents, and sharing permissions are enforced server-side.                                           |
| G4 — Ownership Enforcement          | Only authorized owners or administrators can manage sharing and revocation.                                                            |
| G5 — Audit Integrity                | Required security actions produce the expected audit records, which cannot be edited or deleted through normal application operations. |

A failure in any critical requirement must be treated as a security issue requiring investigation and correction.

## 7. Security Testing Principles

- Test with separate user accounts and different permission levels.
- Test both frontend actions and direct backend API requests.
- Attempt unauthorized access using modified document IDs.
- Test access after permission revocation.
- Verify view-only and download permissions independently.
- Check that failed and successful security-related actions are recorded appropriately.
- Test file upload restrictions.
- Verify that sensitive information is not exposed in API responses or logs.
- Record actual test results rather than assuming that a mitigation works.

## 8. Security Documentation Status

This document records the initial threat analysis and proposed security controls for TrustVault.

Listing a mitigation does not mean that it has already been implemented or verified.

As development progresses, this document should be updated with feature-specific threats, implementation details, test methods, and actual verification results.

The goal is to maintain an honest and continuously updated security assessment of the application.
