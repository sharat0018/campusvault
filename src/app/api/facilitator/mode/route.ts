import { NextRequest, NextResponse } from 'next/server';
import { getSessionFromCookieHeader } from '@/lib/auth';
import { getLabModeStatus, setLabMode } from '@/lib/lab-mode';
import { LabMode } from '@/lib/types';

export async function GET(request: NextRequest) {
  const cookieHeader = request.headers.get('cookie');
  const status = getLabModeStatus(cookieHeader);
  return NextResponse.json(status);
}

export async function POST(request: NextRequest) {
  const cookieHeader = request.headers.get('cookie');
  const session = getSessionFromCookieHeader(cookieHeader);

  // Check facilitator key from header or authenticated facilitator session
  const facilitatorKeyHeader = request.headers.get('x-facilitator-key');
  const validKey =
    facilitatorKeyHeader &&
    facilitatorKeyHeader === (process.env.FACILITATOR_KEY || 'CampusVaultFacilitator2026!');

  const isFacilitator = session?.role === 'facilitator' || Boolean(validKey);

  if (!isFacilitator) {
    return NextResponse.json(
      {
        error: 'Forbidden: Facilitator authorization required to modify lab security mode.',
        code: 'FACILITATOR_PRIVILEGE_REQUIRED',
        requester: session?.studentId || 'Anonymous',
      },
      { status: 403 }
    );
  }

  const body = await request.json().catch(() => ({}));
  const targetMode = body.mode as LabMode;

  if (targetMode !== 'VULNERABLE' && targetMode !== 'SECURE') {
    return NextResponse.json(
      {
        error: 'Bad Request: Mode must be either "VULNERABLE" or "SECURE".',
        code: 'INVALID_MODE',
      },
      { status: 400 }
    );
  }

  const result = setLabMode(targetMode, true);

  if (!result.success) {
    return NextResponse.json(
      {
        error: result.error,
        code: 'SAFETY_GATE_TRIGGERED',
      },
      { status: 403 }
    );
  }

  const response = NextResponse.json({
    success: true,
    mode: result.mode,
    message: `Lab security mode successfully updated to ${result.mode}.`,
  });

  if (result.cookieHeader) {
    response.headers.set('Set-Cookie', result.cookieHeader);
  }

  return response;
}
