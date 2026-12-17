import { isErrorApiObject, isGeocodingResponse } from '../utils';
import type { UnitValues, WeatherResponse } from '../types';

interface FetchGeopositionProps {
  location: string;
  units: UnitValues;
}

interface FetchLocationProps {
  latitude: number;
  longitude: number;
  units: UnitValues;
}

export async function fetchGeoposition({ location, units }: FetchGeopositionProps) {
  const response = await fetch(
    `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(location)}&count=1&language=en&format=json`,
  );
  if (!response.ok) {
    throw new Error(`HTTP error! Status: ${response.status}`);
  }
  const data = await response.json();

  if (isErrorApiObject(data)) {
    throw new Error(data.reason);
  }
  if (isGeocodingResponse(data) && data.results) {
    const weatherData = data?.results[0];
    const { id, latitude, longitude, name, country } = weatherData;
    const fetchedResult = await fetchLocation({ latitude, longitude, units });
    if (fetchedResult) {
      return {
        id: `${id.toString()}${fetchedResult.generationtime_ms.toString()}`,
        latitude: latitude,
        longitude: longitude,
        country: country,
        name: name,
        weather: fetchedResult,
        units,
      };
    }
  }
  throw new Error('The location is not found');
}

async function fetchLocation({
  latitude,
  longitude,
  units,
}: FetchLocationProps): Promise<WeatherResponse | null> {
  const params = new URLSearchParams({
    latitude: String(latitude),
    longitude: String(longitude),
    current:
      'temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,weather_code,wind_speed_10m',
    forecast_days: '1',
    ...units,
  });
  const response = await fetch(`https://api.open-meteo.com/v1/forecast?${params.toString()}`);
  if (!response.ok) {
    throw new Error(`HTTP error! Status: ${response.status}`);
  }
  return response.json();
}
