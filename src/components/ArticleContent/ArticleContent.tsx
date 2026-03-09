import React from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import QuizRoot from '../Quiz/QuizRoot';
import TestRoot from '../Quiz/TestRoot';
import styles from './ArticleContent.module.css';

interface ArticleContentProps {
  content: string;
}

export default function ArticleContent({ content }: ArticleContentProps) {
  return (
    <div className={styles.content}>
      <ReactMarkdown 
        remarkPlugins={[remarkGfm]}
        components={{
          pre({ children, ...props }: React.ComponentProps<'pre'>) {
            const child = Array.isArray(children) ? children[0] : children;
            if (React.isValidElement(child)) {
              const element = child as React.ReactElement<{
                className?: string;
                children?: React.ReactNode;
              }>;
              const className = element.props.className ?? '';
              if (typeof className === 'string') {
                if (/language-quiz/.test(className)) {
                  const raw = element.props.children;
                  const quizId = (Array.isArray(raw) ? raw.join('') : String(raw ?? '')).replace(/\n$/, '');
                  return <QuizRoot id={quizId} />;
                }
                if (/language-test/.test(className)) {
                  const raw = element.props.children;
                  const testId = (Array.isArray(raw) ? raw.join('') : String(raw ?? '')).replace(/\n$/, '');
                  return <TestRoot id={testId} />;
                }
              }
            }

            return <pre {...props}>{children}</pre>;
          },
          code({ className, children, ...props }: React.ComponentProps<'code'>) {
            return (
              <code className={className} {...props}>
                {children}
              </code>
            );
          },
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}