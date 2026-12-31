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

  const location = query?.location;
  const units = query?.units;
  const lang = query?.lang;

  useEffect(() => {
    async function startFetching() {
      if (!location || !units || !lang) {
        return;
      }
      setIsLoading(true);
      setError(null);
      setWeather(null);
      try {
        const result = await fetchGeoposition({
          location: location,
          units: units,
          lang: lang,
        });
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
                  lang: lang,
                })
              : new ApiError({
                  code: 'INVALID_RESPONSE',
                  message: err instanceof Error ? err.message : 'Unexpected error',
                  cause: err,
                  lang: lang,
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
  }, [location, units, lang]);

  return { weather, error, isLoading };
}
