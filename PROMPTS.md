# TrustVault – AI Prompts and Development Process

## 1. Introduction

I used AI assistance during the development of TrustVault to understand the project requirements, explore technical approaches, write and review code, troubleshoot development issues and improve the application's security and documentation.

I made the final project decisions, reviewed suggested solutions, tested implemented features and decided which changes were suitable for my application.

## 2. My Development Approach

I followed these principles throughout development:

- I understood the project requirements before choosing technologies.
- I questioned technology suggestions that did not suit my project.
- I asked for explanations of unfamiliar technologies and code.
- I reviewed generated code before adding it to my application.
- I tested features instead of assuming generated code would work correctly.
- I corrected unsuitable suggestions and implementation issues.
- I kept my security documentation aligned with the actual application.
- I documented unfinished work instead of claiming that untested features were complete.

## 3. AI-Assisted Development Records

Each development record below follows the same prompt structure: Role, Action, Task and Context. It also records the AI response, my review, verification and outcome.

### Record 1 – Project Planning and Security Requirements

**Date:** 10 December 2026

**Related commit:** [4b2e607 – Initial AI prompts and security threat model](https://github.com/Sadhiya0201/TrustVault/commit/4b2e607)

**Role:** Act as my AI development assistant and security-planning partner.

**Action:** Help me understand the challenge requirements and plan the application before implementation.

**Task:** Identify the essential features, security objectives and possible threats for my secure document management and sharing application. Help me organize these into a threat model and development plan.

**Context:** I was building TrustVault for the Snovasys Fresher Hiring Challenge. The application needed accounts, private document uploads, permission-based sharing, access revocation and an audit trail. I also needed `THREATS.md` and `PROMPTS.md` to document the project.

**What ChatGPT provided:** It helped me organize the application requirements into security objectives, possible threats, protections and verification points.

**What I reviewed and changed:** I compared the proposed security documentation with the actual challenge requirements. I treated the initial document as a starting point, not as proof that every control had already been implemented.

**How I verified it:** I checked the documented objectives against the required application behavior.

**Outcome:** I established the initial security objectives and created the first versions of `THREATS.md` and `PROMPTS.md`.

### Record 2 – Technology Selection and Project Dependencies

**Date:** 10 December 2026

**Related commit:** [9bb8ed9 – Backend dependencies and secure storage setup](https://github.com/Sadhiya0201/TrustVault/commit/9bb8ed9)

**Role:** Act as my software development assistant and technology-selection guide.

**Action:** Help me compare suitable technologies and understand how the frontend, backend, database, authentication and storage components would work together.

**Task:** Help me choose a technology stack for TrustVault and identify the backend dependencies needed for its features.

**Context:** I wanted to build a document management and sharing application and needed to understand the purpose of each technology before selecting it. My chosen direction was React, JavaScript and CSS for the frontend, with Node.js, Express.js and PostgreSQL for the backend and database.

**What ChatGPT provided:** It suggested possible technologies and dependencies for the frontend, backend, database, authentication, uploads and storage.

**What I reviewed and changed:** Some initial technology suggestions did not match the direction I wanted for my project. I questioned those choices instead of accepting them automatically and selected the stack that suited my requirements.

**How I verified it:** I reviewed whether the selected technologies matched my project requirements and development environment.

**Outcome:** I established the technology stack and added the required backend dependencies and secure-storage setup.

### Record 3 – Dependency Security Review

**Date:** 10 December 2026

**Related commit:** [fa2afb2 – Remove vulnerable development dependency](https://github.com/Sadhiya0201/TrustVault/commit/fa2afb2)

**Role:** Act as my dependency-review and application-security assistant.

**Action:** Help me review the project dependencies and understand any security concerns.

**Task:** Identify the affected development dependency, explain the concern and help me determine the appropriate dependency change.

**Context:** I was setting up the TrustVault backend and reviewing its package configuration and installed dependencies.

**What ChatGPT provided:** It helped me examine the dependency issue and understand the suggested removal.

**What I reviewed and changed:** I checked the proposed change rather than removing packages without understanding their purpose. I reviewed the dependency configuration and removed the affected vulnerable development dependency.

**How I verified it:** I checked the dependency configuration after the removal.

**Outcome:** The vulnerable development dependency was removed from the project.

### Record 4 – Backend Foundation, Authentication and Audit Logging

**Date:** 11 December 2026

**Related commit:** [c6b89c8 – Establish secure backend foundation and audit logging](https://github.com/Sadhiya0201/TrustVault/commit/c6b89c8)

**Role:** Act as my backend development assistant and explain the implementation from the basics.

**Action:** Guide me through creating the backend foundation and help me understand the authentication, session and audit-related code.

**Task:** Set up the backend structure, PostgreSQL connection, user registration, login, session handling and audit logging.

**Context:** I was learning Node.js, Express.js and PostgreSQL while building TrustVault. I needed explanations of unfamiliar code as well as help implementing the required backend features.

**What ChatGPT provided:** It assisted me with backend setup, authentication logic, session management and audit logging, along with explanations of the implementation.

**What I reviewed and changed:** I did not rely only on the generated authentication code. I reviewed the login and session flow and checked how the application handled incorrect credentials and unregistered email addresses.

**How I verified it:** I tested account registration and login behavior, including incorrect-password and unregistered-email attempts.

**Outcome:** I implemented the backend foundation, authentication and audit logging.

### Record 5 – Validated Private Document Uploads

**Date:** 11 December 2026

**Related commit:** [9f989c1 – Add validated private document uploads](https://github.com/Sadhiya0201/TrustVault/commit/9f989c1)

**Role:** Act as my backend and file-upload implementation assistant.

**Action:** Help me implement authenticated document uploads, file validation, private storage and document metadata handling.

**Task:** Add upload handling that checks files and stores uploaded documents privately while recording their metadata.

**Context:** I was implementing the document upload functionality in TrustVault using backend upload middleware, upload routes, storage integration and PostgreSQL.

**What ChatGPT provided:** It assisted me with upload middleware, validation logic, private storage integration and database operations.

**What I reviewed and changed:** I checked the supported extensions and MIME types instead of assuming that every configured format would upload successfully. I also asked how the backend checked the actual file content and performed manual upload tests.

**How I verified it:** I tested file uploads through the application and recorded accepted and rejected formats separately. Further format-specific results are documented in `THREATS.md`.

**Outcome:** I implemented authenticated document uploads with file validation and private storage.

### Record 6 – Document Listing, Viewing and Downloads

**Date:** 11 December 2026

**Related commit:** [ddb5549 – Add secure document listing and downloads](https://github.com/Sadhiya0201/TrustVault/commit/ddb5549)

**Role:** Act as my backend authorization and document-access assistant.

**Action:** Help me implement protected document listing, viewing and downloading, and explain how ownership and sharing permissions are checked.

**Task:** Ensure that document access is controlled by backend checks for the owner and for recipients with valid sharing permissions.

**Context:** I was working on document routes, authentication middleware, database records and private storage retrieval. The challenge required authorization on the server for every document access.

**What ChatGPT provided:** It assisted me with document retrieval routes and backend ownership and permission checks.

**What I reviewed and changed:** I focused on server-side authorization rather than relying on whether a button was visible in the frontend. I reviewed how the backend checked document ownership and sharing permissions.

**How I verified it:** I tested document access using different accounts and direct API requests. The authorization results are recorded in `THREATS.md`.

**Outcome:** I implemented protected document listing, viewing and downloading functionality.

### Record 7 – Administrator Dashboard and Support Features

**Date:** 11 December 2026

**Related commit:** [362c671 – Add admin dashboard and support features](https://github.com/Sadhiya0201/TrustVault/commit/362c671)

**Role:** Act as my frontend and backend development assistant for administrator and support functionality.

**Action:** Help me add the administrator dashboard and support features while keeping restricted operations protected.

**Task:** Implement the administrative and support-related functionality and apply role-based authorization to restricted actions.

**Context:** I was working with administrator-related frontend components, backend routes, role authorization and support functionality in TrustVault.

**What ChatGPT provided:** It assisted me with the implementation and organization of administrator and support features.

**What I reviewed and changed:** I checked that administrator operations were restricted to authorized roles through backend checks rather than relying only on frontend restrictions.

**How I verified it:** I tested administrator and support authorization using a normal-user account and API requests.

**Outcome:** I added the administrator dashboard and support functionality, and the tested authorization checks passed.

### Record 8 – Production Database Connection

**Date:** 11 December 2026

**Related commit:** [48d1ed8 – Support Neon database connection in production](https://github.com/Sadhiya0201/TrustVault/commit/48d1ed8)

**Role:** Act as my database-connection troubleshooting assistant.

**Action:** Help me investigate the production PostgreSQL connection issue and review the database configuration.

**Task:** Correct the database connection configuration so the deployed backend can connect to the production database.

**Context:** TrustVault used PostgreSQL, with Neon for the production database. A successful local database connection did not establish that the production connection was working.

**What ChatGPT provided:** It assisted me with reviewing the PostgreSQL connection configuration and production database connection requirements.

**What I reviewed and changed:** I reviewed the deployment configuration and checked the production database connection separately instead of assuming that local success proved production was working.

**How I verified it:** I checked the production database health after the configuration change.

**Outcome:** I corrected the production database connection support.

### Record 9 – Animated Security Background for the Login Screen

**Date:** 13 December 2026

**Related commit:** [ca94a4c – Add animated security background to login screen](https://github.com/Sadhiya0201/TrustVault/commit/ca94a4c)

**Role:** Act as my React and CSS frontend development assistant.

**Action:** Help me add a professional animated security-themed background to my existing login and registration screen without changing the authentication behavior.

**Task:** Create floating security symbols such as shields, secure documents, padlocks, verification marks and keys, using the visual reference I provided. Integrate the animation into my existing React component and stylesheet.

**Context:** My existing authentication screen was in `client/src/App.jsx`, and the application styles were in `client/src/App.css`. I wanted a subtle dotted background and gently floating symbols while keeping the login card readable and preserving the existing login and registration flow.

**What ChatGPT provided:** It helped me add a `SecurityBackground` React component and CSS animations for the security symbols.

**What I reviewed and changed:** The first attempted replacement download was empty and resulted in an empty local `App.jsx`. I restored my original component from Git before proceeding. I then checked the complete replacement file's size and line count before copying it. I also checked the stylesheet and replaced it with the complete version so that the original dashboard styling remained present along with the new animation.

**How I verified it:** I checked the React component and animation selectors, ran `npm run build` successfully, started the local Vite development server and opened the application in my browser. I confirmed that the animated background was working and that the login screen remained usable.

**Outcome:** I added the floating security animation to my login and registration screen and pushed the changes to GitHub.

## 4. My Review and Development Decisions

I did not accept every AI suggestion automatically. During development, I:

- Questioned and rejected unsuitable technology-stack suggestions before selecting my project stack.
- Asked for explanations of technologies and code I did not understand.
- Reviewed authentication and authorization behavior.
- Tested document access using different user accounts.
- Used direct API requests to check security behavior.
- Reviewed file-upload validation and actual supported extensions.
- Corrected documentation when it did not match my application's behavior.
- Distinguished successful file upload from successful file viewing.
- Kept rejected and untested file formats separate from accepted formats.
- Asked for security documentation to reflect actual test results rather than assumptions.
- Restored my original React component after an incomplete file replacement.
- Checked the replacement files, production build and local browser behavior before accepting the login-screen changes.

## 5. Testing and Verification Approach

I checked my application through manual testing, account-based testing, API requests, database and storage observations, audit-chain verification and frontend build checks.

The verification work included:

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
- Manual file-upload tests.
- A successful frontend production build after the animated login-screen changes.
- Local browser verification of the updated login screen.

The actual outcomes and remaining investigations are documented in `THREATS.md`.

## 6. Development Commit References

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
| [ca94a4c](https://github.com/Sadhiya0201/TrustVault/commit/ca94a4c) | 13 Dec 2026 | Animated security background for login screen |

## 7. My Use of AI

I used AI to support my development and learning, not to replace my own review and testing.

I asked questions, evaluated suggestions, checked the generated code, tested application behavior and corrected issues whenever the result did not match my project requirements. I took responsibility for the final implementation and for documenting my project's progress.
