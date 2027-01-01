import { useEffect } from 'react';
import { toast } from 'sonner';
import { fetchGeopositionById } from '@api/api';
import type { ActionType, SavedLocation, UnitValues, WeatherCardData } from '@app-types';
import ApiError from '@/api/api-errors';
import { mapWeatherToCard } from '@/utils';
import type { Lang, Translation } from '@/translations';

type RefetchWeatherProps = {
  location: SavedLocation;
  units: UnitValues;
  t: Translation;
  lang: Lang;
  onRefetchSuccess?: (card: WeatherCardData) => void;
  dispatch: (action: ActionType) => void;
};

export default function useRefetchWeather({
  location,
  units,
  t,
  lang,
  onRefetchSuccess,
  dispatch,
}: RefetchWeatherProps) {
  useEffect(() => {
    if (location.status !== 'loading') return;
    let ignore = false;
    async function refetchWeather() {
      try {
        const result = await fetchGeopositionById({
          locationId: location.id,
          units,
          lang: lang,
        });
        const {
          weather: { current },
        } = result;
        if (!ignore) {
          dispatch({
            type: 'refetch',
            payload: {
              id: location.id,
              name: result.name,
              status: 'success',
              units: result.weather.current_units,
              weather: {
                tempC: current.temperature_2m,
                code: current.weather_code,
                fetchedAt: result.weather.generationtime_ms,
              },
            },
          });
          onRefetchSuccess?.(mapWeatherToCard(result));
        }
      } catch (err) {
        if (!ignore) {
          const message = err instanceof ApiError ? t.errors[err.code] : t.errors.INVALID_RESPONSE;
          toast.error(`${t.refetchFailedPrefix} ${location.name}: ${message}`);
          dispatch({
            type: 'refetch',
            payload: {
              id: location.id,
              name: location.name,
              status: 'error',
              error: message,
            },
          });
        }
      }
    }
    refetchWeather();

    return () => {
      ignore = true;
    };
  }, [location.id, location.name, location.status, units, t, lang, dispatch, onRefetchSuccess]);
}
