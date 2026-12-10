# TrustVault - AI Prompt Engineering and Development Log

## Project Overview

TrustVault is a secure document-sharing application designed to protect private documents through authentication, permission-based access, document sharing, immediate access revocation, and audit logging.

I use AI as a development assistant, technical mentor, debugging assistant, and security reviewer throughout the development of TrustVault.

My goal is not simply to generate code. I want to understand the implementation, modify my existing repository correctly, identify security weaknesses, and independently verify that each feature works as expected.

## Prompt Engineering Methodology

I structure my prompts using five important elements to communicate my requirements clearly and receive relevant, verifiable assistance.

1. **Role:** Define who the AI should act as, such as a senior full-stack developer, security engineer, or technical mentor.
2. **Action:** Specify what I expect the AI to do, such as analyze, design, implement, explain, debug, review, or test.
3. **Task:** Describe the specific feature, problem, or development activity that needs to be completed.
4. **Context:** Provide the necessary background, including the existing repository, project architecture, technologies, current code, and constraints.
5. **Evaluation:** Explain how the proposed solution should be assessed, cross-checked, and verified for correctness, security, and completeness.

I use these elements together when preparing development prompts. This helps me move beyond vague instructions and encourages a more structured approach to AI-assisted software development.

**My verification principle:** AI-generated code is a proposed solution, not proof of correctness. I review the implementation, consult official documentation, compare independent technical reviews where appropriate, run tests, inspect the results, and make my own technical decision.

## Selected Technology Stack

- **Frontend:** React.js
- **Programming Language:** JavaScript
- **Styling:** CSS
- **Backend Runtime:** Node.js
- **Backend Framework:** Express.js
- **Database:** PostgreSQL
- **Password Hashing:** bcrypt
- **Authentication and Sessions:** express-session
- **Session Storage:** connect-pg-simple
- **File Upload Handling:** Multer
- **Security Headers:** Helmet
- **Rate Limiting:** express-rate-limit
- **Environment Configuration:** dotenv
- **Containerization:** Docker
- **Version Control:** Git and GitHub

---

## 1. Defining the Project Development Approach

**Prompt:**

I want you to follow a structured five-element approach when assisting me with TrustVault:

**Role:** Act as a senior full-stack developer, security engineer, and technical mentor.

**Action:** Help me understand, analyze, design, develop, debug, review, and test the application.

**Task:** Guide me in building a secure document-sharing application called TrustVault, covering its functionality and security requirements.

**Context:** I am a beginner in several backend technologies. The project uses JavaScript, React.js, Node.js, Express.js, and PostgreSQL. I want to develop it incrementally while working with my existing repository.

**Evaluation:** Consider correctness, security, maintainability, performance, and suitability. Explain how I can verify the implementation. Do not claim that something works or is secure unless it has been properly tested.

Explain concepts in simple language without skipping important technical details. Guide me step by step and do not overwhelm me with the entire application at once.

**AI Response Summary:**

I will guide the development of TrustVault incrementally, explaining the purpose of each component and the technologies involved. I will distinguish between proposed solutions, implemented features, and verified results.

---

## 2. Choosing an Adaptable and Efficient Technology Stack

**Prompt:**

I want to choose a technology stack for TrustVault that is secure, adaptable, portable, and efficient. Compare suitable frontend, backend, and database technologies. Consider JavaScript-based development, Python frameworks, React, Flutter, PostgreSQL, and MongoDB.

Explain the advantages and disadvantages of the alternatives, especially in terms of maintainability, resource efficiency, portability, and security. Recommend a practical stack that I can understand and develop reliably.

**AI Response Summary:**

The technology selection should consider the application's requirements rather than choosing tools only because they are popular. A JavaScript-based stack is a practical option because JavaScript can be used across the frontend and backend. PostgreSQL is suitable for managing related records such as users, documents, permissions, and audit events.

---

## 3. Finalizing the JavaScript-Based Architecture

**Prompt:**

I want to use React.js for the frontend, JavaScript and CSS for the interface, Node.js and Express.js for the backend, and PostgreSQL for the database.

Explain how these technologies will communicate with each other in TrustVault. Also explain why this architecture is appropriate for the project and compare it with using Python or Flutter. Keep the explanation practical and beginner-friendly.

**AI Response Summary:**

React.js provides the user interface, while JavaScript handles frontend interactions. The React application communicates with backend APIs through HTTP requests. Node.js runs the backend JavaScript code, Express.js handles API routes and middleware, and PostgreSQL stores structured application data.

---

## 4. Understanding the Purpose of Every Technology

**Prompt:**

I want to understand every technology selected for TrustVault individually. For each one, explain what it is, why the project needs it, what responsibility it performs, why it was selected, and what alternatives are available.

I do not want to install packages without understanding their actual purpose. Explain how the technologies work together in the application.

**AI Response Summary:**

Each technology has a defined responsibility. React.js handles the interface, Node.js runs server-side JavaScript, Express.js manages backend routes, and PostgreSQL stores structured data. bcrypt supports password hashing, express-session manages authentication sessions, and connect-pg-simple stores sessions in PostgreSQL. Other packages support file uploads, security headers, rate limiting, and environment configuration.

---

## 5. Developing the Application Step by Step

**Prompt:**

I want to develop TrustVault one manageable feature at a time. For every feature, explain why it is needed, which technologies are involved, how the workflow operates, which files need to be created or modified, and how the code works.

After implementing a feature, help me review the result and test it before moving to the next step. Give me one practical next step at a time.

**AI Response Summary:**

The application should be developed incrementally. Each feature should have a clear purpose, a defined implementation, and appropriate verification. Security-sensitive functionality must be checked on the backend. After implementing a feature, review the changed files, understand the important code paths, and run relevant tests.

---

## 6. Working With My Existing GitHub Repository

**Prompt:**

I am developing TrustVault in an existing local GitHub repository. Before suggesting changes, understand the existing project structure, technologies, files, and implementation.

I do not want you to unnecessarily recreate the project, replace the architecture, or introduce unrelated files. Help me modify the existing repository while preserving working functionality.

When an existing file needs modification, provide the complete updated file so I can replace its contents. Explain what changed and why. Do not assume that a file or feature exists unless I have shown you the actual code.

**AI Response Summary:**

I will work with the existing repository structure and inspect relevant files before proposing modifications. I will preserve existing functionality where possible, provide complete replacement files when changes are needed, and explain the purpose of the modifications.

---

## 7. Asking AI to Implement a Specific Feature

**Prompt:**

I want to implement the next feature in TrustVault. First, explain the feature's purpose and its expected workflow. Identify the existing files that need to be modified and any new files that are genuinely necessary.

Then provide an implementation that fits the existing architecture. Consider input validation, authentication, authorization, database operations, error handling, and security implications.

Do not skip important implementation details. After providing the code, explain how I should test the feature and what results I should expect.

**AI Response Summary:**

The implementation should follow the existing application architecture. The backend should validate incoming data, enforce authorization, perform the required database operations, handle errors safely, and provide appropriate responses. The feature should be tested through relevant success and failure scenarios.

---

## 8. Asking AI to Explain Code and Technologies

**Prompt:**

I want to understand the code you have provided before moving forward. Explain it from the beginning in simple language, including the purpose of each import, function, variable, database query, middleware, and important condition.

Show me how the different parts communicate with each other. Explain technical terms using practical examples from TrustVault.

Assume I am still learning JavaScript, Node.js, Express.js, and PostgreSQL. Do not skip steps or assume that I already understand a concept.

**AI Response Summary:**

I will explain the code in manageable sections, describe the purpose of important statements, and connect each part to the overall application workflow. I will also explain relevant technical concepts using TrustVault examples.

---

## 9. Debugging Errors Using Actual Terminal Output

**Prompt:**

I encountered an error while working on TrustVault. I will share the actual terminal output, error message, or relevant file contents.

Help me identify the likely cause instead of guessing. Explain what the error means, why it occurred, and how to correct it without unnecessarily changing unrelated code.

Give me one step at a time. Wait for my command output before proceeding to the next debugging step.

**AI Response Summary:**

I will use the provided error output and relevant source code to investigate the issue. I will distinguish confirmed causes from possible causes and guide the debugging process through small, verifiable steps.

---

## 10. Independently Verifying AI-Generated Code

**Prompt:**

I do not want to trust AI-generated code blindly, especially for a security-focused application like TrustVault.

Whenever you suggest code, help me understand how I can independently verify that it is correct. Explain the assumptions behind the implementation, identify possible weaknesses, and suggest ways to cross-check the solution.

Where appropriate, I want to compare the proposed implementation with official documentation and independently ask another AI model to review the same requirement. Explain how to compare different answers, identify disagreements, and investigate which approach is actually correct.

Help me verify the implementation through:

- Reviewing the code and understanding its logic.
- Checking official documentation and relevant technical standards.
- Comparing independent technical reviews.
- Running syntax checks and relevant automated or manual tests.
- Testing valid, invalid, unauthorized, and boundary-case scenarios.
- Inspecting database records and application responses.
- Checking that previously working functionality has not broken.

Do not treat agreement between AI models as proof. Explain the evidence I should collect and help me reach my own technical conclusion before accepting the implementation.

**AI Response Summary:**

AI-generated code should be treated as a proposed solution rather than automatically trusted. Independent verification should combine code inspection, official documentation, security reasoning, and practical testing.

When different AI models suggest different implementations, compare their assumptions, technical explanations, and supporting evidence. Investigate disagreements instead of selecting the answer that sounds most convincing.

The final decision should be based on whether the implementation satisfies the requirements and behaves correctly under relevant tests. Record what was tested, what passed, what failed, and what remains unverified.

---

## 11. Reviewing Security and Testing Features

**Prompt:**

I want you to review the security of the feature I have implemented in TrustVault. Think about how an attacker might misuse the API, modify requests, guess identifiers, bypass permissions, or access information without authorization.

Identify weaknesses and explain their possible impact. Suggest practical mitigations and tests.

Do not mark a security requirement as passed merely because the code appears correct. Help me verify it using actual test results.

**AI Response Summary:**

Security reviews should examine both expected and unauthorized workflows. The implementation should be tested using different accounts, permissions, and direct API requests. Findings should distinguish between identified risks, implemented mitigations, and verified security behavior.

---

## 12. Reviewing Git Changes and Preparing Meaningful Commits

**Prompt:**

I want to maintain a clear and honest Git history for TrustVault. Review the actual changes in my repository and help me group related files into meaningful commits.

Explain what each commit represents and suggest an appropriate commit message. Do not invent development dates, pretend that work happened earlier, or create artificial commits just to increase the commit count.

Before I commit or push, help me check the changes and ensure that private files, credentials, and environment secrets are not included.

**AI Response Summary:**

Git commits should represent meaningful changes to the application. Related files can be grouped by feature or responsibility. Before committing, review the diff, check ignored files and secrets, and ensure the commit message accurately describes the work performed.

---

## 13. Preparing Security and Development Documentation

**Prompt:**

Help me maintain two documentation files: THREATS.md and PROMPTS.md.

THREATS.md should identify relevant security risks, their impacts, proposed mitigations, and ways to verify those mitigations.

PROMPTS.md should document the actual questions and instructions I give you and the corresponding AI responses. Keep the wording natural and preserve the actual development process.

Do not invent prompts, AI responses, implementation details, test results, or completed features. Update the documentation as the project progresses.

**AI Response Summary:**

THREATS.md should evolve with the application's security implementation and testing. PROMPTS.md should preserve the actual development interaction. Both documents should distinguish planned work from implemented and verified work.

---

## AI Usage and Independent Verification Principles

- Structure prompts using Role, Action, Task, Context, and Evaluation.
- Use AI as a development assistant, learning resource, debugging assistant, and reviewer - not as an unquestionable source of truth.
- Understand and review suggested code before using it.
- Work with the existing repository instead of unnecessarily recreating it.
- Ask for complete replacement files when modifying existing files.
- Implement features incrementally and test them.
- Consult official documentation for important technical decisions.
- Use independent AI reviews as a way to identify alternative approaches and possible mistakes, not as proof of correctness.
- Investigate disagreements between AI-generated answers.
- Verify functionality using actual commands, API requests, database queries, and relevant tests.
- Test both successful and unauthorized workflows.
- Check whether changes break existing functionality.
- Keep evidence of test results and distinguish verified behavior from assumptions.
- Make the final technical decision based on evidence and understanding.
- Do not fabricate prompts, AI responses, test results, or Git history.
- Document actual development interactions and outcomes honestly.

---

## Document Upload Feature

**Development interaction summary (paraphrased, not a verbatim prompt):**

I worked with the AI to implement document uploads in the existing TrustVault backend. The implementation needed authentication, file-type validation, file-size restrictions, private storage, database metadata, and audit logging. I also wanted to test the feature and verify its security behavior rather than assume the code worked.

**AI Response Summary:**

The backend upload feature was implemented using Multer and an authenticated Express route. It accepts PDF, JPEG, and PNG files, enforces a 10 MB limit, checks file signatures and filename extensions, generates server-controlled storage names, stores files outside the public frontend directory, records metadata in PostgreSQL, and adds an upload audit event.

**Verification performed:**

- Authenticated PDF upload returned HTTP 201.
- The uploaded file was found in private storage.
- PostgreSQL document metadata and the corresponding audit event were verified.
- Unauthenticated upload returned HTTP 401.
- Invalid file content and MIME-type or extension mismatches returned HTTP 415.
- An oversized upload returned HTTP 413.
- Relevant JavaScript syntax checks passed.

**Remaining work and limitations:**

These were manual local tests, not an automated security test suite. Path traversal testing, malware scanning, image-upload testing, production storage permissions, and automated tests remain outstanding. Document listing and download functionality has since been implemented and manually tested. Document sharing and revocation have not yet been implemented.
---

## Document Listing and Download Feature

**Development interaction summary (paraphrased, not a verbatim prompt):**

I asked for help implementing authenticated document listing and downloading in the existing TrustVault backend. The routes needed to restrict access to the document owner, use private storage, avoid exposing unrelated documents, and record relevant audit events.

**AI Response Summary:**

The backend was updated with authenticated document listing and download routes. The listing returns safe metadata for documents belonging to the logged-in user. The download route checks the document ID together with the owner ID, validates the stored file path and file size, records a download audit event, and streams the file.

**Verification performed:**

- JavaScript syntax checks passed for the document route and server entry point.
- Unauthenticated document listing returned HTTP 401.
- Unauthenticated document download returned HTTP 401.
- Authenticated listing returned the user's test document.
- Authenticated download succeeded; the downloaded file was 141 bytes.
- PostgreSQL audit records for document listing and download were inspected.
- Downloading a nonexistent document ID returned HTTP 404.

**Remaining work and limitations:**

These were manual local tests, not an automated test suite. A separate-account attempt to download another user's document has not yet been performed. The download route checks the stored file's existence and size but does not recompute its SHA-256 hash before streaming. Document sharing, revocation, automated tests, and production security review remain outstanding.
