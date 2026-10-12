import { NextRequest, NextResponse } from 'next/server';
import { getSessionFromCookieHeader } from '@/lib/auth';
import { getLabMode } from '@/lib/lab-mode';
import { SEEDED_RECORDS } from '@/lib/seed-data';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  // 1. Authentication Check (Validates session credentials)
  const cookieHeader = request.headers.get('cookie');
  const session = getSessionFromCookieHeader(cookieHeader);

  if (!session) {
    return NextResponse.json(
      {
        error: 'Unauthorized: Valid institutional session required.',
        code: 'UNAUTHENTICATED',
      },
      { status: 401 }
    );
  }

  // 2. Validate identifier format
  const { id } = await params;
  const recordId = parseInt(id, 10);

  if (isNaN(recordId) || recordId <= 0) {
    return NextResponse.json(
      {
        error: 'Bad Request: Record identifier must be a valid numeric student record ID.',
        code: 'INVALID_ID_FORMAT',
      },
      { status: 400 }
    );
  }

  // 3. Locate requested resource
  const record = SEEDED_RECORDS[recordId];
  if (!record) {
    return NextResponse.json(
      {
        error: `Not Found: Academic record with ID ${recordId} does not exist.`,
        code: 'RECORD_NOT_FOUND',
      },
      { status: 404 }
    );
  }

  // 4. Object-Level Authorization Check
  const currentMode = getLabMode(cookieHeader);

  if (currentMode === 'SECURE') {
    // SECURE MODE: Strict verification that authenticated user owns the requested record
    // Facilitators are granted oversight access.
    const isOwner = session.studentId === record.studentId;
    const isFacilitator = session.role === 'facilitator';

    if (!isOwner && !isFacilitator) {
      return NextResponse.json(
        {
          error: `Forbidden: Access Denied. You do not have permission to view academic record #${recordId}.`,
          code: 'OBJECT_LEVEL_AUTHORIZATION_DENIED',
          details: `Authenticated student ID ${session.studentId} does not match resource owner ID ${record.studentId}.`,
          enforcedMode: 'SECURE',
          timestamp: new Date().toISOString(),
        },
        {
          status: 403,
          headers: {
            'X-Lab-Mode': 'SECURE',
            'X-Auth-Decision': 'DENIED_OBJECT_MISMATCH',
          },
        }
      );
    }
  }

  // In VULNERABLE LAB MODE: Deliberately bypass/omit the ownership check!
  // Any authenticated user can read any other student's record by changing the ID.
  return NextResponse.json(
    {
      record,
      accessInfo: {
        requestedRecordId: recordId,
        requestingStudentId: session.studentId,
        resourceOwnerId: record.studentId,
        isOwner: session.studentId === record.studentId,
        labMode: currentMode,
        vulnerabilityTriggered: currentMode === 'VULNERABLE' && session.studentId !== record.studentId,
      },
    },
    {
      status: 200,
      headers: {
        'X-Lab-Mode': currentMode,
        'X-Auth-Decision': currentMode === 'VULNERABLE' ? 'OMITTED_VULNERABLE' : 'ALLOWED_OWNER',
      },
    }
  );
}
