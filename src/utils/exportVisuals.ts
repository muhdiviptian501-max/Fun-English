// Pure HTML5 Canvas PNG & CSV Exporters for Certificates and Student Quiz Recap
import type { StudentActivityRecord } from '../types/activity';

export interface StudentRecapRecord {
  id: string;
  studentName: string;
  score: number;
  correctCount: number;
  totalQuestions: number;
  gamesCompleted: number;
  gameStars: number;
  awardTier: string;
  completedAt: string;
  topicSummary?: string;
}

const OFFICIAL_SCHOOL_LOGO = '/assets/aistudio/LOGO_SMPN_5_JEMBER_692d8450.jpg';

function loadImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function triggerBlobDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

export function getAwardTier(score: number): string {
  if (score >= 85) return 'Gold Star & Explorer Trophy';
  if (score >= 70) return 'Silver Star & Explorer Trophy';
  if (score >= 60) return 'Bronze Star & Explorer Trophy';
  return 'Bronze Star Explorer';
}

export async function downloadCertificatePng(params: {
  studentName: string;
  score: number;
  correctCount: number;
  totalQuestions?: number;
  completedAt?: string;
  customLogoUrl?: string | null;
}) {
  const totalQ = params.totalQuestions ?? 20;
  const displayName = params.studentName.trim() || 'Time Explorer (Grade 8 Student)';
  const awardTier = getAwardTier(params.score);
  const dateText =
    params.completedAt ||
    new Date().toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });

  const canvas = document.createElement('canvas');
  canvas.width = 1600;
  canvas.height = 1120;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  // Soft sky-to-cream certificate backdrop
  const bgGrad = ctx.createLinearGradient(0, 0, 1600, 1120);
  bgGrad.addColorStop(0, '#EBF5FF');
  bgGrad.addColorStop(0.5, '#FFFFFF');
  bgGrad.addColorStop(1, '#FEF7E6');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, 1600, 1120);

  // Outer Navy Frame
  drawRoundedRect(ctx, 42, 42, 1516, 1036, 36);
  ctx.lineWidth = 14;
  ctx.strokeStyle = '#0F294D';
  ctx.stroke();

  // Inner Gold Frame
  drawRoundedRect(ctx, 68, 68, 1464, 984, 26);
  ctx.lineWidth = 6;
  ctx.strokeStyle = '#F59E0B';
  ctx.stroke();

  // Header Banner Pill
  drawRoundedRect(ctx, 130, 112, 1340, 150, 24);
  const navyGrad = ctx.createLinearGradient(130, 112, 1470, 262);
  navyGrad.addColorStop(0, '#163A6B');
  navyGrad.addColorStop(1, '#0D2447');
  ctx.fillStyle = navyGrad;
  ctx.fill();

  // Draw SMPN 5 Jember Logo inside Header
  const logoImg = await loadImage(params.customLogoUrl || OFFICIAL_SCHOOL_LOGO);
  drawRoundedRect(ctx, 162, 132, 110, 110, 18);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = '#FBBF24';
  ctx.stroke();

  if (logoImg) {
    ctx.save();
    drawRoundedRect(ctx, 168, 138, 98, 98, 14);
    ctx.clip();
    ctx.drawImage(logoImg, 168, 138, 98, 98);
    ctx.restore();
  }

  // Header Titles
  ctx.fillStyle = '#FCD34D';
  ctx.font = 'bold 26px "Plus Jakarta Sans", Arial, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('CERTIFICATE OF ACHIEVEMENT', 302, 174);

  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'bold 46px "Fredoka", "Plus Jakarta Sans", Arial, sans-serif';
  ctx.fillText('ENGLISH IS FUN — Time Explorer Award', 302, 228);

  // Body Text
  ctx.textAlign = 'center';
  ctx.fillStyle = '#475569';
  ctx.font = '600 28px "Plus Jakarta Sans", Arial, sans-serif';
  ctx.fillText('This certificate is proudly presented to', 800, 355);

  // Student Name
  ctx.fillStyle = '#0F2544';
  ctx.font = 'bold 64px "Fredoka", "Plus Jakarta Sans", Arial, sans-serif';
  ctx.fillText(displayName, 800, 442, 1260);

  // Decorative underline under name
  ctx.strokeStyle = '#F59E0B';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(410, 472);
  ctx.lineTo(1190, 472);
  ctx.stroke();

  // Achievement Description
  ctx.fillStyle = '#1E293B';
  ctx.font = '500 28px "Plus Jakarta Sans", Arial, sans-serif';
  ctx.fillText(
    'For successfully completing the Simple Past Tense Adventure',
    800,
    535
  );
  ctx.fillText(
    '("Let\'s Explore the Past!") in Grade 8 Interactive Learning Media.',
    800,
    578
  );

  // Score & Award Cards
  drawRoundedRect(ctx, 270, 628, 320, 155, 22);
  ctx.fillStyle = '#FFF7ED';
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = '#FB923C';
  ctx.stroke();

  ctx.fillStyle = '#C2410C';
  ctx.font = 'bold 22px "Plus Jakarta Sans", Arial, sans-serif';
  ctx.fillText('FINAL SCORE', 430, 674);
  ctx.fillStyle = '#EA580C';
  ctx.font = 'bold 58px "JetBrains Mono", monospace';
  ctx.fillText(`${params.score}/100`, 430, 742);

  drawRoundedRect(ctx, 635, 628, 330, 155, 22);
  ctx.fillStyle = '#ECFDF5';
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = '#34D399';
  ctx.stroke();

  ctx.fillStyle = '#047857';
  ctx.font = 'bold 22px "Plus Jakarta Sans", Arial, sans-serif';
  ctx.fillText('CORRECT ANSWERS', 800, 674);
  ctx.fillStyle = '#059669';
  ctx.font = 'bold 54px "JetBrains Mono", monospace';
  ctx.fillText(`${params.correctCount}/${totalQ}`, 800, 742);

  drawRoundedRect(ctx, 1010, 628, 320, 155, 22);
  ctx.fillStyle = '#FEFCE8';
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = '#FACC15';
  ctx.stroke();

  ctx.fillStyle = '#A16207';
  ctx.font = 'bold 22px "Plus Jakarta Sans", Arial, sans-serif';
  ctx.fillText('EXPLORER RANK', 1170, 674);
  ctx.fillStyle = '#854D0E';
  ctx.font = 'bold 25px "Plus Jakarta Sans", Arial, sans-serif';
  ctx.fillText(awardTier, 1170, 732, 290);

  // Motivational Quote
  ctx.fillStyle = '#047857';
  ctx.font = 'bold 34px "Fredoka", "Plus Jakarta Sans", Arial, sans-serif';
  ctx.fillText('"Keep Learning and Practice! You Can Do It!"', 800, 865);

  // Footer Divider & Credits
  ctx.strokeStyle = '#CBD5E1';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(150, 930);
  ctx.lineTo(1450, 930);
  ctx.stroke();

  ctx.fillStyle = '#334155';
  ctx.font = 'bold 24px "Plus Jakarta Sans", Arial, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('SMPN 5 Jember · Grade 8 English', 150, 985);

  ctx.textAlign = 'center';
  ctx.fillStyle = '#64748B';
  ctx.font = '600 22px "Plus Jakarta Sans", Arial, sans-serif';
  ctx.fillText(dateText, 800, 985);

  ctx.textAlign = 'right';
  ctx.fillStyle = '#0F2544';
  ctx.font = 'bold 24px "Plus Jakarta Sans", Arial, sans-serif';
  ctx.fillText('Designed by Azmi Viptian', 1450, 985);

  const safeSlug = displayName.replace(/[^a-z0-9]+/gi, '_').replace(/^_|_$/g, '');
  canvas.toBlob((blob) => {
    if (blob) {
      triggerBlobDownload(blob, `Certificate_${safeSlug || 'Time_Explorer'}.png`);
    }
  }, 'image/png');
}

export function downloadRecapCsv(records: StudentRecapRecord[]) {
  const header = [
    'No',
    'Student Name',
    'Completed At',
    'Correct Answers',
    'Total Questions',
    'Final Score',
    'Games Completed',
    'Game Stars',
    'Award Tier',
    'Topic Breakdown',
  ];

  const escapeCsv = (val: string | number) => {
    const str = String(val ?? '');
    if (str.includes(',') || str.includes('"') || str.includes('\n')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };

  const rows = records.map((r, idx) =>
    [
      idx + 1,
      r.studentName,
      r.completedAt,
      r.correctCount,
      r.totalQuestions,
      r.score,
      `${r.gamesCompleted}/5`,
      `${r.gameStars}/15`,
      r.awardTier,
      r.topicSummary ?? '-',
    ]
      .map(escapeCsv)
      .join(',')
  );

  // UTF-8 BOM so Excel opens cleanly
  const csvContent = '\uFEFF' + [header.join(','), ...rows].join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  triggerBlobDownload(blob, 'ENGLISH_IS_FUN_Student_Recap.csv');
}

export async function downloadRecapPng(
  records: StudentRecapRecord[],
  customLogoUrl?: string | null
) {
  const rowHeight = 56;
  const headerHeight = 200;
  const tableHeaderHeight = 54;
  const footerHeight = 90;
  const visibleRows = records.slice(0, 30);
  const width = 1500;
  const height = Math.max(
    520,
    headerHeight + tableHeaderHeight + visibleRows.length * rowHeight + footerHeight
  );

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  ctx.fillStyle = '#F1F7FF';
  ctx.fillRect(0, 0, width, height);

  // Header Banner
  drawRoundedRect(ctx, 36, 30, width - 72, 130, 22);
  ctx.fillStyle = '#0F294D';
  ctx.fill();

  const logoImg = await loadImage(customLogoUrl || OFFICIAL_SCHOOL_LOGO);
  drawRoundedRect(ctx, 58, 48, 94, 94, 16);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  if (logoImg) {
    ctx.save();
    drawRoundedRect(ctx, 63, 53, 84, 84, 12);
    ctx.clip();
    ctx.drawImage(logoImg, 63, 53, 84, 84);
    ctx.restore();
  }

  ctx.fillStyle = '#FCD34D';
  ctx.font = 'bold 20px "Plus Jakarta Sans", Arial, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('ENGLISH IS FUN · SIMPLE PAST TENSE (GRADE 8)', 175, 82);

  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'bold 36px "Fredoka", "Plus Jakarta Sans", Arial, sans-serif';
  ctx.fillText('Student Evaluation Score Recap', 175, 128);

  const avgScore =
    records.length > 0
      ? Math.round(records.reduce((s, r) => s + r.score, 0) / records.length)
      : 0;
  ctx.textAlign = 'right';
  ctx.fillStyle = '#BAE6FD';
  ctx.font = 'bold 22px "Plus Jakarta Sans", Arial, sans-serif';
  ctx.fillText(`Total Students: ${records.length}  |  Avg Score: ${avgScore}/100`, width - 64, 112);

  // Table Header
  const tableTop = 186;
  drawRoundedRect(ctx, 36, tableTop, width - 72, tableHeaderHeight, 12);
  ctx.fillStyle = '#1E40AF';
  ctx.fill();

  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'bold 19px "Plus Jakarta Sans", Arial, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('No', 58, tableTop + 34);
  ctx.fillText('Student Name', 120, tableTop + 34);
  ctx.fillText('Date & Time', 470, tableTop + 34);
  ctx.fillText('Correct', 760, tableTop + 34);
  ctx.fillText('Score', 900, tableTop + 34);
  ctx.fillText('Games', 1030, tableTop + 34);
  ctx.fillText('Award Tier', 1160, tableTop + 34);

  // Rows
  visibleRows.forEach((rec, i) => {
    const y = tableTop + tableHeaderHeight + i * rowHeight;
    ctx.fillStyle = i % 2 === 0 ? '#FFFFFF' : '#F8FAFC';
    ctx.fillRect(36, y, width - 72, rowHeight);

    ctx.strokeStyle = '#E2E8F0';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(36, y + rowHeight);
    ctx.lineTo(width - 36, y + rowHeight);
    ctx.stroke();

    ctx.fillStyle = '#0F2544';
    ctx.font = 'bold 18px "Plus Jakarta Sans", Arial, sans-serif';
    ctx.fillText(String(i + 1), 58, y + 35);
    ctx.fillText(rec.studentName, 120, y + 35, 330);

    ctx.fillStyle = '#475569';
    ctx.font = '500 17px "Plus Jakarta Sans", Arial, sans-serif';
    ctx.fillText(rec.completedAt, 470, y + 35, 270);

    ctx.fillStyle = '#0F2544';
    ctx.font = 'bold 18px "JetBrains Mono", monospace';
    ctx.fillText(`${rec.correctCount}/${rec.totalQuestions}`, 760, y + 35);

    ctx.fillStyle = rec.score >= 70 ? '#059669' : '#EA580C';
    ctx.fillText(`${rec.score}`, 900, y + 35);

    ctx.fillStyle = '#334155';
    ctx.font = '600 17px "Plus Jakarta Sans", Arial, sans-serif';
    ctx.fillText(`${rec.gamesCompleted}/5 (${rec.gameStars}★)`, 1030, y + 35);
    ctx.fillText(rec.awardTier, 1160, y + 35, 285);
  });

  // Footer
  ctx.fillStyle = '#475569';
  ctx.font = 'bold 19px "Plus Jakarta Sans", Arial, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('SMPN 5 Jember · Grade 8 English', 42, height - 34);
  ctx.textAlign = 'right';
  ctx.fillText('Designed by Azmi Viptian', width - 42, height - 34);

  canvas.toBlob((blob) => {
    if (blob) {
      triggerBlobDownload(blob, 'ENGLISH_IS_FUN_Student_Recap.png');
    }
  }, 'image/png');
}

export function downloadAllActivitiesCsv(records: StudentActivityRecord[]) {
  const header = [
    'No',
    'Student Name',
    'Class',
    'Pages Visited',
    'Game 1: Verb Match (Score)',
    'Game 1 Stars',
    'Game 2: Reg/Irreg (Score)',
    'Game 2 Stars',
    'Game 3: Complete Sentence (Score)',
    'Game 3 Stars',
    'Game 4: Time Detective (Score)',
    'Game 4 Stars',
    'Game 5: Sentence Builder (Score)',
    'Game 5 Stars',
    'Games Completed',
    'Total Game Stars',
    'Final Quiz Score',
    'Final Quiz Correct',
    'Award Tier',
    'Topic Breakdown',
    'Reflections Checked',
    'Past Story Task',
    'Last Updated',
  ];

  const escapeCsv = (val: string | number | null | undefined) => {
    const str = String(val ?? '-');
    if (str.includes(',') || str.includes('"') || str.includes('\n')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };

  const rows = records.map((r, idx) => {
    const g = (id: number) => r.games?.[id];
    return [
      idx + 1,
      r.studentName,
      r.studentClass || '-',
      `${r.completedPages?.length ?? 1}/10`,
      g(1)?.completed ? g(1).score : '-',
      g(1)?.completed ? g(1).stars : 0,
      g(2)?.completed ? g(2).score : '-',
      g(2)?.completed ? g(2).stars : 0,
      g(3)?.completed ? g(3).score : '-',
      g(3)?.completed ? g(3).stars : 0,
      g(4)?.completed ? g(4).score : '-',
      g(4)?.completed ? g(4).stars : 0,
      g(5)?.completed ? g(5).score : '-',
      g(5)?.completed ? g(5).stars : 0,
      `${r.gamesCompleted}/5`,
      `${r.totalGameStars}/15`,
      r.finalQuizScore !== null ? r.finalQuizScore : 'Not Finished',
      r.finalQuizCorrect !== null ? `${r.finalQuizCorrect}/${r.finalQuizTotal}` : '-',
      r.awardTier || '-',
      r.topicSummary || '-',
      `${r.reflectionsCount ?? 0}/4`,
      r.pastStory || '-',
      r.updatedAt,
    ]
      .map(escapeCsv)
      .join(',');
  });

  const csvContent = '\uFEFF' + [header.join(','), ...rows].join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  triggerBlobDownload(blob, 'ENGLISH_IS_FUN_All_Student_Activities.csv');
}

export async function downloadAllActivitiesPng(
  records: StudentActivityRecord[],
  customLogoUrl?: string | null
) {
  const rowHeight = 58;
  const headerHeight = 205;
  const tableHeaderHeight = 56;
  const footerHeight = 90;
  const visibleRows = records.slice(0, 35);
  const width = 1720;
  const height = Math.max(
    540,
    headerHeight + tableHeaderHeight + visibleRows.length * rowHeight + footerHeight
  );

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  ctx.fillStyle = '#F1F7FF';
  ctx.fillRect(0, 0, width, height);

  drawRoundedRect(ctx, 36, 30, width - 72, 134, 22);
  ctx.fillStyle = '#0F294D';
  ctx.fill();

  const logoImg = await loadImage(customLogoUrl || OFFICIAL_SCHOOL_LOGO);
  drawRoundedRect(ctx, 58, 48, 96, 96, 16);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  if (logoImg) {
    ctx.save();
    drawRoundedRect(ctx, 63, 53, 86, 86, 12);
    ctx.clip();
    ctx.drawImage(logoImg, 63, 53, 86, 86);
    ctx.restore();
  }

  ctx.fillStyle = '#FCD34D';
  ctx.font = 'bold 20px "Plus Jakarta Sans", Arial, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('ENGLISH IS FUN · TEACHER ADMIN COLLECTOR', 178, 82);

  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'bold 36px "Fredoka", "Plus Jakarta Sans", Arial, sans-serif';
  ctx.fillText('Complete Student Activities & Scores Report', 178, 128);

  const quizDone = records.filter((r) => r.finalQuizScore !== null);
  const avgQuiz =
    quizDone.length > 0
      ? Math.round(
          quizDone.reduce((s, r) => s + (r.finalQuizScore ?? 0), 0) / quizDone.length
        )
      : 0;
  ctx.textAlign = 'right';
  ctx.fillStyle = '#BAE6FD';
  ctx.font = 'bold 21px "Plus Jakarta Sans", Arial, sans-serif';
  ctx.fillText(
    `Students: ${records.length}  |  Quiz Done: ${quizDone.length}  |  Avg Quiz: ${avgQuiz}/100`,
    width - 64,
    112
  );

  // Table Header
  const tableTop = 190;
  drawRoundedRect(ctx, 36, tableTop, width - 72, tableHeaderHeight, 12);
  ctx.fillStyle = '#1E40AF';
  ctx.fill();

  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'bold 18px "Plus Jakarta Sans", Arial, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('No', 54, tableTop + 35);
  ctx.fillText('Student Name', 108, tableTop + 35);
  ctx.fillText('Class', 390, tableTop + 35);
  ctx.fillText('Pages', 485, tableTop + 35);
  ctx.fillText('G1', 585, tableTop + 35);
  ctx.fillText('G2', 685, tableTop + 35);
  ctx.fillText('G3', 785, tableTop + 35);
  ctx.fillText('G4', 885, tableTop + 35);
  ctx.fillText('G5', 985, tableTop + 35);
  ctx.fillText('Stars', 1090, tableTop + 35);
  ctx.fillText('Quiz', 1210, tableTop + 35);
  ctx.fillText('Award / Status', 1345, tableTop + 35);

  const fmtGame = (rec: StudentActivityRecord, gid: number) => {
    const g = rec.games?.[gid];
    return g?.completed ? `${g.score} (${g.stars}★)` : '-';
  };

  visibleRows.forEach((rec, i) => {
    const y = tableTop + tableHeaderHeight + i * rowHeight;
    ctx.fillStyle = i % 2 === 0 ? '#FFFFFF' : '#F8FAFC';
    ctx.fillRect(36, y, width - 72, rowHeight);

    ctx.strokeStyle = '#E2E8F0';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(36, y + rowHeight);
    ctx.lineTo(width - 36, y + rowHeight);
    ctx.stroke();

    ctx.fillStyle = '#0F2544';
    ctx.font = 'bold 17px "Plus Jakarta Sans", Arial, sans-serif';
    ctx.fillText(String(i + 1), 54, y + 36);
    ctx.fillText(rec.studentName, 108, y + 36, 265);

    ctx.fillStyle = '#475569';
    ctx.font = '600 17px "Plus Jakarta Sans", Arial, sans-serif';
    ctx.fillText(rec.studentClass || '-', 390, y + 36, 80);
    ctx.fillText(`${rec.completedPages?.length ?? 1}/10`, 485, y + 36);

    ctx.font = '600 16px "JetBrains Mono", monospace';
    ctx.fillStyle = '#1E293B';
    ctx.fillText(fmtGame(rec, 1), 585, y + 36, 90);
    ctx.fillText(fmtGame(rec, 2), 685, y + 36, 90);
    ctx.fillText(fmtGame(rec, 3), 785, y + 36, 90);
    ctx.fillText(fmtGame(rec, 4), 885, y + 36, 90);
    ctx.fillText(fmtGame(rec, 5), 985, y + 36, 90);

    ctx.fillStyle = '#B45309';
    ctx.fillText(`${rec.totalGameStars}/15`, 1090, y + 36);

    if (rec.finalQuizScore !== null) {
      ctx.fillStyle = rec.finalQuizScore >= 70 ? '#059669' : '#EA580C';
      ctx.font = 'bold 18px "JetBrains Mono", monospace';
      ctx.fillText(`${rec.finalQuizScore}/100`, 1210, y + 36);
    } else {
      ctx.fillStyle = '#94A3B8';
      ctx.font = '600 16px "Plus Jakarta Sans", Arial, sans-serif';
      ctx.fillText('Pending', 1210, y + 36);
    }

    ctx.fillStyle = '#334155';
    ctx.font = '600 16px "Plus Jakarta Sans", Arial, sans-serif';
    ctx.fillText(rec.awardTier || 'In Progress', 1345, y + 36, 325);
  });

  ctx.fillStyle = '#475569';
  ctx.font = 'bold 19px "Plus Jakarta Sans", Arial, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('SMPN 5 Jember · Grade 8 English', 42, height - 34);
  ctx.textAlign = 'right';
  ctx.fillText('Designed by Azmi Viptian', width - 42, height - 34);

  canvas.toBlob((blob) => {
    if (blob) {
      triggerBlobDownload(blob, 'ENGLISH_IS_FUN_All_Activities_Report.png');
    }
  }, 'image/png');
}

export function downloadSubmissionsJson(
  records: StudentActivityRecord[],
  filename = 'ENGLISH_IS_FUN_Backup.json'
) {
  const blob = new Blob([JSON.stringify(records, null, 2)], {
    type: 'application/json;charset=utf-8;',
  });
  triggerBlobDownload(blob, filename);
}
