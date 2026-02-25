import { getAllArticles } from "@/lib/articles";
import ArticlesGrid from "@/components/ArticlesGrid/ArticlesGrid";
import styles from './page.module.css';

export default function Home() {
  const articles = getAllArticles();

  return (
    <div className={styles.container}>
      <section className={styles.hero}>
        <h1>Мастерство Промпт-Инжиниринга</h1>
        <p>
          Погрузитесь в мир эффективного взаимодействия с ИИ. 
          От основ до продвинутых техник в одном месте.
        </p>
        <a href="#articles" className={styles.cta}>
          Начать обучение
        </a>
      </section>

      <ArticlesGrid articles={articles} />
    </div>
  );
}
