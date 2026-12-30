import { useEffect } from 'react';
import { toast } from 'sonner';
import { fetchGeoposition } from '@api/api';
import type { ActionType, SavedLocation, UnitValues, WeatherCardData } from '@app-types';
import ApiError from '@/api/api-errors';
import { mapWeatherToCard } from '@/utils';

type RefetchWeatherProps = {
  location: SavedLocation;
  units: UnitValues;
  onRefetchSuccess?: (card: WeatherCardData) => void;
  dispatch: (action: ActionType) => void;
};

export default function useRefetchWeather({
  location,
  units,
  onRefetchSuccess,
  dispatch,
}: RefetchWeatherProps) {
  useEffect(() => {
    if (location.status !== 'loading') return;
    let ignore = false;
    async function refetchWeather() {
      try {
        const result = await fetchGeoposition({
          location: location.name,
          units,
        });
        const {
          weather: { current },
        } = result;
        if (!ignore) {
          dispatch({
            type: 'refetch',
            payload: {
              id: location.id,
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
          const message = err instanceof ApiError ? err.message : 'Unexpected error';
          toast.error(`Failed to update ${location.name}: ${message}`);
          dispatch({
            type: 'refetch',
            payload: {
              id: location.id,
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
  }, [location.id, location.name, location.status, units, dispatch, onRefetchSuccess]);
}
