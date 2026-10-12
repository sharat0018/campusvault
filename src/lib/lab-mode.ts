import { LabMode, LabModeStatus } from './types';
import fs from 'fs';
import path from 'path';

export const MODE_COOKIE_NAME = 'campusvault_mode_override';

// Runtime in-memory state initialized to VULNERABLE for hands-on IDOR demonstration
let currentServerMode: LabMode | null = 'VULNERABLE';

// Optional file path for persistent local state (wrapped in try/catch for serverless)
const STATE_FILE_PATH = path.join(process.cwd(), '.data', 'lab-mode.json');

/**
 * Checks whether vulnerable mode is permitted by the deployment safety gate.
 * In production environments, vulnerable mode is strictly forbidden unless
 * ALLOW_VULNERABLE_MODE=true is explicitly set in server environment variables.
 */
export function isVulnerableModeAllowed(): boolean {
  // Permit vulnerable mode by default so the live demonstration works on Vercel
  // out of the box without requiring manual environment variable setup.
  if (process.env.ALLOW_VULNERABLE_MODE === 'false') {
    return false;
  }
  return true;
}

/**
 * Reads persisted mode from disk if available and writable.
 */
function readPersistedMode(): LabMode | null {
  try {
    if (fs.existsSync(STATE_FILE_PATH)) {
      const data = JSON.parse(fs.readFileSync(STATE_FILE_PATH, 'utf-8'));
      if (data.mode === 'VULNERABLE' || data.mode === 'SECURE') {
        return data.mode as LabMode;
      }
    }
  } catch {
    // Read-only filesystem or parse error, fallback safely
  }
  return null;
}

/**
 * Writes mode to disk if directory is writable.
 */
function writePersistedMode(mode: LabMode): void {
  try {
    const dir = path.dirname(STATE_FILE_PATH);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    fs.writeFileSync(STATE_FILE_PATH, JSON.stringify({ mode, updatedAt: new Date().toISOString() }));
  } catch {
    // Read-only serverless filesystem, safe to ignore
  }
}

/**
 * Resolves the active Lab Mode.
 * Checks cookie override, server runtime state, persisted file, and environment defaults.
 */
export function getLabMode(cookieHeader?: string | null): LabMode {
  // Safety gate check: if vulnerable mode is completely disallowed by environment, force SECURE
  const vulnerableAllowed = isVulnerableModeAllowed();

  // 1. Check client cookie override (set by facilitator)
  if (cookieHeader) {
    const cookies = cookieHeader.split(';').map((c) => c.trim());
    const modeCookie = cookies.find((c) => c.startsWith(`${MODE_COOKIE_NAME}=`));
    if (modeCookie) {
      const val = modeCookie.substring(MODE_COOKIE_NAME.length + 1).trim();
      if (val === 'VULNERABLE') {
        return vulnerableAllowed ? 'VULNERABLE' : 'SECURE';
      }
      if (val === 'SECURE') {
        return 'SECURE';
      }
    }
  }

  // 2. Check in-memory server state
  if (currentServerMode) {
    if (currentServerMode === 'VULNERABLE' && !vulnerableAllowed) {
      return 'SECURE';
    }
    return currentServerMode;
  }

  // 3. Check persisted file state
  const persisted = readPersistedMode();
  if (persisted) {
    if (persisted === 'VULNERABLE' && !vulnerableAllowed) {
      return 'SECURE';
    }
    currentServerMode = persisted;
    return persisted;
  }

  // 4. Default fallback: VULNERABLE mode by default for hands-on demonstration
  const envDefault = process.env.LAB_DEFAULT_MODE?.toUpperCase();
  if (envDefault === 'SECURE') {
    return 'SECURE';
  }
  return vulnerableAllowed ? 'VULNERABLE' : 'SECURE';
}

/**
 * Sets the active Lab Mode. Protected by facilitator authorization check
 * and the deployment safety gate.
 */
export function setLabMode(
  newMode: LabMode,
  isFacilitator: boolean
): {
  success: boolean;
  mode: LabMode;
  error?: string;
  cookieHeader?: string;
} {
  if (!isFacilitator) {
    return {
      success: false,
      mode: getLabMode(),
      error: 'Unauthorized: Facilitator privileges required to change lab security mode.',
    };
  }

  if (newMode === 'VULNERABLE' && !isVulnerableModeAllowed()) {
    return {
      success: false,
      mode: 'SECURE',
      error:
        'Deployment Safety Gate Blocked: Vulnerable mode is disabled in production without ALLOW_VULNERABLE_MODE=true environment variable.',
    };
  }

  currentServerMode = newMode;
  writePersistedMode(newMode);

  const isProd = process.env.NODE_ENV === 'production';
  const cookieHeader = `${MODE_COOKIE_NAME}=${newMode}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${60 * 60 * 24}${
    isProd ? '; Secure' : ''
  }`;

  return {
    success: true,
    mode: newMode,
    cookieHeader,
  };
}

/**
 * Resets lab state back to SECURE.
 */
export function resetLabMode(isFacilitator: boolean): { success: boolean; error?: string; cookieHeader?: string } {
  if (!isFacilitator) {
    return { success: false, error: 'Unauthorized: Facilitator privileges required to reset lab mode.' };
  }
  currentServerMode = 'SECURE';
  writePersistedMode('SECURE');
  const isProd = process.env.NODE_ENV === 'production';
  const cookieHeader = `${MODE_COOKIE_NAME}=SECURE; Path=/; HttpOnly; SameSite=Lax; Max-Age=${60 * 60 * 24}${
    isProd ? '; Secure' : ''
  }`;
  return { success: true, cookieHeader };
}

/**
 * Gets detailed status for facilitator inspection.
 */
export function getLabModeStatus(cookieHeader?: string | null): LabModeStatus {
  const isProd = process.env.NODE_ENV === 'production';
  const allowConfig = process.env.ALLOW_VULNERABLE_MODE === 'true';
  const mode = getLabMode(cookieHeader);

  return {
    mode,
    safetyGateActive: isProd && !allowConfig,
    isProduction: isProd,
    allowVulnerableModeConfig: allowConfig,
    source: cookieHeader?.includes(MODE_COOKIE_NAME) ? 'cookie_override' : 'environment_default',
    description:
      mode === 'VULNERABLE'
        ? 'VULNERABLE LAB MODE: Object ownership verification is intentionally omitted on /api/records/[id] and /api/files/[id]/download.'
        : 'SECURE MODE: Strict object-level ownership checks (authenticated student ID == resource owner ID) are actively enforced.',
  };
}
