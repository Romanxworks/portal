import React, { useState, useEffect } from 'react';
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
  useSortable,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { OrderStepsQuiz } from '../../../types/quiz';
import { useQuizStore } from '../../../store/useQuizStore';
import QuizCard from '../QuizCard';
import FeedbackBlock from '../FeedbackBlock/FeedbackBlock';
import styles from './OrderSteps.module.css';

interface SortableItemProps {
  id: string;
  text: string;
  disabled: boolean;
  isCorrect?: boolean;
  isIncorrect?: boolean;
}

function SortableItem({ id, text, disabled, isCorrect, isIncorrect }: SortableItemProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id, disabled });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    zIndex: isDragging ? 1 : 0,
  };

  let itemClass = styles.item;
  if (isDragging) itemClass += ` ${styles.dragging}`;
  if (isCorrect) itemClass += ` ${styles.correct}`;
  if (isIncorrect) itemClass += ` ${styles.incorrect}`;

  return (
    <div ref={setNodeRef} style={style} className={itemClass} {...attributes} {...listeners}>
      <div className={styles.handle}>⠿</div>
      <div className={styles.text}>{text}</div>
    </div>
  );
}

interface OrderStepsProps {
  data: OrderStepsQuiz;
}

export default function OrderSteps({ data }: OrderStepsProps) {
  const { getAnswer, setAnswer, resetAnswer } = useQuizStore();
  const savedAnswer = getAnswer(data.id);
  
  const [items, setItems] = useState<{ id: string; text: string }[]>([]);
  const [isMounted, setIsMounted] = useState(false);

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  useEffect(() => {
    setIsMounted(true);
    if (savedAnswer) {
      const orderedItems = savedAnswer.selectedAnswers.map((id: string) => 
        data.steps.find(s => s.id === id)!
      );
      setItems(orderedItems);
    } else {
      // Перемешиваем шаги при первой загрузке
      setItems([...data.steps].sort(() => Math.random() - 0.5));
    }
  }, [savedAnswer, data.steps]);

  if (!isMounted) return null;

  const isSubmitted = savedAnswer?.isSubmitted || false;
  const status = savedAnswer?.status || 'unanswered';

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;

    if (over && active.id !== over.id) {
      setItems((prev) => {
        const oldIndex = prev.findIndex((i) => i.id === active.id);
        const newIndex = prev.findIndex((i) => i.id === over.id);
        return arrayMove(prev, oldIndex, newIndex);
      });
    }
  };

  const handleSubmit = () => {
    const currentOrder = items.map(i => i.id);
    const isCorrect = currentOrder.every((id, index) => id === data.correctOrder[index]);

    setAnswer(data.id, {
      status: isCorrect ? 'correct' : 'incorrect',
      selectedAnswers: currentOrder,
      isSubmitted: true
    });
  };

  const handleReset = () => {
    resetAnswer(data.id);
    setItems([...data.steps].sort(() => Math.random() - 0.5));
  };

  return (
    <QuizCard 
      question={data.question} 
      status={status} 
      isSubmitted={isSubmitted}
      onReset={handleReset}
    >
      <div className={styles.container}>
        <DndContext 
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragEnd={handleDragEnd}
        >
          <SortableContext 
            items={items.map(i => i.id)}
            strategy={verticalListSortingStrategy}
          >
            <div className={styles.list}>
              {items.map((item, index) => (
                <SortableItem 
                  key={item.id} 
                  id={item.id} 
                  text={item.text} 
                  disabled={isSubmitted}
                  isCorrect={isSubmitted && item.id === data.correctOrder[index]}
                  isIncorrect={isSubmitted && item.id !== data.correctOrder[index]}
                />
              ))}
            </div>
          </SortableContext>
        </DndContext>
      </div>

      {!isSubmitted && (
        <button 
          className={styles.submitBtn} 
          onClick={handleSubmit}
        >
          Проверить
        </button>
      )}

      <FeedbackBlock status={status} explanation={data.explanation} />
    </QuizCard>
  );
}