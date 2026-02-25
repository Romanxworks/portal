import Link from 'next/link';
import { ArticleData } from '@/lib/articles';
import Tag from '../Tag/Tag';
import styles from './ArticleCard.module.css';

interface ArticleCardProps {
  article: ArticleData;
}

export default function ArticleCard({ article }: ArticleCardProps) {
  return (
    <article className={styles.card}>
      <div className={styles.meta}>
        <time>{article.date}</time>
      </div>
      <h2 className={styles.title}>
        <Link href={`/articles/${article.slug}`}>{article.title}</Link>
      </h2>
      <p className={styles.excerpt}>{article.excerpt}</p>
      <div className={styles.tags}>
        {article.tags.map((tag) => (
          <Tag key={tag}>{tag}</Tag>
        ))}
      </div>
      <div className={styles.footer}>
        <Link href={`/articles/${article.slug}`} className={styles.readMore}>
          Читать статью <span>→</span>
        </Link>
      </div>
    </article>  );
}