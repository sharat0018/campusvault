# CampusVault — IDOR / BOLA Security Awareness Lab

> **A realistic university student document portal designed for cybersecurity training on Insecure Direct Object Reference (IDOR / API1:2023 Broken Object Level Authorization).**

---

## 1. Project Overview

**CampusVault** simulates the student services and academic records portal of *Crestview University*. Built to look and feel like a modern, professional higher-education web application, it contains deliberately crafted educational vulnerabilities to demonstrate **Insecure Direct Object Reference (IDOR)** on both JSON API endpoints and binary document file downloads.

### Key Highlights
- **Realistic Collegiate Experience**: Complete university student experience including dashboard, official transcripts, grade progression, document centre, profile, and notification bulletins.
- **Zero In-Memory Session Fragility**: Uses cryptographically signed, tamper-proof `HttpOnly` JWT cookie sessions (HMAC-SHA256) and salted PBKDF2 password hashes, completely serverless-ready.
- **Two Isolated IDOR Demonstrations**:
  - **Vulnerability A (Endpoint IDOR)**: `GET /api/records/[id]`
  - **Vulnerability B (File IDOR)**: `GET /api/files/[id]/download`
- **Facilitator Control Room**: Instructor-only panel (`/facilitator`) to switch between **VULNERABLE LAB MODE** and **SECURE MODE**, execute live challenge benches, inspect requests, and review remediation code.
- **Deployment Safety Gate**: Automatically defaults to SECURE mode in production; requires explicit environment variable authorization (`ALLOW_VULNERABLE_MODE=true`) and facilitator privilege to unlock vulnerable mode.
- **Automated Test Suite**: 17 comprehensive tests written in Vitest verifying both modes, path traversal protections, unauthenticated access prevention, and role-based facilitator security.

---

## 2. Technology Stack

- **Framework**: Next.js 16 (React 19, App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS (Tailwind v4)
- **Icons**: Lucide React
- **Document Engine**: Server-side binary PDF generator (Letterhead, registrar seal, disciplinary markings)
- **Testing**: Vitest 5
- **Dependencies**: 100% free, open-source, zero paid APIs, zero external AI services.

---

## 3. Seeded Demo Accounts

| Persona | Role | Institutional Email | Password | Student ID | Record ID | Document ID | Status / Standing |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **Alice Montgomery** | Student | `alice@campusvault.test` | `AliceDemo!2026` | `1001` | `1001` | `2001` | Dean's Honors (GPA 3.89) |
| **Bob Sterling** | Student | `bob@campusvault.test` | `BobDemo!2026` | `1002` | `1002` | `2002` | Academic Probation (GPA 2.14) |
| **Dr. Arthur Pendelton** | Facilitator | `facilitator@campusvault.test` | `FacilitatorDemo!2026` | `9999` | N/A | N/A | Lab Instructor & Faculty |

*Notice: Passwords are encrypted with salted PBKDF2 hashes on the server. The login page provides quick one-click autofill buttons for lab participants.*

---

## 4. Project Folder Structure

```text
docidor/
├── .data/                                # Optional persistent state directory
├── data/
│   └── documents/                        # Physical server-side document storage (outside public/)
│       ├── CampusVault_Cert_2001_Montgomery_Alice.pdf
│       └── CampusVault_Confidential_2002_Sterling_Robert.pdf
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   ├── auth/
│   │   │   │   ├── login/route.ts        # POST: Login & issues signed HttpOnly cookie
│   │   │   │   ├── logout/route.ts       # POST: Clears session cookie
│   │   │   │   └── me/route.ts           # GET: Current session info & lab mode
│   │   │   ├── facilitator/
│   │   │   │   ├── mode/route.ts         # GET/POST: Retrieve or toggle lab security mode
│   │   │   │   └── reset/route.ts        # POST: Reset lab to secure state
│   │   │   ├── files/
│   │   │   │   └── [id]/download/route.ts # GET: Vulnerability B (File IDOR)
│   │   │   └── records/
│   │   │       └── [id]/route.ts         # GET: Vulnerability A (Endpoint IDOR)
│   │   ├── dashboard/page.tsx            # Student overview dashboard (GPA, courses, holds)
│   │   ├── documents/page.tsx            # Document centre & live file download tester
│   │   ├── facilitator/page.tsx          # Facilitator control room & challenge test bench
│   │   ├── login/page.tsx                # University portal login with demo credentials
│   │   ├── profile/page.tsx              # Student profile & AuthN vs AuthZ explanation
│   │   ├── records/page.tsx              # Official transcript & live HTTP IDOR inspector
│   │   ├── globals.css                   # University styling & animations
│   │   ├── layout.tsx                    # Root HTML layout with SEO metadata
│   │   └── page.tsx                      # Root redirect handler
│   ├── components/
│   │   ├── Footer.tsx                    # Institutional footer & training compliance notice
│   │   ├── Navbar.tsx                    # Top bar with lab mode indicator & user menu
│   │   ├── NotificationModal.tsx         # University announcements bulletin
│   │   ├── PortalShell.tsx               # Authenticated layout wrapper
│   │   └── Sidebar.tsx                   # University student services sidebar
│   └── lib/
│       ├── auth.ts                       # PBKDF2 hashing & HMAC-SHA256 JWT cookies
│       ├── documents-storage.ts          # Whitelisted document map & safe file resolver
│       ├── lab-mode.ts                   # Lab mode manager & deployment safety gate
│       ├── pdf-generator.ts              # Lightweight zero-dependency compliant PDF 1.4 generator
│       ├── seed-data.ts                  # Synthetic student records, metadata, and grades
│       └── types.ts                      # TypeScript definitions
├── tests/
│   └── idor.test.ts                      # 17 automated unit and integration tests
├── FACILITATOR_RUNBOOK.md                # Detailed facilitator walkthrough guide
├── README.md                             # Documentation & deployment guide
├── vitest.config.ts                      # Vitest test configuration
└── package.json                          # Dependencies & scripts
```

---

## 5. Quick Start (Local Execution)

### Prerequisites
- Node.js 18.x or later (Node 20+ / Node 24 recommended)
- npm 9+

### Installation & Run

```bash
# 1. Install dependencies
npm install

# 2. Start the Next.js development server
npm run dev

# 3. Open in your browser
http://localhost:3000
```

### Running Automated Tests

```bash
npm test
```
The test suite executes 17 automated tests covering:
- Legitimate self-access for Alice and Bob
- Rejection of unauthenticated requests (401)
- Blocking cross-student access in Secure Mode (403)
- Permitting cross-student access in Vulnerable Lab Mode (200)
- Input validation and path traversal protections
- Facilitator authorization restrictions

---

## 6. How the Vulnerabilities Work

### Vulnerability A — Endpoint IDOR (`/api/records/[id]`)
- **Location**: `src/app/api/records/[id]/route.ts`
- **Mechanism**: The endpoint validates that the user is logged in (`req.headers.cookie`), but in vulnerable mode, it **omits checking whether `session.studentId === record.studentId`**.
- **Demonstration**:
  1. Sign in as Alice (`ID: 1001`).
  2. Visit `/records` (loads `/api/records/1001`).
  3. Send request for record `1002`.
  4. In **Secure Mode**: Returns `403 Forbidden` (`OBJECT_LEVEL_AUTHORIZATION_DENIED`).
  5. In **Vulnerable Mode**: Returns `200 OK` with Bob Sterling's confidential grades and academic warning notice.

### Vulnerability B — File IDOR (`/api/files/[id]/download`)
- **Location**: `src/app/api/files/[id]/download/route.ts`
- **Storage**: Documents are stored in `data/documents/` (outside `public/`). The server resolves files through an immutable ID map (`2001` & `2002`). Arbitrary paths and path traversal (`../../`) are impossible.
- **Mechanism**: In vulnerable mode, the server authenticates the user but omits the ownership verification before streaming the file.
- **Demonstration**:
  1. Sign in as Alice.
  2. Visit `/documents` and download document `2001` (Alice's Enrollment Certification).
  3. Change the document ID to `2002`.
  4. In **Secure Mode**: Returns `403 Forbidden` (`DOCUMENT_OBJECT_AUTHORIZATION_DENIED`).
  5. In **Vulnerable Mode**: Returns `200 OK`, streaming Bob's confidential Academic Probation notice.

---

## 7. Deployment Configuration

### Free-Tier Hosting (Vercel, Render, Railway)

1. **Deploy to Vercel**:
   ```bash
   npx vercel
   ```
2. **Environment Variables**:
   | Variable | Default | Purpose |
   | :--- | :--- | :--- |
   | `SESSION_SECRET` | Demo fallback | Secret key used to sign HMAC-SHA256 session cookies. |
   | `FACILITATOR_KEY` | `CampusVaultFacilitator2026!` | Header passphrase for facilitator API authorization. |
   | `LAB_DEFAULT_MODE` | `SECURE` | Initial mode on application launch (`SECURE` or `VULNERABLE`). |
   | `ALLOW_VULNERABLE_MODE` | `false` (in production) | **Deployment Safety Gate**: must be set to `true` to allow switching to vulnerable mode in production environments. |

### Deployment Safety Gate
To prevent accidental exposure in public environments:
- When `NODE_ENV === 'production'`, the server forces **SECURE MODE** by default.
- Any attempt to toggle to `VULNERABLE` mode is blocked by the server unless `ALLOW_VULNERABLE_MODE=true` is explicitly configured in server environment variables.

---

## 8. License & Training Environment Disclaimer

This project is created strictly for **authorized educational cybersecurity awareness training** regarding Insecure Direct Object Reference (IDOR) and Broken Object Level Authorization (BOLA). All institutions, student personas, academic metrics, and downloadable files are entirely synthetic.
