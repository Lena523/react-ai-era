import styles from './weather-card.module.css';
import { getWeatherInfo, changeCardFormat } from '../../utils';
import type { ActionType, WeatherCardData } from '../../types';
import CardItem from './card-item/card-item';
import WeatherCardHeader from './weather-card-header/weather-card-header';

type WeatherCardProps = {
  data: WeatherCardData | null;
  isSaved: boolean;
  dispatch: (action: ActionType) => void;
};

export default function WeatherCard({ data, dispatch, isSaved }: WeatherCardProps) {
  if (!data) {
    return null;
  }
  const weather = getWeatherInfo(data.weatherCode);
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
        <span className={styles.tempValue}>
          {Math.round(data.temperature)}
          {data.units.temperature_2m}
        </span>
        <span className={styles.feelsLike}>
          Feels like {Math.round(data.apparentTemperature)}
          {data.units.apparent_temperature}
        </span>
        <button
          className={styles.button}
          type="button"
          onClick={() => dispatch({ type: 'add', payload: locationsItem })}
          disabled={isSaved}
        >
          {isSaved ? 'Saved' : 'Save'}
        </button>
      </div>

      <div className={styles.detailsGrid}>
        <CardItem itemText="Wind" itemValue={data.humidity} itemUnit={data.units.wind_speed_10m} />
        <CardItem
          itemText="Humidity"
          itemValue={data.humidity}
          itemUnit={data.units.relative_humidity_2m}
        />
        <CardItem
          itemText="Precipitation"
          itemValue={data.precipitation}
          itemUnit={data.units.precipitation}
        />
      </div>
    </article>
  );
}
