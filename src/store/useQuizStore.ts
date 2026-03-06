import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { QuizStatus } from '../types/quiz';

interface QuizAnswer {
  quizId: string;
  status: QuizStatus;
  selectedAnswers: any;
  isSubmitted: boolean;
}

interface QuizStore {
  answers: Record<string, QuizAnswer>;
  setAnswer: (quizId: string, answer: Partial<QuizAnswer>) => void;
  resetAnswer: (quizId: string) => void;
  getAnswer: (quizId: string) => QuizAnswer | undefined;
}

export const useQuizStore = create<QuizStore>()(
  persist(
    (set, get) => ({
      answers: {},
      setAnswer: (quizId, answer) => 
        set((state) => ({
          answers: {
            ...state.answers,
            [quizId]: {
              ...(state.answers[quizId] || {
                quizId,
                status: 'unanswered',
                selectedAnswers: null,
                isSubmitted: false,
              }),
              ...answer,
            },
          },
        })),
      resetAnswer: (quizId) =>
        set((state) => {
          const newAnswers = { ...state.answers };
          delete newAnswers[quizId];
          return { answers: newAnswers };
        }),
      getAnswer: (quizId) => get().answers[quizId],
    }),
    {
      name: 'quiz-storage',
    }
  )
);