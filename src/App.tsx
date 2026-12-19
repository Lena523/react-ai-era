import styles from './App.module.css';
import SearchBar from './components/search-bar/search-bar';
import WeatherCard from './components/weather-card/weather-card';
import LocationsDropDown from './components/locations-dropdown/locations-dropdown';
import { useState, type ChangeEvent, type SubmitEvent } from 'react';
import { UNITS, type WeatherDataState, type UnitSystem } from './types';
import { useWeather } from './hooks/useWeather';
import { useLocalStorage } from './hooks/useLocalStorage';

export function App() {
  const [weatherData, setWeatherData] = useState<WeatherDataState>({
    location: '',
    units: UNITS.metric,
  });
  const [query, setQuery] = useState<WeatherDataState | null>(null);
  const { weather, error, isLoading } = useWeather({ query });
  const { savedLocations, dispatch } = useLocalStorage();
  const handleSubmit = (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    setQuery({ ...weatherData });
  };

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    if (name === 'units') {
      setWeatherData((prev) => ({
        ...prev,
        units: UNITS[value as UnitSystem],
      }));
      return;
    }
    setWeatherData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  return (
    <main className={styles.main}>
      <h1>Weather Dashboard</h1>
      <SearchBar
        handleSubmit={handleSubmit}
        updateState={handleChange}
        location={weatherData.location}
        units={weatherData.units}
      />
      <div className={styles.content}>
        {isLoading && <p>Loading...</p>}
        {!error && !isLoading && weather && <WeatherCard data={weather} dispatch={dispatch} />}
        <LocationsDropDown
          locations={savedLocations}
          units={weatherData.units}
          dispatch={dispatch}
        />
      </div>
    </main>
  );
}
