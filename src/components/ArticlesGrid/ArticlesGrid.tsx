'use client';

import { useEffect, useRef } from 'react';
import ArticleCard from "@/components/ArticleCard/ArticleCard";
import { ArticleData } from "@/lib/articles";
import styles from '@/app/page.module.css';

interface ArticlesGridProps {
  articles: ArticleData[];
}

export default function ArticlesGrid({ articles }: ArticlesGridProps) {
  const gridRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const cards = entry.target.querySelectorAll(`.${styles.cardWrapper}`);
            cards.forEach((card, index) => {
              setTimeout(() => {
                card.classList.add(styles.active);
              }, index * 100);
            });
          }
        });
      },
      { threshold: 0.1 }
    );

    if (gridRef.current) {
      observer.observe(gridRef.current);
    }

    return () => observer.disconnect();
  }, []);

  return (
    <section id="articles" className={styles.grid} ref={gridRef}>
      {articles.length > 0 ? (
        articles.map((article) => (
          <div key={article.slug} className={styles.cardWrapper}>
            <ArticleCard article={article} />
          </div>
        ))
      ) : (
        <p>Статей пока нет. Загляните позже!</p>
      )}
    </section>
  );
}