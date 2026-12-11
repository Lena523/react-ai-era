import { isErrorApiObject, isGeocodingResponse } from '../utils';
import { UNITS } from '../types';

type UnitSystem = keyof typeof UNITS;
type UnitValues = (typeof UNITS)[UnitSystem];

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
  try {
    const response = await fetch(
      `https://geocoding-api.open-meteo.com/v1/search?${location}=&count=1&language=en&format=json`,
    );
    if (!response.ok) {
      throw new Error(`HTTP error! Status: ${response.status}`);
    }
    console.log(response);
    const data = await response.json();
    if (isGeocodingResponse(data) && data.results) {
      const weatherData = data?.results[0];
      const { latitude, longitude, name, country } = weatherData;
      return { city: name, country: country, fn: fetchLocation({ latitude, longitude, units }) };
    }
    throw new Error('The response is not correct');
  } catch (error) {
    if (isErrorApiObject(error)) {
      return error.reason;
    }

    if (error instanceof Error) {
      return { message: error.message, cause: error.cause };
    }

    return null;
  }
}

export async function fetchLocation({ latitude, longitude, units }: FetchLocationProps) {
  try {
    const params = new URLSearchParams({
      latitude: String(latitude),
      longitude: String(longitude),
      current:
        'temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,weather_code,wind_speed_10m',
      forecast_days: '1',
      ...units,
    });
    const response = await fetch(`https://api.open-meteo.com/v1/forecast?${params.toString()}`);
    console.log(response);
    return response.json();
  } catch (error) {
    if (error instanceof Error) {
      return { message: error.message, cause: error.cause };
    }
    return null;
  }
}
