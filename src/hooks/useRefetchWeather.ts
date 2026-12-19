import { useEffect } from 'react';
import { fetchGeoposition } from '@api/api';
import type { ActionType, SavedLocation, UnitValues } from '@app-types';

type RefetchWeatherProps = {
  location: SavedLocation;
  units: UnitValues;
  dispatch: (action: ActionType) => void;
};

export default function useRefetchWeather({ location, units, dispatch }: RefetchWeatherProps) {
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
        }
      } catch (error) {
        if (!ignore) {
          dispatch({
            type: 'refetch',
            payload: {
              id: location.id,
              status: 'error',
              error: error instanceof Error ? error.message : 'Request failed',
            },
          });
        }
      }
    }
    refetchWeather();

    return () => {
      ignore = true;
    };
  }, [location.id, location.name, location.status, units, dispatch]);
}
