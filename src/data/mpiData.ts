// Single Source of Truth for ENGLISH IS FUN – Simple Past Tense MPI
import heroAdventureImg from '../assets/images/hero_time_adventure_1795918435879.jpg';
import guideBoyImg from '../assets/images/guide_boy_portrait_1795918434798.jpg';
import footballSceneImg from '../assets/images/scene_football_past_1795918435820.jpg';
import iceCreamSceneImg from '../assets/images/scene_icecream_past_1795918435389.jpg';
import baliSceneImg from '../assets/images/scene_bali_past_1795918436290.jpg';
import explorerTrophyImg from '../assets/images/award_explorer_trophy_1795918436143.jpg';

export const ASSETS = {
  heroAdventure: heroAdventureImg,
  guideBoy: guideBoyImg,
  footballScene: footballSceneImg,
  iceCreamScene: iceCreamSceneImg,
  baliScene: baliSceneImg,
  explorerTrophy: explorerTrophyImg,
} as const;

export interface JourneyStop {
  id: number;
  code: string;
  title: string;
  subtitle: string;
  indonesianHint: string;
}

export const JOURNEY_STOPS: JourneyStop[] = [
  { id: 1, code: '01', title: 'Welcome', subtitle: 'Opening Screen', indonesianHint: 'Gerbang Utama Mesin Waktu' },
  { id: 2, code: '02', title: 'Objectives', subtitle: 'Get Ready to Explore', indonesianHint: 'Tujuan & Peta Belajar' },
  { id: 3, code: '03', title: "Let's Explore", subtitle: 'Discover the Past', indonesianHint: 'Apersepsi & Video Cerita' },
  { id: 4, code: '04', title: "Let's Learn", subtitle: 'What Is Simple Past?', indonesianHint: 'Pengertian & Contoh Utama' },
  { id: 5, code: '05', title: 'Grammar Zone', subtitle: 'The Form (S + V2)', indonesianHint: 'Pola Kalimat Positif' },
  { id: 6, code: '06', title: 'Verb Adventure', subtitle: 'Regular & Irregular', indonesianHint: 'Kata Kerja Beraturan & Tidak Beraturan' },
  { id: 7, code: '07', title: 'Time Expressions', subtitle: 'Time Detective Lab', indonesianHint: 'Keterangan Waktu Lampau' },
  { id: 8, code: '08', title: 'Negative & Question', subtitle: 'Did / Didn’t + V1', indonesianHint: 'Kalimat Negatif & Tanya' },
  { id: 9, code: '09', title: 'Game Zone', subtitle: '5 Interactive Games', indonesianHint: '5 Misi Permainan Seru' },
  { id: 10, code: '10', title: 'Final Challenge', subtitle: 'Evaluation & Award', indonesianHint: 'Evaluasi 20 Soal & Sertifikat' },
];

export const LEARNING_OBJECTIVES = [
  'Menjelaskan pengertian Simple Past Tense (An action that happened in the past).',
  'Mengidentifikasi fungsi Simple Past Tense untuk kejadian yang telah selesai di masa lampau.',
  'Memahami pola kalimat positif: Subject + Verb 2 (+ Object).',
  'Membedakan Regular Verbs dan Irregular Verbs dengan tepat.',
  'Mengidentifikasi perubahan bentuk Verb 1 menjadi Verb 2.',
  'Menggunakan Time Expressions lampau (yesterday, last week, last month, last year, in the past).',
  'Membuat kalimat positif menggunakan Simple Past Tense.',
  "Membuat kalimat negatif menggunakan did not (didn't) + Verb 1.",
  'Membuat kalimat tanya menggunakan Did + Subject + Verb 1 serta short answers.',
  'Menyusun kalimat sederhana tentang pengalaman pribadi di masa lalu.',
];

export interface VerbItem {
  id: string;
  v1: string;
  v2: string;
  meaningId: string;
  type: 'regular' | 'irregular';
  isCore: boolean;
  example: string;
}

export const VERB_ITEMS: VerbItem[] = [
  // Core Regular Verbs from source
  { id: 'play', v1: 'play', v2: 'played', meaningId: 'bermain', type: 'regular', isCore: true, example: 'I played football yesterday.' },
  { id: 'watch', v1: 'watch', v2: 'watched', meaningId: 'menonton', type: 'regular', isCore: true, example: 'She watched television last night.' },
  { id: 'visit', v1: 'visit', v2: 'visited', meaningId: 'mengunjungi', type: 'regular', isCore: true, example: 'They visited the museum last week.' },
  // Enrichment Regular Verbs
  { id: 'clean', v1: 'clean', v2: 'cleaned', meaningId: 'membersihkan', type: 'regular', isCore: false, example: 'We cleaned the classroom yesterday.' },
  { id: 'study', v1: 'study', v2: 'studied', meaningId: 'belajar', type: 'regular', isCore: false, example: 'Raka studied English last night.' },
  { id: 'cook', v1: 'cook', v2: 'cooked', meaningId: 'memasak', type: 'regular', isCore: false, example: 'Mom cooked fried rice yesterday.' },

  // Core Irregular Verbs from source
  { id: 'go', v1: 'go', v2: 'went', meaningId: 'pergi', type: 'irregular', isCore: true, example: 'They went to Bali last year.' },
  { id: 'see', v1: 'see', v2: 'saw', meaningId: 'melihat', type: 'irregular', isCore: true, example: 'I saw a rainbow yesterday.' },
  { id: 'take', v1: 'take', v2: 'took', meaningId: 'mengambil', type: 'irregular', isCore: true, example: 'He took many photos in Bali.' },
  // Enrichment Irregular Verbs
  { id: 'eat', v1: 'eat', v2: 'ate', meaningId: 'makan', type: 'irregular', isCore: false, example: 'She ate ice cream last week.' },
  { id: 'write', v1: 'write', v2: 'wrote', meaningId: 'menulis', type: 'irregular', isCore: false, example: 'Dina wrote a diary yesterday.' },
  { id: 'buy', v1: 'buy', v2: 'bought', meaningId: 'membeli', type: 'irregular', isCore: false, example: 'We bought souvenirs last month.' },
];

export interface TimeExpressionItem {
  id: string;
  phrase: string;
  meaningId: string;
  timelineLabel: string;
  example: string;
  clue: string;
}

export const TIME_EXPRESSIONS: TimeExpressionItem[] = [
  {
    id: 'yesterday',
    phrase: 'Yesterday',
    meaningId: 'Kemarin',
    timelineLabel: '1 hari yang lalu',
    example: 'I played football yesterday.',
    clue: 'Menunjukkan hari tepat sebelum hari ini.',
  },
  {
    id: 'last-week',
    phrase: 'Last week',
    meaningId: 'Minggu lalu',
    timelineLabel: '7 hari yang lalu',
    example: 'She ate ice cream last week.',
    clue: 'Menunjukkan pekan sebelumnya yang sudah lewat.',
  },
  {
    id: 'last-month',
    phrase: 'Last month',
    meaningId: 'Bulan lalu',
    timelineLabel: 'Bulan sebelumnya',
    example: 'We visited our grandparents last month.',
    clue: 'Menunjukkan bulan kalender sebelumnya.',
  },
  {
    id: 'last-year',
    phrase: 'Last year',
    meaningId: 'Tahun lalu',
    timelineLabel: 'Tahun sebelumnya',
    example: 'They went to Bali last year.',
    clue: 'Menunjukkan tahun kalender yang telah berlalu.',
  },
  {
    id: 'in-the-past',
    phrase: 'In the past',
    meaningId: 'Di masa lalu / dahulu',
    timelineLabel: 'Masa lampau',
    example: 'People wrote letters in the past.',
    clue: 'Menunjukkan periode waktu lampau secara umum.',
  },
];

// Game 3: Complete the Sentence
export interface FillBlankQuestion {
  id: string;
  before: string;
  after: string;
  hintV1: string;
  options: string[];
  answer: string;
  explanation: string;
}

export const GAME3_QUESTIONS: FillBlankQuestion[] = [
  {
    id: 'g3-1',
    before: 'I',
    after: 'football yesterday.',
    hintV1: 'play',
    options: ['play', 'played', 'playing', 'plays'],
    answer: 'played',
    explanation: '"Play" adalah Regular Verb, sehingga bentuk Verb 2-nya menjadi "played".',
  },
  {
    id: 'g3-2',
    before: 'She',
    after: 'ice cream last week.',
    hintV1: 'eat',
    options: ['eat', 'eats', 'ate', 'eated'],
    answer: 'ate',
    explanation: '"Eat" adalah Irregular Verb. Bentuk Verb 2 dari "eat" adalah "ate".',
  },
  {
    id: 'g3-3',
    before: 'They',
    after: 'to Bali last year.',
    hintV1: 'go',
    options: ['go', 'goed', 'went', 'going'],
    answer: 'went',
    explanation: '"Go" adalah Irregular Verb. Bentuk Verb 2 dari "go" adalah "went".',
  },
  {
    id: 'g3-4',
    before: 'We',
    after: 'the museum last month.',
    hintV1: 'visit',
    options: ['visited', 'visit', 'visiting', 'visits'],
    answer: 'visited',
    explanation: '"Visit" adalah Regular Verb, cukup tambahkan -ed menjadi "visited".',
  },
  {
    id: 'g3-5',
    before: 'Raka',
    after: 'a colorful bird yesterday.',
    hintV1: 'see',
    options: ['see', 'seed', 'saw', 'sees'],
    answer: 'saw',
    explanation: '"See" adalah Irregular Verb. Bentuk Verb 2-nya adalah "saw".',
  },
  {
    id: 'g3-6',
    before: 'Did you',
    after: 'TV last night?',
    hintV1: 'watch',
    options: ['watched', 'watch', 'watching', 'watches'],
    answer: 'watch',
    explanation: 'Ingat! Setelah kata "Did", kata kerja HARUS kembali ke Verb 1 ("watch").',
  },
];

// Game 4: Time Detective
export interface TimeDetectiveQuestion {
  id: string;
  promptEn: string;
  contextId: string;
  options: string[];
  answer: string;
  explanation: string;
}

export const GAME4_QUESTIONS: TimeDetectiveQuestion[] = [
  {
    id: 'g4-1',
    promptEn: 'I played football ___ after school.',
    contextId: 'Kejadian terjadi tepat 1 hari sebelum hari ini.',
    options: ['yesterday', 'tomorrow', 'next week', 'now'],
    answer: 'yesterday',
    explanation: '"Yesterday" (kemarin) dipakai untuk kejadian 1 hari sebelum hari ini.',
  },
  {
    id: 'g4-2',
    promptEn: 'She ate strawberry ice cream ___.',
    contextId: 'Kejadian terjadi pada hari Minggu pekan lalu.',
    options: ['last week', 'next month', 'every day', 'in the future'],
    answer: 'last week',
    explanation: '"Last week" berarti minggu lalu.',
  },
  {
    id: 'g4-3',
    promptEn: 'They went to Bali for a holiday ___.',
    contextId: 'Liburan itu terjadi pada tahun kalender sebelumnya.',
    options: ['last year', 'today', 'tomorrow', 'next year'],
    answer: 'last year',
    explanation: '"Last year" berarti tahun lalu.',
  },
  {
    id: 'g4-4',
    promptEn: 'My family visited Grandma in Surabaya ___.',
    contextId: 'Kunjungan terjadi pada bulan sebelumnya.',
    options: ['last month', 'right now', 'next week', 'tonight'],
    answer: 'last month',
    explanation: '"Last month" berarti bulan lalu.',
  },
  {
    id: 'g4-5',
    promptEn: 'People sent paper letters ___.',
    contextId: 'Menjelaskan kebiasaan zaman dahulu sebelum era ponsel.',
    options: ['in the past', 'next year', 'tomorrow', 'at the moment'],
    answer: 'in the past',
    explanation: '"In the past" digunakan untuk masa lalu atau zaman dahulu.',
  },
];

// Game 5: Sentence Builder (Lego Sentences)
export interface SentenceBuilderItem {
  id: string;
  mode: 'Positive' | 'Negative' | 'Question';
  hintId: string;
  words: string[];
  correctSentence: string;
}

export const GAME5_CHALLENGES: SentenceBuilderItem[] = [
  {
    id: 'g5-1',
    mode: 'Positive',
    hintId: 'Susun kalimat positif: Saya bermain sepak bola kemarin.',
    words: ['I', 'played', 'football', 'yesterday.'],
    correctSentence: 'I played football yesterday.',
  },
  {
    id: 'g5-2',
    mode: 'Negative',
    hintId: 'Susun kalimat negatif: Dia (pr) tidak menonton TV tadi malam.',
    words: ['She', 'did not', 'watch', 'TV', 'last night.'],
    correctSentence: 'She did not watch TV last night.',
  },
  {
    id: 'g5-3',
    mode: 'Question',
    hintId: 'Susun kalimat tanya: Apakah kamu pergi ke Bali tahun lalu?',
    words: ['Did', 'you', 'go', 'to Bali', 'last year?'],
    correctSentence: 'Did you go to Bali last year?',
  },
  {
    id: 'g5-4',
    mode: 'Positive',
    hintId: 'Susun kalimat positif: Mereka mengunjungi museum minggu lalu.',
    words: ['They', 'visited', 'the museum', 'last week.'],
    correctSentence: 'They visited the museum last week.',
  },
  {
    id: 'g5-5',
    mode: 'Negative',
    hintId: 'Susun kalimat negatif: Saya tidak makan es krim kemarin.',
    words: ['I', "didn't", 'eat', 'ice cream', 'yesterday.'],
    correctSentence: "I didn't eat ice cream yesterday.",
  },
];

// Page 10: 20-Question Final Evaluation Bank
// Exact distribution:
// - Definition & Examples: 3
// - The Form: 3
// - Regular Verbs: 3
// - Irregular Verbs: 3
// - Time Expressions: 3
// - Negative & Question: 5
// Total = 20
export type EvalCategory =
  | 'Definition & Examples'
  | 'The Form'
  | 'Regular Verbs'
  | 'Irregular Verbs'
  | 'Time Expressions'
  | 'Negative & Question';

export interface EvalQuestion {
  id: string;
  category: EvalCategory;
  question: string;
  options: [string, string, string, string];
  correctAnswer: string;
  explanation: string;
}

export const EVALUATION_QUESTIONS: EvalQuestion[] = [
  // 1-3: Definition & Examples (3)
  {
    id: 'ev-1',
    category: 'Definition & Examples',
    question: 'What is Simple Past Tense?',
    options: [
      'An action that happened in the past.',
      'An action that is happening right now.',
      'An action that will happen tomorrow.',
      'A plan for next year.',
    ],
    correctAnswer: 'An action that happened in the past.',
    explanation: 'Simple Past Tense digunakan untuk menyatakan aksi atau kejadian yang terjadi dan selesai di masa lampau.',
  },
  {
    id: 'ev-2',
    category: 'Definition & Examples',
    question: 'Which sentence is a correct example of Simple Past Tense?',
    options: [
      'I played football yesterday.',
      'I play football tomorrow.',
      'I am playing football now.',
      'I will play football next week.',
    ],
    correctAnswer: 'I played football yesterday.',
    explanation: '"I played football yesterday." menggunakan Verb 2 (played) dan keterangan waktu lampau (yesterday).',
  },
  {
    id: 'ev-3',
    category: 'Definition & Examples',
    question: 'Choose the sentence that tells about a past trip!',
    options: [
      'They went to Bali last year.',
      'They go to Bali every month.',
      'They will go to Bali tomorrow.',
      'They are going to Bali now.',
    ],
    correctAnswer: 'They went to Bali last year.',
    explanation: '"Went" adalah bentuk lampau (Verb 2) dari "go", dan "last year" adalah keterangan waktu lampau.',
  },

  // 4-6: The Form (3)
  {
    id: 'ev-4',
    category: 'The Form',
    question: 'What is the correct formula for a positive Simple Past Tense sentence?',
    options: [
      'Subject + Verb 2 + Object',
      'Subject + Verb 1 + Object',
      'Subject + will + Verb 1',
      'Did + Subject + Verb 2',
    ],
    correctAnswer: 'Subject + Verb 2 + Object',
    explanation: 'Pola kalimat positif Simple Past Tense adalah Subject + Verb 2 (+ Object).',
  },
  {
    id: 'ev-5',
    category: 'The Form',
    question: 'Complete the sentence with the right form: "She ___ television last night."',
    options: ['watched', 'watch', 'watches', 'watching'],
    correctAnswer: 'watched',
    explanation: 'Kalimat positif membutuhkan Verb 2 setelah subjek "She", yaitu "watched".',
  },
  {
    id: 'ev-6',
    category: 'The Form',
    question: 'Complete the sentence: "They ___ the museum last week."',
    options: ['visited', 'visit', 'visits', 'will visit'],
    correctAnswer: 'visited',
    explanation: 'Subjek "They" diikuti oleh Verb 2 "visited" untuk menceritakan kejadian minggu lalu.',
  },

  // 7-9: Regular Verbs (3)
  {
    id: 'ev-7',
    category: 'Regular Verbs',
    question: 'What is the Verb 2 of the regular verb "play"?',
    options: ['played', 'plaied', 'plays', 'playing'],
    correctAnswer: 'played',
    explanation: '"Play" termasuk Regular Verb; cukup tambahkan -ed menjadi "played".',
  },
  {
    id: 'ev-8',
    category: 'Regular Verbs',
    question: 'Which pair is a Regular Verb (Verb 1 → Verb 2)?',
    options: [
      'visit → visited',
      'go → went',
      'see → saw',
      'take → took',
    ],
    correctAnswer: 'visit → visited',
    explanation: '"Visit → visited" berakhiran -ed sehingga merupakan Regular Verb, sedangkan go/see/take adalah Irregular Verbs.',
  },
  {
    id: 'ev-9',
    category: 'Regular Verbs',
    question: 'Look at the sentence: "We ___ our classroom yesterday." (clean)',
    options: ['cleaned', 'clean', 'cleans', 'cleaning'],
    correctAnswer: 'cleaned',
    explanation: '"Clean" adalah Regular Verb, bentuk Verb 2-nya adalah "cleaned".',
  },

  // 10-12: Irregular Verbs (3)
  {
    id: 'ev-10',
    category: 'Irregular Verbs',
    question: 'What is the Verb 2 of the irregular verb "go"?',
    options: ['went', 'goed', 'goes', 'gone'],
    correctAnswer: 'went',
    explanation: '"Go" adalah Irregular Verb; bentuk Verb 2-nya berubah menjadi "went".',
  },
  {
    id: 'ev-11',
    category: 'Irregular Verbs',
    question: 'Complete the sentence: "I ___ a big rainbow yesterday." (see)',
    options: ['saw', 'seed', 'see', 'sees'],
    correctAnswer: 'saw',
    explanation: 'Verb 2 dari irregular verb "see" adalah "saw".',
  },
  {
    id: 'ev-12',
    category: 'Irregular Verbs',
    question: 'Choose the correct Verb 2 for "take" and "eat"!',
    options: [
      'took and ate',
      'taked and eated',
      'take and eat',
      'taken and eaten',
    ],
    correctAnswer: 'took and ate',
    explanation: 'Keduanya adalah Irregular Verbs: "take → took" dan "eat → ate".',
  },

  // 13-15: Time Expressions (3)
  {
    id: 'ev-13',
    category: 'Time Expressions',
    question: 'Which word is a Simple Past Tense time expression?',
    options: ['Yesterday', 'Tomorrow', 'Next week', 'Right now'],
    correctAnswer: 'Yesterday',
    explanation: '"Yesterday" (kemarin) menunjukkan waktu di masa lampau.',
  },
  {
    id: 'ev-14',
    category: 'Time Expressions',
    question: '"She ate ice cream ___." Choose the suitable past time expression!',
    options: ['last week', 'next month', 'tomorrow', 'later'],
    correctAnswer: 'last week',
    explanation: 'Kata kerja "ate" adalah bentuk lampau, sehingga cocok dengan keterangan waktu "last week" (minggu lalu).',
  },
  {
    id: 'ev-15',
    category: 'Time Expressions',
    question: 'What does "in the past" mean in Indonesian?',
    options: ['Di masa lalu', 'Minggu depan', 'Hari ini', 'Besok pagi'],
    correctAnswer: 'Di masa lalu',
    explanation: '"In the past" berarti di masa lalu atau dahulu.',
  },

  // 16-20: Negative & Question (5)
  {
    id: 'ev-16',
    category: 'Negative & Question',
    question: 'Choose the correct negative sentence!',
    options: [
      'I did not play football yesterday.',
      'I did not played football yesterday.',
      'I not played football yesterday.',
      'I do not played football yesterday.',
    ],
    correctAnswer: 'I did not play football yesterday.',
    explanation: 'Pola negatif adalah Subject + did not + Verb 1. Setelah "did not", gunakan Verb 1 ("play"), bukan "played".',
  },
  {
    id: 'ev-17',
    category: 'Negative & Question',
    question: 'Complete the negative sentence: "She didn\'t ___ ice cream last week."',
    options: ['eat', 'ate', 'eats', 'eating'],
    correctAnswer: 'eat',
    explanation: 'Setelah "didn\'t" (did not), kata kerja harus kembali ke bentuk dasar Verb 1 ("eat").',
  },
  {
    id: 'ev-18',
    category: 'Negative & Question',
    question: 'What is the correct question form for "They went to Bali last year"?',
    options: [
      'Did they go to Bali last year?',
      'Did they went to Bali last year?',
      'Do they went to Bali last year?',
      'They did go to Bali last year?',
    ],
    correctAnswer: 'Did they go to Bali last year?',
    explanation: 'Pola kalimat tanya adalah Did + Subject + Verb 1 + Object? Jadi "went" kembali menjadi "go".',
  },
  {
    id: 'ev-19',
    category: 'Negative & Question',
    question: 'A: "Did you play football yesterday?" — B: "___" (positive short answer)',
    options: [
      'Yes, I did.',
      'Yes, I do.',
      'Yes, I played.',
      'No, I did.',
    ],
    correctAnswer: 'Yes, I did.',
    explanation: 'Jawaban singkat positif untuk pertanyaan "Did you...?" adalah "Yes, I did.".',
  },
  {
    id: 'ev-20',
    category: 'Negative & Question',
    question: 'A: "Did Raka watch TV last night?" — B: "No, he ___."',
    options: ["didn't", "doesn't", "wasn't", 'did'],
    correctAnswer: "didn't",
    explanation: 'Jawaban singkat negatif untuk pertanyaan dengan "Did" adalah "No, he didn\'t.".',
  },
];
