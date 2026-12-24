1. Project Overview
PrintQ is a web-based printing platform that allows users to upload documents, pay online, and receive printed copies through a vendor-connected printer.
2. Functional Requirements
Student Website
- User registration and login.
- Upload PDF, DOCX, and PPTX documents.
- Select printing options: color, single/double-sided, and copies.
- Calculate printing cost automatically.
- Pay online.
- Track order status.
Vendor Dashboard
- View incoming paid orders.
- Preview uploaded documents.
- Approve or reject orders.
- Approve and send print jobs to the connected printer.
- Update order status.
Desktop Print Agent
- Run on the vendor's computer.
- Connect securely to the PrintQ backend.
- Detect and select the connected printer.
- Receive approved print jobs.
- Download documents and send them to the printer.
- Display print-job status and errors.
3. Technical Requirements 

Next.js, React, TypeScript	Free
NestJS, Node.js	Free
PostgreSQL	Free
Prisma	Free for basic use
Python Print Agent	Free
LibreOffice	Free
PDF.js	Free
Redis	Free (self-hosted)
BullMQ	Free
Git, GitHub	Free tier
Docker	Free for personal use
Cloudflare R2	Free allowance, then usage-based charges
EasyPaisa/JazzCash	Transaction or merchant fees may apply
Website hosting	May have free tiers; paid hosting may eventually be needed
4. Initial Scope
- One vendor.
- One connected printer.
- One vendor computer.
- Website-based order approval.
- Online payment and automated printing.
5. Non-Functional Requirements
- Secure user accounts and payments.
- Secure document storage and transfer.
- Prevent duplicate print jobs.
- Maintain order and printing history.
- Handle printer disconnections and printing errors.
- Provide reliable communication between the website and Print Agent.