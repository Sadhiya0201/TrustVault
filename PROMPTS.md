# TrustVault – AI Prompts and Development Process

## 1. Initial Application Planning

**Role:**

Act as an experienced full-stack developer with knowledge of React.js, JavaScript, CSS, Node.js, Express.js, PostgreSQL, and web application security.

**Action:**

Understand the requirements first and guide me through the development process in small, manageable steps.

**Task:**

Help me build TrustVault, a secure document management and sharing application. It should support user registration and login, document uploads, document viewing and downloading, document sharing, permission management, an administrator dashboard, support tickets, and audit logging.

**Context:**

I am developing this application for a hackathon. I am still learning full-stack development, so I need explanations in simple language. I want to understand how the frontend, backend, database, and security features work together.

**Evaluation:**

- Explain the development approach before writing code.
- Explain the responsibilities of each technology.
- Organize development feature by feature.
- Wait for me to check each step before proceeding.
- Do not generate the entire application at once.

**How I used the response:**

I used the initial guidance to understand the application requirements and organize the development work before implementing individual features.

---

## 2. Selecting and Understanding the Technology Stack

**My prompt:**

Help me finalize a suitable technology stack for TrustVault. Explain the purpose of each technology, why it is needed, what alternatives are available, and how the selected technologies will work together. I want to understand the choices before starting implementation.

**How I refined the request:**

I asked for explanations of the suggested technologies instead of accepting a technology choice without understanding it. I wanted the stack to be suitable for a secure full-stack web application and manageable for my current experience.

**Development outcome:**

The selected stack includes:

- React.js for the frontend.
- JavaScript and CSS for application logic and styling.
- Node.js for the backend runtime.
- Express.js for API development.
- PostgreSQL for persistent data storage.

Additional packages support authentication, sessions, file uploads, and application security.

---

## 3. Planning the Project Structure

**My prompt:**

Help me organize TrustVault into separate frontend and backend folders. Explain which files and folders are required, what each one does, and how the frontend communicates with the backend.

**How I refined the request:**

I asked for explanations of individual files instead of receiving only a folder structure. I wanted to understand where components, routes, middleware, services, and database configuration should be placed.

**Development outcome:**

The application was organized into separate `client` and `server` directories. The frontend contains React components and styling, while the backend contains API routes, middleware, services, and database configuration.

---

## 4. Understanding Technologies and Packages

**My prompt:**

Explain every technology and package used in TrustVault individually. Tell me what it does, why it is needed, how it works, and how it connects with the other parts of the application. Use beginner-friendly explanations.

**How I refined the request:**

When a technical explanation was unclear, I asked for simpler explanations and practical examples related to the actual application.

**Development approach:**

I used these explanations to understand the purpose of packages before working with their implementation.

---

## 5. Developing One Feature at a Time

**My prompt:**

Help me implement TrustVault one feature at a time. Before changing code, explain what we are implementing, which files are involved, and how the feature will work. Wait for me to check each step before proceeding.

**How I refined the request:**

I requested smaller steps whenever the implementation involved multiple files or unfamiliar concepts. I also asked the assistant not to assume that a command or code change worked without checking my actual output.

**Development approach:**

I followed an incremental workflow rather than trying to build the complete application in one response.

---

## 6. Continuing Development in the Existing GitHub Repository

**My prompt:**

Continue development in my existing TrustVault GitHub repository. First understand the current project structure and existing code. Do not create another project or unnecessarily remove working functionality.

**How I refined the request:**

I provided existing files and terminal output when needed. I asked for changes to fit the current repository rather than receiving unrelated sample projects.

**Development outcome:**

Development continued within the existing repository:

[TrustVault GitHub Repository](https://github.com/Sadhiya0201/TrustVault)

Git was used to track changes and maintain the development history.

---

## 7. Updating Existing Code Files

**My prompt:**

Before modifying an existing file, understand its complete contents. Give me the complete updated file so I can replace the old one. Explain what changed, why it changed, and how existing functionality is preserved.

**How I refined the request:**

I specifically requested complete file replacements instead of disconnected code snippets. This made it easier for me to apply changes without accidentally placing code in the wrong location.

**Development approach:**

I used the updated files to modify the existing application while checking for errors after each change.

---

## 8. Understanding Code Line by Line

**My prompt:**

Explain this code line by line in simple language. Explain the imports, variables, functions, conditions, middleware, database queries, API routes, and responses. Tell me why each important section is required.

**How I refined the request:**

When I did not understand a particular line or concept, I asked additional questions about its purpose and how it works with the other files.

**Expected outcome:**

I wanted to understand the implementation rather than blindly copy code generated by AI.

---

## 9. Debugging and Correcting Errors

**My prompt:**

I am getting this error. Examine the actual terminal output and related code. Explain the reason for the error and provide the correct solution. Tell me which file needs to change and how I can check whether it is fixed.

**How I refined the request:**

I shared actual PowerShell output and error messages. After applying a correction, I reported whether an error remained before continuing.

**Development approach:**

I used an error-driven debugging process:

1. Run the relevant command or application.
2. Read the actual error message.
3. Identify the related code.
4. Apply the proposed correction.
5. Run the command again and inspect the result.

---

## 10. Reviewing Application Security

**My prompt:**

Act as a security reviewer for TrustVault. Examine authentication, authorization, session handling, document access, file uploads, database queries, and audit logging. Identify possible weaknesses and explain the protections needed.

**How I refined the request:**

I asked for explanations of why a security measure was necessary and how it should be enforced by the backend. I did not want security claims based only on frontend controls or hidden buttons.

**Development outcome:**

Security considerations were addressed in areas including authentication, role checks, private document storage, permission checks, file validation, and audit records.

---

## 11. Testing Individual Features

**My prompt:**

Explain how I can test this feature. Include successful requests, invalid inputs, unauthorized requests, and other important cases. Tell me the expected results so I can compare them with the actual API responses and database records.

**How I refined the request:**

I asked for practical testing steps and expected outcomes so that I could run the requests and share the actual results before proceeding.

**Development approach:**

I used API responses, terminal output, and PostgreSQL records as evidence when checking implemented functionality.

---

## 12. Reviewing and Cross-Checking AI Responses

**My prompt:**

Review your previous answer again. Check whether the suggested code actually meets the requirements. Identify missing or incorrect parts and explain how I can verify the implementation independently.

**How I refined the request:**

I questioned suggestions when they did not match my requirements or the existing application. I asked for corrections rather than accepting every generated answer immediately.

**Development approach:**

I treated AI responses as development assistance, not as proof that the implementation was correct. I used code inspection, application behavior, documentation, and actual test results to check suggestions.

---

## 13. Implementing Secure Document Uploads

**My prompt:**

Help me implement secure document uploads. Only authenticated users should be able to upload files. Support PDF, JPEG, and PNG. Validate the file type and content, restrict the file size, store documents privately, and save document information in PostgreSQL. Explain the implementation and how to test it.

**How I refined the request:**

I asked for additional explanations about file validation, private storage, generated storage names, database metadata, and the security checks performed during upload.

**Code changes and implementation outcome:**

The upload implementation includes:

- Authentication before upload.
- PDF, JPEG, and PNG validation.
- File size restrictions.
- Content and MIME-type checks.
- Sanitized original filenames and generated storage keys.
- Private file storage.
- SHA-256 file hashing.
- Document metadata stored in PostgreSQL.
- Audit logging for upload activity.

The integrity concept can be represented as:

\[
H(F*{\text{uploaded}})=H*{\text{stored}}
\]

Here, \(H\) represents the SHA-256 hash and \(F\) represents the file. Comparing the calculated hash with the stored hash helps identify changes to file content.

---

## 14. Implementing Document Listing, Viewing, and Downloading

**My prompt:**

Help me implement document listing, viewing, and downloading. Users should only access documents they own or documents shared with them according to their permissions. The backend must check access before returning document content. Also verify file integrity and record the activity.

**How I refined the request:**

I asked for backend permission checks rather than relying on frontend visibility. I also wanted the application to verify the stored document before returning its content.

**Code changes and implementation outcome:**

The document routes include:

- Listing documents belonging to the authenticated user.
- Listing documents shared with the current user.
- Checking ownership and sharing permissions.
- Verifying the storage key and file location.
- Checking file size and SHA-256 integrity.
- Returning document content for viewing or downloading.
- Recording document access in the audit log.

---

## 15. Implementing Document Sharing and Revocation

**My prompt:**

Implement document sharing so the owner can share a document with another registered user using their email address. I need two permission types: view and download. The owner should also be able to revoke access. Check ownership and permissions in the backend and record sharing and revocation activities.

**How I refined the request:**

I asked for clear permission checks and explanations of what each permission allows. I also wanted revocation to affect future access requests rather than simply hiding the shared document in the frontend.

**Code changes and implementation outcome:**

The backend includes:

- Sharing documents with registered users.
- View and download permission types.
- Ownership checks before sharing.
- Permission creation in PostgreSQL.
- Permission revocation by the owner.
- Audit records for sharing and revocation.
- Permission checks during document access requests.

During later testing, I verified that deleting a shared document revokes its active sharing permissions. A recipient who previously had view access could no longer view the deleted document, and the sharing activity showed the permission as revoked. This verifies deletion-triggered revocation; it does not mean that every possible sharing and revocation scenario has been tested.

---

## 16. Creating a Separate Administrator Dashboard

**My prompt:**

Create a separate administrator dashboard. I do not want the administrator to see the normal user dashboard. Include overview statistics, users, documents, sharing activity, audit logs, and support tickets. Protect administrator APIs using authentication and administrator-role checks.

**How I refined the request:**

After reviewing the dashboard, I asked for changes because the administrator interface should behave like an administration area rather than a normal user dashboard. I requested a separate administrator view and backend protection.

**Code changes and implementation outcome:**

The application includes a separate administrator interface and protected administrator API routes.

The administrator functionality includes:

- Overview statistics.
- User information.
- Document metadata.
- Sharing activity.
- Audit logs.
- Support ticket administration.

The backend uses authentication and administrator-role middleware to protect these routes.

---

## 17. Implementing the Support Ticket System

**My prompt:**

Implement a support system where users can create tickets, select a category, view their tickets, and send messages. Administrators should be able to view and manage support tickets and update their status. Make sure users cannot access other users' tickets.

**How I refined the request:**

I asked for ownership checks and administrator permissions to be handled by the backend. I also wanted ticket messages and status changes to be recorded.

**Code changes and implementation outcome:**

The support functionality includes:

- Ticket creation.
- Ticket categories.
- Ticket listing and viewing.
- Support messages.
- Ticket status updates.
- User ownership checks.
- Administrator access.
- Audit logging.

---

## 18. Improving the Application Through Follow-up Requests

**My prompt:**

Review the current implementation and help me improve it based on the actual behavior of the application. Do not assume the previous implementation is correct. Explain what needs to change, provide the complete updated file when modifying an existing file, and wait for my output before moving forward.

**How I used AI during this process:**

I did not treat the first generated answer as the final solution. During development, I:

1. Asked for explanations when I did not understand a technology or code section.
2. Shared existing code before requesting modifications.
3. Reported errors using actual terminal output.
4. Requested corrections when the suggested implementation did not match my requirements.
5. Asked for complete updated files to avoid incomplete modifications.
6. Checked application behavior after making changes.
7. Asked for security reviews and additional permission checks.

**Overall development approach:**

AI was used as a coding assistant, learning resource, debugging assistant, and security reviewer. I reviewed the suggestions, requested changes when necessary, and used the actual application and available test results to evaluate the implementation.

The purpose of using AI was not simply to generate code, but to understand the development process and improve the application step by step.
