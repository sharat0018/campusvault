export type UserRole = 'student' | 'facilitator' | 'admin';

export type LabMode = 'VULNERABLE' | 'SECURE';

export interface UserAccount {
  id: string;
  email: string;
  passwordHash: string; // Salted PBKDF2 hash
  salt: string;
  name: string;
  studentId: number;
  recordId: number;
  documentId: number;
  role: UserRole;
  major: string;
  department: string;
  enrollmentStatus: 'Active' | 'Probation' | 'Staff' | 'Dean List' | 'Honor Roll';
  avatarInitials: string;
}

export interface CourseGrade {
  code: string;
  title: string;
  credits: number;
  grade: string;
  points: number;
  instructor: string;
  term: string;
}

export interface AcademicRecord {
  id: number; // 1001 for Alice, 1002 for Bob
  studentId: number; // 1001 for Alice, 1002 for Bob
  studentName: string;
  email: string;
  studentNumber: string;
  term: string;
  academicYear: string;
  degree: string;
  major: string;
  academicStanding: string;
  cumulativeGPA: number;
  termGPA: number;
  totalCreditsEarned: number;
  totalCreditsRequired: number;
  advisorName: string;
  advisorEmail: string;
  facultyOffice: string;
  courses: CourseGrade[];
  confidentialDeanNotes?: string;
  disciplinaryRemarks?: string;
  issuedAt: string;
}

export interface DocumentMetadata {
  id: number; // 2001 for Alice, 2002 for Bob
  studentId: number; // 1001 for Alice, 2002 for Bob
  studentName: string;
  documentType: 'Official Transcript' | 'Enrollment Verification' | 'Academic Notice' | 'Financial Record';
  title: string;
  filename: string;
  mimeType: string;
  fileSizeBytes: number;
  issuedDate: string;
  validUntil: string;
  registrarOffice: string;
  verificationHash: string;
  securityClassification: 'Confidential' | 'Official Institutional' | 'Public';
  summaryDescription: string;
}

export interface SessionPayload {
  sub: string;
  studentId: number;
  email: string;
  name: string;
  role: UserRole;
  recordId: number;
  documentId: number;
  major: string;
  iat: number;
  exp: number;
}

export interface LabModeStatus {
  mode: LabMode;
  safetyGateActive: boolean;
  isProduction: boolean;
  allowVulnerableModeConfig: boolean;
  source: 'cookie_override' | 'environment_default' | 'persisted_state';
  description: string;
}
