import { getArticleBySlug } from "@/lib/articles";
import ArticleContent from "@/components/ArticleContent/ArticleContent";
import Tag from "@/components/Tag/Tag";
import BackButton from "@/components/BackButton/BackButton";
import { notFound } from "next/navigation";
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
    <article style={{ marginTop: '2rem' }}>
      <BackButton href="/" />
      
      <header style={{ marginBottom: '3rem' }}>        <div style={{ color: 'var(--text-muted)', marginBottom: '0.5rem' }}>
          {article.date}
        </div>
        <h1 style={{ fontSize: '3rem', marginBottom: '1rem' }}>{article.title}</h1>
        <div style={{ display: 'flex', flexWrap: 'wrap' }}>
          {article.tags.map((tag) => (
            <Tag key={tag}>{tag}</Tag>
          ))}
        </div>
      </header>

      <ArticleContent content={article.content} />
    </article>
  );
}