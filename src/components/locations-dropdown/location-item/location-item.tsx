import styles from './location-item.module.css';

export default function LocationItem() {
  return (
    <div className={styles.item}>
      <div className={styles.info}>
        <span className={styles.city}>Berlin</span>
        <span className={styles.country}>Germany</span>
      </div>
      <button type="button" className={styles.removeBtn}>
        ✕
      </button>
    </div>
  );
}
