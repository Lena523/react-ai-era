import { renderHook, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fetchGeoposition } from '@api/api';
import ApiError from '@api/api-errors';
import { mapWeatherToCard } from '@utils';
import { UNITS, type CurrentUnits, type WeatherDataState } from '@app-types';
import { useWeather } from './useWeather';

vi.mock('@api/api', () => ({
  fetchGeoposition: vi.fn(),
}));

type FetchGeopositionResult = Awaited<ReturnType<typeof fetchGeoposition>>;

const metricUnits: CurrentUnits = {
  weather_code: 'wmo code',
  temperature_2m: '°C',
  relative_humidity_2m: '%',
  apparent_temperature: '°C',
  wind_speed_10m: 'km/h',
  precipitation: 'mm',
};

const apiResult: FetchGeopositionResult = {
  id: 'minsk-1',
  name: 'Minsk',
  country: 'Belarus',
  latitude: 53.9,
  longitude: 27.56,
  units: UNITS.metric,
  weather: {
    latitude: 53.9,
    longitude: 27.56,
    generationtime_ms: 250,
    current_units: metricUnits,
    current: {
      weather_code: 0,
      temperature_2m: 19,
      relative_humidity_2m: 55,
      apparent_temperature: 18,
      wind_speed_10m: 10,
      precipitation: 0,
    },
  },
};

const baseQuery: WeatherDataState = {
  location: 'Minsk',
  units: UNITS.metric,
  lang: 'ru',
};

describe('useWeather', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('stays idle and does not fetch when query is null or location is empty', () => {
    const emptyLocationQuery: WeatherDataState = { ...baseQuery, location: '' };

    const { result, rerender } = renderHook(
      ({ query }: { query: WeatherDataState | null }) => useWeather({ query }),
      { initialProps: { query: null as WeatherDataState | null } },
    );

    expect(result.current.weather).toBeNull();
    expect(result.current.error).toBeNull();
    expect(result.current.isLoading).toBe(false);
    expect(fetchGeoposition).not.toHaveBeenCalled();

    rerender({ query: emptyLocationQuery });

    expect(result.current.isLoading).toBe(false);
    expect(fetchGeoposition).not.toHaveBeenCalled();
  });

  it('fetches weather for query, toggles loading state, and maps result to card', async () => {
    let resolveRequest!: (value: FetchGeopositionResult) => void;
    vi.mocked(fetchGeoposition).mockReturnValueOnce(
      new Promise((resolve) => {
        resolveRequest = resolve;
      }),
    );

    const { result } = renderHook(() => useWeather({ query: baseQuery }));

    expect(result.current.isLoading).toBe(true);
    expect(fetchGeoposition).toHaveBeenCalledTimes(1);
    expect(fetchGeoposition).toHaveBeenCalledWith({
      location: baseQuery.location,
      units: baseQuery.units,
      lang: baseQuery.lang,
    });

    resolveRequest(apiResult);

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    expect(result.current.weather).toEqual(mapWeatherToCard(apiResult));
    expect(result.current.error).toBeNull();
  });

  it('does not refetch when a new query object has the same field values', async () => {
    vi.mocked(fetchGeoposition).mockResolvedValueOnce(apiResult);

    const { result, rerender } = renderHook(
      ({ query }: { query: WeatherDataState | null }) => useWeather({ query }),
      { initialProps: { query: { ...baseQuery } } },
    );

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    rerender({ query: { ...baseQuery } });

    expect(fetchGeoposition).toHaveBeenCalledTimes(1);
  });

  it('attaches query.lang when ApiError is thrown', async () => {
    const originalError = new ApiError({
      code: 'NOT_FOUND',
      message: 'Location not found',
      endpoint: 'geocoding',
      statusCode: 404,
    });
    vi.mocked(fetchGeoposition).mockRejectedValueOnce(originalError);

    const { result } = renderHook(() => useWeather({ query: baseQuery }));

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    expect(result.current.weather).toBeNull();
    expect(result.current.error).toBeInstanceOf(ApiError);
    expect(result.current.error?.code).toBe('NOT_FOUND');
    expect(result.current.error?.endpoint).toBe('geocoding');
    expect(result.current.error?.statusCode).toBe(404);
    expect(result.current.error?.lang).toBe('ru');
    expect(result.current.error?.cause).toBe(originalError);
  });

  it('wraps unknown errors into INVALID_RESPONSE ApiError with query.lang', async () => {
    const rawError = new Error('Unexpected failure');
    const enQuery: WeatherDataState = { ...baseQuery, lang: 'en' };
    vi.mocked(fetchGeoposition).mockRejectedValueOnce(rawError);

    const { result } = renderHook(() => useWeather({ query: enQuery }));

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    expect(result.current.weather).toBeNull();
    expect(result.current.error).toBeInstanceOf(ApiError);
    expect(result.current.error?.code).toBe('INVALID_RESPONSE');
    expect(result.current.error?.message).toBe('Unexpected failure');
    expect(result.current.error?.lang).toBe('en');
    expect(result.current.error?.cause).toBe(rawError);
  });

  it('ignores stale response when query changes before previous request finishes', async () => {
    let resolveFirst!: (value: FetchGeopositionResult) => void;
    let resolveSecond!: (value: FetchGeopositionResult) => void;

    vi.mocked(fetchGeoposition)
      .mockReturnValueOnce(
        new Promise((resolve) => {
          resolveFirst = resolve;
        }),
      )
      .mockReturnValueOnce(
        new Promise((resolve) => {
          resolveSecond = resolve;
        }),
      );

    const secondQuery: WeatherDataState = { ...baseQuery, location: 'Pechi' };
    const secondResult: FetchGeopositionResult = {
      ...apiResult,
      id: 'pechi-2',
      name: 'Pechi',
      country: 'Mexico',
    };

    const { result, rerender } = renderHook(
      ({ query }: { query: WeatherDataState | null }) => useWeather({ query }),
      { initialProps: { query: baseQuery } },
    );

    rerender({ query: secondQuery });

    resolveSecond(secondResult);
    await waitFor(() => {
      expect(result.current.weather?.id).toBe('pechi-2');
    });

    resolveFirst(apiResult);
    await Promise.resolve();

    expect(result.current.weather?.id).toBe('pechi-2');
  });
});
