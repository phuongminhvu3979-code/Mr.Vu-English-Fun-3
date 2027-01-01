export type ClassName = '9.1' | '9.2' | '9.3' | '9.4' | '9.5' | '9.6' | '9.7';

export type SkillKey =
  | 'vocabulary'
  | 'pronunciation'
  | 'flashcard'
  | 'reading'
  | 'listening'
  | 'speaking'
  | 'grammar'
  | 'writing'
  | 'ai-quiz';

export interface StudentProfile {
  studentName: string;
  studentClass: string;
}

export interface VocabItem {
  id: string;
  word: string;
  pos: string;
  ipa: string;
  meaningVi: string;
  exampleEn: string;
  exampleVi: string;
  visualKey: string;
  visualCaptionEn: string;
  accentTone: 'sky' | 'emerald' | 'amber' | 'rose' | 'indigo' | 'teal';
}

export interface McqQuestion {
  id: string;
  question: string;
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  contextRef?: string;
}

export interface TrueFalseItem {
  id: string;
  statement: string;
  isTrue: boolean;
  evidence?: string;
}

export interface ReadingPart1 {
  title: string;
  noticeKind: string;
  issuer: string;
  body: string;
  footerNote: string;
  questions: McqQuestion[];
}

export interface ReadingPart2 {
  title: string;
  wordCountLabel: string;
  paragraphs: string[];
  statements: TrueFalseItem[];
}

export interface ReadingPart3 {
  signTitle: string;
  signStyle: 'notice' | 'warning' | 'prohibition' | 'community' | 'info';
  signIconKey: string;
  signHeadline: string;
  signBullets: string[];
  signFooter: string;
  questions: McqQuestion[];
}

export interface ListeningData {
  title: string;
  contextVi: string;
  speakerVoice: 'Kore' | 'Puck' | 'Zephyr' | 'Charon';
  script: string;
  trueFalseItems: TrueFalseItem[];
  mcqQuestions: McqQuestion[];
}

export interface DialogueOrderItem {
  id: string;
  scenarioVi: string;
  turns: {
    label: 'a' | 'b' | 'c' | 'd';
    speaker: string;
    text: string;
  }[];
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
}

export interface SpeakingPicturePrompt {
  title: string;
  contextVi: string;
  sceneImage: string;
  sceneAlt: string;
  guidingQuestions: string[];
  usefulPhrases: string[];
  targetVocabulary: string[];
}

export interface GrammarPoint {
  title: string;
  formula: string;
  explanationVi: string;
  examples: {
    en: string;
    vi: string;
    highlight: string;
  }[];
  watchOutVi: string;
}

export interface WritingOrderTask {
  id: string;
  kind: 'letter' | 'paragraph';
  titleVi: string;
  opening?: string;
  closing?: string;
  sentences: {
    label: 'a' | 'b' | 'c' | 'd';
    text: string;
  }[];
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
}

export interface UnitData {
  unitNumber: number;
  titleEn: string;
  titleVi: string;
  shortDescVi: string;
  bannerImage: string;
  pronunciationFocus: {
    topicEn: string;
    tipVi: string;
    samplePairs: string[];
  };
  vocabulary: VocabItem[];
  reading: {
    part1: ReadingPart1;
    part2: ReadingPart2;
    part3: ReadingPart3;
  };
  listening: ListeningData;
  speaking: {
    dialogueOrder: DialogueOrderItem[];
    picturePrompt: SpeakingPicturePrompt;
  };
  grammar: {
    points: GrammarPoint[];
    practice: McqQuestion[];
  };
  writing: WritingOrderTask[];
}

export interface AiGradeResponse {
  correctCount: number;
  totalCount: number;
  score10: number;
  overallEncouragement: string;
  studyTip: string;
  explanations: {
    index: number;
    explanationVi: string;
  }[];
}

export interface AiQuizQuestion {
  question: string;
  options: string[];
  correctIndex: number;
  skillTag: string;
  hintVi: string;
}

export interface AiSpeakingFeedback {
  score: number;
  strengthsVi: string;
  improvementsVi: string;
  correctedVersionEn: string;
  encouragementVi: string;
}

export interface CompletedRecord {
  id: string;
  studentName: string;
  studentClass: string;
  topic: string;
  score: number;
  timestamp: string;
}
