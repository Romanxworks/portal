import React from 'react';
import styles from './FeedbackBlock.module.css';
import { QuizStatus } from '../../../types/quiz';

interface FeedbackBlockProps {
  status: QuizStatus;
  explanation?: {
    correct: string;
    incorrect: string;
  };
}

export default function FeedbackBlock({ status, explanation }: FeedbackBlockProps) {
  if (status === 'unanswered' || !explanation) return null;

  const isCorrect = status === 'correct';
  const message = isCorrect ? explanation.correct : explanation.incorrect;

  return (
    <div className={`${styles.feedback} ${styles[status]}`}>
      <div className={styles.icon}>
        {isCorrect ? '✓' : '✕'}
      </div>
      <div className={styles.message}>
        <strong>{isCorrect ? 'Правильно!' : 'Не совсем так.'}</strong>
        <p>{message}</p>
      </div>
    </div>
  );
}