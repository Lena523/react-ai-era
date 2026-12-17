import type { SavedLocation, ActionType } from '../../../types';
import { getWeatherInfo } from '../../../utils';
import styles from './location-item.module.css';

type LocationItemProps = {
  location: SavedLocation;
  dispatch: (action: ActionType) => void;
};

export default function LocationItem({ location, dispatch }: LocationItemProps) {
  const weather = getWeatherInfo(location.weather?.code);
  return (
    <div className={styles.item}>
      <div className={styles.info}>
        <div className={styles.firstLine}>
          <span className={styles.city}>{location.name}</span>
          <span className={styles.icon}>{weather.icon}</span>
        </div>
        <span className={styles.temperature}>
          {Math.round(location.weather.tempC)}
          {location.units.temperature_2m}
        </span>
      </div>
      <button
        type="button"
        className={styles.removeBtn}
        onClick={() => dispatch({ type: 'remove', payload: { id: location.id } })}
      >
        ✕
      </button>
    </div>
  );
}
