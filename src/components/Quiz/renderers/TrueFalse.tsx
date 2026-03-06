import React, { useState, useEffect } from 'react';
import { TrueFalseQuiz } from '../../../types/quiz';
import { useQuizStore } from '../../../store/useQuizStore';
import QuizCard from '../QuizCard';
import FeedbackBlock from '../FeedbackBlock/FeedbackBlock';
import styles from './TrueFalse.module.css';

interface TrueFalseProps {
  data: TrueFalseQuiz;
}

export default function TrueFalse({ data }: TrueFalseProps) {
  const { getAnswer, setAnswer, resetAnswer } = useQuizStore();
  const savedAnswer = getAnswer(data.id);
  
  const [selected, setSelected] = useState<boolean | null>(null);
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
    if (savedAnswer) {
      setSelected(savedAnswer.selectedAnswers);
    }
  }, [savedAnswer]);

  if (!isMounted) return null;

  const isSubmitted = savedAnswer?.isSubmitted || false;
  const status = savedAnswer?.status || 'unanswered';

  const handleSelect = (value: boolean) => {
    if (isSubmitted) return;
    setSelected(value);
  };

  const handleSubmit = () => {
    if (selected === null) return;

    const isCorrect = selected === data.correctAnswer;

    setAnswer(data.id, {
      status: isCorrect ? 'correct' : 'incorrect',
      selectedAnswers: selected,
      isSubmitted: true
    });
  };

  const handleReset = () => {
    resetAnswer(data.id);
    setSelected(null);
  };

  return (
    <QuizCard 
      question={data.question} 
      status={status} 
      isSubmitted={isSubmitted}
      onReset={handleReset}
    >
      <div className={styles.options}>
        <button
          className={`${styles.option} ${selected === true ? styles.selected : ''} ${
            isSubmitted && data.correctAnswer === true ? styles.correct : ''
          } ${isSubmitted && selected === true && data.correctAnswer !== true ? styles.incorrect : ''}`}
          onClick={() => handleSelect(true)}
          disabled={isSubmitted}
        >
          Верно
        </button>
        <button
          className={`${styles.option} ${selected === false ? styles.selected : ''} ${
            isSubmitted && data.correctAnswer === false ? styles.correct : ''
          } ${isSubmitted && selected === false && data.correctAnswer !== false ? styles.incorrect : ''}`}
          onClick={() => handleSelect(false)}
          disabled={isSubmitted}
        >
          Неверно
        </button>
      </div>

      {!isSubmitted && (
        <button 
          className={styles.submitBtn} 
          onClick={handleSubmit}
          disabled={selected === null}
        >
          Проверить
        </button>
      )}

      <FeedbackBlock status={status} explanation={data.explanation} />
    </QuizCard>
  );
}