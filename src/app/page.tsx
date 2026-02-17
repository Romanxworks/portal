import { getAllArticles } from "@/lib/articles";
import ArticleCard from "@/components/ArticleCard/ArticleCard";
import Link from "next/link";

export default function Home() {
  const articles = getAllArticles();

  return (
    <div>
      <section style={{ padding: '4rem 0', borderBottom: '1px solid var(--border)', marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '3rem', marginBottom: '1rem' }}>Промпт-инжиниринг</h1>
        <p style={{ fontSize: '1.25rem', color: 'var(--secondary)', maxWidth: '600px' }}>
          Образовательный портал о том, как эффективно общаться с искусственным интеллектом.
          Статьи, гайды и лучшие практики.
        </p>
      </section>

      <section>
        {articles.length > 0 ? (
          articles.map((article) => (
            <ArticleCard key={article.slug} article={article} />
          ))
        ) : (
          <p>Статей пока нет. Загляните позже!</p>
        )}
      </section>
    </div>
  );
}
