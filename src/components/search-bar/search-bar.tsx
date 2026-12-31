import styles from './search-bar.module.css';
import { type SubmitEvent, type ChangeEvent } from 'react';
import { UNITS, type UnitValues } from '@app-types';
import type { Translation } from '@/translations';

type SearchBarProps = {
  location: string;
  t: Translation;
  units: UnitValues;
  handleSubmit: (e: SubmitEvent<HTMLFormElement>) => void;
  updateState: (e: ChangeEvent<HTMLInputElement>) => void;
};

export default function SearchBar({
  handleSubmit,
  updateState,
  location,
  t,
  units,
}: SearchBarProps) {
  return (
    <div className={styles.wrapper}>
      <form className={styles.form} onSubmit={handleSubmit}>
        <input
          className={styles.input}
          type="text"
          placeholder={t.searchPlaceholder}
          name="location"
          value={location}
          onChange={updateState}
        ></input>
        <div className={styles.right}>
          <div className={styles.units} role="radiogroup" aria-label={t.unitsAriaLabel}>
            <label className={styles.option}>
              <input
                type="radio"
                name="units"
                value="metric"
                onChange={updateState}
                checked={units === UNITS.metric}
              />
              <span>{t.metric}</span>
            </label>
            <label className={styles.option}>
              <input
                type="radio"
                name="units"
                value="imperial"
                onChange={updateState}
                checked={units === UNITS.imperial}
              />
              <span>{t.imperial}</span>
            </label>
          </div>
          <button className={styles.button} disabled={location.length === 0} type="submit">
            {t.search}
          </button>
        </div>
      </form>
    </div>
  );
}
