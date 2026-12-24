# PrintQ – Application Initialization Requirements

We are building **PrintQ**, a smart campus printing platform. This is currently a small academic demonstration project. All development must use free and open-source technologies, with no paid services or deployment requirements at this stage.

Initialize the application with the following structure and requirements.

## 1. Prototype
- Create a simple, functional prototype to demonstrate the complete user journey.
- Include sample users, documents, orders, and printing statuses.
- Use mock payment functionality for demonstration purposes.
- Keep the interface clean, modern, and easy to navigate.

## 2. Actual Frontend
**Technology:** Next.js, React, TypeScript, Tailwind CSS.

- Student interface for registration, document uploads, print settings, order placement, and order tracking.
- Vendor dashboard for viewing orders, reviewing documents, and approving or rejecting print jobs.
- Responsive design.
- Prepare the frontend for future backend integration.

## 3. Backend
**Technology:** NestJS, Node.js, PostgreSQL, Prisma.

- User and vendor management.
- Document and order management.
- Printing settings and price calculation.
- Order approval and status management.
- Communication with the desktop Print Agent.
- Use local development storage initially.
- Keep Cloudflare R2 integration planned for document storage, but do not require paid services.

## 4. Desktop Software – Print Agent
**Technology:** Python.

- A standalone desktop application running on the vendor's computer.
- Detect and allow selection of an installed printer.
- Connect to the PrintQ backend.
- Receive approved print jobs.
- Download documents and send them to the selected printer through the operating system's print system.
- Display print-job status and errors.
- Prevent accidental duplicate printing.

## 5. Initial Demonstration Scope
- One student-facing website.
- One vendor dashboard.
- One vendor computer.
- One connected printer.
- Mock online payments.
- PDF printing as the initial supported format.
- Manual vendor approval before printing.

## 6. Development Rules
- Use only free and open-source tools.
- Do not implement cloud deployment, paid APIs, subscriptions, or production infrastructure.
- Keep the code modular and maintainable.
- Separate frontend, backend, and desktop software into distinct project directories.
- Include a README with setup and run instructions.
- Initialize the project first; do not attempt to build every feature in one step.
- Ensure all components can run locally for the demonstration.