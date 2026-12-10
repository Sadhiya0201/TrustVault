# TrustVault — AI Prompt Engineering and Development Log

## Project Overview

TrustVault is a secure document-sharing application designed to protect private documents through authentication, permission-based access, document sharing, immediate access revocation, and audit logging.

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

I want you to act as a senior full-stack developer, security engineer, and technical mentor. Help me understand, design, develop, debug, review, and test a secure document-sharing application called TrustVault. I am a beginner in several backend technologies, so explain the concepts and implementation in simple language without skipping important details. Guide me through the project step by step. Before suggesting an implementation, consider its correctness, security, maintainability, performance, and suitability for the project. Do not claim that something works or is secure unless it has been properly verified.

**AI Response:**

I will guide the development of TrustVault step by step, explaining the purpose of each component, the technologies involved, and how the implementation works. I will consider security requirements throughout development, help identify potential weaknesses, and suggest testing methods. I will distinguish between proposed solutions, implemented features, and verified results.

---

## 2. Choosing an Adaptable and Efficient Technology Stack

**Prompt:**

I want to choose a technology stack for TrustVault that is secure, adaptable, portable, and efficient. Compare suitable frontend, backend, and database technologies. Consider JavaScript-based development, Python frameworks, React, Flutter, PostgreSQL, and MongoDB. Explain the advantages and disadvantages of the alternatives, especially in terms of maintainability, resource efficiency, portability, and security. Recommend a practical stack that I can understand and develop reliably.

**AI Response:**

The technology selection should consider the application's requirements rather than choosing tools only because they are popular. A JavaScript-based stack is a practical option for TrustVault because JavaScript can be used across the frontend and backend. PostgreSQL is suitable for managing related records such as users, documents, permissions, and audit events. The final choice should also account for the developer's ability to understand, maintain, and test the system.

---

## 3. Finalizing the JavaScript-Based Architecture

**Prompt:**

I want to use React.js for the frontend, JavaScript and CSS for the interface, Node.js and Express.js for the backend, and PostgreSQL for the database. Explain how these technologies will communicate with each other in TrustVault. Also explain why this architecture is appropriate for the project and compare it with using Python or Flutter. Keep the explanation practical and beginner-friendly.

**AI Response:**

React.js will provide the user interface, while JavaScript will handle frontend interactions. CSS will control the visual presentation. The React application will communicate with backend APIs through HTTP requests. Node.js will run the backend JavaScript code, and Express.js will handle API routes and middleware. PostgreSQL will store structured application data. This architecture separates the frontend, backend, and database responsibilities and provides a practical foundation for implementing the application's security requirements.

---

## 4. Understanding the Purpose of Every Technology

**Prompt:**

Explain every technology selected for TrustVault individually. For each one, tell me what it is, why the project needs it, what responsibility it performs, why it was selected, and what alternatives are available. I want to understand the actual purpose of each technology rather than simply installing packages without knowing why they are required.

**AI Response:**

Each technology should have a clearly defined responsibility. React.js handles the user interface, Node.js runs server-side JavaScript, Express.js manages backend routes and middleware, and PostgreSQL stores structured data. bcrypt supports secure password hashing, express-session manages session-based authentication, and connect-pg-simple stores sessions in PostgreSQL. Multer handles file uploads, Helmet adds security-related HTTP headers, express-rate-limit helps limit repeated requests, and dotenv manages environment configuration. Docker supports consistent application environments, while Git and GitHub support version control and collaboration-independent project tracking.

---

## 5. Developing the Application Step by Step

**Prompt:**

I want to develop TrustVault one manageable step at a time. For every feature, explain why it is needed, which technologies are involved, how the workflow operates, which files need to be created or modified, and how the code works. Include security considerations and explain how I can test the implementation. Give me a practical next step instead of overwhelming me with the entire application at once. Review the result before moving to another feature.

**AI Response:**

The application should be developed incrementally. Each feature should have a clear purpose, a defined implementation, and appropriate verification. Security-sensitive functionality should be checked on the server rather than relying on frontend restrictions. After implementing a feature, review the changed files, understand the important code paths, run relevant tests, and document the actual result before proceeding.

---

## 6. Preparing Security and Development Documentation

**Prompt:**

Help me prepare two project documentation files: THREATS.md and PROMPTS.md. THREATS.md should identify the security risks relevant to a secure document-sharing application and describe possible impacts, mitigations, and ways to verify those mitigations. PROMPTS.md should document the actual questions and instructions I give you and the corresponding AI responses. Keep the writing clear and technically meaningful. Do not claim that a security control has been implemented or tested unless that has actually happened.

**AI Response:**

THREATS.md should describe the assets being protected, relevant trust boundaries, potential security threats, their impacts, and proposed mitigations and verification methods. PROMPTS.md should preserve the actual development prompts and corresponding AI responses. Both documents should evolve with the application. Security analysis must remain distinct from implemented and verified security controls.

---

## AI Usage Principles

- Use AI as a development assistant and learning resource.
- Understand and review suggested code before using it.
- Verify important functionality through testing.
- Do not claim that unimplemented features are complete.
- Document actual prompts and responses as development progresses.
- Record security issues and their mitigations honestly.
