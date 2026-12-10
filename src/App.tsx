/**
 * Placeholder starting point.
 *
 * This is a coaching starter, not a finished app. Do NOT ask the AI to fill in
 * the whole Weather Dashboard here — read TASK.md, plan the approach with your
 * assistant, and build it in small, understood steps. Replace this component as
 * you go, and record each decision in CHANGELOG.md.
 */
import styles from './App.module.css';
import SearchBar from './components/search-bar/search-bar';
import WeatherCard from './components/weather-card/weather-card';
import LocationsDropDown from './components/locations-dropdown/locations-dropdown';
import { MOCK_CARD_DATA } from './mock';

export function App() {
  return (
    <main className={styles.main}>
      <h1>Weather Dashboard</h1>
      <SearchBar />
      <div className={styles.content}>
        <WeatherCard data={MOCK_CARD_DATA} />
        <LocationsDropDown />
      </div>
    </main>
  );
}
