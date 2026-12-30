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
import { type Lang, translations } from './translations';
import LanguageSwitcher from '@components/language-switcher';

export function App() {
  const [lang, setLang] = useState<Lang>('ru');
  const [weatherData, setWeatherData] = useState<Omit<WeatherDataState, 'lang'>>({
    location: '',
    units: UNITS.metric,
  });

  const [query, setQuery] = useState<WeatherDataState | null>(null);
  const [refetchedCard, setRefetchedCard] = useState<WeatherCardData | null>(null);
  const { weather, error, isLoading } = useWeather({ query });
  const { savedLocations, dispatch } = useLocalStorage();
  const t = translations[lang];

  useEffect(() => {
    if (error) {
      const errorT = translations[error.lang ?? 'en'];
      toast.error(errorT.errors[error.code] ?? errorT.errors.INVALID_RESPONSE);
    }
  }, [error]);

  const handleSubmit = (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    setRefetchedCard(null);
    setQuery({ ...weatherData, lang });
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
      <header className={styles.header}>
        <h1>{t.title}</h1>
        <LanguageSwitcher
          lang={lang}
          toggleLang={() => setLang((prev) => (prev === 'en' ? 'ru' : 'en'))}
        />
      </header>

      <SearchBar
        handleSubmit={handleSubmit}
        updateState={handleChange}
        location={weatherData.location}
        units={weatherData.units}
        t={t}
      />
      <ErrorBoundary t={t}>
        <div className={styles.content}>
          <div className={styles.weatherSection}>
            {isLoading && <Spinner />}
            {!error && !isLoading && activeWeather && (
              <WeatherCard data={activeWeather} isSaved={isSaved} dispatch={dispatch} t={t} />
            )}
          </div>
          <LocationsDropDown
            locations={savedLocations}
            t={t}
            onRefetchSuccess={setRefetchedCard}
            units={weatherData.units}
            dispatch={dispatch}
          />
        </div>
        <ErrorTrigger t={t} />
      </ErrorBoundary>
    </main>
  );
}
