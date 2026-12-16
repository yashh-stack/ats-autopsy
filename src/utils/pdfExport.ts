import { jsPDF } from 'jspdf';
import { AutopsyResult, ResumeBuilderProfile } from '../types';
import { parseResumeBullets } from './heuristics';

/**
 * Generates a clean, ATS-safe, single-column monochrome Tailored Resume PDF
 * designed to pass automated resume parsers and read crisply for recruiters.
 */
export function generateTailoredResumePdf(
  profile: ResumeBuilderProfile,
  resumeText: string
) {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'letter',
  });

  const pageWidth = 215.9;
  const pageHeight = 279.4;
  const marginX = 16;
  const contentWidth = pageWidth - marginX * 2;
  let y = 18;

  const ensureSpace = (needed: number) => {
    if (y + needed > pageHeight - 16) {
      doc.addPage();
      y = 18;
    }
  };

  const drawSectionHeading = (title: string) => {
    ensureSpace(12);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.setTextColor(15, 23, 42);
    doc.text(title.toUpperCase(), marginX, y);
    doc.setDrawColor(203, 213, 225);
    doc.setLineWidth(0.35);
    doc.line(marginX, y + 1.5, marginX + contentWidth, y + 1.5);
    y += 6;
  };

  // Name
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(18);
  doc.setTextColor(15, 23, 42);
  doc.text(profile.fullName || 'Your Name', marginX, y);
  y += 6;

  // Headline
  if (profile.headline) {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10.5);
    doc.setTextColor(51, 65, 85);
    doc.text(profile.headline, marginX, y);
    y += 5;
  }

  // Contact line
  const contactParts = [
    profile.location,
    profile.email,
    profile.phone,
    profile.linkedin,
    profile.portfolio,
  ].filter(Boolean);

  if (contactParts.length > 0) {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    doc.setTextColor(71, 85, 105);
    const contactLine = doc.splitTextToSize(contactParts.join('  |  '), contentWidth);
    doc.text(contactLine, marginX, y);
    y += contactLine.length * 4 + 4;
  } else {
    y += 3;
  }

  // Summary
  if (profile.summary.trim()) {
    drawSectionHeading('Professional Summary');
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.5);
    doc.setTextColor(30, 41, 59);
    const summaryLines = doc.splitTextToSize(profile.summary.trim(), contentWidth);
    ensureSpace(summaryLines.length * 4.5 + 4);
    doc.text(summaryLines, marginX, y);
    y += summaryLines.length * 4.5 + 5;
  }

  // Core Skills
  if (profile.skills.length > 0) {
    drawSectionHeading('Core Skills');
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.5);
    doc.setTextColor(30, 41, 59);
    const skillsText = doc.splitTextToSize(profile.skills.join('  •  '), contentWidth);
    ensureSpace(skillsText.length * 4.5 + 4);
    doc.text(skillsText, marginX, y);
    y += skillsText.length * 4.5 + 5;
  }

  // Experience
  const bullets = parseResumeBullets(resumeText);
  if (bullets.length > 0) {
    drawSectionHeading('Experience');
    ensureSpace(10);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.setTextColor(15, 23, 42);
    const roleHeader = [profile.experienceRole, profile.experienceCompany]
      .filter(Boolean)
      .join(' — ');
    if (roleHeader) {
      doc.text(roleHeader, marginX, y);
      if (profile.experiencePeriod) {
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(9);
        doc.setTextColor(71, 85, 105);
        doc.text(profile.experiencePeriod, marginX + contentWidth, y, { align: 'right' });
      }
      y += 5.5;
    }

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.5);
    doc.setTextColor(30, 41, 59);
    for (const bullet of bullets) {
      const wrapped = doc.splitTextToSize(bullet, contentWidth - 5);
      ensureSpace(wrapped.length * 4.4 + 2);
      doc.text('•', marginX + 0.8, y);
      doc.text(wrapped, marginX + 4.5, y);
      y += wrapped.length * 4.4 + 1.8;
    }
    y += 3;
  }

  // Education
  if (profile.education.trim()) {
    drawSectionHeading('Education');
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.5);
    doc.setTextColor(30, 41, 59);
    const eduLines = doc.splitTextToSize(profile.education.trim(), contentWidth);
    ensureSpace(eduLines.length * 4.5 + 2);
    doc.text(eduLines, marginX, y);
  }

  const safeName = (profile.fullName || 'Tailored-Resume')
    .replace(/[^a-zA-Z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
  doc.save(`${safeName}-Tailored-Resume.pdf`);
}

/**
 * Generates the comprehensive ATS Autopsy Dossier PDF report
 */
export function generatePdfReport(result: AutopsyResult) {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const pageWidth = 210;
  const pageHeight = 297;
  const marginX = 14;
  const contentWidth = pageWidth - marginX * 2;
  let y = 16;

  const surfaceBg = [15, 23, 42];
  const cardBg = [248, 250, 252];
  const borderCol = [203, 213, 225];
  const textDark = [15, 23, 42];
  const textBody = [51, 65, 85];
  const textMuted = [100, 116, 139];
  const emeraldCol = [5, 150, 105];
  const amberCol = [217, 119, 6];
  const roseCol = [225, 29, 72];

  const checkPageBreak = (neededHeight: number) => {
    if (y + neededHeight > pageHeight - 18) {
      doc.addPage();
      y = 16;
    }
  };

  // Clean Executive Header
  doc.setFillColor(surfaceBg[0], surfaceBg[1], surfaceBg[2]);
  doc.roundedRect(marginX, y, contentWidth, 24, 2, 2, 'F');
  doc.setFillColor(emeraldCol[0], emeraldCol[1], emeraldCol[2]);
  doc.rect(marginX, y, 2.5, 24, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13);
  doc.text(`ATS Autopsy Report — ${result.roleTitle}`, marginX + 6, y + 8);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(203, 213, 225);
  doc.text(`${result.companyName}  ·  ${result.careerTrack}  ·  ${result.targetSeniority}`, marginX + 6, y + 14.5);

  const dateStr = new Date(result.timestamp).toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
  doc.setFontSize(8);
  doc.setTextColor(148, 163, 184);
  doc.text(`Generated ${dateStr}  ·  Evaluation Bar: ${result.screenerMode}  ·  Tone: ${result.pitchTone}`, marginX + 6, y + 20.5);

  y += 29;

  // Tri-Vector Summary Row
  checkPageBreak(30);
  doc.setFillColor(cardBg[0], cardBg[1], cardBg[2]);
  doc.setDrawColor(borderCol[0], borderCol[1], borderCol[2]);
  doc.roundedRect(marginX, y, contentWidth, 26, 2, 2, 'FD');

  const colW = contentWidth / 3;

  // Col 1
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(textMuted[0], textMuted[1], textMuted[2]);
  doc.text('SKILL ALIGNMENT', marginX + 5, y + 6.5);
  const alignCol = result.hardTechAlignmentScore >= 80 ? emeraldCol : result.hardTechAlignmentScore >= 50 ? amberCol : roseCol;
  doc.setFontSize(16);
  doc.setTextColor(alignCol[0], alignCol[1], alignCol[2]);
  doc.text(`${result.hardTechAlignmentScore}%`, marginX + 5, y + 15);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.5);
  doc.setTextColor(textMuted[0], textMuted[1], textMuted[2]);
  doc.text(`${result.matchedSkills.length} matched · ${result.missingSkills.length} missing`, marginX + 5, y + 21.5);

  doc.line(marginX + colW, y + 4, marginX + colW, y + 22);

  // Col 2
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(textMuted[0], textMuted[1], textMuted[2]);
  doc.text('SENIORITY FIT', marginX + colW + 5, y + 6.5);
  const senCol = result.seniorityCalibration === 'Calibrated' ? emeraldCol : result.seniorityCalibration === 'Over-leveled' ? amberCol : roseCol;
  doc.setFontSize(13);
  doc.setTextColor(senCol[0], senCol[1], senCol[2]);
  doc.text(result.seniorityCalibration, marginX + colW + 5, y + 15);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.5);
  doc.setTextColor(textMuted[0], textMuted[1], textMuted[2]);
  doc.text(`Target: ${result.targetSeniority}`, marginX + colW + 5, y + 21.5);

  doc.line(marginX + colW * 2, y + 4, marginX + colW * 2, y + 22);

  // Col 3
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(textMuted[0], textMuted[1], textMuted[2]);
  doc.text('QUANTIFIED IMPACT', marginX + colW * 2 + 5, y + 6.5);
  const impCol = result.quantifiedImpactScore >= 70 ? emeraldCol : result.quantifiedImpactScore >= 40 ? amberCol : roseCol;
  doc.setFontSize(16);
  doc.setTextColor(impCol[0], impCol[1], impCol[2]);
  doc.text(`${result.quantifiedImpactScore}%`, marginX + colW * 2 + 5, y + 15);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.5);
  doc.setTextColor(textMuted[0], textMuted[1], textMuted[2]);
  doc.text(`${result.quantifiedBulletsCount} of ${result.totalBullets} bullets quantified`, marginX + colW * 2 + 5, y + 21.5);

  y += 31;

  // Executive Verdict
  const verdictLines = doc.splitTextToSize(result.executiveVerdict, contentWidth - 8);
  const verdictHeight = Math.max(16, verdictLines.length * 4.2 + 9);
  checkPageBreak(verdictHeight + 4);
  doc.setFillColor(cardBg[0], cardBg[1], cardBg[2]);
  doc.setDrawColor(borderCol[0], borderCol[1], borderCol[2]);
  doc.roundedRect(marginX, y, contentWidth, verdictHeight, 2, 2, 'FD');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(textDark[0], textDark[1], textDark[2]);
  doc.text('Executive Verdict', marginX + 4, y + 5.5);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(textBody[0], textBody[1], textBody[2]);
  doc.text(verdictLines, marginX + 4, y + 10.5);
  y += verdictHeight + 6;

  // Helper for section headers
  const sectionTitle = (title: string) => {
    checkPageBreak(14);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.setTextColor(textDark[0], textDark[1], textDark[2]);
    doc.text(title, marginX, y);
    doc.setDrawColor(borderCol[0], borderCol[1], borderCol[2]);
    doc.line(marginX, y + 1.8, marginX + contentWidth, y + 1.8);
    y += 6.5;
  };

  // Skills Snapshot
  sectionTitle('Skill Signal Breakdown');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(emeraldCol[0], emeraldCol[1], emeraldCol[2]);
  doc.text('Matched: ', marginX, y);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(textBody[0], textBody[1], textBody[2]);
  const mLines = doc.splitTextToSize(result.matchedSkills.join(', ') || 'None detected', contentWidth - 18);
  doc.text(mLines, marginX + 16, y);
  y += mLines.length * 4 + 2;

  doc.setFont('helvetica', 'bold');
  doc.setTextColor(roseCol[0], roseCol[1], roseCol[2]);
  doc.text('Missing: ', marginX, y);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(textBody[0], textBody[1], textBody[2]);
  const misLines = doc.splitTextToSize(result.missingSkills.join(', ') || 'Zero critical gaps', contentWidth - 18);
  doc.text(misLines, marginX + 16, y);
  y += misLines.length * 4 + 6;

  // Knockouts
  if (result.knockouts.length > 0) {
    sectionTitle(`Knockout Risks (${result.knockouts.length})`);
    for (const ko of result.knockouts) {
      const cause = doc.splitTextToSize(`Risk: ${ko.whyItDisqualifies}`, contentWidth - 6);
      const fix = doc.splitTextToSize(`Fix: ${ko.recommendation}`, contentWidth - 6);
      const h = (cause.length + fix.length) * 3.8 + 9;
      checkPageBreak(h + 3);
      doc.setFillColor(255, 241, 242);
      doc.roundedRect(marginX, y, contentWidth, h, 1.5, 1.5, 'F');
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8.5);
      doc.setTextColor(roseCol[0], roseCol[1], roseCol[2]);
      doc.text(ko.requirement, marginX + 3, y + 5);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8);
      doc.setTextColor(textBody[0], textBody[1], textBody[2]);
      doc.text(cause, marginX + 3, y + 9.5);
      doc.setTextColor(emeraldCol[0], emeraldCol[1], emeraldCol[2]);
      doc.text(fix, marginX + 3, y + 9.5 + cause.length * 3.8 + 1);
      y += h + 3;
    }
    y += 3;
  }

  // Bullet Rewrites
  if (result.fluffAudit.length > 0) {
    sectionTitle(`Suggested Google XYZ Rewrites (${result.fluffAudit.length})`);
    for (const item of result.fluffAudit) {
      const orig = doc.splitTextToSize(`Before: ${item.originalBullet}`, contentWidth - 6);
      const rew = doc.splitTextToSize(`After: ${item.xyzRewrite}`, contentWidth - 6);
      const h = (orig.length + rew.length) * 3.9 + 8;
      checkPageBreak(h + 3);
      doc.setFillColor(cardBg[0], cardBg[1], cardBg[2]);
      doc.setDrawColor(borderCol[0], borderCol[1], borderCol[2]);
      doc.roundedRect(marginX, y, contentWidth, h, 1.5, 1.5, 'FD');
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8);
      doc.setTextColor(textMuted[0], textMuted[1], textMuted[2]);
      doc.text(orig, marginX + 3, y + 4.8);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(emeraldCol[0], emeraldCol[1], emeraldCol[2]);
      doc.text(rew, marginX + 3, y + 4.8 + orig.length * 3.9 + 1.5);
      y += h + 3;
    }
    y += 3;
  }

  // Outreach Pitches
  sectionTitle('Tailored Outreach Pitches');
  const pitchList = [
    { label: result.pitches.hiringManagerPitch.title, body: result.pitches.hiringManagerPitch.content },
    { label: result.pitches.recruiterPitch.title, body: result.pitches.recruiterPitch.content },
    { label: result.pitches.linkedInInMail.title, body: result.pitches.linkedInInMail.content },
  ];
  for (const p of pitchList) {
    const lines = doc.splitTextToSize(p.body, contentWidth - 6);
    const h = lines.length * 4 + 9;
    checkPageBreak(h + 3);
    doc.setFillColor(cardBg[0], cardBg[1], cardBg[2]);
    doc.setDrawColor(borderCol[0], borderCol[1], borderCol[2]);
    doc.roundedRect(marginX, y, contentWidth, h, 1.5, 1.5, 'FD');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.5);
    doc.setTextColor(textDark[0], textDark[1], textDark[2]);
    doc.text(p.label, marginX + 3, y + 5);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(textBody[0], textBody[1], textBody[2]);
    doc.text(lines, marginX + 3, y + 9.5);
    y += h + 3;
  }
  y += 3;

  // Interview Drills
  if (result.interviewDrills.length > 0) {
    sectionTitle('Interview Cross-Examination Prep');
    result.interviewDrills.forEach((drill, idx) => {
      const qLines = doc.splitTextToSize(`${idx + 1}. ${drill.grillQuestion}`, contentWidth - 6);
      const dLines = doc.splitTextToSize(`Defense: ${drill.recommendedDefense}`, contentWidth - 6);
      const h = (qLines.length + dLines.length) * 4 + 7;
      checkPageBreak(h + 3);
      doc.setFillColor(cardBg[0], cardBg[1], cardBg[2]);
      doc.setDrawColor(borderCol[0], borderCol[1], borderCol[2]);
      doc.roundedRect(marginX, y, contentWidth, h, 1.5, 1.5, 'FD');
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8.5);
      doc.setTextColor(textDark[0], textDark[1], textDark[2]);
      doc.text(qLines, marginX + 3, y + 5);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8);
      doc.setTextColor(textBody[0], textBody[1], textBody[2]);
      doc.text(dLines, marginX + 3, y + 5 + qLines.length * 4 + 1);
      y += h + 3;
    });
  }

  // Page Footer
  const totalPages = doc.getNumberOfPages();
  for (let p = 1; p <= totalPages; p++) {
    doc.setPage(p);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(textMuted[0], textMuted[1], textMuted[2]);
    doc.setDrawColor(borderCol[0], borderCol[1], borderCol[2]);
    doc.line(marginX, pageHeight - 11, marginX + contentWidth, pageHeight - 11);
    doc.text(`ATS Autopsy Dossier · ${result.companyName} · ${result.roleTitle}`, marginX, pageHeight - 6.5);
    doc.text(`Page ${p} of ${totalPages}`, marginX + contentWidth, pageHeight - 6.5, { align: 'right' });
  }

  const safeCompany = (result.companyName || 'Target').replace(/[^a-zA-Z0-9]+/g, '-');
  doc.save(`ATS-Autopsy-${safeCompany}-${Date.now()}.pdf`);
}
