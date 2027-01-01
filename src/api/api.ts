import { isErrorApiObject, isGeocodingResponse, isGeocodingResponseById } from '@utils';
import type { UnitValues, WeatherResponse } from '@app-types';
import ApiError from './api-errors';
import type { Lang } from '@/translations';

interface FetchGeopositionProps {
  location: string;
  units: UnitValues;
  lang: Lang;
}

interface FetchLocationProps {
  latitude: number;
  longitude: number;
  units: UnitValues;
}

interface FetchGeopositionByIdProps {
  locationId: string;
  units: UnitValues;
  lang: Lang;
}

export async function fetchGeopositionById({ locationId, units, lang }: FetchGeopositionByIdProps) {
  let response: Response;
  try {
    response = await fetch(
      `https://geocoding-api.open-meteo.com/v1/get?id=${encodeURIComponent(locationId)}&language=${lang}`,
    );
  } catch (err) {
    throw new ApiError({
      code: 'NETWORK',
      message: 'Network request failed',
      endpoint: 'geocoding',
      cause: err,
    });
  }
  if (!response.ok) {
    const errorData: unknown = await response.json().catch(() => null);
    const reason = isErrorApiObject(errorData) ? errorData.reason : undefined;
    throw ApiError.fromHttpStatus(response.status, 'geocoding', reason);
  }
  const data: unknown = await response.json();
  if (!isGeocodingResponseById(data)) {
    throw new ApiError({
      code: 'INVALID_RESPONSE',
      message: 'Invalid geocoding response format',
      endpoint: 'geocoding',
      cause: data,
    });
  }

  const { id, latitude, longitude, name, country } = data;
  const fetchedResult = await fetchLocation({ latitude, longitude, units });

  return {
    id: id.toString(),
    latitude,
    longitude,
    country,
    name,
    weather: fetchedResult,
    units,
  };
}

export async function fetchGeoposition({ location, units, lang }: FetchGeopositionProps) {
  let response: Response;
  try {
    response = await fetch(
      `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(location)}&count=1&language=${lang}&format=json`,
    );
  } catch (err) {
    throw new ApiError({
      code: 'NETWORK',
      message: 'Network request failed',
      endpoint: 'geocoding',
      cause: err,
    });
  }
  if (!response.ok) {
    const errorData: unknown = await response.json().catch(() => null);
    const reason = isErrorApiObject(errorData) ? errorData.reason : undefined;
    throw ApiError.fromHttpStatus(response.status, 'geocoding', reason);
  }
  const data = await response.json();
  if (!isGeocodingResponse(data)) {
    throw new ApiError({
      code: 'INVALID_RESPONSE',
      message: 'Invalid geocoding response format',
      endpoint: 'geocoding',
      cause: data,
    });
  }
  if (!data.results || data.results.length === 0) {
    throw new ApiError({
      code: 'NOT_FOUND',
      message: 'Location not found',
      endpoint: 'geocoding',
    });
  }
  const weatherData = data.results[0];
  const { id, latitude, longitude, name, country } = weatherData;
  const fetchedResult = await fetchLocation({ latitude, longitude, units });

  return {
    id: id.toString(),
    latitude,
    longitude,
    country,
    name,
    weather: fetchedResult,
    units,
  };
}

async function fetchLocation({
  latitude,
  longitude,
  units,
}: FetchLocationProps): Promise<WeatherResponse> {
  const params = new URLSearchParams({
    latitude: String(latitude),
    longitude: String(longitude),
    current:
      'temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,weather_code,wind_speed_10m',
    forecast_days: '1',
    ...units,
  });

  let response: Response;
  try {
    response = await fetch(`https://api.open-meteo.com/v1/forecast?${params.toString()}`);
  } catch (err) {
    throw new ApiError({
      code: 'NETWORK',
      message: 'Network request failed',
      endpoint: 'forecast',
      cause: err,
    });
  }
  if (!response.ok) {
    const errorData: unknown = await response.json().catch(() => null);
    const reason = isErrorApiObject(errorData) ? errorData.reason : undefined;

    throw ApiError.fromHttpStatus(response.status, 'forecast', reason);
  }

  return response.json();
}
