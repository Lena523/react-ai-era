import styles from './search-bar.module.css';

export default function SearchBar() {
  return (
    <div className={styles.wrapper}>
      <form className={styles.form}>
        <input className={styles.input} type="text" placeholder="your location"></input>
        <div className={styles.right}>
          <div className={styles.units} role="radiogroup" aria-label="Единицы измерения">
            <label className={styles.option}>
              <input type="radio" name="units" value="metric" />
              <span>metric</span>
            </label>
            <label className={styles.option}>
              <input type="radio" name="units" value="imperial" />
              <span>imperial</span>
            </label>
          </div>
          <button className={styles.button} type="submit">
            Search
          </button>
        </div>
      </form>
    </div>
  );
}
