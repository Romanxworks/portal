"use client";

import React, { useEffect, useState } from "react";
import type {
  TestData,
  TestQuestion,
  QuizStatus,
  MultipleChoiceQuiz,
  TrueFalseQuiz,
  FillTheBlankQuiz,
} from "../../types/quiz";
import QuizCard from "./QuizCard";
import FeedbackBlock from "./FeedbackBlock/FeedbackBlock";
import mcStyles from "./renderers/MultipleChoice.module.css";
import tfStyles from "./renderers/TrueFalse.module.css";
import fbStyles from "./renderers/FillTheBlank.module.css";
import styles from "./TestRoot.module.css";

interface TestRootProps {
  id: string;
}

interface QuestionResult {
  isAnswered: boolean;
  isCorrect: boolean;
  score: number;
}

function getInitialResults(questions: TestQuestion[]): QuestionResult[] {
  return questions.map(() => ({
    isAnswered: false,
    isCorrect: false,
    score: 0,
  }));
}

interface MultipleChoiceQuestionProps {
  data: MultipleChoiceQuiz;
  onAnswered: (isCorrect: boolean, score: number) => void;
}

const MultipleChoiceQuestion: React.FC<MultipleChoiceQuestionProps> = ({
  data,
  onAnswered,
}) => {
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [status, setStatus] = useState<QuizStatus>("unanswered");
  const [isSubmitted, setIsSubmitted] = useState(false);

  const handleOptionClick = (optionId: string) => {
    if (isSubmitted) return;

    if (data.multiple) {
      setSelectedIds((prev) =>
        prev.includes(optionId)
          ? prev.filter((id) => id !== optionId)
          : [...prev, optionId],
      );
    } else {
      setSelectedIds([optionId]);
    }
  };

  const handleSubmit = () => {
    if (selectedIds.length === 0 || isSubmitted) return;

    const isCorrect = data.multiple
      ? data.correctOptionIds.length === selectedIds.length &&
        data.correctOptionIds.every((id) => selectedIds.includes(id))
      : data.correctOptionIds.includes(selectedIds[0]);

    const score = isCorrect ? 1 : 0;
    setIsSubmitted(true);
    setStatus(isCorrect ? "correct" : "incorrect");
    onAnswered(isCorrect, score);
  };

  return (
    <QuizCard
      question={data.question}
      status={status}
      isSubmitted={isSubmitted}
    >
      <div className={mcStyles.options}>
        {data.options.map((option) => {
          const isSelected = selectedIds.includes(option.id);
          const isCorrectOption = data.correctOptionIds.includes(option.id);

          let optionClass = mcStyles.option;
          if (isSelected) optionClass += ` ${mcStyles.selected}`;
          if (isSubmitted) {
            if (isCorrectOption) optionClass += ` ${mcStyles.correct}`;
            if (isSelected && !isCorrectOption) {
              optionClass += ` ${mcStyles.incorrect}`;
            }
          }

          return (
            <button
              key={option.id}
              className={optionClass}
              onClick={() => handleOptionClick(option.id)}
              disabled={isSubmitted}
            >
              <div className={mcStyles.checkbox}>
                {isSelected && <span className={mcStyles.checkIcon}>✓</span>}
              </div>
              <span className={mcStyles.text}>{option.text}</span>
            </button>
          );
        })}
      </div>

      {!isSubmitted && (
        <button
          className={mcStyles.submitBtn}
          onClick={handleSubmit}
          disabled={selectedIds.length === 0}
        >
          Проверить
        </button>
      )}

      <FeedbackBlock status={status} explanation={data.explanation} />
    </QuizCard>
  );
};

interface TrueFalseQuestionProps {
  data: TrueFalseQuiz;
  onAnswered: (isCorrect: boolean, score: number) => void;
}

const TrueFalseQuestion: React.FC<TrueFalseQuestionProps> = ({
  data,
  onAnswered,
}) => {
  const [selected, setSelected] = useState<boolean | null>(null);
  const [status, setStatus] = useState<QuizStatus>("unanswered");
  const [isSubmitted, setIsSubmitted] = useState(false);

  const handleSelect = (value: boolean) => {
    if (isSubmitted) return;
    setSelected(value);
  };

  const handleSubmit = () => {
    if (selected === null || isSubmitted) return;

    const isCorrect = selected === data.correctAnswer;
    const score = isCorrect ? 1 : 0;
    setIsSubmitted(true);
    setStatus(isCorrect ? "correct" : "incorrect");
    onAnswered(isCorrect, score);
  };

  const correct = data.correctAnswer;

  return (
    <QuizCard
      question={data.question}
      status={status}
      isSubmitted={isSubmitted}
    >
      <div className={tfStyles.options}>
        <button
          className={`${tfStyles.option} ${
            selected === true ? tfStyles.selected : ""
          } ${isSubmitted && correct === true ? tfStyles.correct : ""} ${
            isSubmitted && selected === true && correct !== true
              ? tfStyles.incorrect
              : ""
          }`}
          onClick={() => handleSelect(true)}
          disabled={isSubmitted}
        >
          Верно
        </button>
        <button
          className={`${tfStyles.option} ${
            selected === false ? tfStyles.selected : ""
          } ${isSubmitted && correct === false ? tfStyles.correct : ""} ${
            isSubmitted && selected === false && correct !== false
              ? tfStyles.incorrect
              : ""
          }`}
          onClick={() => handleSelect(false)}
          disabled={isSubmitted}
        >
          Неверно
        </button>
      </div>

      {!isSubmitted && (
        <button
          className={tfStyles.submitBtn}
          onClick={handleSubmit}
          disabled={selected === null}
        >
          Проверить
        </button>
      )}

      <FeedbackBlock status={status} explanation={data.explanation} />
    </QuizCard>
  );
};

interface FillTheBlankQuestionProps {
  data: FillTheBlankQuiz;
  onAnswered: (isCorrect: boolean, score: number) => void;
}

const FillTheBlankQuestion: React.FC<FillTheBlankQuestionProps> = ({
  data,
  onAnswered,
}) => {
  const [answers, setAnswers] = useState<string[]>(() => {
    const blankCount = (data.text.match(/\[blank\]/g) || []).length;
    return new Array(blankCount).fill("");
  });
  const [status, setStatus] = useState<QuizStatus>("unanswered");
  const [isSubmitted, setIsSubmitted] = useState(false);

  const handleInputChange = (index: number, value: string) => {
    if (isSubmitted) return;
    setAnswers((prev) => {
      const next = [...prev];
      next[index] = value;
      return next;
    });
  };

  const handleSubmit = () => {
    if (isSubmitted) return;
    if (answers.some((a) => a.trim() === "")) return;

    const isCorrect = answers.every(
      (answer, index) =>
        answer.trim().toLowerCase() ===
        data.correctAnswers[index].toLowerCase(),
    );

    const score = isCorrect ? 1 : 0;
    setIsSubmitted(true);
    setStatus(isCorrect ? "correct" : "incorrect");
    onAnswered(isCorrect, score);
  };

  const parts = data.text.split("[blank]");

  return (
    <QuizCard
      question={data.question}
      status={status}
      isSubmitted={isSubmitted}
    >
      <div className={fbStyles.textContainer}>
        {parts.map((part, index) => (
          <React.Fragment key={index}>
            <span className={fbStyles.textPart}>{part}</span>
            {index < parts.length - 1 && (
              <input
                type="text"
                className={`${fbStyles.input} ${
                  isSubmitted
                    ? answers[index].trim().toLowerCase() ===
                      data.correctAnswers[index].toLowerCase()
                      ? fbStyles.correct
                      : fbStyles.incorrect
                    : ""
                }`}
                value={answers[index] || ""}
                onChange={(e) => handleInputChange(index, e.target.value)}
                disabled={isSubmitted}
                placeholder="..."
                size={Math.max(data.correctAnswers[index].length, 5)}
              />
            )}
          </React.Fragment>
        ))}
      </div>

      {!isSubmitted && (
        <button
          className={fbStyles.submitBtn}
          onClick={handleSubmit}
          disabled={answers.some((a) => a.trim() === "")}
        >
          Проверить
        </button>
      )}

      <FeedbackBlock status={status} explanation={data.explanation} />
    </QuizCard>
  );
};

const TestRoot: React.FC<TestRootProps> = ({ id }) => {
  const [testData, setTestData] = useState<TestData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [results, setResults] = useState<QuestionResult[] | null>(null);
  const [isFinished, setIsFinished] = useState(false);

  useEffect(() => {
    async function loadTest() {
      try {
        const data = await import(`@/content/quizzes/${id}.json`);
        const typed: TestData = data.default;
        setTestData(typed);
        setResults(getInitialResults(typed.questions));
        setCurrentIndex(0);
        setIsFinished(false);
      } catch (err) {
        console.error(`Failed to load test: ${id}`, err);
        setError("Не удалось загрузить тест");
      }
    }
    loadTest();
  }, [id]);

  if (error) {
    return (
      <div style={{ color: "var(--error)", padding: "1rem" }}>{error}</div>
    );
  }

  if (!testData || !results) {
    return null;
  }

  const totalQuestions = testData.questions.length;
  const currentQuestion = testData.questions[currentIndex];
  const currentResult = results[currentIndex];

  const totalScore = results.reduce((sum, r) => sum + r.score, 0);
  const maxScore = testData.questions.reduce(
    (sum, q) => sum + (q.score ?? 1),
    0,
  );
  const percent = maxScore > 0 ? Math.round((totalScore / maxScore) * 100) : 0;

  const handleAnswered = (isCorrect: boolean) => {
    setResults((prev) => {
      if (!prev) return prev;
      const next = [...prev];
      const baseScore = isCorrect ? (currentQuestion.score ?? 1) : 0;
      next[currentIndex] = {
        isAnswered: true,
        isCorrect,
        score: baseScore,
      };
      return next;
    });
  };

  const handleNext = () => {
    if (!currentResult.isAnswered) return;
    if (currentIndex === totalQuestions - 1) {
      setIsFinished(true);
    } else {
      setCurrentIndex((idx) => idx + 1);
    }
  };

  const handleRestart = () => {
    if (!testData) return;
    setResults(getInitialResults(testData.questions));
    setCurrentIndex(0);
    setIsFinished(false);
  };

  const progressPercent = Math.round(
    ((currentIndex + (currentResult.isAnswered ? 1 : 0)) / totalQuestions) *
      100,
  );

  const findResultLevel = () => {
    if (!testData.results || testData.results.length === 0) return null;
    const sorted = [...testData.results].sort(
      (a, b) => a.minPercent - b.minPercent,
    );
    let level = sorted[0] ?? null;
    for (const l of sorted) {
      if (percent >= l.minPercent) {
        level = l;
      }
    }
    return level;
  };

  if (isFinished) {
    const level = findResultLevel();
    return (
      <div className={styles.testWrapper}>
        <div className={styles.testHeader}>
          <h2 className={styles.testTitle}>{testData.title}</h2>
          {testData.description && (
            <p className={styles.testDescription}>{testData.description}</p>
          )}
        </div>

        <div className={styles.resultCard}>
          <div className={styles.resultScore}>
            <span className={styles.resultLabel}>Ваш результат</span>
            <span className={styles.resultValue}>
              {totalScore} из {maxScore} ({percent}%)
            </span>
          </div>

          {level && (
            <div className={styles.resultLevel}>
              <h3 className={styles.resultLevelTitle}>{level.title}</h3>
              <p className={styles.resultLevelMessage}>{level.message}</p>
            </div>
          )}

          <button className={styles.restartButton} onClick={handleRestart}>
            Пройти тест ещё раз
          </button>
        </div>
      </div>
    );
  }

  const renderQuestion = (question: TestQuestion) => {
    switch (question.quiz.type) {
      case "multiple-choice":
        return (
          <MultipleChoiceQuestion
            data={question.quiz}
            onAnswered={handleAnswered}
          />
        );
      case "true-false":
        return (
          <TrueFalseQuestion data={question.quiz} onAnswered={handleAnswered} />
        );
      case "fill-blank":
        return (
          <FillTheBlankQuestion
            data={question.quiz}
            onAnswered={handleAnswered}
          />
        );
      default:
        return (
          <div>
            Тип вопроса &quot {question.quiz.type} &quot пока не поддерживается
            в тестовом режиме.
          </div>
        );
    }
  };

  return (
    <div className={styles.testWrapper}>
      <div className={styles.testHeader}>
        <h2 className={styles.testTitle}>{testData.title}</h2>
        {testData.description && (
          <p className={styles.testDescription}>{testData.description}</p>
        )}
      </div>

      <div className={styles.progressBar}>
        <div
          className={styles.progressFill}
          style={{ width: `${progressPercent}%` }}
        />
      </div>
      <div className={styles.progressInfo}>
        Вопрос {currentIndex + 1} из {totalQuestions}
      </div>

      <div className={styles.questionContainer}>
        {renderQuestion(currentQuestion)}
      </div>

      <div className={styles.navigation}>
        <button
          className={styles.nextButton}
          onClick={handleNext}
          disabled={!currentResult.isAnswered}
        >
          {currentIndex === totalQuestions - 1 ? "Завершить тест" : "Далее"}
        </button>
      </div>
    </div>
  );
};

export default TestRoot;
