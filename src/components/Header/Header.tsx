import Link from 'next/link';
import styles from './Header.module.css';

export default function Header() {
  return (
    <header className={styles.header}>
      <div className="container">
        <nav className={styles.nav}>
          <Link href="/" className={styles.logo}>
            Prompt Portal
          </Link>
          <ul className={styles.links}>
            <li>
              <Link href="/">Главная</Link>
            </li>
            <li>
              <Link href="/about">О проекте</Link>
            </li>
          </ul>
        </nav>
      </div>
    </header>
  );
}