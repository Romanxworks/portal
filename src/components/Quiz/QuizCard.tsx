import React from 'react';
import styles from './QuizCard.module.css';
import { QuizStatus } from '../../types/quiz';

interface QuizCardProps {
  title?: string;
  question: string;
  status: QuizStatus;
  children: React.ReactNode;
  onReset?: () => void;
  isSubmitted: boolean;
}

export default function QuizCard({ 
  title = "Проверьте себя", 
  question, 
  status, 
  children, 
  onReset,
  isSubmitted 
}: QuizCardProps) {
  const cardClasses = `${styles.card} ${isSubmitted ? styles[status] : ''}`;

  return (
    <div className={cardClasses}>
      <div className={styles.header}>
        <span className={styles.badge}>{title}</span>
        {isSubmitted && onReset && (
          <button onClick={onReset} className={styles.resetBtn}>
            Попробовать снова
          </button>
        )}
      </div>
      <h3 className={styles.question}>{question}</h3>
      <div className={styles.content}>
        {children}
      </div>
    </div>
  );
}