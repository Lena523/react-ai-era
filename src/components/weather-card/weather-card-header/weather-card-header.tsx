import styles from './weather-card-header.module.css';

type WeatherCardHeaderProps = {
  city: string;
  country: string;
  label: string;
  icon: string;
};

export default function WeatherCardHeader({ city, country, label, icon }: WeatherCardHeaderProps) {
  return (
    <header className={styles.header}>
      <div>
        <div className={styles.location}>
          <h2 className={styles.city}>{city}</h2>
          <p className={styles.country}>{country}</p>
        </div>
        <p className={styles.status}>{label}</p>
      </div>
      <div className={styles.icon}>{icon}</div>
    </header>
  );
}
