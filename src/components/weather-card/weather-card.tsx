import styles from './weather-card.module.css';
import { getWeatherInfo, changeCardFormat } from '@utils';
import type { ActionType, WeatherCardData } from '@app-types';
import CardItem from './card-item/card-item';
import WeatherCardHeader from './weather-card-header/weather-card-header';
import type { Translation } from '@/translations';

type WeatherCardProps = {
  data: WeatherCardData | null;
  isSaved: boolean;
  t: Translation;
  dispatch: (action: ActionType) => void;
};

export default function WeatherCard({ data, dispatch, isSaved, t }: WeatherCardProps) {
  if (!data) {
    return null;
  }
  const weather = getWeatherInfo(data.weatherCode, t);
  const locationsItem = changeCardFormat(data);

  return (
    <article className={styles.card}>
      <WeatherCardHeader
        city={data.city}
        country={data.country}
        label={weather.label}
        icon={weather.icon}
      />
      <div className={styles.mainTemp}>
        <div className={styles.mainInfo}>
          <span className={styles.tempValue}>
            {Math.round(data.temperature)}
            {data.units.temperature_2m}
          </span>
          <span className={styles.feelsLike}>
            {t.feelsLike} {Math.round(data.apparentTemperature)}
            {data.units.apparent_temperature}
          </span>
        </div>
        <button
          className={styles.button}
          type="button"
          onClick={() => dispatch({ type: 'add', payload: locationsItem })}
          disabled={isSaved}
        >
          {isSaved ? t.saved : t.save}
        </button>
      </div>

      <div className={styles.detailsGrid}>
        <CardItem
          itemText={t.wind}
          itemValue={data.windSpeed}
          itemUnit={t.unitSymbols[data.units.wind_speed_10m] ?? data.units.wind_speed_10m}
        />
        <CardItem
          itemText={t.humidity}
          itemValue={data.humidity}
          itemUnit={
            t.unitSymbols[data.units.relative_humidity_2m] ?? data.units.relative_humidity_2m
          }
        />
        <CardItem
          itemText={t.precipitation}
          itemValue={data.precipitation}
          itemUnit={t.unitSymbols[data.units.precipitation] ?? data.units.precipitation}
        />
      </div>
    </article>
  );
}
