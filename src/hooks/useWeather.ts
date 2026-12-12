import { useState } from 'react';
import { fetchGeoposition } from '../api/api';
import { mapWeatherToCard } from '../utils';
import type { WeatherCardData, WeatherDataState } from '../types';

export function useWeather() {
  const [weather, setWeather] = useState<WeatherCardData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const loadWeather = async (params: WeatherDataState) => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await fetchGeoposition(params);
      setWeather(mapWeatherToCard(data));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Request failed');
    } finally {
      setIsLoading(false);
    }
  };

  return { weather, error, isLoading, loadWeather };
}
