/**
 * Minimalist, robust, dependency-free PDF 1.4 binary generator.
 * Produces valid, compliant PDF files readable by all standard PDF viewers.
 */

interface TextLine {
  text: string;
  x: number;
  y: number;
  size?: number;
  bold?: boolean;
}

export function generateSimplePdf(options: {
  title: string;
  headerSub: string;
  lines: string[];
  bannerText?: string;
  bannerColor?: 'blue' | 'red';
  footerNotice: string;
}): Buffer {
  const contentStreams: string[] = [];

  // Draw background banner box
  if (options.bannerText) {
    if (options.bannerColor === 'red') {
      // Light red box for warning
      contentStreams.push('0.95 0.85 0.85 rg 40 700 532 50 re f');
      contentStreams.push('0.8 0.1 0.1 RG 2 w 40 700 532 50 re S');
    } else {
      // Light navy box for official cert
      contentStreams.push('0.9 0.93 0.98 rg 40 700 532 50 re f');
      contentStreams.push('0.1 0.25 0.55 RG 2 w 40 700 532 50 re S');
    }
  }

  // Draw top border divider
  contentStreams.push('0.2 0.3 0.4 RG 1.5 w 40 680 532 0 re S');

  // Text objects
  contentStreams.push('BT');
  contentStreams.push('/F1 20 Tf');
  contentStreams.push('50 755 Td');
  contentStreams.push(`(${escapePdfString(options.title)}) Tj`);
  contentStreams.push('ET');

  contentStreams.push('BT');
  contentStreams.push('/F2 10 Tf');
  contentStreams.push('50 740 Td');
  contentStreams.push(`(${escapePdfString(options.headerSub)}) Tj`);
  contentStreams.push('ET');

  if (options.bannerText) {
    contentStreams.push('BT');
    contentStreams.push('/F1 12 Tf');
    if (options.bannerColor === 'red') {
      contentStreams.push('0.7 0.05 0.05 rg');
    } else {
      contentStreams.push('0.05 0.2 0.5 rg');
    }
    contentStreams.push('55 720 Td');
    contentStreams.push(`(${escapePdfString(options.bannerText)}) Tj`);
    contentStreams.push('ET');
  }

  // Reset text color to dark charcoal
  contentStreams.push('0.1 0.1 0.1 rg');

  // Render body text lines
  let currentY = 660;
  for (const line of options.lines) {
    if (line.trim() === '') {
      currentY -= 14;
      continue;
    }

    const isBold = line.startsWith('##') || line.startsWith('STUDENT: ') || line.startsWith('STATUS: ') || line.startsWith('NOTE: ');
    const displayLine = line.replace(/^##\s*/, '');
    const fontSize = line.startsWith('##') ? 13 : 10;
    const fontName = isBold ? '/F1' : '/F2';

    contentStreams.push('BT');
    contentStreams.push(`${fontName} ${fontSize} Tf`);
    contentStreams.push(`50 ${currentY} Td`);
    contentStreams.push(`(${escapePdfString(displayLine)}) Tj`);
    contentStreams.push('ET');

    currentY -= line.startsWith('##') ? 22 : 16;
  }

  // Footer divider line
  contentStreams.push('0.7 0.7 0.7 RG 1 w 40 60 532 0 re S');

  // Footer text
  contentStreams.push('BT');
  contentStreams.push('/F2 8 Tf');
  contentStreams.push('0.4 0.4 0.4 rg');
  contentStreams.push('50 45 Td');
  contentStreams.push(`(${escapePdfString(options.footerNotice)}) Tj`);
  contentStreams.push('ET');

  const streamData = contentStreams.join('\n');
  const streamLength = Buffer.byteLength(streamData, 'utf-8');

  // Assemble PDF Objects
  const objects: string[] = [
    // 1: Catalog
    '1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n',
    // 2: Pages
    '2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n',
    // 3: Page (Letter: 612 x 792 pt)
    '3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R /F2 6 0 R >> >> >>\nendobj\n',
    // 4: Stream Content
    `4 0 obj\n<< /Length ${streamLength} >>\nstream\n${streamData}\nendstream\nendobj\n`,
    // 5: Font Helvetica-Bold
    '5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>\nendobj\n',
    // 6: Font Helvetica
    '6 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n',
  ];

  let header = '%PDF-1.4\n%\xE2\xE3\xCF\xD3\n';
  let offset = Buffer.byteLength(header, 'utf-8');
  const xref: number[] = [0];

  let body = '';
  for (const obj of objects) {
    xref.push(offset);
    body += obj;
    offset += Buffer.byteLength(obj, 'utf-8');
  }

  const startxref = offset;
  let xrefTable = `xref\n0 ${xref.length}\n0000000000 65535 f \n`;
  for (let i = 1; i < xref.length; i++) {
    xrefTable += `${xref[i].toString().padStart(10, '0')} 00000 n \n`;
  }

  const trailer = `trailer\n<< /Size ${xref.length} /Root 1 0 R >>\nstartxref\n${startxref}\n%%EOF\n`;

  return Buffer.from(header + body + xrefTable + trailer, 'latin1');
}

function escapePdfString(str: string): string {
  return str.replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)');
}
