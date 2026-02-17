import fs from 'fs';
import path from 'path';
import matter from 'gray-matter';

const articlesDirectory = path.join(process.cwd(), 'src/content/articles');

export interface ArticleData {
  slug: string;
  title: string;
  date: string;
  tags: string[];
  content: string;
  excerpt?: string;
}

export function getAllArticles(): ArticleData[] {
  if (!fs.existsSync(articlesDirectory)) {
    return [];
  }

  const fileNames = fs.readdirSync(articlesDirectory);
  const allArticlesData = fileNames
    .filter((fileName) => fileName.endsWith('.md'))
    .map((fileName) => {
      const slug = fileName.replace(/\.md$/, '');
      const fullPath = path.join(articlesDirectory, fileName);
      const fileContents = fs.readFileSync(fullPath, 'utf8');
      const { data, content } = matter(fileContents);

      return {
        slug,
        title: data.title || 'Без названия',
        date: data.date || '',
        tags: data.tags || [],
        content,
        excerpt: data.excerpt || content.split('\n').filter(line => line.trim()).slice(0, 2).join(' ').substring(0, 160) + '...',
      } as ArticleData;
    });

  return allArticlesData.sort((a, b) => (a.date < b.date ? 1 : -1));
}

export function getArticleBySlug(slug: string): ArticleData | null {
  try {
    const fullPath = path.join(articlesDirectory, `${slug}.md`);
    if (!fs.existsSync(fullPath)) return null;
    
    const fileContents = fs.readFileSync(fullPath, 'utf8');
    const { data, content } = matter(fileContents);

    return {
      slug,
      title: data.title || 'Без названия',
      date: data.date || '',
      tags: data.tags || [],
      content,
    } as ArticleData;
  } catch (e) {
    return null;
  }
}