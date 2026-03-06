import React, { useState, useEffect } from 'react';
import { MultipleChoiceQuiz } from '../../../types/quiz';
import { useQuizStore } from '../../../store/useQuizStore';
import QuizCard from '../QuizCard';
import FeedbackBlock from '../FeedbackBlock/FeedbackBlock';
import styles from './MultipleChoice.module.css';

interface MultipleChoiceProps {
  data: MultipleChoiceQuiz;
}

export default function MultipleChoice({ data }: MultipleChoiceProps) {
  const { getAnswer, setAnswer, resetAnswer } = useQuizStore();
  const savedAnswer = getAnswer(data.id);
  
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
    if (savedAnswer) {
      setSelectedIds(savedAnswer.selectedAnswers || []);
    }
  }, [savedAnswer]);

  if (!isMounted) return null;

  const isSubmitted = savedAnswer?.isSubmitted || false;
  const status = savedAnswer?.status || 'unanswered';

  const handleOptionClick = (optionId: string) => {
    if (isSubmitted) return;

    if (data.multiple) {
      setSelectedIds(prev => 
        prev.includes(optionId) 
          ? prev.filter(id => id !== optionId) 
          : [...prev, optionId]
      );
    } else {
      setSelectedIds([optionId]);
    }
  };

  const handleSubmit = () => {
    if (selectedIds.length === 0) return;

    const isCorrect = data.multiple
      ? data.correctOptionIds.length === selectedIds.length && 
        data.correctOptionIds.every(id => selectedIds.includes(id))
      : data.correctOptionIds.includes(selectedIds[0]);

    setAnswer(data.id, {
      status: isCorrect ? 'correct' : 'incorrect',
      selectedAnswers: selectedIds,
      isSubmitted: true
    });
  };

  const handleReset = () => {
    resetAnswer(data.id);
    setSelectedIds([]);
  };

  return (
    <QuizCard 
      question={data.question} 
      status={status} 
      isSubmitted={isSubmitted}
      onReset={handleReset}
    >
      <div className={styles.options}>
        {data.options.map((option) => {
          const isSelected = selectedIds.includes(option.id);
          const isCorrect = data.correctOptionIds.includes(option.id);
          
          let optionClass = styles.option;
          if (isSelected) optionClass += ` ${styles.selected}`;
          if (isSubmitted) {
            if (isCorrect) optionClass += ` ${styles.correct}`;
            if (isSelected && !isCorrect) optionClass += ` ${styles.incorrect}`;
          }

          return (
            <button
              key={option.id}
              className={optionClass}
              onClick={() => handleOptionClick(option.id)}
              disabled={isSubmitted}
            >
              <div className={styles.checkbox}>
                {isSelected && <span className={styles.checkIcon}>✓</span>}
              </div>
              <span className={styles.text}>{option.text}</span>
            </button>
          );
        })}
      </div>

      {!isSubmitted && (
        <button 
          className={styles.submitBtn} 
          onClick={handleSubmit}
          disabled={selectedIds.length === 0}
        >
          Проверить
        </button>
      )}

      <FeedbackBlock status={status} explanation={data.explanation} />
    </QuizCard>
  );
}