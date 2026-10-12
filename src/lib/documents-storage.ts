import fs from 'fs';
import path from 'path';
import { generateSimplePdf } from './pdf-generator';
import { SEEDED_DOCUMENTS } from './seed-data';
import { DocumentMetadata } from './types';

// Storage directory outside of public/ static directory
const DOCUMENTS_STORAGE_DIR = path.join(process.cwd(), 'data', 'documents');

interface DocumentDefinition {
  metadata: DocumentMetadata;
  diskFilename: string;
  generateContent: () => Buffer;
}

const DOCUMENT_DEFINITIONS: Record<number, DocumentDefinition> = {
  2001: {
    metadata: SEEDED_DOCUMENTS[2001],
    diskFilename: 'CampusVault_Cert_2001_Montgomery_Alice.pdf',
    generateContent: () =>
      generateSimplePdf({
        title: 'CRESTVIEW UNIVERSITY',
        headerSub: 'Office of the Registrar | Certified Academic Document',
        bannerText: 'OFFICIAL ENROLLMENT CERTIFICATION - FALL 2026',
        bannerColor: 'blue',
        lines: [
          'STUDENT: Alice M. Montgomery',
          'STUDENT ID: 1001   |   REGISTRATION NO: CV-2024-1001',
          'DEGREE PROGRAM: B.S. in Computer Science & Cybersecurity',
          'ACADEMIC STANDING: High Honors (Dean’s Honor List)',
          'CUMULATIVE GRADE POINT AVERAGE: 3.89 / 4.00',
          '',
          '## MATRICULATION STATUS CONFIRMATION',
          'This document certifies that the student named above is currently enrolled as a full-time',
          'undergraduate student in good institutional standing for the Fall 2026 semester.',
          '',
          'ENROLLED CREDIT UNITS: 16 Credit Hours',
          'ANTICIPATED GRADUATION: Spring 2027',
          'PRIMARY FACULTY ADVISOR: Dr. Elena Vance (Senior Fellow, Cyber Institute)',
          '',
          '## OFFICIAL REGISTRAR SIGNATURE & SEAL',
          'Digitally signed and sealed under authority of the Academic Senate.',
          'Registrar Officer: Marcus Vance, Ed.D.   |   Date Issued: September 15, 2026',
          'Verification Code: SHA256-7f9a2b8e3c4d5e6f1a2b3c4d5e6f7a8b9c0d1e2f3a4b5c6d7e8f9a0b1c2d3e4f',
        ],
        footerNotice:
          'CRESTVIEW UNIVERSITY REGISTRAR — Official certified institutional document. Verification Code: CV-REG-2026-FALL.',
      }),
  },
  2002: {
    metadata: SEEDED_DOCUMENTS[2002],
    diskFilename: 'CampusVault_Confidential_2002_Sterling_Robert.pdf',
    generateContent: () =>
      generateSimplePdf({
        title: 'CRESTVIEW UNIVERSITY',
        headerSub: 'Office of Academic Standing & Dean of Students | Private Disciplinary File',
        bannerText: 'CONFIDENTIAL: DIRECTIVE OF ACADEMIC PROBATION & REMEDIATION',
        bannerColor: 'red',
        lines: [
          'STUDENT: Robert "Bob" J. Sterling',
          'STUDENT ID: 1002   |   REGISTRATION NO: CV-2024-1002',
          'DEGREE PROGRAM: B.S. in Business Information Systems',
          'ACADEMIC STANDING: Conditional Probation (Academic Notice Tier II)',
          'CUMULATIVE GRADE POINT AVERAGE: 2.14 / 4.00 (Minimum Required: 2.50)',
          '',
          '## NOTICE OF FORMAL PROBATIONARY ACTION',
          'Pursuant to Academic Senate Regulation Section 8.4, you are hereby formally placed on',
          'Conditional Academic Probation for the Fall 2026 term following severe grade deficiencies.',
          '',
          'DEFICIENT COURSES ON FILE: BUS-201 (C-), ECON-102 (D), STAT-200 (C)',
          'MANDATORY COUNSELING: Weekly consultations with Academic Success Center',
          'RESTRICTIONS: Immediate suspension of student government and extracurricular privileges.',
          '',
          '## WARNING OF ACADEMIC SUSPENSION',
          'Failure to achieve a minimum term GPA of 2.50 at the conclusion of Fall 2026 will result',
          'in mandatory separation and one-year suspension from Crestview University.',
          '',
          'Dean of Student Affairs: Dr. Helena Holloway   |   Date Issued: September 22, 2026',
          'Case Reference: DISC-8821-ST   |   Classification: PRIVILEGED & CONFIDENTIAL',
        ],
        footerNotice:
          'CRESTVIEW UNIVERSITY ACADEMIC SENATE — Confidential student conduct record. Privileged official communication.',
      }),
  },
  2003: {
    metadata: SEEDED_DOCUMENTS[2003],
    diskFilename: 'CampusVault_Fellowship_2003_Davenport_Chloe.pdf',
    generateContent: () =>
      generateSimplePdf({
        title: 'CRESTVIEW UNIVERSITY',
        headerSub: 'Office of Endowed Fellowships & Academic Awards | Official Grant Authorization',
        bannerText: 'PRESIDENTIAL MERIT FELLOWSHIP & RESEARCH STIPEND AWARD',
        bannerColor: 'blue',
        lines: [
          'STUDENT: Chloe K. Davenport',
          'STUDENT ID: 1003   |   REGISTRATION NO: CV-2023-1003',
          'DEGREE PROGRAM: B.S. in Biomedical Engineering',
          'ACADEMIC STANDING: Summa Cum Laude (GPA: 3.96 / 4.00)',
          '',
          '## MERIT RECOGNITION & FUNDING DISBURSEMENT',
          'The Academic Honors Board hereby confirms the appointment of Chloe Davenport as',
          'Presidential Undergraduate Fellow for the 2026-2027 Academic Year.',
          '',
          'STIPEND AMOUNT: $25,000 Annual Living & Laboratory Grant',
          'LABORATORY: Neural Engineering & Brain-Computer Interfaces (Franklin Science Center)',
          'FACULTY SPONSOR: Dr. Aris Thorne (Chair of Bioengineering)',
          '',
          'Authorized Officer: Dr. Helena Holloway, Provost of Research',
          'Verification Code: SHA256-3a4b5c6d7e8f9a0b1c2d3e4f7f9a2b8e3c4d5e6f1a2b3c4d5e6f7a8b9c0d1e2f',
        ],
        footerNotice:
          'CRESTVIEW UNIVERSITY ENDOWMENT COUNCIL — Official financial award notice.',
      }),
  },
  2004: {
    metadata: SEEDED_DOCUMENTS[2004],
    diskFilename: 'CampusVault_Audit_2004_Vance_Marcus.pdf',
    generateContent: () =>
      generateSimplePdf({
        title: 'CRESTVIEW UNIVERSITY',
        headerSub: 'Department of Mechanical Engineering | Curricular Standing Audit',
        bannerText: 'DEGREE AUDIT EVALUATION & SENIOR CAPSTONE APPROVAL',
        bannerColor: 'blue',
        lines: [
          'STUDENT: Marcus T. Vance',
          'STUDENT ID: 1004   |   REGISTRATION NO: CV-2024-1004',
          'DEGREE PROGRAM: B.S. in Mechanical Engineering (Aerospace Track)',
          'CUMULATIVE GRADE POINT AVERAGE: 3.45 / 4.00',
          '',
          '## PREREQUISITE CLEARANCE DIRECTIVE',
          'Curricular committee review has approved senior standing and granted permission to',
          'enroll in Aerospace Propulsion Capstone ME-490 without secondary laboratory prerequisites.',
          '',
          'COMPLETED RESIDENCY UNITS: 76 Credit Hours',
          'GRADUATION TARGET: Spring 2027',
          'FACULTY ADVISOR: Prof. Jonathan Wright, P.E.',
          '',
          'Director of Undergraduate Studies: Dr. Sanjay Patel   |   Date Issued: September 18, 2026',
        ],
        footerNotice:
          'CRESTVIEW UNIVERSITY COLLEGE OF ENGINEERING — Certified Curricular Degree Audit.',
      }),
  },
  2005: {
    metadata: SEEDED_DOCUMENTS[2005],
    diskFilename: 'CampusVault_AidAppeal_2005_Chen_Sophia.pdf',
    generateContent: () =>
      generateSimplePdf({
        title: 'CRESTVIEW UNIVERSITY',
        headerSub: 'Office of Financial Aid & Bursar | Private Financial File',
        bannerText: 'CONFIDENTIAL: SATISFACTORY ACADEMIC PROGRESS (SAP) COMPLIANCE DIRECTIVE',
        bannerColor: 'red',
        lines: [
          'STUDENT: Sophia L. Chen',
          'STUDENT ID: 1005   |   REGISTRATION NO: CV-2025-1005',
          'DEGREE PROGRAM: B.A. in Economics & Financial Markets',
          'CUMULATIVE GRADE POINT AVERAGE: 2.78 / 4.00',
          '',
          '## FINANCIAL AID CONDITIONAL DISBURSEMENT',
          'Your Title IV Financial Aid appeal has been conditionally approved for Fall 2026.',
          'Continued eligibility for tuition grants requires completion of at least 12 units at >= 3.0 term GPA.',
          '',
          'DEFICIENT TERM CREDITS: 4 Credit Deficiency in Spring 2026',
          'FINANCIAL AID STATUS: Conditional Academic Probation Tier I',
          'MANDATORY COUNSELING: Bursar Budget Advisory Session by October 30, 2026',
          '',
          'University Financial Aid Director: Karen MacIntyre   |   Date Issued: September 20, 2026',
        ],
        footerNotice:
          'CRESTVIEW UNIVERSITY BURSAR — Privileged financial and educational assistance file.',
      }),
  },
  2006: {
    metadata: SEEDED_DOCUMENTS[2006],
    diskFilename: 'CampusVault_Standing_2006_Okafor_David.pdf',
    generateContent: () =>
      generateSimplePdf({
        title: 'CRESTVIEW UNIVERSITY',
        headerSub: 'Office of the Dean of Students & Pre-Law Society | Official Certification',
        bannerText: 'CERTIFICATE OF EXCELLENCE & BAR EXAMINATION PRE-CLEARANCE',
        bannerColor: 'blue',
        lines: [
          'STUDENT: David R. Okafor',
          'STUDENT ID: 1006   |   REGISTRATION NO: CV-2023-1006',
          'DEGREE PROGRAM: B.A. in Political Science (Pre-Law Track)',
          'CUMULATIVE GRADE POINT AVERAGE: 3.75 / 4.00 (High Honors)',
          '',
          '## MORAL CHARACTER & ACADEMIC STANDING CLEARANCE',
          'This official institutional letter certifies that David R. Okafor has completed 96 credits',
          'with no infractions, honor code violations, or disciplinary disciplinary notations.',
          '',
          'HONOR SOCIETIES: Pi Sigma Alpha (National Political Science Honor Society)',
          'DEAN OF LAW FACULTY ADVISOR: Prof. Margaret Sterling, J.D.',
          '',
          'Dean of Student Affairs: Dr. Helena Holloway   |   Date Issued: September 12, 2026',
        ],
        footerNotice:
          'CRESTVIEW UNIVERSITY DEAN OF STUDENTS — Certified Good Standing & Character Clearance.',
      }),
  },
};

export function ensureDocumentsOnDisk(): void {
  try {
    if (!fs.existsSync(DOCUMENTS_STORAGE_DIR)) {
      fs.mkdirSync(DOCUMENTS_STORAGE_DIR, { recursive: true });
    }

    for (const [idStr, def] of Object.entries(DOCUMENT_DEFINITIONS)) {
      const filePath = path.join(DOCUMENTS_STORAGE_DIR, def.diskFilename);
      if (!fs.existsSync(filePath)) {
        const buffer = def.generateContent();
        fs.writeFileSync(filePath, buffer);
      }
    }
  } catch {
    // If running in a read-only serverless environment, fallback to memory generation
  }
}

export function getDocumentById(id: number): {
  metadata: DocumentMetadata;
  buffer: Buffer;
  filename: string;
  mimeType: string;
} | null {
  const def = DOCUMENT_DEFINITIONS[id];
  if (!def) {
    return null;
  }

  ensureDocumentsOnDisk();

  const filePath = path.join(DOCUMENTS_STORAGE_DIR, def.diskFilename);
  try {
    if (fs.existsSync(filePath)) {
      const buffer = fs.readFileSync(filePath);
      return {
        metadata: def.metadata,
        buffer,
        filename: def.metadata.filename,
        mimeType: def.metadata.mimeType,
      };
    }
  } catch {
    // Fallback to on-the-fly generation if disk read fails
  }

  const buffer = def.generateContent();
  return {
    metadata: def.metadata,
    buffer,
    filename: def.metadata.filename,
    mimeType: def.metadata.mimeType,
  };
}
