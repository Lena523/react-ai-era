import type {
  ErrorApiObject,
  GeocodingResponse,
  WeatherResult,
  SavedLocation,
  WeatherCardData,
  GeocodingResult,
} from '@app-types';
import type { Translation } from './translations';

export const WEATHER_ICON_MAP: Record<number, string> = {
  0: '☀️',
  1: '🌤️',
  2: '⛅',
  3: '☁️',
  45: '🌫️',
  48: '🌫️',
  51: '🌦️',
  53: '🌦️',
  55: '🌦️',
  56: '🌧️',
  57: '🌧️',
  61: '🌧️',
  63: '🌧️',
  65: '🌧️',
  66: '🌧️',
  67: '🌧️',
  71: '🌨️',
  73: '❄️',
  75: '❄️',
  77: '❄️',
  80: '🌦️',
  81: '🌧️',
  82: '⛈️',
  85: '🌨️',
  86: '❄️',
  95: '⛈️',
  96: '⛈️',
  99: '⛈️',
};

export function getWeatherInfo(code: number, t: Translation) {
  return {
    icon: WEATHER_ICON_MAP[code] ?? '☁️',
    label: t.weatherLabels[code] ?? t.cloudyFallback,
  };
}

export function isErrorApiObject(data: unknown): data is ErrorApiObject {
  if (typeof data !== 'object' || data === null || Array.isArray(data)) {
    return false;
  }

  const checkItem = data as Record<string, unknown>;

  return typeof checkItem.error === 'boolean' && typeof checkItem.reason === 'string';
}

export function isGeocodingResponse(data: unknown): data is GeocodingResponse {
  if (typeof data !== 'object' || data === null) {
    return false;
  }

  if ('results' in data && data.results !== undefined) {
    return Array.isArray(data.results);
  }

  return 'generationtime_ms' in data && typeof data.generationtime_ms === 'number';
}

export function isGeocodingResponseById(data: unknown): data is GeocodingResult {
  if (typeof data !== 'object' || data === null) {
    return false;
  }

  return (
    'id' in data &&
    typeof data.id === 'number' &&
    'name' in data &&
    typeof data.name === 'string' &&
    'latitude' in data &&
    typeof data.latitude === 'number' &&
    'longitude' in data &&
    typeof data.longitude === 'number' &&
    'country' in data &&
    typeof data.country === 'string'
  );
}

export const mapWeatherToCard = (dataResponse: WeatherResult): WeatherCardData => {
  const { current } = dataResponse.weather;

  return {
    id: dataResponse.id,
    name: dataResponse.name,
    latitude: dataResponse.weather.latitude,
    longitude: dataResponse.weather.longitude,
    city: dataResponse.name,
    country: dataResponse.country,
    temperature: current.temperature_2m,
    apparentTemperature: current.apparent_temperature,
    humidity: current.relative_humidity_2m,
    windSpeed: current.wind_speed_10m,
    precipitation: current.precipitation,
    weatherCode: current.weather_code,
    units: dataResponse.weather.current_units,
    fetchedAt: dataResponse.weather.generationtime_ms,
  };
};

export function changeCardFormat(stored: WeatherCardData): SavedLocation {
  return {
    id: stored.id,
    name: stored.name,
    latitude: stored.latitude,
    longitude: stored.longitude,
    units: stored.units,
    weather: {
      tempC: stored.temperature,
      code: stored.weatherCode,
      fetchedAt: stored.fetchedAt,
    },
    status: 'idle',
    error: undefined,
  };
}

export function initLocations(): SavedLocation[] {
  const raw = localStorage.getItem('locations-list');
  if (!raw) return [];

  try {
    const parsed = JSON.parse(raw) as SavedLocation[];
    return parsed.map((item) => ({
      ...item,
      status: 'idle',
      error: undefined,
    }));
  } catch {
    return [];
  }
}
