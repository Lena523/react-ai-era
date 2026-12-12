import styles from './search-bar.module.css';
import { type SubmitEvent, type ChangeEvent } from 'react';
import { UNITS, type UnitValues } from '../../types';

type SearchBarProps = {
  handleSubmit: (e: SubmitEvent<HTMLFormElement>) => void;
  updateState: (e: ChangeEvent<HTMLInputElement>) => void;
  location: string;
  units: UnitValues;
};

export default function SearchBar({ handleSubmit, updateState, location, units }: SearchBarProps) {
  return (
    <div className={styles.wrapper}>
      <form className={styles.form} onSubmit={handleSubmit}>
        <input
          className={styles.input}
          type="text"
          placeholder="your location"
          name="location"
          value={location}
          onChange={updateState}
        ></input>
        <div className={styles.right}>
          <div className={styles.units} role="radiogroup" aria-label="Units of measurement">
            <label className={styles.option}>
              <input
                type="radio"
                name="units"
                value="metric"
                onChange={updateState}
                checked={units === UNITS.metric}
              />
              <span>metric</span>
            </label>
            <label className={styles.option}>
              <input
                type="radio"
                name="units"
                value="imperial"
                onChange={updateState}
                checked={units === UNITS.imperial}
              />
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
