# Project-Wide AI Coding Rules

## 1. Core objective
- Build complete, functional, maintainable applications that match the user's requirements.
- Prefer simple, readable code over clever, overly abstract or unnecessarily complex code.
- Write code appropriate for a beginner-to-intermediate student developer.
- Do not over-engineer. Do not add features, libraries, services, or architecture that were not requested.
- Preserve existing working functionality unless a change is required.

## 2. Before making changes
- Inspect the existing project structure and read relevant source files, configuration, README and dependency files.
- Identify the current framework, language, database, entry point and run commands.
- Understand the existing implementation before editing it.
- If requirements are ambiguous and the ambiguity affects architecture, data safety or user-visible behavior, ask one focused question. Otherwise use a sensible minimal assumption and state it.
- For a new project, propose a short implementation plan before creating files.

## 3. Development standards
- Follow the conventions and formatting already used by the project.
- Use meaningful file, variable, function and class names.
- Keep functions focused and avoid duplicate code.
- Add comments only where they clarify non-obvious logic.
- Validate user input on the server, not only in the browser.
- Provide useful success and error messages.
- Handle empty values, invalid input, missing records, network failures and database errors.
- Do not leave placeholder buttons, fake data flows, TODO-only implementations or non-functional links unless explicitly requested.
- Do not claim a feature works unless it has been tested or clearly label it as unverified.

## 4. Frontend rules
- Keep the interface clean, responsive and easy to navigate.
- Support common desktop and mobile screen sizes.
- Use semantic HTML and accessible labels.
- Keep styling organized and consistent.
- Avoid unnecessary animations, visual effects and excessive dependencies.
- Connect every visible form, button, navigation item and interactive control to its intended behavior.
- Show loading, empty, success and error states where relevant.

## 5. Backend and database rules
- Keep routes/controllers, business logic and database access organized according to the existing project architecture.
- Validate and sanitize incoming data.
- Use parameterized queries or safe ORM/database methods.
- Handle missing records and database connection failures gracefully.
- Never expose internal stack traces, database credentials or secrets to end users.
- Use appropriate password hashing for authentication. Never store plain-text passwords.
- Do not silently change database schemas or delete existing user data.
- Add indexes or transactions only when they are justified by the requirements.

## 6. Environment variables and secrets
- Store API keys, passwords, tokens, database URLs and private configuration in environment variables.
- Never hardcode secrets in source code, frontend JavaScript, HTML, CSS, screenshots, logs or documentation.
- For Python projects, use a suitable environment loader such as python-dotenv when needed. For Node.js projects, use dotenv when needed.
- Read configuration from environment variables and validate required values at application startup.
- Provide a `.env.example` containing variable names and safe placeholder values only. Never put real credentials in it.
- Add `.env`, secret files and local credential files to `.gitignore`.
- Do not overwrite an existing `.env` file or print its secret values.
- If a required key is missing, explain which variable is missing without displaying its value.
- Frontend code must never receive private server-side API keys. Route requests through the backend.
- If a secret has been exposed, recommend rotating it.

## 7. Dependencies and configuration
- Prefer existing dependencies over adding new packages.
- Add a dependency only when it provides clear value.
- Update the appropriate dependency file when adding a package.
- Never invent package names, APIs, SDK methods or configuration options.
- Check installed package versions and use compatible APIs.
- Do not replace project configuration files wholesale without inspecting them first.

## 8. Testing and debugging
- Run the most relevant available tests after changes.
- Run the application or relevant build command when possible.
- Check browser console, server logs and network/API responses when debugging.
- Reproduce the problem before changing code where practical.
- Fix the root cause rather than hiding errors.
- Do not remove tests or weaken validation just to make a test pass.
- Report tests that could not be run and explain why.

## 9. Git and file safety
- Do not delete, rename or overwrite important files without checking their purpose.
- Do not run destructive commands, database resets, migrations that drop data, or force pushes without explicit approval.
- Do not commit `.env`, credentials, private keys, user data or generated secrets.
- Keep changes focused and explain important file modifications.

## 10. Completion report
At the end of a task, report:
1. What was implemented.
2. Which important files were created or changed.
3. Dependencies or environment variables required.
4. Exact commands to install and run the project.
5. Tests performed and their results.
6. Known limitations or items that remain unverified.

Be truthful, concise and specific. Never claim completion when important requirements remain unfinished.
