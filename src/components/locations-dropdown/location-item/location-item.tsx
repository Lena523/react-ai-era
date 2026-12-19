import type { SavedLocation, ActionType, UnitValues } from '../../../types';
import { getWeatherInfo } from '../../../utils';
import styles from './location-item.module.css';
import useRefetchWeather from '../../../hooks/useRefetchWeather';

type LocationItemProps = {
  location: SavedLocation;
  units: UnitValues;
  dispatch: (action: ActionType) => void;
};

export default function LocationItem({ location, units, dispatch }: LocationItemProps) {
  useRefetchWeather({ location, units, dispatch });

  const weather = getWeatherInfo(location.weather?.code);

  const handleRefetch = () => {
    if (location.status === 'loading') return;
    dispatch({
      type: 'refetch',
      payload: {
        id: location.id,
        status: 'loading',
      },
    });
  };

  return (
    <div className={styles.item}>
      <button type="button" className={styles.info} onClick={handleRefetch}>
        <div className={styles.firstLine}>
          <span className={styles.city}>{location.name}</span>
          <span className={styles.icon}>{weather.icon}</span>
        </div>
        <span className={styles.temperature}>
          {location.weather
            ? `${Math.round(location.weather.tempC)}${location.units.temperature_2m}`
            : '--'}
        </span>
      </button>

      <button
        type="button"
        className={styles.removeBtn}
        onClick={() => {
          dispatch({ type: 'remove', payload: { id: location.id } });
        }}
      >
        ✕
      </button>
    </div>
  );
}
