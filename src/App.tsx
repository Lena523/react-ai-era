import styles from './App.module.css';
import SearchBar from '@components/search-bar';
import WeatherCard from '@components/weather-card';
import LocationsDropDown from '@components/locations-dropdown';
import { useEffect, useState, type ChangeEvent, type SubmitEvent } from 'react';
import { UNITS, type WeatherDataState, type UnitSystem, type WeatherCardData } from '@app-types';
import { useWeather } from '@hooks/useWeather';
import { useLocalStorage } from '@hooks/useLocalStorage';
import Spinner from '@components/spinner';
import { Toaster, toast } from 'sonner';
import ErrorBoundary, { ErrorTrigger } from '@components/error-boundary';

export function App() {
  const [weatherData, setWeatherData] = useState<WeatherDataState>({
    location: '',
    units: UNITS.metric,
  });
  const [query, setQuery] = useState<WeatherDataState | null>(null);
  const [refetchedCard, setRefetchedCard] = useState<WeatherCardData | null>(null);
  const { weather, error, isLoading } = useWeather({ query });
  const { savedLocations, dispatch } = useLocalStorage();

  useEffect(() => {
    if (error) {
      toast.error(error.message);
    }
  }, [error]);

  const handleSubmit = (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    setRefetchedCard(null);
    setQuery({ ...weatherData });
  };

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setWeatherData((prev) => ({
      ...prev,
      [name]: name === 'units' ? UNITS[value as UnitSystem] : value,
    }));
  };

  const activeWeather = refetchedCard ?? weather;

  const isSaved = activeWeather
    ? savedLocations.some((item) => item.id === activeWeather?.id)
    : false;

  return (
    <main className={styles.main}>
      <Toaster position="top-right" richColors />
      <h1>Weather Dashboard</h1>
      <SearchBar
        handleSubmit={handleSubmit}
        updateState={handleChange}
        location={weatherData.location}
        units={weatherData.units}
      />
      <ErrorBoundary>
        <div className={styles.content}>
          <div className={styles.weatherSection}>
            {isLoading && <Spinner />}
            {!error && !isLoading && activeWeather && (
              <WeatherCard data={activeWeather} isSaved={isSaved} dispatch={dispatch} />
            )}
          </div>
          <LocationsDropDown
            locations={savedLocations}
            onRefetchSuccess={setRefetchedCard}
            units={weatherData.units}
            dispatch={dispatch}
          />
        </div>
        <ErrorTrigger />
      </ErrorBoundary>
    </main>
  );
}
