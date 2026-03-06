import React, { useState, useEffect } from 'react';
import { FillTheBlankQuiz } from '../../../types/quiz';
import { useQuizStore } from '../../../store/useQuizStore';
import QuizCard from '../QuizCard';
import FeedbackBlock from '../FeedbackBlock/FeedbackBlock';
import styles from './FillTheBlank.module.css';

interface FillTheBlankProps {
  data: FillTheBlankQuiz;
}

export default function FillTheBlank({ data }: FillTheBlankProps) {
  const { getAnswer, setAnswer, resetAnswer } = useQuizStore();
  const savedAnswer = getAnswer(data.id);
  
  const [answers, setAnswers] = useState<string[]>([]);
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
    if (savedAnswer) {
      setAnswers(savedAnswer.selectedAnswers || []);
    } else {
      // Инициализируем пустыми строками по количеству пропусков
      const blankCount = (data.text.match(/\[blank\]/g) || []).length;
      setAnswers(new Array(blankCount).fill(''));
    }
  }, [savedAnswer, data.text]);

  if (!isMounted) return null;

  const isSubmitted = savedAnswer?.isSubmitted || false;
  const status = savedAnswer?.status || 'unanswered';

  const handleInputChange = (index: number, value: string) => {
    if (isSubmitted) return;
    const newAnswers = [...answers];
    newAnswers[index] = value;
    setAnswers(newAnswers);
  };

  const handleSubmit = () => {
    if (answers.some(a => a.trim() === '')) return;

    const isCorrect = answers.every((answer, index) => 
      answer.trim().toLowerCase() === data.correctAnswers[index].toLowerCase()
    );

    setAnswer(data.id, {
      status: isCorrect ? 'correct' : 'incorrect',
      selectedAnswers: answers,
      isSubmitted: true
    });
  };

  const handleReset = () => {
    resetAnswer(data.id);
    const blankCount = (data.text.match(/\[blank\]/g) || []).length;
    setAnswers(new Array(blankCount).fill(''));
  };

  // Разбиваем текст на части по [blank]
  const parts = data.text.split('[blank]');

  return (
    <QuizCard 
      question={data.question} 
      status={status} 
      isSubmitted={isSubmitted}
      onReset={handleReset}
    >
      <div className={styles.textContainer}>
        {parts.map((part, index) => (
          <React.Fragment key={index}>
            <span className={styles.textPart}>{part}</span>
            {index < parts.length - 1 && (
              <input
                type="text"
                key={`input-${index}`}
                className={`${styles.input} ${
                  isSubmitted 
                    ? (answers[index].trim().toLowerCase() === data.correctAnswers[index].toLowerCase() 
                        ? styles.correct 
                        : styles.incorrect)
                    : ''
                }`}
                value={answers[index] || ''}
                onChange={(e) => handleInputChange(index, e.target.value)}
                disabled={isSubmitted}
                placeholder="..."
                size={Math.max(data.correctAnswers[index].length, 5)}
              />
            )}
          </React.Fragment>
        ))}
      </div>      {!isSubmitted && (
        <button 
          className={styles.submitBtn} 
          onClick={handleSubmit}
          disabled={answers.some(a => a.trim() === '')}
        >
          Проверить
        </button>
      )}

      <FeedbackBlock status={status} explanation={data.explanation} />
    </QuizCard>
  );
}