import { NextRequest, NextResponse } from 'next/server';
import { getSessionFromCookieHeader } from '@/lib/auth';
import { resetLabMode } from '@/lib/lab-mode';

export async function POST(request: NextRequest) {
  const cookieHeader = request.headers.get('cookie');
  const session = getSessionFromCookieHeader(cookieHeader);

  const facilitatorKeyHeader = request.headers.get('x-facilitator-key');
  const validKey =
    facilitatorKeyHeader &&
    facilitatorKeyHeader === (process.env.FACILITATOR_KEY || 'CampusVaultFacilitator2026!');

  const isFacilitator = session?.role === 'facilitator' || Boolean(validKey);

  if (!isFacilitator) {
    return NextResponse.json(
      {
        error: 'Forbidden: Facilitator authorization required to reset lab mode.',
        code: 'FACILITATOR_PRIVILEGE_REQUIRED',
      },
      { status: 403 }
    );
  }

  const result = resetLabMode(true);
  const response = NextResponse.json({
    success: true,
    mode: 'SECURE',
    message: 'Lab security mode has been reset to default SECURE state.',
  });

  if (result.cookieHeader) {
    response.headers.set('Set-Cookie', result.cookieHeader);
  }

  return response;
}
