import React, { useState, useEffect } from 'react';
import { MatchPairsQuiz } from '../../../types/quiz';
import { useQuizStore } from '../../../store/useQuizStore';
import QuizCard from '../QuizCard';
import FeedbackBlock from '../FeedbackBlock/FeedbackBlock';
import styles from './MatchPairs.module.css';

interface MatchPairsProps {
  data: MatchPairsQuiz;
}

export default function MatchPairs({ data }: MatchPairsProps) {
  const { getAnswer, setAnswer, resetAnswer } = useQuizStore();
  const savedAnswer = getAnswer(data.id);
  
  const [leftSelected, setLeftSelected] = useState<string | null>(null);
  const [matches, setMatches] = useState<Record<string, string>>({}); // leftId -> rightId
  const [isMounted, setIsMounted] = useState(false);

  // Для отображения в случайном порядке
  const [shuffledLeft, setShuffledLeft] = useState<{id: string, text: string}[]>([]);
  const [shuffledRight, setShuffledRight] = useState<{id: string, text: string}[]>([]);

  const pairColors = [
    '#3b82f6', // blue
    '#10b981', // emerald
    '#f59e0b', // amber
    '#ef4444', // red
    '#8b5cf6', // violet
    '#ec4899', // pink
    '#06b6d4', // cyan
    '#f97316', // orange
  ];

  useEffect(() => {
    setIsMounted(true);
    if (savedAnswer) {
      setMatches(savedAnswer.selectedAnswers || {});
    }
    
    setShuffledLeft([...data.pairs.map(p => ({ id: p.leftId, text: p.leftText }))].sort(() => Math.random() - 0.5));
    setShuffledRight([...data.pairs.map(p => ({ id: p.rightId, text: p.rightText }))].sort(() => Math.random() - 0.5));
  }, [savedAnswer, data.pairs]);

  if (!isMounted) return null;

  const isSubmitted = savedAnswer?.isSubmitted || false;
  const status = savedAnswer?.status || 'unanswered';

  const handleLeftClick = (id: string) => {
    if (isSubmitted) return;
    setLeftSelected(id === leftSelected ? null : id);
  };

  const handleRightClick = (rightId: string) => {
    if (isSubmitted || !leftSelected) return;

    // Если этот правый элемент уже соединен с чем-то, удаляем старую связь
    const newMatches = { ...matches };
    Object.keys(newMatches).forEach(leftId => {
      if (newMatches[leftId] === rightId) {
        delete newMatches[leftId];
      }
    });

    newMatches[leftSelected] = rightId;
    setMatches(newMatches);
    setLeftSelected(null);
  };

  const handleSubmit = () => {
    if (Object.keys(matches).length < data.pairs.length) return;

    const isCorrect = data.pairs.every(pair => matches[pair.leftId] === pair.rightId);

    setAnswer(data.id, {
      status: isCorrect ? 'correct' : 'incorrect',
      selectedAnswers: matches,
      isSubmitted: true
    });
  };

  const handleReset = () => {
    resetAnswer(data.id);
    setMatches({});
    setLeftSelected(null);
  };

  return (
    <QuizCard 
      question={data.question} 
      status={status} 
      isSubmitted={isSubmitted}
      onReset={handleReset}
    >
      <div className={styles.container}>
        <div className={styles.column}>
          {shuffledLeft.map((item) => {
            const isMatched = !!matches[item.id];
            const isSelected = leftSelected === item.id;
            
            let itemClass = styles.item;
            if (isSelected) itemClass += ` ${styles.selected}`;
            if (isMatched) itemClass += ` ${styles.matched}`;
            
            if (isSubmitted) {
              const correctRightId = data.pairs.find(p => p.leftId === item.id)?.rightId;
              const isCorrect = matches[item.id] === correctRightId;
              itemClass += isCorrect ? ` ${styles.correct}` : ` ${styles.incorrect}`;
            }

            const pairIndex = data.pairs.findIndex(p => p.leftId === item.id);
            const color = pairColors[pairIndex % pairColors.length];

            const itemStyle: React.CSSProperties = {};
            if (!isSubmitted && (isMatched || isSelected)) {
              itemStyle.borderColor = color;
              itemStyle.boxShadow = `0 0 0 1px ${color}`;
              itemStyle.backgroundColor = `${color}15`;
            } else if (isSubmitted && isMatched) {
              // После отправки оставляем тонкую рамку цвета пары для наглядности, 
              // но основной фон будет от классов .correct/.incorrect
              itemStyle.boxShadow = `0 0 0 1px ${color}`;
            }

            return (
              <button
                key={item.id}
                className={itemClass}
                style={itemStyle}
                onClick={() => handleLeftClick(item.id)}
                disabled={isSubmitted}
              >
                {item.text}
              </button>
            );
          })}
        </div>

        <div className={styles.column}>
          {shuffledRight.map((item) => {
            const matchedLeftId = Object.keys(matches).find(leftId => matches[leftId] === item.id);
            const isMatched = !!matchedLeftId;
            
            let itemClass = styles.item;
            if (isMatched) itemClass += ` ${styles.matched}`;
            
            if (isSubmitted && matchedLeftId) {
              const correctRightId = data.pairs.find(p => p.leftId === matchedLeftId)?.rightId;
              const isCorrect = item.id === correctRightId;
              itemClass += isCorrect ? ` ${styles.correct}` : ` ${styles.incorrect}`;
            }

            const pairIndex = matchedLeftId 
              ? data.pairs.findIndex(p => p.leftId === matchedLeftId)
              : -1;
            const color = pairIndex !== -1 ? pairColors[pairIndex % pairColors.length] : null;

            const itemStyle: React.CSSProperties = {};
            if (!isSubmitted && isMatched && color) {
              itemStyle.borderColor = color;
              itemStyle.boxShadow = `0 0 0 1px ${color}`;
              itemStyle.backgroundColor = `${color}15`;
            } else if (isSubmitted && isMatched && color) {
              itemStyle.boxShadow = `0 0 0 1px ${color}`;
            }

            return (
              <button
                key={item.id}
                className={itemClass}
                style={itemStyle}
                onClick={() => handleRightClick(item.id)}
                disabled={isSubmitted || (!leftSelected && !isMatched)}
              >
                {item.text}
              </button>
            );
          })}
        </div>
      </div>

      {!isSubmitted && (
        <button 
          className={styles.submitBtn} 
          onClick={handleSubmit}
          disabled={Object.keys(matches).length < data.pairs.length}
        >
          Проверить
        </button>
      )}

      <FeedbackBlock status={status} explanation={data.explanation} />
    </QuizCard>
  );
}