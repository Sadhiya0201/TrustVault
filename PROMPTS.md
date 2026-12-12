# TrustVault – AI Prompts and Development Process

## 1. Introduction

This document records how AI assistance was used during the development of TrustVault.

AI was used as a development assistant to help understand requirements, explore implementation approaches, explain code, identify possible security issues and troubleshoot errors.

The project decisions, code review, corrections, testing and final acceptance remained part of the development process.

**Important note:** The prompt descriptions below are summaries of the actual development requests, not claimed verbatim quotations. The document records known development work and commit references. It does not invent prompts, test results or future features.

## 2. Development Approach

The development process followed these principles:

- Understand the project requirements before choosing technologies.
- Review technology suggestions instead of accepting them automatically.
- Ask for explanations of unfamiliar technologies and code.
- Review generated code and its effect on the existing project.
- Test implemented features before documenting them as complete.
- Correct unsuitable suggestions and implementation issues.
- Keep security documentation aligned with the actual application.
- Avoid claiming that an untested feature or security control has passed.

## 3. AI-Assisted Development Records

### Record 1 – Project Planning and Security Requirements

**Date:** 10 December 2026

**Related commit:** [4b2e607 – Initial AI prompts and security threat model](https://github.com/Sadhiya0201/TrustVault/commit/4b2e607)

**Role:** AI development assistant and security-documentation helper.

**Action:** Help plan the application and understand its security requirements.

**Task:** Identify the main features, security objectives and possible threats for a secure document management and sharing application.

**Context and files:** TrustVault project requirements and initial documentation, including `THREATS.md` and `PROMPTS.md`.

**AI response:** Helped organize the application requirements into security objectives, threats, mitigations and verification points.

**What needed review and what the user did:** The proposed security documentation needed to be checked against the actual challenge requirements. The user treated it as a working document rather than proof that every control had already been implemented.

**Verification:** Compared the documented objectives with the required application behavior.

**Outcome:** Initial security documentation and AI-development history were added to the project.

### Record 2 – Technology Selection and Project Dependencies

**Date:** 10 December 2026

**Related commit:** [9bb8ed9 – Backend dependencies and secure storage setup](https://github.com/Sadhiya0201/TrustVault/commit/9bb8ed9)

**Role:** AI development assistant.

**Action:** Help evaluate the application technology stack and required backend dependencies.

**Task:** Select a suitable technology stack for the document management application and understand the role of each technology.

**Context and files:** TrustVault project structure and application requirements.

**AI response:** Suggested possible technologies and dependencies for the frontend, backend, database, authentication, uploads and storage.

**What needed review and what the user did:** Some proposed technology choices were not suitable for the user's project direction. The user questioned and rejected unsuitable suggestions instead of accepting them automatically. The selected direction used React, JavaScript and CSS for the frontend, with Node.js, Express.js and PostgreSQL for the backend and database.

**Verification:** Reviewed whether the selected technologies matched the project requirements and the development environment.

**Outcome:** Backend dependencies and secure-storage-related setup were added.

### Record 3 – Dependency Security Review

**Date:** 10 December 2026

**Related commit:** [fa2afb2 – Remove vulnerable development dependency](https://github.com/Sadhiya0201/TrustVault/commit/fa2afb2)

**Role:** AI development assistant and dependency-review helper.

**Action:** Review project dependencies for security concerns.

**Task:** Identify an unsuitable or vulnerable development dependency and correct the dependency setup.

**Context and files:** Backend package configuration and installed dependencies.

**AI response:** Assisted with reviewing the dependency issue and the change needed to remove the affected development dependency.

**What needed review and what the user did:** The dependency change needed to be checked rather than adding or removing packages without considering their purpose. The user reviewed the proposed change and the resulting dependency configuration.

**Verification:** Checked the dependency configuration after the removal.

**Outcome:** The vulnerable development dependency was removed.

### Record 4 – Backend Foundation, Authentication and Audit Logging

**Date:** 11 December 2026

**Related commit:** [c6b89c8 – Establish secure backend foundation and audit logging](https://github.com/Sadhiya0201/TrustVault/commit/c6b89c8)

**Role:** AI development assistant.

**Action:** Help build the backend foundation and explain authentication and audit-related code.

**Task:** Establish the backend structure, database connection, user authentication, session handling and audit logging.

**Context and files:** Node.js, Express.js, PostgreSQL, authentication routes, session configuration and audit-related backend files.

**AI response:** Assisted with backend setup, authentication logic, session management and audit logging.

**What needed review and what the user did:** The user was unfamiliar with some technologies and code, so explanations from the basics were needed. The user reviewed authentication and session behavior and tested login attempts instead of relying only on the generated implementation.

**Verification:** Tested account registration and login behavior, including incorrect credentials and unregistered email addresses.

**Outcome:** The backend foundation, authentication and audit logging were implemented.

### Record 5 – Validated Private Document Uploads

**Date:** 11 December 2026

**Related commit:** [9f989c1 – Add validated private document uploads](https://github.com/Sadhiya0201/TrustVault/commit/9f989c1)

**Role:** AI development assistant.

**Action:** Help implement authenticated document uploads and file validation.

**Task:** Add document upload handling, file validation, private storage and document metadata handling.

**Context and files:** Backend upload middleware, upload routes, storage integration and database operations.

**AI response:** Assisted with upload middleware, file validation, private storage integration and database handling.

**What needed review and what the user did:** The validation approach and claimed supported file formats needed to match the actual implementation. The user reviewed the extension and MIME-type configuration, asked how file content was checked, and performed manual upload tests. Untested formats were not treated as successful.

**Verification:** Tested file uploads through the application. Further format-specific results are recorded in `THREATS.md`.

**Outcome:** Validated private document upload functionality was implemented.

### Record 6 – Document Listing, Viewing and Downloads

**Date:** 11 December 2026

**Related commit:** [ddb5549 – Add secure document listing and downloads](https://github.com/Sadhiya0201/TrustVault/commit/ddb5549)

**Role:** AI development assistant.

**Action:** Help implement protected document access.

**Task:** Add document listing, viewing and downloading while checking ownership and sharing permissions.

**Context and files:** Document routes, authentication middleware, database records and private storage retrieval.

**AI response:** Assisted with document retrieval routes and backend authorization checks.

**What needed review and what the user did:** Hiding or displaying a document in the frontend alone would not establish secure access control. The user focused on checking that authorization was performed by the backend and asked for explanations of the authorization flow.

**Verification:** Tested document access using different accounts and API requests. The completed authorization results are recorded in `THREATS.md`.

**Outcome:** Protected document listing, viewing and downloading functionality was implemented.

### Record 7 – Administrator Dashboard and Support Features

**Date:** 11 December 2026

**Related commit:** [362c671 – Add admin dashboard and support features](https://github.com/Sadhiya0201/TrustVault/commit/362c671)

**Role:** AI development assistant.

**Action:** Help implement administrative and support-related functionality.

**Task:** Add administrator dashboard and support features while protecting restricted actions.

**Context and files:** Administrator-related frontend and backend routes, role authorization and support functionality.

**AI response:** Assisted with the implementation and organization of administrator and support features.

**What needed review and what the user did:** Administrative operations needed to remain restricted to authorized roles. The user reviewed role-based access behavior and tested whether normal users could access restricted administrator operations.

**Verification:** Tested administrator and support authorization using normal-user access attempts and API requests.

**Outcome:** Administrator dashboard and support functionality were added, with the tested authorization checks passing.

### Record 8 – Production Database Connection

**Date:** 11 December 2026

**Related commit:** [48d1ed8 – Support Neon database connection in production](https://github.com/Sadhiya0201/TrustVault/commit/48d1ed8)

**Role:** AI development assistant and troubleshooting helper.

**Action:** Help investigate and correct the production database connection.

**Task:** Resolve the database connection issue affecting production deployment.

**Context and files:** Backend database connection configuration and production environment.

**AI response:** Assisted with reviewing the PostgreSQL connection configuration and the production database connection requirements.

**What needed review and what the user did:** A successful local database connection could not establish that the production database was working. The user reviewed the deployment configuration and checked the production connection separately.

**Verification:** Checked the production database health after the configuration change.

**Outcome:** Production database connection support was corrected.

## 4. User Review and Development Decisions

AI-generated suggestions were not accepted automatically.

During development, the user:

- Questioned and rejected unsuitable technology-stack suggestions before selecting the project stack.
- Asked for explanations of unfamiliar technologies and code.
- Reviewed authentication and authorization behavior.
- Tested document access using different user accounts.
- Used API requests to check security behavior.
- Reviewed file upload validation and actual supported extensions.
- Corrected documentation when it did not match the application's actual behavior.
- Distinguished successful upload from successful file viewing.
- Kept rejected or untested file formats separate from accepted formats.
- Requested that security documentation report actual test results rather than assumed results.

## 5. Testing and Verification Approach

The application was checked through manual application testing, account-based testing, API requests, database and storage observations, and audit-chain verification.

Examples of recorded verification include:

- Incorrect-password and unregistered-email login attempts.
- Login rate limiting configured for 20 requests per 15 minutes.
- Unauthorized document access through API requests.
- Sharing and permission authorization.
- Access revocation using previously known document references.
- Document deletion and storage cleanup scenarios.
- Private storage access protection.
- File integrity checks.
- SQL injection testing.
- Administrator and support authorization.
- Logout, old-session reuse and expired-session document access.
- Audit-chain verification of 382 existing records.
- Manual file upload tests.

The actual outcomes and remaining investigations are documented in `THREATS.md`.

## 6. Development Commit References

The following commits are associated with the documented development work:

| Commit                                                              | Date        | Development work                              |
| ------------------------------------------------------------------- | ----------- | --------------------------------------------- |
| [4b2e607](https://github.com/Sadhiya0201/TrustVault/commit/4b2e607) | 10 Dec 2026 | Initial AI prompts and security threat model  |
| [9bb8ed9](https://github.com/Sadhiya0201/TrustVault/commit/9bb8ed9) | 10 Dec 2026 | Backend dependencies and secure storage setup |
| [fa2afb2](https://github.com/Sadhiya0201/TrustVault/commit/fa2afb2) | 10 Dec 2026 | Removal of vulnerable development dependency  |
| [c6b89c8](https://github.com/Sadhiya0201/TrustVault/commit/c6b89c8) | 11 Dec 2026 | Backend foundation and audit logging          |
| [9f989c1](https://github.com/Sadhiya0201/TrustVault/commit/9f989c1) | 11 Dec 2026 | Validated private document uploads            |
| [ddb5549](https://github.com/Sadhiya0201/TrustVault/commit/ddb5549) | 11 Dec 2026 | Secure document listing and downloads         |
| [362c671](https://github.com/Sadhiya0201/TrustVault/commit/362c671) | 11 Dec 2026 | Administrator dashboard and support features  |
| [48d1ed8](https://github.com/Sadhiya0201/TrustVault/commit/48d1ed8) | 11 Dec 2026 | Production database connection support        |

## 7. Responsible Use of AI

AI assistance was used to support development and learning. It was not treated as a replacement for testing or developer review.

The user reviewed suggestions, questioned unsuitable approaches, checked application behavior and corrected documentation when it did not reflect the actual implementation.

Only work supported by the development history and available verification results is recorded here. Prompt descriptions are summaries where the exact original wording is not available.
