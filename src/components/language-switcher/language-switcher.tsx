import type { Lang } from '@/translations';
import styles from './language-switcher.module.css';

type LanguageSwitcherProps = {
  toggleLang: () => void;
  lang: Lang;
};

export default function LanguageSwitcher({ toggleLang, lang }: LanguageSwitcherProps) {
  return (
    <button className={styles.button} type="button" onClick={toggleLang}>
      {lang === 'en' ? 'RU' : 'EN'}
    </button>
  );
}
