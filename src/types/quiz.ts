export type QuizStatus = 'unanswered' | 'correct' | 'incorrect';

export type QuizType = 
  | 'multiple-choice' 
  | 'match-pairs' 
  | 'fill-blank' 
  | 'true-false' 
  | 'order-steps';

export interface QuizExplanation {
  correct: string;
  incorrect: string;
}

export interface BaseQuizQuestion {
  id: string;
  type: QuizType;
  question: string;
  explanation?: QuizExplanation;
}

export interface MultipleChoiceQuiz extends BaseQuizQuestion {
  type: 'multiple-choice';
  options: { id: string; text: string }[];
  correctOptionIds: string[];
  multiple: boolean;
}

export interface TrueFalseQuiz extends BaseQuizQuestion {
  type: 'true-false';
  correctAnswer: boolean;
}

export interface FillTheBlankQuiz extends BaseQuizQuestion {
  type: 'fill-blank';
  // Текст с плейсхолдерами, например: "React это [blank] библиотека"
  text: string;
  correctAnswers: string[];
}

export interface OrderStepsQuiz extends BaseQuizQuestion {
  type: 'order-steps';
  steps: { id: string; text: string }[];
  correctOrder: string[]; // Массив ID в правильном порядке
}

export interface MatchPairsQuiz extends BaseQuizQuestion {
  type: 'match-pairs';
  pairs: { leftId: string; leftText: string; rightId: string; rightText: string }[];
}

export type QuizData = 
  | MultipleChoiceQuiz 
  | TrueFalseQuiz 
  | FillTheBlankQuiz 
  | OrderStepsQuiz 
  | MatchPairsQuiz;

export interface QuizState {
  status: QuizStatus;
  selectedAnswers: any; // Зависит от типа теста
  isSubmitted: boolean;
}