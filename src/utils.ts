import type {
  ErrorApiObject,
  GeocodingResponse,
  GeocodingResult,
  WeatherResult,
  SavedLocation,
  WeatherCardData,
} from '@app-types';

export const WEATHER_MAP: Record<number, { label: string; icon: string }> = {
  0: { label: 'Clear sky', icon: '☀️' },
  1: { label: 'Mainly clear', icon: '🌤️' },
  2: { label: 'Partly cloudy', icon: '⛅' },
  3: { label: 'Overcast', icon: '☁️' },
  45: { label: 'Fog', icon: '🌫️' },
  48: { label: 'Depositing rime fog', icon: '🌫️' },
  51: { label: 'Light drizzle', icon: '🌦️' },
  53: { label: 'Moderate drizzle', icon: '🌦️' },
  55: { label: 'Dense drizzle', icon: '🌦️' },
  56: { label: 'Light freezing drizzle', icon: '🌧️' },
  57: { label: 'Dense freezing drizzle', icon: '🌧️' },
  61: { label: 'Slight rain', icon: '🌧️' },
  63: { label: 'Moderate rain', icon: '🌧️' },
  65: { label: 'Heavy rain', icon: '🌧️' },
  66: { label: 'Light freezing rain', icon: '🌧️' },
  67: { label: 'Heavy freezing rain', icon: '🌧️' },
  71: { label: 'Slight snow fall', icon: '🌨️' },
  73: { label: 'Moderate snow fall', icon: '❄️' },
  75: { label: 'Heavy snow fall', icon: '❄️' },
  77: { label: 'Snow grains', icon: '❄️' },
  80: { label: 'Slight rain showers', icon: '🌦️' },
  81: { label: 'Moderate rain showers', icon: '🌧️' },
  82: { label: 'Violent rain showers', icon: '⛈️' },
  85: { label: 'Slight snow showers', icon: '🌨️' },
  86: { label: 'Heavy snow showers', icon: '❄️' },
  95: { label: 'Thunderstorm', icon: '⛈️' },
  96: { label: 'Thunderstorm with slight hail', icon: '⛈️' },
  99: { label: 'Thunderstorm with heavy hail', icon: '⛈️' },
};

export function getWeatherInfo(code: number) {
  return WEATHER_MAP[code] || { label: 'Cloudy', icon: '☁️' };
}

export function isErrorApiObject(data: unknown): data is ErrorApiObject {
  if (typeof data !== 'object' || data === null || Array.isArray(data)) {
    return false;
  }

  const checkItem = data as Record<string, unknown>;

  return typeof checkItem.error === 'boolean' && typeof checkItem.reason === 'string';
}

function isGeocodingResult(data: unknown): data is GeocodingResult {
  if (typeof data !== 'object' || data === null) {
    return false;
  }

  const item = data as Record<string, unknown>;

  return (
    typeof item.id === 'number' &&
    typeof item.name === 'string' &&
    typeof item.latitude === 'number' &&
    typeof item.longitude === 'number' &&
    typeof item.country === 'string'
  );
}

export function isGeocodingResponse(data: unknown): data is GeocodingResponse {
  if (typeof data !== 'object' || data === null) {
    return false;
  }

  const response = data as Record<string, unknown>;

  return (
    typeof response.generationtime_ms === 'number' &&
    Array.isArray(response.results) &&
    response.results.every(isGeocodingResult)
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
