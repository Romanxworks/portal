"use client"

import { useState, useEffect } from 'react';
import MultipleChoice from './renderers/MultipleChoice';
import TrueFalse from './renderers/TrueFalse';
import FillTheBlank from './renderers/FillTheBlank';
import OrderSteps from './renderers/OrderSteps';
import MatchPairs from './renderers/MatchPairs';
import { QuizData } from '../../types/quiz';

interface QuizRootProps {
  id: string;
}

export default function QuizRoot({ id }: QuizRootProps) {
  const [quizData, setQuizData] = useState<QuizData | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadQuiz() {
      try {
        const data = await import(`@/content/quizzes/${id}.json`);
        setQuizData(data.default);
      } catch (err) {
        console.error(`Failed to load quiz: ${id}`, err);
        setError('Не удалось загрузить тест');
      }
    }
    loadQuiz();
  }, [id]);

  if (error) return <div style={{ color: 'var(--error)', padding: '1rem' }}>{error}</div>;
  if (!quizData) return null;

  const quizType = quizData.type;

  switch (quizData.type) {
    case 'multiple-choice':
      return <MultipleChoice data={quizData} />;
    case 'true-false':
      return <TrueFalse data={quizData} />;
    case 'fill-blank':
      return <FillTheBlank data={quizData} />;
    case 'order-steps':
      return <OrderSteps data={quizData} />;
    case 'match-pairs':
      return <MatchPairs data={quizData} />;
    // Другие типы будут добавлены здесь
    default:
      return <div>Тип теста "{quizType}" еще не поддерживается</div>;
  }
}