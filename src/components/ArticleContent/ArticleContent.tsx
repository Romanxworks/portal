import React from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import QuizRoot from '../Quiz/QuizRoot';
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
          pre({ node, children, ...props }: any) {
            const child = Array.isArray(children) ? children[0] : children;
            if (React.isValidElement(child)) {
              const className = child.props?.className ?? '';
              if (typeof className === 'string' && /language-quiz/.test(className)) {
                const raw = child.props?.children;
                const quizId = (Array.isArray(raw) ? raw.join('') : String(raw ?? '')).replace(/\n$/, '');
                return <QuizRoot id={quizId} />;
              }
            }

            return <pre {...props}>{children}</pre>;
          },
          code({ node, className, children, ...props }: any) {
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