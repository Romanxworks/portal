import Link from 'next/link';
import styles from './BackButton.module.css';

interface BackButtonProps {
  href: string;
  text?: string;
}

export default function BackButton({ href, text = 'Назад' }: BackButtonProps) {
  return (
    <Link href={href} className={styles.backButton}>
      <span>←</span> {text}
    </Link>
  );
}