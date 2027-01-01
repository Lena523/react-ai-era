import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { UNITS, type WeatherResponse } from '@app-types';
import ApiError from './api-errors';
import { fetchGeoposition, fetchGeopositionById } from './api';

const locationPayload = {
  id: 625144,
  name: 'Minsk',
  latitude: 53.9,
  longitude: 27.5667,
  country: 'Belarus',
};

const geocodingPayload = {
  generationtime_ms: 1.2,
  results: [locationPayload],
};

const forecastPayload: WeatherResponse = {
  latitude: 53.9,
  longitude: 27.5667,
  generationtime_ms: 0.8,
  current_units: {
    weather_code: 'wmo code',
    temperature_2m: '°C',
    relative_humidity_2m: '%',
    apparent_temperature: '°C',
    wind_speed_10m: 'm/s',
    precipitation: 'mm',
  },
  current: {
    weather_code: 0,
    temperature_2m: 19,
    relative_humidity_2m: 55,
    apparent_temperature: 18,
    wind_speed_10m: 10,
    precipitation: 0,
  },
};

function makeResponse(body: unknown, init?: ResponseInit) {
  return new Response(JSON.stringify(body), {
    status: 200,
    headers: { 'Content-Type': 'application/json' },
    ...init,
  });
}

describe('fetchGeoposition', () => {
  const fetchMock = vi.fn<typeof fetch>();

  beforeEach(() => {
    fetchMock.mockReset();
    vi.stubGlobal('fetch', fetchMock);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('fetches geocoding and forecast data and returns combined result', async () => {
    fetchMock
      .mockResolvedValueOnce(makeResponse(geocodingPayload))
      .mockResolvedValueOnce(makeResponse(forecastPayload));

    const result = await fetchGeoposition({
      location: 'New York',
      units: UNITS.metric,
      lang: 'ru',
    });

    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(fetchMock).toHaveBeenNthCalledWith(
      1,
      'https://geocoding-api.open-meteo.com/v1/search?name=New%20York&count=1&language=ru&format=json',
    );

    const forecastUrl = new URL(fetchMock.mock.calls[1][0] as string);
    expect(forecastUrl.origin + forecastUrl.pathname).toBe(
      'https://api.open-meteo.com/v1/forecast',
    );
    expect(forecastUrl.searchParams.get('latitude')).toBe('53.9');
    expect(forecastUrl.searchParams.get('longitude')).toBe('27.5667');
    expect(forecastUrl.searchParams.get('forecast_days')).toBe('1');
    expect(forecastUrl.searchParams.get('temperature_unit')).toBe('celsius');
    expect(forecastUrl.searchParams.get('wind_speed_unit')).toBe('ms');
    expect(forecastUrl.searchParams.get('precipitation_unit')).toBe('mm');

    expect(result).toEqual({
      id: '625144',
      latitude: 53.9,
      longitude: 27.5667,
      country: 'Belarus',
      name: 'Minsk',
      weather: forecastPayload,
      units: UNITS.metric,
    });
  });

  it('throws NETWORK ApiError when geocoding fetch rejects', async () => {
    const networkCause = new TypeError('Failed to fetch');
    fetchMock.mockRejectedValueOnce(networkCause);

    await expect(
      fetchGeoposition({ location: 'Minsk', units: UNITS.metric, lang: 'en' }),
    ).rejects.toMatchObject({
      name: 'ApiError',
      code: 'NETWORK',
      endpoint: 'geocoding',
      cause: networkCause,
    });
  });

  it('throws HTTP ApiError with API reason when geocoding response is not ok', async () => {
    fetchMock.mockResolvedValueOnce(
      makeResponse({ error: true, reason: 'Bad query' }, { status: 400 }),
    );

    await expect(
      fetchGeoposition({ location: 'Minsk', units: UNITS.metric, lang: 'en' }),
    ).rejects.toMatchObject({
      code: 'BAD_REQUEST',
      message: 'Bad query',
      endpoint: 'geocoding',
      statusCode: 400,
    });
  });

  it('throws INVALID_RESPONSE ApiError when geocoding JSON has unexpected shape', async () => {
    const invalidBody = { unexpected: true };
    fetchMock.mockResolvedValueOnce(makeResponse(invalidBody));

    await expect(
      fetchGeoposition({ location: 'Minsk', units: UNITS.metric, lang: 'en' }),
    ).rejects.toMatchObject({
      code: 'INVALID_RESPONSE',
      endpoint: 'geocoding',
      cause: invalidBody,
    });
  });

  it('throws NOT_FOUND ApiError when geocoding returns empty or missing results', async () => {
    fetchMock.mockResolvedValueOnce(makeResponse({ generationtime_ms: 0.5, results: [] }));

    await expect(
      fetchGeoposition({
        location: 'Nowhere',
        units: UNITS.metric,
        lang: 'en',
      }),
    ).rejects.toMatchObject({
      code: 'NOT_FOUND',
      endpoint: 'geocoding',
    });
  });

  it('throws NETWORK ApiError when forecast fetch rejects', async () => {
    const networkCause = new TypeError('Offline');
    fetchMock
      .mockResolvedValueOnce(makeResponse(geocodingPayload))
      .mockRejectedValueOnce(networkCause);

    await expect(
      fetchGeoposition({ location: 'Minsk', units: UNITS.metric, lang: 'en' }),
    ).rejects.toMatchObject({
      code: 'NETWORK',
      endpoint: 'forecast',
      cause: networkCause,
    });
  });

  it('throws SERVER ApiError with fallback message when forecast error body is invalid JSON', async () => {
    fetchMock
      .mockResolvedValueOnce(makeResponse(geocodingPayload))
      .mockResolvedValueOnce(new Response('not json', { status: 503 }));

    try {
      await fetchGeoposition({
        location: 'Minsk',
        units: UNITS.metric,
        lang: 'en',
      });
      expect.unreachable('Expected ApiError to be thrown');
    } catch (err) {
      expect(err).toBeInstanceOf(ApiError);
      expect(err).toMatchObject({
        code: 'SERVER',
        message: 'Server error (503)',
        endpoint: 'forecast',
        statusCode: 503,
      });
    }
  });
});

describe('fetchGeopositionById', () => {
  const fetchMock = vi.fn<typeof fetch>();

  beforeEach(() => {
    fetchMock.mockReset();
    vi.stubGlobal('fetch', fetchMock);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('fetches location by id and forecast data and returns combined result', async () => {
    fetchMock
      .mockResolvedValueOnce(makeResponse(locationPayload))
      .mockResolvedValueOnce(makeResponse(forecastPayload));

    const result = await fetchGeopositionById({
      locationId: '625144',
      units: UNITS.metric,
      lang: 'ru',
    });

    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(fetchMock).toHaveBeenNthCalledWith(
      1,
      `https://geocoding-api.open-meteo.com/v1/get?id=625144&language=ru`,
    );

    const forecastUrl = new URL(fetchMock.mock.calls[1][0] as string);
    expect(forecastUrl.origin + forecastUrl.pathname).toBe(
      'https://api.open-meteo.com/v1/forecast',
    );
    expect(forecastUrl.searchParams.get('latitude')).toBe('53.9');
    expect(forecastUrl.searchParams.get('longitude')).toBe('27.5667');
    expect(forecastUrl.searchParams.get('wind_speed_unit')).toBe('ms');

    expect(result).toEqual({
      id: '625144',
      latitude: 53.9,
      longitude: 27.5667,
      country: 'Belarus',
      name: 'Minsk',
      weather: forecastPayload,
      units: UNITS.metric,
    });
  });

  it('throws NETWORK ApiError when geocoding by id fetch rejects', async () => {
    const networkCause = new TypeError('Failed to fetch');
    fetchMock.mockRejectedValueOnce(networkCause);

    await expect(
      fetchGeopositionById({
        locationId: '625144',
        units: UNITS.metric,
        lang: 'en',
      }),
    ).rejects.toMatchObject({
      name: 'ApiError',
      code: 'NETWORK',
      endpoint: 'geocoding',
      cause: networkCause,
    });
  });

  it('throws HTTP ApiError with API reason when id response is not ok', async () => {
    fetchMock.mockResolvedValueOnce(
      makeResponse({ error: true, reason: 'Invalid id' }, { status: 400 }),
    );

    await expect(
      fetchGeopositionById({
        locationId: '0',
        units: UNITS.metric,
        lang: 'en',
      }),
    ).rejects.toMatchObject({
      code: 'BAD_REQUEST',
      message: 'Invalid id',
      endpoint: 'geocoding',
      statusCode: 400,
    });
  });

  it('throws INVALID_RESPONSE ApiError when location JSON has unexpected shape', async () => {
    const invalidBody = { unexpected: true };
    fetchMock.mockResolvedValueOnce(makeResponse(invalidBody));

    await expect(
      fetchGeopositionById({
        locationId: '625144',
        units: UNITS.metric,
        lang: 'en',
      }),
    ).rejects.toMatchObject({
      code: 'INVALID_RESPONSE',
      endpoint: 'geocoding',
      cause: invalidBody,
    });
  });
});
