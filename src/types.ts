import type { Lang } from './translations';

export interface CurrentUnits {
  weather_code: string;
  temperature_2m: string;
  relative_humidity_2m: string;
  apparent_temperature: string;
  wind_speed_10m: string;
  precipitation: string;
}

export interface CurrentWeather {
  weather_code: number;
  temperature_2m: number;
  relative_humidity_2m: number;
  apparent_temperature: number;
  wind_speed_10m: number;
  precipitation: number;
}

export interface WeatherResponse {
  latitude: number;
  longitude: number;
  generationtime_ms: number;
  current_units: CurrentUnits;
  current: CurrentWeather;
}

export interface WeatherCardData {
  id: string;
  name: string;
  latitude: number;
  longitude: number;
  country: string;
  city: string;
  weatherCode: number;
  temperature: number;
  apparentTemperature: number;
  precipitation: number;
  windSpeed: number;
  humidity: number;
  fetchedAt: number;
  units: CurrentUnits;
}

export interface WeatherResult {
  weather: WeatherResponse;
  id: string;
  name: string;
  country: string;
}

export interface GeocodingResult {
  id: number;
  name: string;
  latitude: number;
  longitude: number;
  country: string;
}

export interface GeocodingResponse {
  results?: GeocodingResult[];
  generationtime_ms: number;
}

export type ErrorApiObject = {
  error: boolean;
  reason: string;
};

export const UNITS = {
  metric: {
    temperature_unit: 'celsius',
    wind_speed_unit: 'kmh',
    precipitation_unit: 'mm',
  },
  imperial: {
    temperature_unit: 'fahrenheit',
    wind_speed_unit: 'mph',
    precipitation_unit: 'inch',
  },
} as const;

export type UnitSystem = keyof typeof UNITS;
export type UnitValues = (typeof UNITS)[UnitSystem];

export type WeatherDataState = {
  location: string;
  units: UnitValues;
  lang: Lang;
};

export type Status = 'idle' | 'loading' | 'success' | 'error';
export interface SavedLocation {
  id: string;
  name: string;
  latitude: number;
  longitude: number;
  units: CurrentUnits;
  weather: { tempC: number; code: number; fetchedAt: number };
  status: Status;
  error?: string;
}

export type UserActions = 'add' | 'refetch' | 'remove';

export type ActionType =
  | { type: 'add'; payload: SavedLocation }
  | { type: 'remove'; payload: { id: string } }
  | {
      type: 'refetch';
      payload: {
        id: string;
        name: string;
        status: Status;
        weather?: SavedLocation['weather'];
        units?: CurrentUnits;
        error?: string;
      };
    };
