import { NextRequest, NextResponse } from 'next/server';
import { getSessionFromCookieHeader } from '@/lib/auth';
import { getLabMode } from '@/lib/lab-mode';
import { SEEDED_USERS, SEEDED_RECORDS } from '@/lib/seed-data';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const cookieHeader = request.headers.get('cookie');
  const session = getSessionFromCookieHeader(cookieHeader);

  if (!session) {
    return NextResponse.json(
      { error: 'Unauthorized: Valid institutional session required.' },
      { status: 401 }
    );
  }

  const { id } = await params;
  const targetStudentId = parseInt(id, 10);

  if (isNaN(targetStudentId) || targetStudentId <= 0) {
    return NextResponse.json(
      { error: 'Bad Request: Invalid student ID parameter.' },
      { status: 400 }
    );
  }

  const user = SEEDED_USERS.find((u) => u.studentId === targetStudentId);
  const record = SEEDED_RECORDS[targetStudentId];

  if (!user && !record) {
    return NextResponse.json(
      { error: `Student profile #${targetStudentId} not found.` },
      { status: 404 }
    );
  }

  const currentMode = getLabMode(cookieHeader);

  // In SECURE mode, enforce ownership check
  if (currentMode === 'SECURE') {
    const isOwner = session.studentId === targetStudentId;
    const isFacilitator = session.role === 'facilitator';

    if (!isOwner && !isFacilitator) {
      return NextResponse.json(
        {
          error: `Forbidden: Access Denied. You do not have permission to view student profile #${targetStudentId}.`,
        },
        { status: 403 }
      );
    }
  }

  // In VULNERABLE mode, deliver requested user profile directly
  return NextResponse.json({
    profile: {
      id: user?.id || `user_${targetStudentId}`,
      studentId: targetStudentId,
      name: user?.name || record?.studentName,
      email: user?.email || record?.email,
      role: user?.role || 'student',
      major: user?.major || record?.major,
      department: user?.department || record?.major,
      enrollmentStatus: user?.enrollmentStatus || 'Active',
      avatarInitials: user?.avatarInitials || 'ST',
      academicStanding: record?.academicStanding || 'Good Standing',
      advisorName: record?.advisorName || 'Faculty Advisor',
      advisorEmail: record?.advisorEmail || 'advisor@campusvault.test',
      facultyOffice: record?.facultyOffice || 'Faculty Hall',
      degree: record?.degree || user?.major,
      totalCreditsEarned: record?.totalCreditsEarned || 0,
      totalCreditsRequired: record?.totalCreditsRequired || 124,
    },
  });
}
