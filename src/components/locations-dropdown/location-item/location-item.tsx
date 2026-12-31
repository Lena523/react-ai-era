import type { SavedLocation, ActionType, UnitValues, WeatherCardData } from '@app-types';
import { getWeatherInfo } from '@utils';
import styles from './location-item.module.css';
import useRefetchWeather from '@hooks/useRefetchWeather';
import Spinner from '@/components/spinner';
import type { Lang, Translation } from '@/translations';

type LocationItemProps = {
  location: SavedLocation;
  units: UnitValues;
  t: Translation;
  lang: Lang;
  onRefetchSuccess?: (card: WeatherCardData) => void;
  dispatch: (action: ActionType) => void;
};

export default function LocationItem({
  location,
  units,
  t,
  lang,
  dispatch,
  onRefetchSuccess,
}: LocationItemProps) {
  useRefetchWeather({ location, units, dispatch, onRefetchSuccess, t, lang });

  const weather = getWeatherInfo(location.weather?.code, t);

  const handleRefetch = () => {
    if (location.status === 'loading') return;
    dispatch({
      type: 'refetch',
      payload: {
        id: location.id,
        name: location.name,
        status: 'loading',
      },
    });
  };

  if (location.status === 'loading') {
    return <Spinner />;
  }

  return (
    <div className={styles.item} data-tooltip={t.dataTooltip}>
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
