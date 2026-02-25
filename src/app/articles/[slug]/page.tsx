import { getArticleBySlug } from "@/lib/articles";
import ArticleContent from "@/components/ArticleContent/ArticleContent";
import Tag from "@/components/Tag/Tag";
import BackButton from "@/components/BackButton/BackButton";
import ReadingProgress from "@/components/ReadingProgress/ReadingProgress";
import { notFound } from "next/navigation";
import styles from "./ArticlePage.module.css";

interface ArticlePageProps {
  params: Promise<{ slug: string }>;
}

export default async function ArticlePage({ params }: ArticlePageProps) {
  const { slug } = await params;
  const article = getArticleBySlug(slug);

  if (!article) {
    notFound();
  }

  return (
    <>
      <ReadingProgress />
      <article className={styles.article}>
        <div className={styles.backWrapper}>
          <BackButton href="/" />
        </div>
        
        <header className={styles.header}>
          <time className={styles.date}>{article.date}</time>
          <h1 className={styles.title}>{article.title}</h1>
          <div className={styles.tags}>
            {article.tags.map((tag) => (
              <Tag key={tag}>{tag}</Tag>
            ))}
          </div>
        </header>

        <div className={styles.content}>
          <ArticleContent content={article.content} />
        </div>
      </article>
    </>
  );
}