import type { ApiErrorCode } from '@api/api-errors';

export type Lang = 'en' | 'ru';

export type Translation = {
  title: string;
  searchPlaceholder: string;
  unitsAriaLabel: string;
  metric: string;
  imperial: string;
  search: string;
  feelsLike: string;
  save: string;
  saved: string;
  wind: string;
  humidity: string;
  precipitation: string;
  cloudyFallback: string;
  weatherLabels: Record<number, string>;
  unitSymbols: Record<string, string>;
  errors: Record<ApiErrorCode, string>;
  refetchFailedPrefix: string;
  errorBoundaryTitle: string;
  errorBoundaryText: string;
  tryAgain: string;
  testErrorBoundary: string;
  dataTooltip: string;
};

export const translations: Record<Lang, Translation> = {
  en: {
    title: 'Be Your Own Forecaster',
    searchPlaceholder: 'Where to check?',
    unitsAriaLabel: 'Units of measurement',
    metric: '°C',
    imperial: '°F',
    search: 'Search',
    feelsLike: 'Feels like',
    save: 'Save',
    saved: 'Saved',
    wind: 'Wind',
    humidity: 'Humidity',
    precipitation: 'Precipitation',
    cloudyFallback: 'Cloudy',
    weatherLabels: {
      0: 'Clear sky',
      1: 'Mainly clear',
      2: 'Partly cloudy',
      3: 'Overcast',
      45: 'Fog',
      48: 'Depositing rime fog',
      51: 'Light drizzle',
      53: 'Moderate drizzle',
      55: 'Dense drizzle',
      56: 'Light freezing drizzle',
      57: 'Dense freezing drizzle',
      61: 'Slight rain',
      63: 'Moderate rain',
      65: 'Heavy rain',
      66: 'Light freezing rain',
      67: 'Heavy freezing rain',
      71: 'Slight snow fall',
      73: 'Moderate snow fall',
      75: 'Heavy snow fall',
      77: 'Snow grains',
      80: 'Slight rain showers',
      81: 'Moderate rain showers',
      82: 'Violent rain showers',
      85: 'Slight snow showers',
      86: 'Heavy snow showers',
      95: 'Thunderstorm',
      96: 'Thunderstorm with slight hail',
      99: 'Thunderstorm with heavy hail',
    },
    unitSymbols: {},
    errors: {
      NOT_FOUND: 'Nothing found',
      NETWORK: 'Network error',
      RATE_LIMIT: 'Too many requests',
      BAD_REQUEST: 'Invalid request',
      SERVER: 'Server error',
      INVALID_RESPONSE: 'Unexpected response from server',
    },
    refetchFailedPrefix: 'Failed to update',
    errorBoundaryTitle: 'An Error Has Occurred',
    errorBoundaryText: 'Something went wrong. Please try again later.',
    tryAgain: 'Try again',
    testErrorBoundary: 'Test Error Boundary',
    dataTooltip: 'refresh',
  },
  ru: {
    title: 'Сам себе синоптик',
    searchPlaceholder: 'Где смотрим погоду?',
    unitsAriaLabel: 'Единицы измерения',
    metric: '°C',
    imperial: '°F',
    search: 'Найти',
    feelsLike: 'Ощущается как',
    save: 'Сохранить',
    saved: 'Сохранено',
    wind: 'Ветер',
    humidity: 'Влажность',
    precipitation: 'Осадки',
    cloudyFallback: 'Облачно',
    weatherLabels: {
      0: 'Ясно',
      1: 'Преимущественно ясно',
      2: 'Переменная облачность',
      3: 'Пасмурно',
      45: 'Туман',
      48: 'Изморозь',
      51: 'Слабая морось',
      53: 'Умеренная морось',
      55: 'Сильная морось',
      56: 'Слабая ледяная морось',
      57: 'Сильная ледяная морось',
      61: 'Небольшой дождь',
      63: 'Умеренный дождь',
      65: 'Сильный дождь',
      66: 'Слабый ледяной дождь',
      67: 'Сильный ледяной дождь',
      71: 'Небольшой снег',
      73: 'Умеренный снег',
      75: 'Сильный снег',
      77: 'Снежные зёрна',
      80: 'Слабый ливень',
      81: 'Умеренный ливень',
      82: 'Сильный ливень',
      85: 'Слабый снегопад',
      86: 'Сильный снегопад',
      95: 'Гроза',
      96: 'Гроза с небольшим градом',
      99: 'Гроза с сильным градом',
    },
    unitSymbols: {
      'km/h': 'км/ч',
      'mp/h': 'миль/ч',
      mph: 'миль/ч',
      'm/s': 'м/с',
      kn: 'уз',
      mm: 'мм',
      inch: 'дюйм',
    },
    errors: {
      NOT_FOUND: 'Ничего не нашлось',
      NETWORK: 'Ошибка сети',
      RATE_LIMIT: 'Слишком много запросов',
      BAD_REQUEST: 'Некорректный запрос',
      SERVER: 'Ошибка сервера',
      INVALID_RESPONSE: 'Неожиданный ответ сервера',
    },
    refetchFailedPrefix: 'Не удалось обновить',
    errorBoundaryTitle: 'Произошла ошибка',
    errorBoundaryText: 'Что-то пошло не так. Попробуйте позже.',
    tryAgain: 'Попробовать снова',
    testErrorBoundary: 'Проверить Error Boundary',
    dataTooltip: 'обновить',
  },
};
