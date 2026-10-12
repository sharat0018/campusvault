# CampusVault — Facilitator Runbook & Training Guide

> **Module**: OWASP Top 10 API Security — API1:2023 Broken Object Level Authorization (BOLA / IDOR)  
> **Target Audience**: Cybersecurity students, software developers, QA engineers, and security champions.  
> **Duration**: 30 – 45 Minutes

---

## 1. Executive Summary & Session Objectives

Insecure Direct Object Reference (IDOR), classified under **Broken Object Level Authorization (BOLA)** as the #1 threat in the OWASP API Security Top 10, occurs when an application uses user-supplied input to access objects directly on the server without verifying that the requesting user has the authorization to access that object.

### Learning Goals
1. Differentiate between **Authentication (AuthN)** and **Authorization (AuthZ)**.
2. Experience how an attacker or curious user identifies direct object references in API calls and file downloads.
3. Understand why client-side controls (hidden buttons, disabled links) are ineffective against HTTP parameter tampering.
4. Learn proper server-side object ownership verification and best-practice remediation strategies.

---

## 2. Demonstration Persona Matrix

| Persona | Role | Credentials | Assigned Assets | Notes |
| :--- | :--- | :--- | :--- | :--- |
| **Alice Montgomery** | Legitimate Student | `alice@campusvault.test`<br>`AliceDemo!2026` | Record: **1001**<br>Document: **2001** | High-performing student (GPA: 3.89). Dean's Honor Roll. |
| **Bob Sterling** | Target Student | `bob@campusvault.test`<br>`BobDemo!2026` | Record: **1002**<br>Document: **2002** | Student on Academic Notice (GPA: 2.14). Confidential disciplinary file. |
| **Facilitator** | Lab Instructor | `facilitator@campusvault.test`<br>`FacilitatorDemo!2026` | Facilitator Room (`/facilitator`) | Administrative control to toggle modes & reset lab state. |

---

## 3. Step-by-Step Live Demonstration Walkthrough

### Phase 1: Establish Legitimate Baseline Access (AuthN)
1. Navigate to `http://localhost:3000/login`.
2. Emphasize to the audience that this looks and operates like a normal, professional university student portal.
3. Click the **Use &rarr;** button next to **Alice Montgomery (ID: 1001)** and click **Sign In to Student Portal**.
4. Review the **Overview Dashboard** (`/dashboard`):
   - Alice sees her own GPA (`3.89`), credits (`88 / 124`), and registered courses.
   - Point out the active mode indicator: **SECURE MODE (ENFORCED)**.

---

### Phase 2: Demonstrate Secure Baseline Enforcement (Secure Mode)
1. In the sidebar, click **Academic Records** (`/records`).
2. Show Alice's official transcript for **Record ID: #1001**.
3. Scroll to the **HTTP Request Inspector** on the records page:
   - Notice the query parameter: `GET /api/records/1001`.
   - Ask the audience: *"What happens if Alice changes the record ID to 1002 (Bob Sterling)?"*
4. Type `1002` into the **Target Record ID** input (or click the quick button `1002 (Bob)`) and click **Send Request**.
5. Observe the live response:
   - **Status Code**: `HTTP 403 Forbidden`
   - **Response Payload**:
     ```json
     {
       "error": "Forbidden: Access Denied. You do not have permission to view academic record #1002.",
       "code": "OBJECT_LEVEL_AUTHORIZATION_DENIED",
       "details": "Authenticated student ID 1001 does not match resource owner ID 1002.",
       "enforcedMode": "SECURE"
     }
     ```
6. **Key Takeaway**: The server actively enforced object ownership. Even though Alice has a valid session token, the server blocked access.

---

### Phase 3: Activate Vulnerable Mode & Trigger Endpoint IDOR
1. Click **Facilitator** in the top navigation bar or sidebar to navigate to `/facilitator`.
2. Click on the **VULNERABLE LAB MODE** card.
3. Observe the green banner confirming the lab mode is now **VULNERABLE**.
4. Return to **Academic Records** (`/records`).
5. Notice the banner now reads **LAB MODE: VULNERABLE**.
6. Enter `1002` in the **Target Record ID** input and click **Send Request**.
7. Observe the result:
   - **Status Code**: `HTTP 200 OK`
   - **Response**: The complete academic record of **Bob Sterling (ID: 1002)** is returned, including:
     - Cumulative GPA: `2.14`
     - Failing and low course grades (`ECON-102: D`, `BUS-201: C-`)
     - Confidential Disciplinary Note: *"Under Academic Warning status. Mandatory weekly academic counseling sessions required."*
8. Point out: The transcript view below instantly renders Bob Sterling's confidential file directly inside Alice's session!

---

### Phase 4: Trigger File IDOR (`/api/files/[id]/download`)
1. Click **Document Centre** (`/documents`) in the sidebar.
2. Show Alice's authorized document: **Document ID: #2001** (*Official Enrollment Certification*).
3. Click **Download Official PDF** for Document 2001:
   - The browser downloads `CampusVault_Cert_2001_Montgomery_Alice.pdf`.
   - Open it: A clean university certificate verifying Alice's full-time matriculation.
4. Now, examine the **File IDOR Challenge** box:
   - Enter Document ID `2002` (Bob's file).
   - Click **Execute Download**.
5. In Vulnerable Mode:
   - The server streams `CampusVault_Confidential_2002_Sterling_Robert.pdf`.
   - Open the file: The document is titled **"CONFIDENTIAL: DIRECTIVE OF ACADEMIC PROBATION & REMEDIATION"**, outlining Bob's disciplinary probation and pending academic suspension!
6. Explain: Even though the file is stored outside the web root (`data/documents/`), omitting object ownership verification allowed unauthorized retrieval of another student's sensitive records.

---

### Phase 5: Reset Lab State
1. Return to `/facilitator`.
2. Click **Reset to Default (Secure)** in the top right.
3. Both endpoints immediately revert to enforcing strict object-level authorization.

---

## 4. Crucial Concept: IDOR vs Authentication Failures

| Dimension | Broken Authentication (AuthN) | Broken Object-Level Authorization (IDOR / BOLA) |
| :--- | :--- | :--- |
| **Core Question** | *"Who are you?"* | *"Are you allowed to access this specific resource?"* |
| **Session State** | Missing, expired, forged, or intercepted tokens. | 100% valid, authentic, and legitimately logged in. |
| **Vulnerability Point** | Login endpoints, credential storage, session tokens. | Business logic and resource handlers (`/records/[id]`, `/files/[id]`). |
| **Common Misconception** | *"Our API is secure because users must log in first."* | **WRONG**: Authentication guarantees identity, NOT resource permission! |

---

## 5. Vulnerability Code Deep-Dive & Remediation

### The Vulnerable Pattern
```typescript
// ❌ VULNERABLE: /api/records/[id]/route.ts
export async function GET(req: NextRequest, { params }) {
  // Step 1: Validates session (AuthN)
  const session = getSession(req);
  if (!session) {
    return NextResponse.json({ error: 'Unauthenticated' }, { status: 401 });
  }

  // Step 2: Directly fetches object using user-controlled ID
  const record = await db.findRecordById(params.id);
  if (!record) {
    return NextResponse.json({ error: 'Not Found' }, { status: 404 });
  }

  // 🚨 CRITICAL FLAW: The server never checks if session.studentId === record.studentId!
  return NextResponse.json(record);
}
```

### The Remediated Pattern
```typescript
// ✅ SECURE: Object-Level Authorization Enforced
export async function GET(req: NextRequest, { params }) {
  const session = getSession(req);
  if (!session) {
    return NextResponse.json({ error: 'Unauthenticated' }, { status: 401 });
  }

  const record = await db.findRecordById(params.id);
  if (!record) {
    return NextResponse.json({ error: 'Not Found' }, { status: 404 });
  }

  // ✅ OBJECT-LEVEL OWNERSHIP ENFORCEMENT
  const isOwner = session.studentId === record.studentId;
  const isPrivilegedStaff = session.role === 'facilitator';

  if (!isOwner && !isPrivilegedStaff) {
    return NextResponse.json(
      { error: 'Forbidden: You are not authorized to view this resource.' },
      { status: 403 }
    );
  }

  return NextResponse.json(record);
}
```

---

## 6. Student Takeaway & Developer Checklist

1. **Never Trust Client-Supplied Identifiers Blindly**: Always verify ownership against trusted server-side session state (`req.session.userId`).
2. **Implement Object-Level Access Control Checks in Every Controller / Route Handler**: Authorization must occur on the server for *every single* CRUD operation.
3. **Use Indirect References / Cryptographically Strong UUIDs**: Avoid predictable sequential auto-incrementing integer IDs (`1001`, `1002`, `1003`) which facilitate trivial scraping and enumeration.
4. **Isolate Static & Downloadable Files**: Never serve sensitive files from public directories; always stream files through an authenticated and authorized proxy handler.
5. **Add Automated Security Tests**: Ensure test suites explicitly test for cross-tenant unauthorized access (asserting `HTTP 403` or `404`).
