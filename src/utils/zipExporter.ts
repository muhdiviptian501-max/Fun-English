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

    // Local file header (30 bytes + filename)
    const localHeader = new ArrayBuffer(30 + nameBytes.length);
    const lv = new DataView(localHeader);
    lv.setUint32(0, 0x04034b50, true); // Signature
    lv.setUint16(4, 20, true); // Version needed
    lv.setUint16(6, 0x0800, true); // UTF-8 flag
    lv.setUint16(8, 0, true); // Compression: 0 = store
    lv.setUint16(10, 0, true); // Mod time
    lv.setUint16(12, 0x5421, true); // Mod date
    lv.setUint32(14, crc, true);
    lv.setUint32(18, dataBytes.length, true);
    lv.setUint32(22, dataBytes.length, true);
    lv.setUint16(26, nameBytes.length, true);
    lv.setUint16(28, 0, true);
    new Uint8Array(localHeader, 30).set(nameBytes);

    const localBytes = new Uint8Array(localHeader);
    localChunks.push(localBytes, dataBytes);

    // Central directory header (46 bytes + filename)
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
Identitas: Bahasa Inggris Kelas VIII SMP | Tema: Time Travel Adventure – Let's Explore the Past!
Designed by Azmi Viptian | SMPN 5 Jember

## PAGE 01: Opening Screen – Welcome to English Is Fun
- Tujuan: Memperkenalkan judul MPI, tema Time Travel Adventure, dan karakter pemandu 3D.
- Materi: Simple Past Tense – Let's Explore the Past!
- Tampilan 3D: Portal Mesin Waktu 3D, jam berputar, karakter siswa SMP 3D konsisten, tombol 3D START, ABOUT, EXIT/RESET.
- Aktivitas: Menekan START, membuka ABOUT/Panduan, mengatur Musik & Suara.
- Audio & Feedback: Musik latar petualangan ceria & efek klik tombol taktil.

## PAGE 02: Learning Objectives – Get Ready to Explore
- Tujuan: Siswa memahami 10 tujuan pembelajaran dan peta perjalanan 10 tahap.
- Aktivitas: Mengklik peta perjalanan belajar & membaca petunjuk penggunaan MPI.

## PAGE 03: Let's Explore – Discover the Past (Apersepsi)
- Tujuan: Pembelajaran Berkesadaran & Bermakna sebelum masuk rumus tata bahasa.
- Aktivitas: Menonton animasi interaktif 36 detik aktivitas kemarin dan menjawab 3 pertanyaan pemantik.

## PAGE 04: Let's Learn – What is Simple Past Tense?
- Tujuan: Memahami definisi ("An action that happened in the past") dan 3 contoh kalimat utama.
- Contoh: I played football yesterday. | She ate ice cream last week. | They went to Bali last year.
- Audio: Pengucapan Bahasa Inggris tiap kalimat.

## PAGE 05: Grammar Zone – The Form
- Tujuan: Memahami pola kalimat positif (Subject + Verb 2 + Object).
- Aktivitas: Animasi perubahan Verb 1 -> Verb 2 dan penguji kalimat interaktif.

## PAGE 06: Verb Adventure – Regular & Irregular Verbs
- Tujuan: Membedakan Regular Verbs (Play->Played, Watch->Watched, Visit->Visited) dan Irregular Verbs (Go->Went, See->Saw, Take->Took).
- Aktivitas: Kartu 3D interaktif + audio pengucapan + latihan cepat mencocokkan.

## PAGE 07: Time Expressions – Time Detective Lab
- Tujuan: Menguasai keterangan waktu lampau (Yesterday, Last week, Last month, Last year, In the past).
- Aktivitas: Kalender animasi & tantangan memilih keterangan waktu.

## PAGE 08: Negative & Question – Sentence Builder Lab
- Tujuan: Menguasai kalimat negatif (Subject + did not / didn't + Verb 1) dan tanya (Did + Subject + Verb 1 + Object?) beserta jawaban singkat (Yes, I did. / No, I didn't.).
- Aktivitas: Transformer kalimat otomatis (Positif <-> Negatif <-> Tanya).

## PAGE 09: Game Zone – Let's Play! (5 Permainan Wajib)
1. Game 1 – Verb Matching (Pecah Balon / Pasangan Kartu)
2. Game 2 – Regular or Irregular? (Group Sort)
3. Game 3 – Complete the Sentence
4. Game 4 – Time Detective
5. Game 5 – Sentence Builder (Lego Sentences)

## PAGE 10: Evaluation, Reflection & Closing
- Evaluasi 20 soal pilihan ganda (3 Definition/Examples, 3 Form, 3 Regular, 3 Irregular, 3 Time Expressions, 5 Negative & Question).
- Rumus Nilai: (Jawaban Benar / 20) x 100.
- Refleksi Pembelajaran Mendalam, Penghargaan (Bronze/Silver/Gold Star & Explorer Trophy), Sertifikat, dan motivasi "Keep Learning and Practice! You Can Do It!".
`;

  const userGuideMd = `# PANDUAN PENGGUNAAN MPI – ENGLISH IS FUN
Mata Pelajaran: Bahasa Inggris Kelas VIII SMP
Materi: Simple Past Tense (Let's Explore the Past!)
Perancang: Azmi Viptian – SMPN 5 Jember

## Petunjuk untuk Siswa
1. Mulai dari Halaman 01 dan klik tombol START untuk memasuki Peta Petualangan.
2. Ikuti setiap halaman secara berurutan (Page 01 - Page 10) atau gunakan peta navigasi di bagian atas/drawer.
3. Klik ikon Speaker pada kata kerja dan contoh kalimat untuk mendengarkan pengucapan Bahasa Inggris.
4. Selesaikan seluruh 5 Permainan Edukatif di Game Zone untuk mengumpulkan bintang.
5. Kerjakan Evaluasi 20 Soal dengan teliti. Nilai akhir dan sertifikat akan muncul setelah ke-20 soal selesai dijawab.

## Petunjuk Menjalankan Offline
- File ENGLISH_IS_FUN_OFFLINE_REFERENCE.html di dalam paket ZIP ini dapat langsung dibuka dengan browser modern (Chrome, Edge, Firefox) tanpa koneksi internet.
- Untuk menjalankan versi aplikasi web interaktif penuh secara lokal: jalankan \`npm install && npm run build\` lalu buka folder \`dist\` melalui server lokal (\`npx vite preview\`).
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
    <h1>Let's Explore the Past! (Ringkasan Materi Kelas VIII SMP)</h1>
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
    <footer>Designed by Azmi Viptian · SMPN 5 Jember · Bahasa Inggris Kelas VIII</footer>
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
        'ENGLISH IS FUN - Simple Past Tense (MPI Kelas VIII SMP)\nDesigned by Azmi Viptian | SMPN 5 Jember\n\nBuka ENGLISH_IS_FUN_OFFLINE_REFERENCE.html untuk ringkasan materi offline, atau baca documentation/storyboard.md dan documentation/user_guide.md.',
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
