import { useState, useEffect } from 'react';
import { fetchGeoposition } from '@api/api';
import ApiError from '@api/api-errors';
import { mapWeatherToCard } from '@utils';
import type { WeatherCardData, WeatherDataState } from '@app-types';

type WeatherQueryProps = {
  query: WeatherDataState | null;
};

export function useWeather({ query }: WeatherQueryProps) {
  const [weather, setWeather] = useState<WeatherCardData | null>(null);
  const [error, setError] = useState<ApiError | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    async function startFetching() {
      if (!query) {
        return;
      }
      setIsLoading(true);
      setError(null);
      setWeather(null);
      try {
        const result = await fetchGeoposition(query);
        if (!ignore) {
          setWeather(mapWeatherToCard(result));
        }
      } catch (err) {
        if (!ignore) {
          setError(
            err instanceof ApiError
              ? new ApiError({
                  code: err.code,
                  message: err.message,
                  endpoint: err.endpoint,
                  statusCode: err.statusCode,
                  cause: err,
                  lang: query.lang,
                })
              : new ApiError({
                  code: 'INVALID_RESPONSE',
                  message: err instanceof Error ? err.message : 'Unexpected error',
                  cause: err,
                  lang: query.lang,
                }),
          );
        }
      } finally {
        if (!ignore) {
          setIsLoading(false);
        }
      }
    }

    let ignore = false;
    startFetching();
    return () => {
      ignore = true;
    };
  }, [query]);

  return { weather, error, isLoading };
}
