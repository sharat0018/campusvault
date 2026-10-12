import { NextRequest, NextResponse } from 'next/server';
import { getSessionFromCookieHeader } from '@/lib/auth';
import { getLabMode } from '@/lib/lab-mode';
import { SEEDED_USERS } from '@/lib/seed-data';

export async function GET(request: NextRequest) {
  const cookieHeader = request.headers.get('cookie');
  const session = getSessionFromCookieHeader(cookieHeader);

  if (!session) {
    return NextResponse.json({ authenticated: false, user: null }, { status: 401 });
  }

  const userAccount = SEEDED_USERS.find((u) => u.studentId === session.studentId || u.id === session.sub);
  const activeMode = getLabMode(cookieHeader);

  return NextResponse.json({
    authenticated: true,
    user: {
      id: session.sub,
      email: session.email,
      name: session.name,
      studentId: session.studentId,
      role: session.role,
      recordId: session.recordId,
      documentId: session.documentId,
      major: session.major,
      department: userAccount?.department || 'Academic Division',
      enrollmentStatus: userAccount?.enrollmentStatus || 'Active',
      avatarInitials: userAccount?.avatarInitials || 'ST',
    },
    activeLabMode: activeMode,
  });
}
