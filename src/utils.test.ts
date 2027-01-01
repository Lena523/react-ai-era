import { beforeEach, describe, expect, it } from 'vitest';
import type { CurrentUnits, SavedLocation, WeatherResult } from '@app-types';
import { translations } from './translations';
import {
  changeCardFormat,
  getWeatherInfo,
  initLocations,
  isErrorApiObject,
  isGeocodingResponse,
  isGeocodingResponseById,
  mapWeatherToCard,
} from './utils';

const metricUnits: CurrentUnits = {
  weather_code: 'wmo code',
  temperature_2m: '°C',
  relative_humidity_2m: '%',
  apparent_temperature: '°C',
  wind_speed_10m: 'km/h',
  precipitation: 'mm',
};

const sampleWeatherResult: WeatherResult = {
  id: '625144',
  name: 'Minsk',
  country: 'Belarus',
  weather: {
    latitude: 53.9,
    longitude: 27.5667,
    generationtime_ms: 1.5,
    current_units: metricUnits,
    current: {
      weather_code: 61,
      temperature_2m: 12.4,
      relative_humidity_2m: 80,
      apparent_temperature: 10.8,
      wind_speed_10m: 14,
      precipitation: 2.1,
    },
  },
};

const validLocation = {
  id: 625144,
  name: 'Minsk',
  latitude: 53.9,
  longitude: 27.5667,
  country: 'Belarus',
};

describe('utils', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  describe('getWeatherInfo', () => {
    it('returns mapped icon and localized label for known weather code', () => {
      expect(getWeatherInfo(0, translations.en)).toEqual({
        icon: '☀️',
        label: translations.en.weatherLabels[0],
      });
      expect(getWeatherInfo(95, translations.ru)).toEqual({
        icon: '⛈️',
        label: translations.ru.weatherLabels[95],
      });
    });

    it('falls back to cloud icon and cloudyFallback label for unknown code', () => {
      expect(getWeatherInfo(999, translations.en)).toEqual({
        icon: '☁️',
        label: translations.en.cloudyFallback,
      });
      expect(getWeatherInfo(-1, translations.ru)).toEqual({
        icon: '☁️',
        label: translations.ru.cloudyFallback,
      });
    });
  });

  describe('isErrorApiObject', () => {
    it('returns true for objects with boolean error and string reason', () => {
      expect(isErrorApiObject({ error: true, reason: 'Invalid parameter' })).toBe(true);
    });

    it('returns false for primitives, null, arrays, and incomplete objects', () => {
      expect(isErrorApiObject(null)).toBe(false);
      expect(isErrorApiObject('error')).toBe(false);
      expect(isErrorApiObject([])).toBe(false);
      expect(isErrorApiObject({ error: 'true', reason: 'Bad' })).toBe(false);
      expect(isErrorApiObject({ error: true })).toBe(false);
    });
  });

  describe('isGeocodingResponse', () => {
    it('accepts objects with results array or numeric generationtime_ms', () => {
      expect(isGeocodingResponse({ results: [], generationtime_ms: 0.4 })).toBe(true);
      expect(isGeocodingResponse({ generationtime_ms: 0.4 })).toBe(true);
    });

    it('rejects null, primitives, non-array results, and unrelated objects', () => {
      expect(isGeocodingResponse(null)).toBe(false);
      expect(isGeocodingResponse(42)).toBe(false);
      expect(isGeocodingResponse({ results: 'not-an-array', generationtime_ms: 1 })).toBe(false);
      expect(isGeocodingResponse({ generationtime_ms: '1' })).toBe(false);
      expect(isGeocodingResponse({})).toBe(false);
    });
  });

  describe('mapWeatherToCard and changeCardFormat', () => {
    it('maps API WeatherResult into WeatherCardData', () => {
      expect(mapWeatherToCard(sampleWeatherResult)).toEqual({
        id: '625144',
        name: 'Minsk',
        latitude: 53.9,
        longitude: 27.5667,
        city: 'Minsk',
        country: 'Belarus',
        temperature: 12.4,
        apparentTemperature: 10.8,
        humidity: 80,
        windSpeed: 14,
        precipitation: 2.1,
        weatherCode: 61,
        units: metricUnits,
        fetchedAt: 1.5,
      });
    });

    it('converts WeatherCardData into SavedLocation with idle status and no error', () => {
      const card = mapWeatherToCard(sampleWeatherResult);

      expect(changeCardFormat(card)).toEqual({
        id: '625144',
        name: 'Minsk',
        latitude: 53.9,
        longitude: 27.5667,
        units: metricUnits,
        weather: {
          tempC: 12.4,
          code: 61,
          fetchedAt: 1.5,
        },
        status: 'idle',
        error: undefined,
      });
    });
  });

  describe('initLocations', () => {
    it('returns empty array when storage is empty or contains invalid JSON', () => {
      expect(initLocations()).toEqual([]);

      localStorage.setItem('locations-list', '{broken json');
      expect(initLocations()).toEqual([]);
    });

    it('restores saved locations and resets status to idle and error to undefined', () => {
      const stored: SavedLocation[] = [
        {
          id: '625144',
          name: 'Minsk',
          latitude: 53.9,
          longitude: 27.5667,
          units: metricUnits,
          weather: {
            tempC: 12.4,
            code: 61,
            fetchedAt: 1.5,
          },
          status: 'loading',
          error: 'Stale error',
        },
      ];
      localStorage.setItem('locations-list', JSON.stringify(stored));

      expect(initLocations()).toEqual([
        {
          ...stored[0],
          status: 'idle',
          error: undefined,
        },
      ]);
    });
  });
});

describe('isGeocodingResponseById', () => {
  it('returns true for a valid location object (including extra API fields)', () => {
    expect(isGeocodingResponseById(validLocation)).toBe(true);
    expect(
      isGeocodingResponseById({
        ...validLocation,
        elevation: 280,
        timezone: 'Europe/Minsk',
      }),
    ).toBe(true);
  });

  it.each([null, undefined, 'Minsk', 625144, true, []])(
    'returns false for non-object or array value: %j',
    (value) => {
      expect(isGeocodingResponseById(value)).toBe(false);
    },
  );

  it.each(['id', 'name', 'latitude', 'longitude', 'country'] as const)(
    'returns false when required field "%s" is missing',
    (field) => {
      const copy: Record<string, unknown> = { ...validLocation };
      delete copy[field];
      expect(isGeocodingResponseById(copy)).toBe(false);
    },
  );

  it.each([
    ['id', '625144'],
    ['name', 123],
    ['latitude', '53.9'],
    ['longitude', null],
    ['country', undefined],
  ] as const)('returns false when field "%s" has wrong type', (field, badValue) => {
    expect(isGeocodingResponseById({ ...validLocation, [field]: badValue })).toBe(false);
  });
});
