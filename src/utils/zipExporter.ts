// Pure TypeScript Zero-Dependency ZIP Exporter (Store Method + CRC32)
// Packages the Storyboard, Teacher/Student User Guide, and Offline Reference Sheet into a downloadable .ZIP

interface ZipEntryInput {
  name: string;
  content: string;
}

const crcTable = (() => {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) {
      c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    table[n] = c >>> 0;
  }
  return table;
})();

function crc32(bytes: Uint8Array): number {
  let crc = 0xffffffff;
  for (let i = 0; i < bytes.length; i++) {
    crc = crcTable[(crc ^ bytes[i]) & 0xff] ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

export function createZipBlob(entries: ZipEntryInput[]): Blob {
  const encoder = new TextEncoder();
  const localChunks: Uint8Array[] = [];
  const centralChunks: Uint8Array[] = [];
  let offset = 0;

  for (const entry of entries) {
    const nameBytes = encoder.encode(entry.name);
    const dataBytes = encoder.encode(entry.content);
    const crc = crc32(dataBytes);

    const localHeader = new ArrayBuffer(30 + nameBytes.length);
    const lv = new DataView(localHeader);
    lv.setUint32(0, 0x04034b50, true);
    lv.setUint16(4, 20, true);
    lv.setUint16(6, 0x0800, true);
    lv.setUint16(8, 0, true);
    lv.setUint16(10, 0, true);
    lv.setUint16(12, 0x5421, true);
    lv.setUint32(14, crc, true);
    lv.setUint32(18, dataBytes.length, true);
    lv.setUint32(22, dataBytes.length, true);
    lv.setUint16(26, nameBytes.length, true);
    lv.setUint16(28, 0, true);
    new Uint8Array(localHeader, 30).set(nameBytes);

    const localBytes = new Uint8Array(localHeader);
    localChunks.push(localBytes, dataBytes);

    const centralHeader = new ArrayBuffer(46 + nameBytes.length);
    const cv = new DataView(centralHeader);
    cv.setUint32(0, 0x02014b50, true);
    cv.setUint16(4, 20, true);
    cv.setUint16(6, 20, true);
    cv.setUint16(8, 0x0800, true);
    cv.setUint16(10, 0, true);
    cv.setUint16(12, 0, true);
    cv.setUint16(14, 0x5421, true);
    cv.setUint32(16, crc, true);
    cv.setUint32(20, dataBytes.length, true);
    cv.setUint32(24, dataBytes.length, true);
    cv.setUint16(28, nameBytes.length, true);
    cv.setUint16(30, 0, true);
    cv.setUint16(32, 0, true);
    cv.setUint16(34, 0, true);
    cv.setUint16(36, 0, true);
    cv.setUint32(38, 0, true);
    cv.setUint32(42, offset, true);
    new Uint8Array(centralHeader, 46).set(nameBytes);

    centralChunks.push(new Uint8Array(centralHeader));
    offset += localBytes.length + dataBytes.length;
  }

  const centralSize = centralChunks.reduce((sum, c) => sum + c.length, 0);
  const eocd = new ArrayBuffer(22);
  const ev = new DataView(eocd);
  ev.setUint32(0, 0x06054b50, true);
  ev.setUint16(4, 0, true);
  ev.setUint16(6, 0, true);
  ev.setUint16(8, entries.length, true);
  ev.setUint16(10, entries.length, true);
  ev.setUint32(12, centralSize, true);
  ev.setUint32(16, offset, true);
  ev.setUint16(20, 0, true);

  const parts: BlobPart[] = [
    ...localChunks.map((u) => new Uint8Array(u)),
    ...centralChunks.map((u) => new Uint8Array(u)),
    new Uint8Array(eocd),
  ];

  return new Blob(parts, { type: 'application/zip' });
}

export function downloadMpiZipPackage() {
  const storyboardMd = `# STORYBOARD MPI – ENGLISH IS FUN (SIMPLE PAST TENSE)
Subject: English Grade 8 SMP | Theme: Time Travel Adventure – Let's Explore the Past!
Designed by Azmi Viptian | SMPN 5 Jember

## PAGE 01: Opening Screen – Welcome to English Is Fun
- Objective: Introduce the MPI title, Time Travel Adventure theme, and 3D explorer guide character.
- Content: Simple Past Tense – Let's Explore the Past!
- 3D Visuals: 3D Time Machine portal, spinning clock, consistent 3D student guide, tactile START, ABOUT, and EXIT buttons.
- Activity: Click START, open ABOUT/Guide, toggle Music & Sound FX.

## PAGE 02: Learning Objectives – Get Ready to Explore
- Objective: Understand the 10 learning objectives and the 10-stage journey map.
- Activity: Explore the journey map and read the student instructions.

## PAGE 03: Let's Explore – Discover the Past (Warm-Up)
- Objective: Mindful and meaningful learning before introducing grammar formulas.
- Activity: Watch the 36-second interactive story animation and answer 3 warm-up questions.

## PAGE 04: Let's Learn – What is Simple Past Tense?
- Objective: Understand the definition ("An action that happened in the past") and 3 core examples.
- Examples: I played football yesterday. | She ate ice cream last week. | They went to Bali last year.

## PAGE 05: Grammar Zone – The Form
- Objective: Understand the positive sentence pattern (Subject + Verb 2 + Object).
- Activity: Verb 1 -> Verb 2 morphing animation and live subject tester.

## PAGE 06: Verb Adventure – Regular & Irregular Verbs
- Objective: Distinguish Regular Verbs (Play->Played, Watch->Watched, Visit->Visited) and Irregular Verbs (Go->Went, See->Saw, Take->Took).
- Activity: Interactive 3D cards + pronunciation audio + quick matching check.

## PAGE 07: Time Expressions – Time Detective Lab
- Objective: Master past time expressions (Yesterday, Last week, Last month, Last year, In the past).
- Activity: Animated calendar & quick time picker check.

## PAGE 08: Negative & Question – Sentence Builder Lab
- Objective: Master negative (Subject + did not / didn't + Verb 1) and interrogative (Did + Subject + Verb 1 + Object?) patterns with short answers (Yes, I did. / No, I didn't.).
- Activity: Live sentence transformer (Positive <-> Negative <-> Question).

## PAGE 09: Game Zone – Let's Play! (5 Interactive Games)
1. Game 1 – Verb Matching (Balloon Pair Match)
2. Game 2 – Regular or Irregular? (Group Sort)
3. Game 3 – Complete the Sentence
4. Game 4 – Time Detective
5. Game 5 – Sentence Builder (Lego Sentences)

## PAGE 10: Evaluation, Reflection & Closing
- 20-question multiple-choice evaluation (3 Definition/Examples, 3 Form, 3 Regular, 3 Irregular, 3 Time Expressions, 5 Negative & Question).
- Score Formula: (Correct Answers / 20) x 100.
- Deep learning reflection, awards (Bronze/Silver/Gold Star & Explorer Trophy), printable certificate, and motivation: "Keep Learning and Practice! You Can Do It!".
`;

  const userGuideMd = `# USER GUIDE – ENGLISH IS FUN (SIMPLE PAST TENSE)
Subject: English Grade 8 SMP
Designed by Azmi Viptian – SMPN 5 Jember

## Student Instructions
1. Start on Page 01 and click START to enter the Adventure Map.
2. Follow Pages 01 to 10 in order or jump directly using the top Map bar.
3. Click the Listen / Speaker icon on verbs and sentences to hear English pronunciation.
4. Complete all 5 Interactive Games in the Game Zone to earn Explorer Stars.
5. Finish the 20-Question Final Evaluation carefully. Your final score and certificate unlock once all 20 questions are completed.

## Running Offline
- Open ENGLISH_IS_FUN_OFFLINE_REFERENCE.html in any modern browser (Chrome, Edge, Firefox) without an internet connection.
- To run the full interactive web app locally: run \`npm install && npm run build\` and preview the \`dist\` folder with \`npx vite preview\`.
`;

  const offlineHtml = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>ENGLISH IS FUN – Offline Grammar Reference | SMPN 5 Jember</title>
<style>
  body { font-family: system-ui, -apple-system, sans-serif; background: #e6f2ff; color: #0f2544; margin: 0; padding: 32px 16px; }
  .wrap { max-width: 880px; margin: 0 auto; background: #ffffff; border-radius: 24px; padding: 32px; border: 2px solid #bfdbfe; box-shadow: 0 12px 0 #93c5fd; }
  h1 { color: #0f2544; margin-top: 0; }
  .badge { display: inline-block; background: #fef3c7; border: 2px solid #f59e0b; padding: 6px 14px; border-radius: 12px; font-weight: 700; color: #92400e; }
  .grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 16px; margin: 20px 0; }
  .box { background: #f8fbff; border: 1px solid #cbd5e1; border-radius: 16px; padding: 16px; }
  .navy { background: #0f294d; color: #ffffff; border-radius: 16px; padding: 18px; margin: 16px 0; }
  footer { margin-top: 28px; font-size: 13px; color: #475569; border-top: 1px solid #e2e8f0; padding-top: 14px; }
</style>
</head>
<body>
  <div class="wrap">
    <span class="badge">ENGLISH IS FUN · SIMPLE PAST TENSE</span>
    <h1>Let's Explore the Past! (Grade 8 Study Summary)</h1>
    <div class="navy">
      <strong>Definition:</strong> An action that happened in the past.<br/>
      <strong>Formula (+):</strong> Subject + Verb 2 + Object<br/>
      <strong>Formula (-):</strong> Subject + did not (didn't) + Verb 1<br/>
      <strong>Formula (?):</strong> Did + Subject + Verb 1 + Object? (Yes, I did. / No, I didn't.)
    </div>
    <div class="grid">
      <div class="box">
        <h3>Core Examples</h3>
        <ul>
          <li>I <strong>played</strong> football yesterday.</li>
          <li>She <strong>ate</strong> ice cream last week.</li>
          <li>They <strong>went</strong> to Bali last year.</li>
        </ul>
      </div>
      <div class="box">
        <h3>Regular Verbs (+ed)</h3>
        <ul>
          <li>Play &rarr; Played</li>
          <li>Watch &rarr; Watched</li>
          <li>Visit &rarr; Visited</li>
        </ul>
      </div>
      <div class="box">
        <h3>Irregular Verbs</h3>
        <ul>
          <li>Go &rarr; Went</li>
          <li>See &rarr; Saw</li>
          <li>Take &rarr; Took</li>
        </ul>
      </div>
      <div class="box">
        <h3>Time Expressions</h3>
        <ul>
          <li>Yesterday</li>
          <li>Last week / Last month / Last year</li>
          <li>In the past</li>
        </ul>
      </div>
    </div>
    <p><strong>Motivation:</strong> Keep Learning and Practice! You Can Do It!</p>
    <footer>Designed by Azmi Viptian · SMPN 5 Jember · Grade 8 English</footer>
  </div>
</body>
</html>`;

  const blob = createZipBlob([
    { name: 'documentation/storyboard.md', content: storyboardMd },
    { name: 'documentation/user_guide.md', content: userGuideMd },
    { name: 'ENGLISH_IS_FUN_OFFLINE_REFERENCE.html', content: offlineHtml },
    {
      name: 'README.txt',
      content:
        'ENGLISH IS FUN - Simple Past Tense (Grade 8 SMP)\nDesigned by Azmi Viptian | SMPN 5 Jember\n\nOpen ENGLISH_IS_FUN_OFFLINE_REFERENCE.html for the offline summary sheet, or read documentation/storyboard.md and documentation/user_guide.md.',
    },
  ]);

  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'ENGLISH_IS_FUN_MPI.zip';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
