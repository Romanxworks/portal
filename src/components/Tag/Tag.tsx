import styles from './Tag.module.css';

interface TagProps {
  children: string;
}

export default function Tag({ children }: TagProps) {
  return <span className={styles.tag}>{children}</span>;
}