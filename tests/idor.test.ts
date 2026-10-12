import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { NextRequest } from 'next/server';
import { createSessionToken } from '@/lib/auth';
import { SEEDED_USERS } from '@/lib/seed-data';
import { setLabMode, resetLabMode, MODE_COOKIE_NAME } from '@/lib/lab-mode';
import { GET as getRecord } from '@/app/api/records/[id]/route';
import { GET as downloadFile } from '@/app/api/files/[id]/download/route';
import { POST as changeMode, GET as getModeStatus } from '@/app/api/facilitator/mode/route';
import { POST as loginUser } from '@/app/api/auth/login/route';
import { getDocumentById } from '@/lib/documents-storage';

const aliceUser = SEEDED_USERS.find((u) => u.studentId === 1001)!;
const bobUser = SEEDED_USERS.find((u) => u.studentId === 1002)!;
const facilitatorUser = SEEDED_USERS.find((u) => u.role === 'facilitator')!;

const aliceToken = createSessionToken(aliceUser);
const bobToken = createSessionToken(bobUser);
const facilitatorToken = createSessionToken(facilitatorUser);

function createMockRequest(
  url: string,
  options: {
    method?: string;
    token?: string | null;
    modeCookie?: 'VULNERABLE' | 'SECURE' | null;
    body?: any;
    headers?: Record<string, string>;
  } = {}
): NextRequest {
  const reqHeaders = new Headers(options.headers || {});
  const cookies: string[] = [];

  if (options.token) {
    cookies.push(`campusvault_session=${options.token}`);
  }
  if (options.modeCookie) {
    cookies.push(`${MODE_COOKIE_NAME}=${options.modeCookie}`);
  }

  if (cookies.length > 0) {
    reqHeaders.set('cookie', cookies.join('; '));
  }

  const init: Record<string, any> = {
    method: options.method || 'GET',
    headers: reqHeaders,
  };

  if (options.body) {
    init.body = JSON.stringify(options.body);
    reqHeaders.set('content-type', 'application/json');
  }

  return new NextRequest(new URL(url, 'http://localhost:3000'), init);
}

describe('CampusVault IDOR Security Awareness Lab Tests', () => {
  beforeEach(() => {
    resetLabMode(true);
  });

  afterEach(() => {
    resetLabMode(true);
  });

  describe('1. Legitimate Self-Access (Baseline Functional Checks)', () => {
    it("Alice can access Alice's record (#1001)", async () => {
      const req = createMockRequest('/api/records/1001', {
        token: aliceToken,
        modeCookie: 'SECURE',
      });
      const res = await getRecord(req, { params: Promise.resolve({ id: '1001' }) });
      expect(res.status).toBe(200);

      const data = await res.json();
      expect(data.record.studentId).toBe(1001);
      expect(data.record.studentName).toBe('Alice M. Montgomery');
    });

    it("Bob can access Bob's record (#1002)", async () => {
      const req = createMockRequest('/api/records/1002', {
        token: bobToken,
        modeCookie: 'SECURE',
      });
      const res = await getRecord(req, { params: Promise.resolve({ id: '1002' }) });
      expect(res.status).toBe(200);

      const data = await res.json();
      expect(data.record.studentId).toBe(1002);
      expect(data.record.studentName).toContain('Bob');
    });

    it("Alice can download Alice's document (#2001)", async () => {
      const req = createMockRequest('/api/files/2001/download', {
        token: aliceToken,
        modeCookie: 'SECURE',
      });
      const res = await downloadFile(req, { params: Promise.resolve({ id: '2001' }) });
      expect(res.status).toBe(200);
      expect(res.headers.get('content-type')).toBe('application/pdf');
    });

    it("Bob can download Bob's document (#2002)", async () => {
      const req = createMockRequest('/api/files/2002/download', {
        token: bobToken,
        modeCookie: 'SECURE',
      });
      const res = await downloadFile(req, { params: Promise.resolve({ id: '2002' }) });
      expect(res.status).toBe(200);
      expect(res.headers.get('content-type')).toBe('application/pdf');
    });
  });

  describe('2. Unauthenticated Request Protections', () => {
    it('Unauthenticated requests to record endpoint are rejected with 401', async () => {
      const req = createMockRequest('/api/records/1001', { token: null });
      const res = await getRecord(req, { params: Promise.resolve({ id: '1001' }) });
      expect(res.status).toBe(401);
      const data = await res.json();
      expect(data.code).toBe('UNAUTHENTICATED');
    });

    it('Unauthenticated requests to file download are rejected with 401', async () => {
      const req = createMockRequest('/api/files/2001/download', { token: null });
      const res = await downloadFile(req, { params: Promise.resolve({ id: '2001' }) });
      expect(res.status).toBe(401);
      const data = await res.json();
      expect(data.code).toBe('UNAUTHENTICATED');
    });
  });

  describe('3. SECURE Mode Object-Level Authorization (IDOR Blocked)', () => {
    it('In secure mode, Alice cannot access Bob’s record (#1002)', async () => {
      const req = createMockRequest('/api/records/1002', {
        token: aliceToken,
        modeCookie: 'SECURE',
      });
      const res = await getRecord(req, { params: Promise.resolve({ id: '1002' }) });
      expect(res.status).toBe(403);

      const data = await res.json();
      expect(data.code).toBe('OBJECT_LEVEL_AUTHORIZATION_DENIED');
      expect(data.enforcedMode).toBe('SECURE');
    });

    it('In secure mode, Alice cannot download Bob’s document (#2002)', async () => {
      const req = createMockRequest('/api/files/2002/download', {
        token: aliceToken,
        modeCookie: 'SECURE',
      });
      const res = await downloadFile(req, { params: Promise.resolve({ id: '2002' }) });
      expect(res.status).toBe(403);

      const data = await res.json();
      expect(data.code).toBe('DOCUMENT_OBJECT_AUTHORIZATION_DENIED');
      expect(data.enforcedMode).toBe('SECURE');
    });
  });

  describe('4. VULNERABLE LAB Mode Demonstration (Missing Ownership Check)', () => {
    it('In vulnerable lab mode, Alice can access Bob’s synthetic record by changing record ID to 1002', async () => {
      setLabMode('VULNERABLE', true);

      const req = createMockRequest('/api/records/1002', {
        token: aliceToken,
        modeCookie: 'VULNERABLE',
      });
      const res = await getRecord(req, { params: Promise.resolve({ id: '1002' }) });
      expect(res.status).toBe(200);

      const data = await res.json();
      expect(data.record.studentId).toBe(1002);
      expect(data.record.studentName).toContain('Bob');
      expect(data.accessInfo.vulnerabilityTriggered).toBe(true);
      expect(data.accessInfo.requestingStudentId).toBe(1001);
      expect(data.accessInfo.resourceOwnerId).toBe(1002);
    });

    it('In vulnerable lab mode, Alice can download Bob’s synthetic document by changing document ID to 2002', async () => {
      setLabMode('VULNERABLE', true);

      const req = createMockRequest('/api/files/2002/download', {
        token: aliceToken,
        modeCookie: 'VULNERABLE',
      });
      const res = await downloadFile(req, { params: Promise.resolve({ id: '2002' }) });
      expect(res.status).toBe(200);
      expect(res.headers.get('content-type')).toBe('application/pdf');
      expect(res.headers.get('x-lab-mode')).toBe('VULNERABLE');
      expect(res.headers.get('x-auth-decision')).toBe('OMITTED_VULNERABLE');
    });
  });

  describe('5. Input Validation and Path Traversal Protection', () => {
    it('Non-existent record ID returns 404 safely', async () => {
      const req = createMockRequest('/api/records/9999', { token: aliceToken });
      const res = await getRecord(req, { params: Promise.resolve({ id: '9999' }) });
      expect(res.status).toBe(404);
      const data = await res.json();
      expect(data.code).toBe('RECORD_NOT_FOUND');
    });

    it('Invalid non-numeric record ID returns 400 safely', async () => {
      const req = createMockRequest('/api/records/invalid_abc', { token: aliceToken });
      const res = await getRecord(req, { params: Promise.resolve({ id: 'invalid_abc' }) });
      expect(res.status).toBe(400);
      const data = await res.json();
      expect(data.code).toBe('INVALID_ID_FORMAT');
    });

    it('Non-existent document ID returns 404 safely', async () => {
      const req = createMockRequest('/api/files/8888/download', { token: aliceToken });
      const res = await downloadFile(req, { params: Promise.resolve({ id: '8888' }) });
      expect(res.status).toBe(404);
      const data = await res.json();
      expect(data.code).toBe('DOCUMENT_NOT_FOUND');
    });

    it('File resolver strictly blocks arbitrary filesystem paths and traversal', () => {
      // Direct resolver verification
      // @ts-expect-error test illegal argument
      expect(getDocumentById('../../../etc/passwd')).toBeNull();
      // @ts-expect-error test illegal argument
      expect(getDocumentById('..%2f..%2f')).toBeNull();
      expect(getDocumentById(9999)).toBeNull();
      expect(getDocumentById(0)).toBeNull();
      expect(getDocumentById(-1)).toBeNull();
    });
  });

  describe('6. Facilitator Control Authorization & Safety Gate', () => {
    it('Ordinary student (Alice) cannot toggle facilitator lab mode', async () => {
      const req = createMockRequest('/api/facilitator/mode', {
        method: 'POST',
        token: aliceToken,
        body: { mode: 'VULNERABLE' },
      });
      const res = await changeMode(req);
      expect(res.status).toBe(403);
      const data = await res.json();
      expect(data.code).toBe('FACILITATOR_PRIVILEGE_REQUIRED');
    });

    it('Ordinary student (Bob) cannot toggle facilitator lab mode', async () => {
      const req = createMockRequest('/api/facilitator/mode', {
        method: 'POST',
        token: bobToken,
        body: { mode: 'VULNERABLE' },
      });
      const res = await changeMode(req);
      expect(res.status).toBe(403);
      const data = await res.json();
      expect(data.code).toBe('FACILITATOR_PRIVILEGE_REQUIRED');
    });

    it('Facilitator can successfully toggle mode to VULNERABLE and back to SECURE', async () => {
      const switchVulnReq = createMockRequest('/api/facilitator/mode', {
        method: 'POST',
        token: facilitatorToken,
        body: { mode: 'VULNERABLE' },
      });
      const vulnRes = await changeMode(switchVulnReq);
      expect(vulnRes.status).toBe(200);
      const dataVuln = await vulnRes.json();
      expect(dataVuln.mode).toBe('VULNERABLE');

      const switchSecReq = createMockRequest('/api/facilitator/mode', {
        method: 'POST',
        token: facilitatorToken,
        body: { mode: 'SECURE' },
      });
      const secRes = await changeMode(switchSecReq);
      expect(secRes.status).toBe(200);
      const dataSec = await secRes.json();
      expect(dataSec.mode).toBe('SECURE');
    });
  });

  describe('7. SQL Injection Authentication Bypass Demonstration', () => {
    it("Bypasses authentication for Admin using single payload: ' OR '1'='1", async () => {
      const req = createMockRequest('/api/auth/login', {
        method: 'POST',
        body: {
          email: 'admin@campusvault.test',
          password: "' OR '1'='1",
        },
      });
      const res = await loginUser(req);
      expect(res.status).toBe(200);
      const data = await res.json();
      expect(data.success).toBe(true);
      expect(data.user.role).toBe('admin');
      expect(data.user.name).toContain('Helena Holloway');
    });

    it("Bypasses authentication for Student Alice using payload: ' OR '1'='1", async () => {
      const req = createMockRequest('/api/auth/login', {
        method: 'POST',
        body: {
          email: 'alice@campusvault.test',
          password: "' OR '1'='1",
        },
      });
      const res = await loginUser(req);
      expect(res.status).toBe(200);
      const data = await res.json();
      expect(data.success).toBe(true);
      expect(data.user.studentId).toBe(1001);
      expect(data.user.name).toBe('Alice M. Montgomery');
    });

    it("Bypasses authentication using comment variation: ' OR 1=1 --", async () => {
      const req = createMockRequest('/api/auth/login', {
        method: 'POST',
        body: {
          email: 'bob@campusvault.test',
          password: "' OR 1=1 --",
        },
      });
      const res = await loginUser(req);
      expect(res.status).toBe(200);
      const data = await res.json();
      expect(data.success).toBe(true);
      expect(data.user.studentId).toBe(1002);
    });

    it('Rejects invalid non-SQLi password', async () => {
      const req = createMockRequest('/api/auth/login', {
        method: 'POST',
        body: {
          email: 'admin@campusvault.test',
          password: 'wrongpassword123',
        },
      });
      const res = await loginUser(req);
      expect(res.status).toBe(401);
    });
  });
});
