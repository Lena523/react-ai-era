import styles from './weather-card.module.css';
import { getWeatherInfo } from '../../utils';
import type { WeatherCardData } from '../../types';
import CardItem from './card-item/card-item';

interface WeatherCardProps {
  data: WeatherCardData | null;
}

export default function WeatherCard({ data }: WeatherCardProps) {
  if (!data) {
    return null;
  }
  const weather = getWeatherInfo(data.weatherCode);

  return (
    <article className={styles.card}>
      <header className={styles.header}>
        <div>
          <div className={styles.location}>
            <h2 className={styles.city}>{data.city}</h2>
            <p className={styles.country}>{data.country}</p>
          </div>
          <p className={styles.status}>{weather.label}</p>
        </div>
        <div className={styles.icon}>{weather.icon}</div>
      </header>

      <div className={styles.mainTemp}>
        <span className={styles.tempValue}>
          {Math.round(data.temperature)}
          {data.units.temperature_2m}
        </span>
        <span className={styles.feelsLike}>
          Feels like {Math.round(data.apparentTemperature)}
          {data.units.apparent_temperature}
        </span>
        <button className={styles.button} type="button">
          Save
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
