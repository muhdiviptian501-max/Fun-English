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
  description: string;
}

export const JOURNEY_STOPS: JourneyStop[] = [
  { id: 1, code: '01', title: 'Welcome', subtitle: 'Opening Screen', description: 'Time Machine Main Gate' },
  { id: 2, code: '02', title: 'Objectives', subtitle: 'Get Ready to Explore', description: 'Learning Goals & Adventure Map' },
  { id: 3, code: '03', title: "Let's Explore", subtitle: 'Discover the Past', description: 'Warm-Up Story & Reflection' },
  { id: 4, code: '04', title: "Let's Learn", subtitle: 'What Is Simple Past?', description: 'Definition & Core Examples' },
  { id: 5, code: '05', title: 'Grammar Zone', subtitle: 'The Form (S + V2)', description: 'Positive Sentence Formula' },
  { id: 6, code: '06', title: 'Verb Adventure', subtitle: 'Regular & Irregular', description: 'Verb 1 to Verb 2 Mastery' },
  { id: 7, code: '07', title: 'Time Expressions', subtitle: 'Time Detective Lab', description: 'Past Time Markers' },
  { id: 8, code: '08', title: 'Negative & Question', subtitle: 'Did / Didn’t + V1', description: 'Negative & Interrogative Forms' },
  { id: 9, code: '09', title: 'Game Zone', subtitle: '5 Interactive Games', description: '5 Fun Learning Missions' },
  { id: 10, code: '10', title: 'Final Challenge', subtitle: 'Evaluation & Award', description: '20-Question Quiz & Certificate' },
];

export const LEARNING_OBJECTIVES = [
  'Explain the meaning of Simple Past Tense (an action that happened in the past).',
  'Identify the main function of Simple Past Tense for completed past events.',
  'Understand the positive sentence pattern: Subject + Verb 2 (+ Object).',
  'Distinguish clearly between Regular Verbs and Irregular Verbs.',
  'Identify how Verb 1 changes into Verb 2.',
  'Use past time expressions (yesterday, last week, last month, last year, in the past).',
  'Create positive sentences using Simple Past Tense.',
  "Create negative sentences using did not (didn't) + Verb 1.",
  'Create interrogative sentences using Did + Subject + Verb 1 and give short answers.',
  'Write simple sentences about real personal experiences in the past.',
];

export interface VerbItem {
  id: string;
  v1: string;
  v2: string;
  categoryNote: string;
  type: 'regular' | 'irregular';
  isCore: boolean;
  example: string;
}

export const VERB_ITEMS: VerbItem[] = [
  // Core Regular Verbs from source
  { id: 'play', v1: 'play', v2: 'played', categoryNote: 'add -ed', type: 'regular', isCore: true, example: 'I played football yesterday.' },
  { id: 'watch', v1: 'watch', v2: 'watched', categoryNote: 'add -ed', type: 'regular', isCore: true, example: 'She watched television last night.' },
  { id: 'visit', v1: 'visit', v2: 'visited', categoryNote: 'add -ed', type: 'regular', isCore: true, example: 'They visited the museum last week.' },
  // Enrichment Regular Verbs
  { id: 'clean', v1: 'clean', v2: 'cleaned', categoryNote: 'add -ed', type: 'regular', isCore: false, example: 'We cleaned the classroom yesterday.' },
  { id: 'study', v1: 'study', v2: 'studied', categoryNote: 'y → -ied', type: 'regular', isCore: false, example: 'Raka studied English last night.' },
  { id: 'cook', v1: 'cook', v2: 'cooked', categoryNote: 'add -ed', type: 'regular', isCore: false, example: 'Mom cooked fried rice yesterday.' },

  // Core Irregular Verbs from source
  { id: 'go', v1: 'go', v2: 'went', categoryNote: 'special change', type: 'irregular', isCore: true, example: 'They went to Bali last year.' },
  { id: 'see', v1: 'see', v2: 'saw', categoryNote: 'special change', type: 'irregular', isCore: true, example: 'I saw a rainbow yesterday.' },
  { id: 'take', v1: 'take', v2: 'took', categoryNote: 'special change', type: 'irregular', isCore: true, example: 'He took many photos in Bali.' },
  // Enrichment Irregular Verbs
  { id: 'eat', v1: 'eat', v2: 'ate', categoryNote: 'special change', type: 'irregular', isCore: false, example: 'She ate ice cream last week.' },
  { id: 'write', v1: 'write', v2: 'wrote', categoryNote: 'special change', type: 'irregular', isCore: false, example: 'Dina wrote a diary yesterday.' },
  { id: 'buy', v1: 'buy', v2: 'bought', categoryNote: 'special change', type: 'irregular', isCore: false, example: 'We bought souvenirs last month.' },
];

export interface TimeExpressionItem {
  id: string;
  phrase: string;
  meaningEn: string;
  timelineLabel: string;
  example: string;
  clue: string;
}

export const TIME_EXPRESSIONS: TimeExpressionItem[] = [
  {
    id: 'yesterday',
    phrase: 'Yesterday',
    meaningEn: 'The day before today',
    timelineLabel: '1 day ago',
    example: 'I played football yesterday.',
    clue: 'Refers to the single day right before today.',
  },
  {
    id: 'last-week',
    phrase: 'Last week',
    meaningEn: 'The previous week',
    timelineLabel: '7 days ago',
    example: 'She ate ice cream last week.',
    clue: 'Refers to the week before this current week.',
  },
  {
    id: 'last-month',
    phrase: 'Last month',
    meaningEn: 'The previous month',
    timelineLabel: 'Previous month',
    example: 'We visited our grandparents last month.',
    clue: 'Refers to the calendar month before this month.',
  },
  {
    id: 'last-year',
    phrase: 'Last year',
    meaningEn: 'The previous year',
    timelineLabel: 'Previous year',
    example: 'They went to Bali last year.',
    clue: 'Refers to the calendar year that already passed.',
  },
  {
    id: 'in-the-past',
    phrase: 'In the past',
    meaningEn: 'Long ago / earlier times',
    timelineLabel: 'Earlier times',
    example: 'People wrote letters in the past.',
    clue: 'Refers to an earlier time period in history or memory.',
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
    explanation: '"Play" is a Regular Verb, so its Verb 2 form is "played".',
  },
  {
    id: 'g3-2',
    before: 'She',
    after: 'ice cream last week.',
    hintV1: 'eat',
    options: ['eat', 'eats', 'ate', 'eated'],
    answer: 'ate',
    explanation: '"Eat" is an Irregular Verb. The Verb 2 form of "eat" is "ate".',
  },
  {
    id: 'g3-3',
    before: 'They',
    after: 'to Bali last year.',
    hintV1: 'go',
    options: ['go', 'goed', 'went', 'going'],
    answer: 'went',
    explanation: '"Go" is an Irregular Verb. The Verb 2 form of "go" is "went".',
  },
  {
    id: 'g3-4',
    before: 'We',
    after: 'the museum last month.',
    hintV1: 'visit',
    options: ['visited', 'visit', 'visiting', 'visits'],
    answer: 'visited',
    explanation: '"Visit" is a Regular Verb, so just add -ed to make "visited".',
  },
  {
    id: 'g3-5',
    before: 'Raka',
    after: 'a colorful bird yesterday.',
    hintV1: 'see',
    options: ['see', 'seed', 'saw', 'sees'],
    answer: 'saw',
    explanation: '"See" is an Irregular Verb. Its Verb 2 form is "saw".',
  },
  {
    id: 'g3-6',
    before: 'Did you',
    after: 'TV last night?',
    hintV1: 'watch',
    options: ['watched', 'watch', 'watching', 'watches'],
    answer: 'watch',
    explanation: 'Remember! After "Did", the verb MUST return to Verb 1 ("watch").',
  },
];

// Game 4: Time Detective
export interface TimeDetectiveQuestion {
  id: string;
  promptEn: string;
  contextEn: string;
  options: string[];
  answer: string;
  explanation: string;
}

export const GAME4_QUESTIONS: TimeDetectiveQuestion[] = [
  {
    id: 'g4-1',
    promptEn: 'I played football ___ after school.',
    contextEn: 'The match happened exactly 1 day before today.',
    options: ['yesterday', 'tomorrow', 'next week', 'now'],
    answer: 'yesterday',
    explanation: '"Yesterday" is used for actions that happened one day before today.',
  },
  {
    id: 'g4-2',
    promptEn: 'She ate strawberry ice cream ___.',
    contextEn: 'She visited the cafe on Sunday of the previous week.',
    options: ['last week', 'next month', 'every day', 'in the future'],
    answer: 'last week',
    explanation: '"Last week" refers to the week before this week.',
  },
  {
    id: 'g4-3',
    promptEn: 'They went to Bali for a holiday ___.',
    contextEn: 'Their school trip happened in the previous calendar year.',
    options: ['last year', 'today', 'tomorrow', 'next year'],
    answer: 'last year',
    explanation: '"Last year" refers to the year before the current year.',
  },
  {
    id: 'g4-4',
    promptEn: 'My family visited Grandma in Surabaya ___.',
    contextEn: 'The visit took place during the previous calendar month.',
    options: ['last month', 'right now', 'next week', 'tonight'],
    answer: 'last month',
    explanation: '"Last month" refers to the month before this month.',
  },
  {
    id: 'g4-5',
    promptEn: 'People sent paper letters ___.',
    contextEn: 'Describes an earlier era before mobile phones existed.',
    options: ['in the past', 'next year', 'tomorrow', 'at the moment'],
    answer: 'in the past',
    explanation: '"In the past" is used for earlier times or history.',
  },
];

// Game 5: Sentence Builder (Lego Sentences)
export interface SentenceBuilderItem {
  id: string;
  mode: 'Positive' | 'Negative' | 'Question';
  hintEn: string;
  words: string[];
  correctSentence: string;
}

export const GAME5_CHALLENGES: SentenceBuilderItem[] = [
  {
    id: 'g5-1',
    mode: 'Positive',
    hintEn: 'Build a positive sentence about playing football yesterday.',
    words: ['I', 'played', 'football', 'yesterday.'],
    correctSentence: 'I played football yesterday.',
  },
  {
    id: 'g5-2',
    mode: 'Negative',
    hintEn: 'Build a negative sentence: She did not watch TV last night.',
    words: ['She', 'did not', 'watch', 'TV', 'last night.'],
    correctSentence: 'She did not watch TV last night.',
  },
  {
    id: 'g5-3',
    mode: 'Question',
    hintEn: 'Build a question asking about a trip to Bali last year.',
    words: ['Did', 'you', 'go', 'to Bali', 'last year?'],
    correctSentence: 'Did you go to Bali last year?',
  },
  {
    id: 'g5-4',
    mode: 'Positive',
    hintEn: 'Build a positive sentence about visiting the museum last week.',
    words: ['They', 'visited', 'the museum', 'last week.'],
    correctSentence: 'They visited the museum last week.',
  },
  {
    id: 'g5-5',
    mode: 'Negative',
    hintEn: "Build a negative sentence using didn't + Verb 1 (eat).",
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
    explanation: 'Simple Past Tense is used to describe actions or events that happened and finished in the past.',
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
    explanation: '"I played football yesterday." uses Verb 2 (played) and a past time expression (yesterday).',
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
    explanation: '"Went" is the past form (Verb 2) of "go", and "last year" shows past time.',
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
    explanation: 'Positive Simple Past Tense sentences follow the pattern: Subject + Verb 2 (+ Object).',
  },
  {
    id: 'ev-5',
    category: 'The Form',
    question: 'Complete the sentence with the right form: "She ___ television last night."',
    options: ['watched', 'watch', 'watches', 'watching'],
    correctAnswer: 'watched',
    explanation: 'A positive past sentence requires Verb 2 after the subject "She", which is "watched".',
  },
  {
    id: 'ev-6',
    category: 'The Form',
    question: 'Complete the sentence: "They ___ the museum last week."',
    options: ['visited', 'visit', 'visits', 'will visit'],
    correctAnswer: 'visited',
    explanation: 'The subject "They" is followed by Verb 2 "visited" for an action last week.',
  },

  // 7-9: Regular Verbs (3)
  {
    id: 'ev-7',
    category: 'Regular Verbs',
    question: 'What is the Verb 2 of the regular verb "play"?',
    options: ['played', 'plaied', 'plays', 'playing'],
    correctAnswer: 'played',
    explanation: '"Play" is a Regular Verb; add -ed to form "played".',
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
    explanation: '"Visit → visited" ends in -ed, so it is a Regular Verb, while go/see/take are Irregular Verbs.',
  },
  {
    id: 'ev-9',
    category: 'Regular Verbs',
    question: 'Look at the sentence: "We ___ our classroom yesterday." (clean)',
    options: ['cleaned', 'clean', 'cleans', 'cleaning'],
    correctAnswer: 'cleaned',
    explanation: '"Clean" is a Regular Verb, so its Verb 2 form is "cleaned".',
  },

  // 10-12: Irregular Verbs (3)
  {
    id: 'ev-10',
    category: 'Irregular Verbs',
    question: 'What is the Verb 2 of the irregular verb "go"?',
    options: ['went', 'goed', 'goes', 'gone'],
    correctAnswer: 'went',
    explanation: '"Go" is an Irregular Verb; its Verb 2 form changes to "went".',
  },
  {
    id: 'ev-11',
    category: 'Irregular Verbs',
    question: 'Complete the sentence: "I ___ a big rainbow yesterday." (see)',
    options: ['saw', 'seed', 'see', 'sees'],
    correctAnswer: 'saw',
    explanation: 'The Verb 2 form of the irregular verb "see" is "saw".',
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
    explanation: 'Both are Irregular Verbs: "take → took" and "eat → ate".',
  },

  // 13-15: Time Expressions (3)
  {
    id: 'ev-13',
    category: 'Time Expressions',
    question: 'Which word is a Simple Past Tense time expression?',
    options: ['Yesterday', 'Tomorrow', 'Next week', 'Right now'],
    correctAnswer: 'Yesterday',
    explanation: '"Yesterday" indicates an action that took place in the past.',
  },
  {
    id: 'ev-14',
    category: 'Time Expressions',
    question: '"She ate ice cream ___." Choose the suitable past time expression!',
    options: ['last week', 'next month', 'tomorrow', 'later'],
    correctAnswer: 'last week',
    explanation: 'The verb "ate" is in the past tense, so it matches "last week".',
  },
  {
    id: 'ev-15',
    category: 'Time Expressions',
    question: 'Which time expression means "earlier times / long ago"?',
    options: ['In the past', 'Next week', 'Today', 'Tomorrow morning'],
    correctAnswer: 'In the past',
    explanation: '"In the past" refers to earlier times or history.',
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
    explanation: 'The negative pattern is Subject + did not + Verb 1. After "did not", use Verb 1 ("play"), not "played".',
  },
  {
    id: 'ev-17',
    category: 'Negative & Question',
    question: 'Complete the negative sentence: "She didn\'t ___ ice cream last week."',
    options: ['eat', 'ate', 'eats', 'eating'],
    correctAnswer: 'eat',
    explanation: 'After "didn\'t" (did not), the verb must return to its base form Verb 1 ("eat").',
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
    explanation: 'The question pattern is Did + Subject + Verb 1 + Object? So "went" returns to "go".',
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
    explanation: 'The positive short answer to a "Did you...?" question is "Yes, I did.".',
  },
  {
    id: 'ev-20',
    category: 'Negative & Question',
    question: 'A: "Did Raka watch TV last night?" — B: "No, he ___."',
    options: ["didn't", "doesn't", "wasn't", 'did'],
    correctAnswer: "didn't",
    explanation: 'The negative short answer for a past question with "Did" is "No, he didn\'t.".',
  },
];
