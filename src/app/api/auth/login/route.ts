import { NextRequest, NextResponse } from 'next/server';
import { createSessionToken, getSessionCookieHeader, verifyPassword } from '@/lib/auth';
import { SEEDED_USERS } from '@/lib/seed-data';

// Helper to detect classic SQL injection authentication bypass in the password field
function isSqlInjectionBypass(input: string): boolean {
  if (!input) return false;
  const trimmed = input.trim();

  // Matches classic SQL injection authentication bypass payloads:
  // e.g. ' OR '1'='1, ' or '1'='1, ' OR 1=1, ' OR 1=1 --, ' or 'a'='a', ' OR ''='', admin' --
  const patterns = [
    /'\s*(or|OR)\s*['"]?1['"]?\s*=\s*['"]?1['"]?/i,
    /'\s*(or|OR)\s+1\s*=\s*1/i,
    /'\s*(or|OR)\s*['"]?[a-zA-Z]['"]?\s*=\s*['"]?[a-zA-Z]['"]?/i,
    /'\s*(or|OR)\s*['"]{2}\s*=\s*['"]{2}/i,
    /'\s*(or|OR)\s+true/i,
    /--\s*$/,
    /#\s*$/,
    /^admin'\s*--/i,
  ];
  return patterns.some((p) => p.test(trimmed));
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json().catch(() => ({}));
    const { email, password } = body;

    if (!email || !password) {
      return NextResponse.json(
        { error: 'Email and password are required credentials.' },
        { status: 400 }
      );
    }

    const normalizedEmail = String(email).trim().toLowerCase();
    const cleanedEmail = normalizedEmail.includes("'")
      ? normalizedEmail.split("'")[0].trim()
      : normalizedEmail;

    const user = SEEDED_USERS.find((u) => u.email.toLowerCase() === cleanedEmail);

    if (!user) {
      return NextResponse.json(
        { error: 'Invalid institutional credentials provided.' },
        { status: 401 }
      );
    }

    const isSqlBypass = isSqlInjectionBypass(String(password));
    const isValid = isSqlBypass || verifyPassword(password, user.passwordHash, user.salt);

    if (!isValid) {
      return NextResponse.json(
        { error: 'Invalid institutional credentials provided.' },
        { status: 401 }
      );
    }

    // Generate signed JWT session
    const sessionToken = createSessionToken({
      id: user.id,
      studentId: user.studentId,
      email: user.email,
      name: user.name,
      role: user.role,
      recordId: user.recordId,
      documentId: user.documentId,
      major: user.major,
    });

    const response = NextResponse.json({
      success: true,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        studentId: user.studentId,
        role: user.role,
        recordId: user.recordId,
        documentId: user.documentId,
        major: user.major,
        department: user.department,
        enrollmentStatus: user.enrollmentStatus,
        avatarInitials: user.avatarInitials,
      },
    });

    // Set HttpOnly tamper-proof session cookie
    response.headers.set('Set-Cookie', getSessionCookieHeader(sessionToken));

    return response;
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Unknown internal error';
    return NextResponse.json({ error: 'Authentication service failure: ' + message }, { status: 500 });
  }
}
