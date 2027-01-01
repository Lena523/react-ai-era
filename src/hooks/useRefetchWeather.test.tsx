import { renderHook, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { toast } from 'sonner';
import { fetchGeopositionById } from '@api/api';
import ApiError from '@/api/api-errors';
import { mapWeatherToCard } from '@/utils';
import { UNITS, type CurrentUnits, type SavedLocation } from '@app-types';
import { translations } from '@/translations';
import useRefetchWeather from './useRefetchWeather';

type FetchGeopositionByIdResult = Awaited<ReturnType<typeof fetchGeopositionById>>;

vi.mock('@api/api', () => ({
  fetchGeopositionById: vi.fn(),
}));

vi.mock('sonner', () => ({
  toast: {
    error: vi.fn(),
  },
}));

const metricUnits: CurrentUnits = {
  weather_code: 'wmo code',
  temperature_2m: '°C',
  relative_humidity_2m: '%',
  apparent_temperature: '°C',
  wind_speed_10m: 'm/s',
  precipitation: 'mm',
};

const baseLocation: SavedLocation = {
  id: 'minsk-1',
  name: 'Minsk',
  latitude: 53.9,
  longitude: 27.56,
  units: metricUnits,
  weather: {
    tempC: 18,
    code: 0,
    fetchedAt: 100,
  },
  status: 'idle',
};

const apiResult: FetchGeopositionByIdResult = {
  id: 'minsk-1',
  name: 'Минск',
  country: 'Беларусь',
  latitude: 53.9,
  longitude: 27.56,
  units: UNITS.metric,
  weather: {
    latitude: 53.9,
    longitude: 27.56,
    generationtime_ms: 250,
    current_units: metricUnits,
    current: {
      weather_code: 2,
      temperature_2m: 21.5,
      relative_humidity_2m: 60,
      apparent_temperature: 20,
      wind_speed_10m: 10,
      precipitation: 0,
    },
  },
};

describe('useRefetchWeather', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('does not fetch when location status is not loading', () => {
    renderHook(() =>
      useRefetchWeather({
        location: baseLocation,
        units: UNITS.metric,
        t: translations.ru,
        lang: 'ru',
        dispatch: vi.fn(),
      }),
    );

    expect(fetchGeopositionById).not.toHaveBeenCalled();
  });

  it('dispatches success payload and calls onRefetchSuccess when refetch succeeds', async () => {
    vi.mocked(fetchGeopositionById).mockResolvedValueOnce(apiResult);
    const dispatch = vi.fn();
    const onRefetchSuccess = vi.fn();

    renderHook(() =>
      useRefetchWeather({
        location: { ...baseLocation, status: 'loading' },
        units: UNITS.metric,
        t: translations.ru,
        lang: 'ru',
        dispatch,
        onRefetchSuccess,
      }),
    );

    await waitFor(() => {
      expect(dispatch).toHaveBeenCalledTimes(1);
    });

    expect(fetchGeopositionById).toHaveBeenCalledWith({
      locationId: 'minsk-1',
      units: UNITS.metric,
      lang: 'ru',
    });
    expect(dispatch).toHaveBeenCalledWith({
      type: 'refetch',
      payload: {
        id: 'minsk-1',
        name: 'Минск',
        status: 'success',
        units: metricUnits,
        weather: {
          tempC: 21.5,
          code: 2,
          fetchedAt: 250,
        },
      },
    });
    expect(onRefetchSuccess).toHaveBeenCalledWith(mapWeatherToCard(apiResult));
  });

  it('shows localized ApiError toast and dispatches error status on ApiError', async () => {
    const t = translations.ru;
    vi.mocked(fetchGeopositionById).mockRejectedValueOnce(
      new ApiError({ code: 'NETWORK', message: 'Failed to fetch' }),
    );
    const dispatch = vi.fn();

    renderHook(() =>
      useRefetchWeather({
        location: { ...baseLocation, status: 'loading' },
        units: UNITS.metric,
        t,
        lang: 'ru',
        dispatch,
      }),
    );

    await waitFor(() => {
      expect(dispatch).toHaveBeenCalledTimes(1);
    });

    expect(toast.error).toHaveBeenCalledWith(`${t.refetchFailedPrefix} Minsk: ${t.errors.NETWORK}`);
    expect(dispatch).toHaveBeenCalledWith({
      type: 'refetch',
      payload: {
        id: 'minsk-1',
        name: 'Minsk',
        status: 'error',
        error: t.errors.NETWORK,
      },
    });
  });

  it('falls back to INVALID_RESPONSE message when a non-ApiError is thrown', async () => {
    const t = translations.en;
    vi.mocked(fetchGeopositionById).mockRejectedValueOnce(new Error('Unknown crash'));
    const dispatch = vi.fn();

    renderHook(() =>
      useRefetchWeather({
        location: { ...baseLocation, status: 'loading' },
        units: UNITS.metric,
        t,
        lang: 'en',
        dispatch,
      }),
    );

    await waitFor(() => {
      expect(dispatch).toHaveBeenCalledTimes(1);
    });

    expect(toast.error).toHaveBeenCalledWith(
      `${t.refetchFailedPrefix} Minsk: ${t.errors.INVALID_RESPONSE}`,
    );
    expect(dispatch).toHaveBeenCalledWith({
      type: 'refetch',
      payload: {
        id: 'minsk-1',
        name: 'Minsk',
        status: 'error',
        error: t.errors.INVALID_RESPONSE,
      },
    });
  });

  it('ignores late response after unmount', async () => {
    let resolveRequest!: (value: FetchGeopositionByIdResult) => void;
    vi.mocked(fetchGeopositionById).mockReturnValueOnce(
      new Promise((resolve) => {
        resolveRequest = resolve;
      }),
    );
    const dispatch = vi.fn();
    const onRefetchSuccess = vi.fn();

    const { unmount } = renderHook(() =>
      useRefetchWeather({
        location: { ...baseLocation, status: 'loading' },
        units: UNITS.metric,
        t: translations.ru,
        lang: 'ru',
        dispatch,
        onRefetchSuccess,
      }),
    );

    unmount();
    resolveRequest(apiResult);
    await Promise.resolve();

    expect(dispatch).not.toHaveBeenCalled();
    expect(onRefetchSuccess).not.toHaveBeenCalled();
  });
});
