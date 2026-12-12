export interface CurrentUnits {
  temperature_2m: string;
  relative_humidity_2m: string;
  apparent_temperature: string;
  weather_code: string;
  wind_speed_10m: string;
  precipitation: string;
}

export interface CurrentWeather {
  temperature_2m: number;
  relative_humidity_2m: number;
  apparent_temperature: number;
  weather_code: number;
  wind_speed_10m: number;
  precipitation: number;
}

export interface WeatherResponse {
  latitude: number;
  longitude: number;
  current_units: CurrentUnits;
  current: CurrentWeather;
}

export interface WeatherCardData {
  city: string;
  country: string;
  temperature: number;
  apparentTemperature: number;
  weatherCode: number;
  precipitation: number;
  windSpeed: number;
  humidity: number;
  units: CurrentUnits;
}

export interface WeatherResult {
  weather: WeatherResponse;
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
};
