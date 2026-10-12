import { NextRequest, NextResponse } from 'next/server';
import { getSessionFromCookieHeader } from '@/lib/auth';
import { getDocumentById } from '@/lib/documents-storage';
import { getLabMode } from '@/lib/lab-mode';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  // 1. Authentication Check (User must be logged in)
  const cookieHeader = request.headers.get('cookie');
  const session = getSessionFromCookieHeader(cookieHeader);

  if (!session) {
    return NextResponse.json(
      {
        error: 'Unauthorized: Session authentication required to download institutional files.',
        code: 'UNAUTHENTICATED',
      },
      { status: 401 }
    );
  }

  // 2. Validate Document Identifier
  const { id } = await params;
  const docId = parseInt(id, 10);

  if (isNaN(docId) || docId <= 0) {
    return NextResponse.json(
      {
        error: 'Bad Request: Document identifier must be a valid numeric ID.',
        code: 'INVALID_DOCUMENT_ID',
      },
      { status: 400 }
    );
  }

  // 3. Resolve through strictly predefined mapping (Immune to path traversal)
  const documentFile = getDocumentById(docId);
  if (!documentFile) {
    return NextResponse.json(
      {
        error: `Not Found: Document #${docId} does not exist in the official document registry.`,
        code: 'DOCUMENT_NOT_FOUND',
      },
      { status: 404 }
    );
  }

  // 4. Object-Level Ownership Verification
  const currentMode = getLabMode(cookieHeader);

  if (currentMode === 'SECURE') {
    const isOwner = session.studentId === documentFile.metadata.studentId;
    const isFacilitator = session.role === 'facilitator';

    if (!isOwner && !isFacilitator) {
      return NextResponse.json(
        {
          error: `Forbidden: Access Denied. You do not have permission to download document #${docId}.`,
          code: 'DOCUMENT_OBJECT_AUTHORIZATION_DENIED',
          details: `Authenticated student ID ${session.studentId} does not match document owner ID ${documentFile.metadata.studentId}.`,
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

  // In VULNERABLE LAB MODE: Deliberately bypass/omit ownership check!
  // Return the raw binary file for download
  const uint8 = new Uint8Array(documentFile.buffer);

  return new NextResponse(uint8, {
    status: 200,
    headers: {
      'Content-Type': documentFile.mimeType,
      'Content-Disposition': `attachment; filename="${documentFile.filename}"`,
      'Content-Length': documentFile.buffer.length.toString(),
      'X-Lab-Mode': currentMode,
      'X-Auth-Decision': currentMode === 'VULNERABLE' ? 'OMITTED_VULNERABLE' : 'ALLOWED_OWNER',
      'X-Document-Owner': documentFile.metadata.studentName,
      'Cache-Control': 'no-store, no-cache, must-revalidate, private',
    },
  });
}
